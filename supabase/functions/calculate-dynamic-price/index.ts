import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PriceCalculationRequest {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
}

interface PriceBreakdown {
  basePrice: number;
  calculatedPrice: number;
  nightlyPrices: Array<{
    date: string;
    price: number;
    factors: string[];
  }>;
  totalPrice: number;
  savings: number;
  factors: {
    seasonal: number;
    weekend: number;
    demand: number;
    events: number;
    lastMinute: number;
    advanceBooking: number;
  };
  appliedEvents: Array<{
    name: string;
    multiplier: number;
  }>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { propertyId, checkIn, checkOut, guests }: PriceCalculationRequest = await req.json();

    if (!propertyId || !checkIn || !checkOut) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: propertyId, checkIn, checkOut' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    const daysUntilCheckIn = Math.ceil((checkInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Fetch property and pricing rules
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('*, pricing_rules(*)')
      .eq('id', propertyId)
      .single();

    if (propertyError || !property) {
      console.error('Property fetch error:', propertyError);
      return new Response(
        JSON.stringify({ error: 'Property not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const pricingRule = property.pricing_rules?.[0];
    const basePrice = pricingRule?.base_price || property.price_per_night;
    const minPrice = pricingRule?.min_price || basePrice * 0.7;
    const maxPrice = pricingRule?.max_price || basePrice * 2;

    // Fetch seasonal adjustments for this property
    const { data: seasonalAdjustments } = await supabase
      .from('seasonal_adjustments')
      .select('*')
      .eq('property_id', propertyId);

    // Fetch local events near the property
    const { data: localEvents } = await supabase
      .from('local_events')
      .select('*')
      .eq('is_verified', true)
      .lte('start_date', checkOut)
      .gte('end_date', checkIn);

    // Calculate occupancy-based demand (simplified - in production, use actual booking data)
    const { count: recentBookings } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('property_id', propertyId)
      .gte('check_in', new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .lte('check_in', new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString());

    const demandScore = Math.min(100, (recentBookings || 0) * 10);

    // Calculate price for each night
    const nightlyPrices: PriceBreakdown['nightlyPrices'] = [];
    let totalPrice = 0;
    let totalBasePrice = 0;
    const factorTotals = {
      seasonal: 0,
      weekend: 0,
      demand: 0,
      events: 0,
      lastMinute: 0,
      advanceBooking: 0,
    };
    const appliedEvents: PriceBreakdown['appliedEvents'] = [];

    const currentDate = new Date(checkInDate);
    while (currentDate < checkOutDate) {
      let nightPrice = basePrice;
      const factors: string[] = [];
      let multiplier = 1;

      // Weekend pricing
      const dayOfWeek = currentDate.getDay();
      const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Friday or Saturday
      if (isWeekend && pricingRule?.weekend_multiplier) {
        multiplier *= pricingRule.weekend_multiplier;
        factors.push('weekend');
        factorTotals.weekend += (pricingRule.weekend_multiplier - 1);
      }

      // Seasonal adjustments
      const dateStr = currentDate.toISOString().split('T')[0];
      const applicableSeason = seasonalAdjustments?.find(sa => {
        const start = new Date(sa.start_date);
        const end = new Date(sa.end_date);
        if (sa.is_recurring) {
          // Check if current date falls within the recurring period (ignore year)
          const currentMonth = currentDate.getMonth();
          const currentDay = currentDate.getDate();
          const startMonth = start.getMonth();
          const startDay = start.getDate();
          const endMonth = end.getMonth();
          const endDay = end.getDate();
          
          if (startMonth <= endMonth) {
            return (currentMonth > startMonth || (currentMonth === startMonth && currentDay >= startDay)) &&
                   (currentMonth < endMonth || (currentMonth === endMonth && currentDay <= endDay));
          } else {
            // Spans year boundary
            return (currentMonth > startMonth || (currentMonth === startMonth && currentDay >= startDay)) ||
                   (currentMonth < endMonth || (currentMonth === endMonth && currentDay <= endDay));
          }
        }
        return currentDate >= start && currentDate <= end;
      });

      if (applicableSeason) {
        multiplier *= applicableSeason.price_multiplier;
        factors.push(`season:${applicableSeason.name}`);
        factorTotals.seasonal += (applicableSeason.price_multiplier - 1);
      }

      // Local events
      const applicableEvent = localEvents?.find(event => {
        const start = new Date(event.start_date);
        const end = new Date(event.end_date);
        return currentDate >= start && currentDate <= end &&
               property.location?.toLowerCase().includes(event.location?.toLowerCase());
      });

      if (applicableEvent) {
        multiplier *= applicableEvent.price_multiplier;
        factors.push(`event:${applicableEvent.name}`);
        factorTotals.events += (applicableEvent.price_multiplier - 1);
        
        if (!appliedEvents.find(e => e.name === applicableEvent.name)) {
          appliedEvents.push({
            name: applicableEvent.name,
            multiplier: applicableEvent.price_multiplier,
          });
        }
      }

      // Demand-based pricing
      if (demandScore >= (pricingRule?.occupancy_boost_threshold || 70)) {
        const demandMultiplier = pricingRule?.occupancy_boost_multiplier || 1.15;
        multiplier *= demandMultiplier;
        factors.push('high-demand');
        factorTotals.demand += (demandMultiplier - 1);
      }

      // Last minute discount (within 48 hours)
      if (daysUntilCheckIn <= 2 && pricingRule?.last_minute_discount > 0) {
        const discount = 1 - (pricingRule.last_minute_discount / 100);
        multiplier *= discount;
        factors.push('last-minute');
        factorTotals.lastMinute -= pricingRule.last_minute_discount / 100;
      }

      // Advance booking discount (30+ days ahead)
      if (daysUntilCheckIn >= 30 && pricingRule?.advance_booking_discount > 0) {
        const discount = 1 - (pricingRule.advance_booking_discount / 100);
        multiplier *= discount;
        factors.push('advance-booking');
        factorTotals.advanceBooking -= pricingRule.advance_booking_discount / 100;
      }

      // Apply multiplier and enforce min/max
      nightPrice = Math.max(minPrice, Math.min(maxPrice, basePrice * multiplier));
      
      nightlyPrices.push({
        date: dateStr,
        price: Math.round(nightPrice),
        factors,
      });

      totalPrice += nightPrice;
      totalBasePrice += basePrice;
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const priceBreakdown: PriceBreakdown = {
      basePrice,
      calculatedPrice: Math.round(totalPrice / nightlyPrices.length),
      nightlyPrices,
      totalPrice: Math.round(totalPrice),
      savings: Math.round(totalBasePrice - totalPrice),
      factors: {
        seasonal: Math.round(factorTotals.seasonal * 100) / 100,
        weekend: Math.round(factorTotals.weekend * 100) / 100,
        demand: Math.round(factorTotals.demand * 100) / 100,
        events: Math.round(factorTotals.events * 100) / 100,
        lastMinute: Math.round(factorTotals.lastMinute * 100) / 100,
        advanceBooking: Math.round(factorTotals.advanceBooking * 100) / 100,
      },
      appliedEvents,
    };

    // Store price history
    if (nightlyPrices.length > 0) {
      const historyEntries = nightlyPrices.map(np => ({
        property_id: propertyId,
        date: np.date,
        base_price: basePrice,
        calculated_price: np.price,
        factors_applied: { factors: np.factors },
        demand_score: demandScore,
      }));

      await supabase
        .from('price_history')
        .upsert(historyEntries, { onConflict: 'property_id,date' })
        .select();
    }

    console.log('Price calculation completed:', { propertyId, totalPrice: priceBreakdown.totalPrice });

    return new Response(
      JSON.stringify(priceBreakdown),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Dynamic pricing error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { propertyId } = await req.json();
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const today = new Date();
    const in30 = new Date(today.getTime() + 30 * 86400000);

    const { data: prop } = await supabase.from('properties').select('id, host_id, price_per_night, location').eq('id', propertyId).maybeSingle();
    if (!prop) return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: corsHeaders });

    const { data: bookings } = await supabase
      .from('bookings')
      .select('check_in, check_out, status')
      .eq('property_id', propertyId)
      .in('status', ['confirmed', 'completed'])
      .gte('check_in', today.toISOString().split('T')[0])
      .lte('check_in', in30.toISOString().split('T')[0]);

    const bookedNights = (bookings || []).reduce((sum: number, b: any) => {
      const days = Math.ceil((new Date(b.check_out).getTime() - new Date(b.check_in).getTime()) / 86400000);
      return sum + days;
    }, 0);
    const occupancyPct = (bookedNights / 30) * 100;

    let suggestion: any = null;
    if (occupancyPct < 30) {
      suggestion = {
        property_id: propertyId,
        host_id: prop.host_id,
        suggestion_type: 'occupancy_low',
        current_price: prop.price_per_night,
        suggested_price: Math.round(prop.price_per_night * 0.85),
        reason: `Occupancy at ${occupancyPct.toFixed(0)}% — consider 15% reduction to fill nights`,
        occupancy_pct: occupancyPct,
      };
    } else if (occupancyPct > 80) {
      suggestion = {
        property_id: propertyId,
        host_id: prop.host_id,
        suggestion_type: 'occupancy_high',
        current_price: prop.price_per_night,
        suggested_price: Math.round(prop.price_per_night * 1.15),
        reason: `Occupancy at ${occupancyPct.toFixed(0)}% — capture more revenue with 15% increase`,
        occupancy_pct: occupancyPct,
      };
    }

    if (suggestion) await supabase.from('pricing_suggestions').insert(suggestion);

    return new Response(JSON.stringify({ occupancyPct, suggestion }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});

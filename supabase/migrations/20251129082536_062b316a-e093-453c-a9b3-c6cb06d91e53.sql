-- Create pricing_rules table for base pricing configuration per property
CREATE TABLE public.pricing_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  base_price NUMERIC NOT NULL,
  min_price NUMERIC NOT NULL,
  max_price NUMERIC NOT NULL,
  weekend_multiplier NUMERIC DEFAULT 1.0,
  last_minute_discount NUMERIC DEFAULT 0, -- percentage discount for bookings within 48hrs
  advance_booking_discount NUMERIC DEFAULT 0, -- percentage discount for bookings 30+ days ahead
  occupancy_boost_threshold INTEGER DEFAULT 70, -- when occupancy % triggers price increase
  occupancy_boost_multiplier NUMERIC DEFAULT 1.15,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_property_pricing UNIQUE (property_id)
);

-- Create seasonal_adjustments for time-based pricing
CREATE TABLE public.seasonal_adjustments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price_multiplier NUMERIC NOT NULL DEFAULT 1.0,
  is_recurring BOOLEAN DEFAULT false, -- repeats yearly
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create local_events table for event-based pricing
CREATE TABLE public.local_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL, -- city or region
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  impact_radius_km INTEGER DEFAULT 50,
  price_multiplier NUMERIC NOT NULL DEFAULT 1.2,
  event_type TEXT NOT NULL, -- festival, conference, sports, holiday, etc.
  is_verified BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create price_history to track price changes
CREATE TABLE public.price_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  base_price NUMERIC NOT NULL,
  calculated_price NUMERIC NOT NULL,
  factors_applied JSONB DEFAULT '{}', -- store which factors affected price
  demand_score NUMERIC, -- 0-100 demand indicator
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasonal_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;

-- Pricing rules policies (hosts manage their own)
CREATE POLICY "Hosts can manage own pricing rules" 
ON public.pricing_rules FOR ALL 
USING (EXISTS (SELECT 1 FROM properties WHERE properties.id = pricing_rules.property_id AND properties.host_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM properties WHERE properties.id = pricing_rules.property_id AND properties.host_id = auth.uid()));

CREATE POLICY "Anyone can view active pricing rules" 
ON public.pricing_rules FOR SELECT 
USING (is_active = true);

-- Seasonal adjustments policies
CREATE POLICY "Hosts can manage own seasonal adjustments" 
ON public.seasonal_adjustments FOR ALL 
USING (EXISTS (SELECT 1 FROM properties WHERE properties.id = seasonal_adjustments.property_id AND properties.host_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM properties WHERE properties.id = seasonal_adjustments.property_id AND properties.host_id = auth.uid()));

CREATE POLICY "Anyone can view seasonal adjustments" 
ON public.seasonal_adjustments FOR SELECT 
USING (true);

-- Local events policies
CREATE POLICY "Anyone can view verified events" 
ON public.local_events FOR SELECT 
USING (is_verified = true);

CREATE POLICY "Admins can manage all events" 
ON public.local_events FOR ALL 
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create events for review" 
ON public.local_events FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Price history policies
CREATE POLICY "Hosts can view own price history" 
ON public.price_history FOR SELECT 
USING (EXISTS (SELECT 1 FROM properties WHERE properties.id = price_history.property_id AND properties.host_id = auth.uid()));

CREATE POLICY "System can insert price history" 
ON public.price_history FOR INSERT 
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX idx_pricing_rules_property ON public.pricing_rules(property_id);
CREATE INDEX idx_seasonal_adjustments_property_dates ON public.seasonal_adjustments(property_id, start_date, end_date);
CREATE INDEX idx_local_events_location_dates ON public.local_events(location, start_date, end_date);
CREATE INDEX idx_price_history_property_date ON public.price_history(property_id, date);

-- Update trigger for pricing_rules
CREATE TRIGGER update_pricing_rules_updated_at
BEFORE UPDATE ON public.pricing_rules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update trigger for seasonal_adjustments
CREATE TRIGGER update_seasonal_adjustments_updated_at
BEFORE UPDATE ON public.seasonal_adjustments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update trigger for local_events
CREATE TRIGGER update_local_events_updated_at
BEFORE UPDATE ON public.local_events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
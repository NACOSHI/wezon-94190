-- Create airport_transfers table
CREATE TABLE public.airport_transfers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  guest_id UUID NOT NULL,
  host_id UUID,
  
  -- Flight details
  flight_number TEXT NOT NULL,
  airline TEXT,
  arrival_date DATE NOT NULL,
  arrival_time TIME NOT NULL,
  terminal TEXT,
  
  -- Locations
  airport_code TEXT NOT NULL DEFAULT 'LFW',
  pickup_address TEXT NOT NULL,
  dropoff_address TEXT NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'driver_assigned', 'en_route', 'arrived', 'completed', 'cancelled')),
  
  -- Driver info
  driver_name TEXT,
  driver_phone TEXT,
  vehicle_type TEXT,
  vehicle_plate TEXT,
  
  -- Pricing
  price NUMERIC,
  currency TEXT DEFAULT 'XOF',
  is_paid BOOLEAN DEFAULT false,
  
  -- Extra
  passengers INTEGER DEFAULT 1,
  luggage_count INTEGER DEFAULT 1,
  special_requests TEXT,
  
  -- Tracking
  driver_latitude NUMERIC,
  driver_longitude NUMERIC,
  estimated_arrival_minutes INTEGER,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.airport_transfers ENABLE ROW LEVEL SECURITY;

-- Guests can manage their own transfers
CREATE POLICY "Guests can manage own transfers"
ON public.airport_transfers
FOR ALL
USING (auth.uid() = guest_id)
WITH CHECK (auth.uid() = guest_id);

-- Hosts can view transfers for their bookings
CREATE POLICY "Hosts can view related transfers"
ON public.airport_transfers
FOR SELECT
USING (auth.uid() = host_id);

-- Hosts can update transfer status
CREATE POLICY "Hosts can update transfers"
ON public.airport_transfers
FOR UPDATE
USING (auth.uid() = host_id);

-- Update trigger
CREATE TRIGGER update_airport_transfers_updated_at
BEFORE UPDATE ON public.airport_transfers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.airport_transfers;
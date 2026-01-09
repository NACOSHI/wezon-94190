-- Create vehicles table for peer-to-peer car rentals
CREATE TABLE public.vehicles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'compact',
  transmission TEXT NOT NULL DEFAULT 'automatic',
  fuel_type TEXT NOT NULL DEFAULT 'gasoline',
  seats INTEGER NOT NULL DEFAULT 5,
  doors INTEGER NOT NULL DEFAULT 4,
  images TEXT[] DEFAULT '{}',
  features TEXT[] DEFAULT '{}',
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  address TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  price_per_day NUMERIC NOT NULL,
  price_per_week NUMERIC,
  currency TEXT NOT NULL DEFAULT 'XOF',
  deposit NUMERIC DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  unavailable_dates DATE[] DEFAULT '{}',
  insurance_included BOOLEAN DEFAULT true,
  insurance_coverage TEXT[] DEFAULT '{}',
  insurance_deductible NUMERIC DEFAULT 0,
  min_age INTEGER DEFAULT 21,
  license_required BOOLEAN DEFAULT true,
  international_license_required BOOLEAN DEFAULT false,
  rating NUMERIC DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create vehicle_bookings table
CREATE TABLE public.vehicle_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  renter_id UUID NOT NULL,
  owner_id UUID NOT NULL,
  pickup_date DATE NOT NULL,
  return_date DATE NOT NULL,
  pickup_location TEXT NOT NULL,
  return_location TEXT,
  pickup_time TIME DEFAULT '10:00:00',
  return_time TIME DEFAULT '10:00:00',
  total_days INTEGER NOT NULL,
  daily_rate NUMERIC NOT NULL,
  total_price NUMERIC NOT NULL,
  deposit_amount NUMERIC DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'XOF',
  status TEXT NOT NULL DEFAULT 'pending',
  extras JSONB DEFAULT '{}',
  payment_status TEXT DEFAULT 'pending',
  payment_method TEXT,
  notes TEXT,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vehicles
CREATE POLICY "Anyone can view active vehicles" 
ON public.vehicles 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Owners can view own vehicles" 
ON public.vehicles 
FOR SELECT 
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can create vehicles" 
ON public.vehicles 
FOR INSERT 
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own vehicles" 
ON public.vehicles 
FOR UPDATE 
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete own vehicles" 
ON public.vehicles 
FOR DELETE 
USING (auth.uid() = owner_id);

-- RLS Policies for vehicle_bookings
CREATE POLICY "Renters can view own bookings" 
ON public.vehicle_bookings 
FOR SELECT 
USING (auth.uid() = renter_id);

CREATE POLICY "Owners can view bookings for their vehicles" 
ON public.vehicle_bookings 
FOR SELECT 
USING (auth.uid() = owner_id);

CREATE POLICY "Renters can create bookings" 
ON public.vehicle_bookings 
FOR INSERT 
WITH CHECK (auth.uid() = renter_id);

CREATE POLICY "Renters can update own bookings" 
ON public.vehicle_bookings 
FOR UPDATE 
USING (auth.uid() = renter_id);

CREATE POLICY "Owners can update bookings for their vehicles" 
ON public.vehicle_bookings 
FOR UPDATE 
USING (auth.uid() = owner_id);

-- Create trigger for updated_at
CREATE TRIGGER update_vehicles_updated_at
BEFORE UPDATE ON public.vehicles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vehicle_bookings_updated_at
BEFORE UPDATE ON public.vehicle_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for vehicle bookings
ALTER PUBLICATION supabase_realtime ADD TABLE public.vehicle_bookings;
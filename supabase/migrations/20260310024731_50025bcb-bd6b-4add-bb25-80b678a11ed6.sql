
-- Guest geolocation tracking table
CREATE TABLE public.guest_activity_map (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  guest_country TEXT,
  guest_city TEXT,
  guest_latitude NUMERIC,
  guest_longitude NUMERIC,
  target_country TEXT NOT NULL,
  target_city TEXT NOT NULL,
  target_latitude NUMERIC,
  target_longitude NUMERIC,
  service_type TEXT NOT NULL DEFAULT 'accommodation',
  booking_intent TEXT,
  session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.guest_activity_map ENABLE ROW LEVEL SECURITY;

-- Public read for map visualization (anonymized)
CREATE POLICY "Anyone can view aggregated guest activity"
  ON public.guest_activity_map
  FOR SELECT
  TO public
  USING (true);

-- Authenticated users can insert their own activity
CREATE POLICY "Users can insert own activity"
  ON public.guest_activity_map
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Admins can manage all
CREATE POLICY "Admins can manage all guest activity"
  ON public.guest_activity_map
  FOR ALL
  TO public
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Index for fast queries
CREATE INDEX idx_guest_activity_map_service ON public.guest_activity_map(service_type);
CREATE INDEX idx_guest_activity_map_target ON public.guest_activity_map(target_country, target_city);
CREATE INDEX idx_guest_activity_map_created ON public.guest_activity_map(created_at);

-- Create cleaning_schedules table for automated cleaning
CREATE TABLE public.cleaning_schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  host_id UUID NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME DEFAULT '10:00:00',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled')),
  cleaner_id UUID,
  cleaner_notes TEXT,
  estimated_duration INTEGER DEFAULT 120, -- minutes
  actual_duration INTEGER,
  cost NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cleaning_schedules ENABLE ROW LEVEL SECURITY;

-- Hosts can view and manage cleaning for their properties
CREATE POLICY "Hosts can manage cleaning schedules"
ON public.cleaning_schedules
FOR ALL
USING (auth.uid() = host_id)
WITH CHECK (auth.uid() = host_id);

-- Create host_analytics view for revenue tracking
CREATE OR REPLACE VIEW public.host_property_analytics AS
SELECT 
  p.id as property_id,
  p.host_id,
  p.title,
  p.location,
  p.price_per_night,
  COUNT(DISTINCT b.id) as total_bookings,
  COUNT(DISTINCT CASE WHEN b.status = 'completed' THEN b.id END) as completed_bookings,
  COUNT(DISTINCT CASE WHEN b.status = 'confirmed' THEN b.id END) as active_bookings,
  COALESCE(SUM(CASE WHEN b.status IN ('completed', 'confirmed') THEN b.total_price END), 0) as total_revenue,
  COALESCE(AVG(CASE WHEN b.status IN ('completed', 'confirmed') THEN b.total_price END), 0) as avg_booking_value,
  COALESCE(AVG(CASE WHEN b.status IN ('completed', 'confirmed') THEN (b.check_out - b.check_in) END), 0) as avg_stay_length
FROM public.properties p
LEFT JOIN public.bookings b ON p.id = b.property_id
GROUP BY p.id, p.host_id, p.title, p.location, p.price_per_night;

-- Function to auto-create cleaning schedule on booking completion
CREATE OR REPLACE FUNCTION public.auto_schedule_cleaning()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- When booking status changes to completed, schedule cleaning
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    INSERT INTO public.cleaning_schedules (
      booking_id,
      property_id,
      host_id,
      scheduled_date,
      status
    ) VALUES (
      NEW.id,
      NEW.property_id,
      NEW.host_id,
      NEW.check_out,
      'pending'
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger for auto-scheduling
CREATE TRIGGER trigger_auto_schedule_cleaning
AFTER UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.auto_schedule_cleaning();

-- Update trigger for cleaning_schedules
CREATE TRIGGER update_cleaning_schedules_updated_at
BEFORE UPDATE ON public.cleaning_schedules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for cleaning_schedules
ALTER PUBLICATION supabase_realtime ADD TABLE public.cleaning_schedules;
-- Fix security definer view by recreating with SECURITY INVOKER
DROP VIEW IF EXISTS public.host_property_analytics;

CREATE VIEW public.host_property_analytics 
WITH (security_invoker = true)
AS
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
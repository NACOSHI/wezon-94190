-- Fix security definer view issue by removing SECURITY DEFINER
-- This was flagged because agent_locations_public view might have security definer
-- Let's ensure it's a regular view

DROP VIEW IF EXISTS public.agent_locations_public;

-- Create a regular view without SECURITY DEFINER
CREATE VIEW public.agent_locations_public AS
SELECT 
  id,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  is_active
FROM public.agent_locations
WHERE is_active = true;

-- Grant permissions
GRANT SELECT ON public.agent_locations_public TO anon;
GRANT SELECT ON public.agent_locations_public TO authenticated;
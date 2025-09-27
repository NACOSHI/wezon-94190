-- Fix the security definer view issue
-- Remove the security definer view and replace with a standard view
DROP VIEW IF EXISTS public.agent_locations_public;

-- Create a regular view (not security definer) that only exposes non-sensitive information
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

-- The grants remain the same as they're needed for public access
GRANT SELECT ON public.agent_locations_public TO anon;
GRANT SELECT ON public.agent_locations_public TO authenticated;
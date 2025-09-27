-- Fix the security definer view issue
-- Replace the view with a simple view without SECURITY DEFINER

DROP VIEW IF EXISTS public.agent_locations_safe;

-- Create a standard view (without SECURITY DEFINER) for public access
-- This view only exposes non-sensitive agent information
CREATE VIEW public.agent_locations_safe AS
SELECT 
  id,
  agent_name,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  is_active
FROM agent_locations
WHERE is_active = true;

-- Grant access to the safe view
GRANT SELECT ON public.agent_locations_safe TO anon;
GRANT SELECT ON public.agent_locations_safe TO authenticated;
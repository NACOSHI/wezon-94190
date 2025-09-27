-- Fix the security definer view issue by recreating the view with explicit SECURITY INVOKER
-- This ensures the view respects the RLS policies of the querying user, not the view creator

-- Drop the existing view
DROP VIEW IF EXISTS public.agent_locations_safe;

-- Recreate the view with explicit security_invoker=on
-- This view only exposes non-sensitive agent location data
CREATE VIEW public.agent_locations_safe 
WITH (security_invoker=on) AS
SELECT 
  id,
  agent_name,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  is_active
FROM public.agent_locations
WHERE is_active = true;

-- Grant appropriate permissions to the view
GRANT SELECT ON public.agent_locations_safe TO anon, authenticated;

-- Add comment explaining the security approach
COMMENT ON VIEW public.agent_locations_safe IS 'Public view of agent locations without sensitive contact information. Uses SECURITY INVOKER to respect RLS policies of the querying user.';
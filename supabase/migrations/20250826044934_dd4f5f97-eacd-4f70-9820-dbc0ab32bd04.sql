-- Fix the agent_locations_safe view to use SECURITY INVOKER
-- This addresses the Security Definer View linter warning

DROP VIEW IF EXISTS public.agent_locations_safe;

-- Create the view with SECURITY INVOKER to respect RLS policies
CREATE VIEW public.agent_locations_safe 
WITH (security_invoker=on)
AS SELECT 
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

-- Grant access to authenticated and anonymous users
GRANT SELECT ON public.agent_locations_safe TO anon, authenticated;
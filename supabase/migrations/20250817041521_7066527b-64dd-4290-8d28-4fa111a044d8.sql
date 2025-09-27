-- Fix security definer view by using SECURITY INVOKER
-- This ensures the view respects RLS policies of the querying user

DROP VIEW IF EXISTS public.agent_locations_public CASCADE;

-- Create the view with SECURITY INVOKER to respect RLS
CREATE VIEW public.agent_locations_public 
WITH (security_invoker=on)
AS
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
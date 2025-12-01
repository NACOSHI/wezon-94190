-- Fix the existing public_agent_locations view to use security invoker
DROP VIEW IF EXISTS public.public_agent_locations;

CREATE VIEW public.public_agent_locations 
WITH (security_invoker = true)
AS
SELECT 
  id,
  agent_id,
  location_name,
  address,
  city,
  latitude,
  longitude,
  is_active,
  created_at,
  updated_at
FROM public.agent_locations
WHERE is_active = true;
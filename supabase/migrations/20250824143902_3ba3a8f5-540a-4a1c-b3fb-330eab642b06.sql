-- Fix the security definer view issue
-- Replace the problematic view with a standard view

-- Drop the existing problematic view
DROP VIEW IF EXISTS public.agent_locations_safe;

-- Create a new standard view (without SECURITY DEFINER)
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

-- The view will now inherit RLS from the base table
-- No need for explicit GRANT statements as the base table policies will handle access
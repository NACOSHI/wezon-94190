-- Fix security vulnerability: Restrict access to agent contact information
-- First check existing policies and fix them

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Public can view active agents through view" ON agent_locations;
DROP POLICY IF EXISTS "Authenticated users can view basic agent info" ON agent_locations;
DROP POLICY IF EXISTS "Authenticated users can view agent details" ON agent_locations;

-- Create a more restrictive policy that requires authentication
-- This prevents competitor scraping of agent contact information
CREATE POLICY "Authenticated users can view agent locations" 
ON agent_locations 
FOR SELECT 
USING (
  is_active = true AND auth.uid() IS NOT NULL
);

-- Create a separate secure view for public access without sensitive contact data
DROP VIEW IF EXISTS public.agent_locations_safe;
CREATE VIEW public.agent_locations_safe AS
SELECT 
  id,
  agent_name,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  is_active,
  commission_rate
FROM agent_locations
WHERE is_active = true;

-- Grant access to the safe view
GRANT SELECT ON public.agent_locations_safe TO anon;
GRANT SELECT ON public.agent_locations_safe TO authenticated;
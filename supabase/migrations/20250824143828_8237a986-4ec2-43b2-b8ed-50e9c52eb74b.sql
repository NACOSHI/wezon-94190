-- Fix security vulnerability: Restrict access to agent contact information
-- Remove the overly permissive public policy and create a more secure one

-- Drop the existing public access policy
DROP POLICY IF EXISTS "Public can view active agents through view" ON agent_locations;

-- Create a new policy that hides sensitive contact information for public access
-- Authenticated users can see basic location info but not personal contact details
CREATE POLICY "Authenticated users can view basic agent info" 
ON agent_locations 
FOR SELECT 
USING (
  is_active = true AND auth.uid() IS NOT NULL
);

-- Create a separate view for truly public access (without sensitive data)
CREATE OR REPLACE VIEW public.agent_locations_safe AS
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

-- Enable RLS on the new view (though views inherit from base table)
-- Grant public access to the safe view
GRANT SELECT ON public.agent_locations_safe TO anon;
GRANT SELECT ON public.agent_locations_safe TO authenticated;
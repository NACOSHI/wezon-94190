-- Check the specific linter issue and fix any remaining security definer views
-- The linter specifically flags views with SECURITY DEFINER, not functions

-- Let's check if agent_locations_public view is properly recreated
DROP VIEW IF EXISTS public.agent_locations_public CASCADE;

-- Recreate the view without any security definer properties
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

-- Ensure proper permissions are granted
GRANT SELECT ON public.agent_locations_public TO anon;
GRANT SELECT ON public.agent_locations_public TO authenticated;

-- Also ensure the underlying table has proper RLS
-- The agent_locations table should have RLS enabled and proper policies
ALTER TABLE public.agent_locations ENABLE ROW LEVEL SECURITY;

-- Check if policies exist and are correct
-- Policy for authenticated users to view agent details
CREATE POLICY IF NOT EXISTS "Authenticated users can view agent details" 
ON public.agent_locations 
FOR SELECT 
TO authenticated
USING (is_active = true);

-- Policy for public access through the view (this allows the view to work)
CREATE POLICY IF NOT EXISTS "Public can view active agents through view"
ON public.agent_locations
FOR SELECT
TO anon
USING (is_active = true);
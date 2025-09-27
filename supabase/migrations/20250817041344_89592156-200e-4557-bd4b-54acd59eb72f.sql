-- Fix the security definer view issue properly
-- Drop and recreate the view without security definer

DROP VIEW IF EXISTS public.agent_locations_public CASCADE;

-- Recreate the view as a standard view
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

-- Grant proper permissions
GRANT SELECT ON public.agent_locations_public TO anon;
GRANT SELECT ON public.agent_locations_public TO authenticated;

-- Ensure RLS is enabled on the base table
ALTER TABLE public.agent_locations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Authenticated users can view agent details" ON public.agent_locations;
DROP POLICY IF EXISTS "Public can view active agents through view" ON public.agent_locations;

-- Create policies with correct syntax
CREATE POLICY "Authenticated users can view agent details" 
ON public.agent_locations 
FOR SELECT 
TO authenticated
USING (is_active = true);

CREATE POLICY "Public can view active agents through view"
ON public.agent_locations
FOR SELECT
TO anon
USING (is_active = true);
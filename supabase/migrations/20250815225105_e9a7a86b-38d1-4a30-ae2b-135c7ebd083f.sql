-- Fix agent_locations security vulnerability
-- 1. Remove the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Anyone can view active agents" ON public.agent_locations;

-- 2. Create a public view that only exposes non-sensitive information
CREATE OR REPLACE VIEW public.agent_locations_public AS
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

-- 3. Grant SELECT permission on the view to public
GRANT SELECT ON public.agent_locations_public TO anon;
GRANT SELECT ON public.agent_locations_public TO authenticated;

-- 4. Create a function for authenticated users to get agent contact info
CREATE OR REPLACE FUNCTION public.get_agent_contact_info(agent_id uuid)
RETURNS TABLE(
  agent_name text,
  phone_number text,
  email text,
  address text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  -- Only return contact info if user is authenticated
  SELECT 
    a.agent_name,
    a.phone_number,
    a.email,
    a.address
  FROM agent_locations a
  WHERE a.id = agent_id
    AND a.is_active = true
    AND auth.uid() IS NOT NULL; -- Require authentication
$$;

-- 5. Grant execute permission on the function to authenticated users
GRANT EXECUTE ON FUNCTION public.get_agent_contact_info(uuid) TO authenticated;

-- 6. Create a new restricted policy for authenticated users only
CREATE POLICY "Authenticated users can view agent details" 
ON public.agent_locations 
FOR SELECT 
USING (
  is_active = true 
  AND auth.uid() IS NOT NULL -- Only for authenticated users
);
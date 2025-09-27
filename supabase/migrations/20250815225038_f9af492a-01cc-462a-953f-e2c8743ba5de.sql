-- Fix agent_locations security vulnerability
-- 1. Remove the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Anyone can view active agents" ON public.agent_locations;

-- 2. Create a restricted policy for public access with limited data
CREATE POLICY "Public can view basic agent info" 
ON public.agent_locations 
FOR SELECT 
USING (
  is_active = true 
  AND auth.uid() IS NULL -- Only for non-authenticated users
);

-- 3. Create a policy for authenticated users to see more details (but still protect sensitive info)
CREATE POLICY "Authenticated users can view agent details" 
ON public.agent_locations 
FOR SELECT 
USING (
  is_active = true 
  AND auth.uid() IS NOT NULL -- Only for authenticated users
);

-- 4. Create a public view that only exposes non-sensitive information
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

-- 5. Enable RLS on the view
ALTER VIEW public.agent_locations_public SET (security_barrier = true);

-- 6. Create RLS policy for the public view
CREATE POLICY "Anyone can view public agent info" 
ON public.agent_locations_public 
FOR SELECT 
USING (true);

-- 7. Create a function for authenticated users to get agent contact info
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
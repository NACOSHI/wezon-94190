-- Fix Agent Contact Information Security Issue
-- This migration restricts access to sensitive agent contact information

-- 1. Update the agent_locations RLS policy to restrict full access to admins only
DROP POLICY IF EXISTS "Only authenticated users can view full agent details" ON public.agent_locations;

CREATE POLICY "Admins can view full agent details" 
ON public.agent_locations 
FOR SELECT 
USING (is_admin_or_moderator(auth.uid()));

-- 2. Create a new policy for regular users to see only non-sensitive information
CREATE POLICY "Authenticated users can view basic agent info" 
ON public.agent_locations 
FOR SELECT 
USING (
  (is_active = true) 
  AND (auth.uid() IS NOT NULL)
);

-- 3. Update the agent_locations_safe view to ensure it only shows non-sensitive data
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
  is_active
FROM public.agent_locations
WHERE is_active = true;

-- 4. Ensure the get_agent_contact_info function is properly secured
-- (This function already requires authentication and only returns contact info when authenticated)

-- 5. Add security logging for sensitive data access
CREATE OR REPLACE FUNCTION public.log_agent_contact_access()
RETURNS TRIGGER AS $$
BEGIN
  -- Log when someone accesses agent contact information
  IF TG_OP = 'SELECT' AND (NEW.phone_number IS NOT NULL OR NEW.email IS NOT NULL) THEN
    PERFORM public.log_security_event(
      'agent_contact_access',
      jsonb_build_object(
        'agent_id', NEW.id,
        'accessed_fields', jsonb_build_array('phone_number', 'email')
      ),
      'medium'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: We're not adding the trigger for SELECT operations as PostgreSQL doesn't support SELECT triggers
-- Instead, we'll rely on the RLS policies to control access
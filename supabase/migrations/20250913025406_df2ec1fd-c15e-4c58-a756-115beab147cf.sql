-- Fix Security Issues from Previous Migration

-- 1. Fix the view security definer issue by recreating without SECURITY DEFINER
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

-- 2. Fix function search_path issues
CREATE OR REPLACE FUNCTION public.log_agent_contact_access()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;

-- 3. Fix other functions missing search_path
CREATE OR REPLACE FUNCTION public.get_agent_contact_info(agent_id uuid)
RETURNS TABLE(agent_name text, phone_number text, email text, address text)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only return contact info if user is authenticated and is admin/moderator
  SELECT 
    a.agent_name,
    a.phone_number,
    a.email,
    a.address
  FROM agent_locations a
  WHERE a.id = agent_id
    AND a.is_active = true
    AND auth.uid() IS NOT NULL
    AND is_admin_or_moderator(auth.uid()); -- Restrict to admin/moderator only
$$;
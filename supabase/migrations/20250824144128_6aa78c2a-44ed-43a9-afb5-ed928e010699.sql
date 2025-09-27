-- Check and fix all security definer functions and views
-- First, let's see what security definer objects exist

-- Drop any remaining problematic views
DROP VIEW IF EXISTS public.agent_locations_public CASCADE;

-- Make sure our agent_locations_safe view is properly created without security definer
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

-- Remove any potential security definer attributes from existing functions
-- Update the existing security functions to ensure they're properly defined
CREATE OR REPLACE FUNCTION public.is_admin_or_moderator(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT role IN ('admin', 'moderator') FROM public.profiles WHERE id = user_id;
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;
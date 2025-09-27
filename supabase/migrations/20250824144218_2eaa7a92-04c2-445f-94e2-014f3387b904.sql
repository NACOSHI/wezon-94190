-- Final fix for security definer view issue
-- Query all views and functions with security definer and fix them

-- First, let's identify and drop any views that might have SECURITY DEFINER
-- Check all views in the public schema
DO $$
DECLARE
    view_record RECORD;
BEGIN
    -- Drop the problematic view if it exists
    FOR view_record IN 
        SELECT viewname 
        FROM pg_views 
        WHERE schemaname = 'public' 
        AND viewname LIKE '%agent_locations%'
    LOOP
        EXECUTE 'DROP VIEW IF EXISTS public.' || view_record.viewname || ' CASCADE';
    END LOOP;
END $$;

-- Recreate the agent locations safe view without any security definer properties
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

-- Grant appropriate permissions
GRANT SELECT ON public.agent_locations_safe TO anon;
GRANT SELECT ON public.agent_locations_safe TO authenticated;
-- Drop the existing function first due to return type change
DROP FUNCTION IF EXISTS public.get_agent_contact_info(uuid);

-- Recreate the secure function to get agent contact info with audit logging
CREATE OR REPLACE FUNCTION public.get_agent_contact_info(agent_location_id uuid)
RETURNS TABLE(
  location_name text,
  phone_number text,
  email text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Get the current user
  v_user_id := auth.uid();
  
  -- Require authentication
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to access agent contact information';
  END IF;
  
  -- Log the access for security auditing
  INSERT INTO security_audit_logs (
    user_id,
    event_type,
    event_category,
    action,
    resource_type,
    resource_id,
    status,
    risk_level,
    details
  ) VALUES (
    v_user_id,
    'data_access',
    'pii_access',
    'view_agent_contact',
    'agent_locations',
    agent_location_id::text,
    'success',
    'low',
    jsonb_build_object(
      'accessed_at', now(),
      'agent_location_id', agent_location_id
    )
  );
  
  -- Return the contact info for the specific agent
  RETURN QUERY
  SELECT 
    al.location_name,
    al.phone_number,
    al.email
  FROM public.agent_locations al
  WHERE al.id = agent_location_id 
    AND al.is_active = true;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_agent_contact_info(uuid) TO authenticated;
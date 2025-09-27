-- Phase 1: Critical Security Fixes for Agent and Customer Data Protection

-- 1. Create a safe public view for agent locations (no sensitive contact info)
CREATE OR REPLACE VIEW public.agent_locations_public AS
SELECT 
  id,
  agent_name,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  is_active,
  created_at,
  updated_at
FROM public.agent_locations
WHERE is_active = true;

-- 2. Update RLS policy for agent_locations to require authentication for sensitive data
DROP POLICY IF EXISTS "Authenticated users can view agent locations" ON public.agent_locations;

CREATE POLICY "Only authenticated users can view full agent details"
ON public.agent_locations
FOR SELECT
TO authenticated
USING (is_active = true AND auth.uid() IS NOT NULL);

-- 3. Create RLS policy for the public view (no auth required for basic info)
ALTER VIEW public.agent_locations_public SET (security_invoker = true);

-- 4. Enhance customer data protection in agent_bookings
-- Add trigger to log customer data access
CREATE OR REPLACE FUNCTION public.log_customer_data_access()
RETURNS TRIGGER AS $$
BEGIN
  -- Log when sensitive customer data is accessed via UPDATE or DELETE
  PERFORM public.log_security_event(
    'customer_data_access',
    jsonb_build_object(
      'booking_id', COALESCE(NEW.id, OLD.id),
      'agent_id', COALESCE(NEW.agent_id, OLD.agent_id),
      'operation', TG_OP,
      'customer_phone_accessed', true
    ),
    'high'
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- Create trigger for customer data access logging
DROP TRIGGER IF EXISTS trigger_log_customer_data_access ON public.agent_bookings;
CREATE TRIGGER trigger_log_customer_data_access
  AFTER UPDATE OR DELETE ON public.agent_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.log_customer_data_access();

-- 5. Add stricter RLS policy for agent bookings - only allow agents to see their own bookings
DROP POLICY IF EXISTS "Restricted access to customer data" ON public.agent_bookings;

CREATE POLICY "Agents can only access their own bookings"
ON public.agent_bookings
FOR SELECT
TO authenticated
USING (
  agent_id = auth.uid() OR 
  is_admin_or_moderator(auth.uid())
);

-- 6. Enhance real-time security by adding indexes for better performance on filtered queries
CREATE INDEX IF NOT EXISTS idx_agent_locations_active_auth 
ON public.agent_locations (is_active, id) 
WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_agent_bookings_agent_security 
ON public.agent_bookings (agent_id, created_at);

CREATE INDEX IF NOT EXISTS idx_conversations_participants_security 
ON public.conversations USING GIN (participant_ids);

-- 7. Add function to mask customer phone numbers for non-admin users
CREATE OR REPLACE FUNCTION public.mask_customer_phone(phone_number text, user_role text DEFAULT 'user')
RETURNS text AS $$
BEGIN
  -- Only show full phone for admins and moderators
  IF user_role IN ('admin', 'moderator') THEN
    RETURN phone_number;
  ELSE
    -- Mask middle digits: +228 XX XX XX 45
    RETURN regexp_replace(phone_number, '(\+?\d{3})\s?(\d{2})\s?(\d{2})\s?(\d{2})', '\1 XX XX XX');
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
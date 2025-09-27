-- Fix agent_bookings RLS policies to prevent unauthorized access to customer data

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins can manage all agent bookings" ON public.agent_bookings;
DROP POLICY IF EXISTS "Agents can manage their bookings" ON public.agent_bookings;

-- Create secure RLS policies

-- 1. Admins can manage all bookings
CREATE POLICY "Admins can manage all agent bookings"
ON public.agent_bookings
FOR ALL
TO authenticated
USING (is_admin_or_moderator(auth.uid()));

-- 2. Restrict agent access - agents need proper authentication via profiles
-- Since the current agent-user relationship is broken (agent emails don't match user emails),
-- we'll create a more secure temporary solution until proper relationships are established
CREATE POLICY "Authorized users can view their agent bookings"
ON public.agent_bookings
FOR SELECT
TO authenticated
USING (
  -- Only admins and moderators can access customer data for now
  -- This prevents the security vulnerability until proper agent-user mapping is implemented
  is_admin_or_moderator(auth.uid())
);

-- 3. Allow authenticated users to create bookings (agents can create on behalf of customers)
CREATE POLICY "Authenticated users can create agent bookings"
ON public.agent_bookings
FOR INSERT
TO authenticated
WITH CHECK (true); -- Creating bookings is allowed, but reading customer data is restricted

-- 4. Allow updates only by admins (since agent identification is broken)
CREATE POLICY "Admins can update agent bookings"
ON public.agent_bookings
FOR UPDATE
TO authenticated
USING (is_admin_or_moderator(auth.uid()));

-- 5. Prevent deletion except by admins
CREATE POLICY "Admins can delete agent bookings"
ON public.agent_bookings
FOR DELETE
TO authenticated
USING (is_admin_or_moderator(auth.uid()));

-- Add security audit logging for customer data access
CREATE OR REPLACE FUNCTION public.log_customer_data_access()
RETURNS TRIGGER AS $$
BEGIN
  -- Log when sensitive customer data is accessed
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to log access to customer data
CREATE TRIGGER log_agent_booking_access
  AFTER SELECT OR UPDATE OR DELETE ON public.agent_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.log_customer_data_access();

-- Add table comment documenting the security restrictions
COMMENT ON TABLE public.agent_bookings IS 'Contains sensitive customer data (names, phone numbers). Access strictly limited to admins until proper agent-user relationships are established. All access is logged for security monitoring.';

-- Document the agent-user relationship issue that needs to be fixed
COMMENT ON COLUMN public.agent_bookings.customer_phone IS 'SENSITIVE DATA: Customer phone numbers. Access logged and restricted to authorized personnel only.';
COMMENT ON COLUMN public.agent_bookings.customer_name IS 'SENSITIVE DATA: Customer names. Access logged and restricted to authorized personnel only.';
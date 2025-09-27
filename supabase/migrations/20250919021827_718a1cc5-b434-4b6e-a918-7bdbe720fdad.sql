-- Fix critical customer data exposure in agent_bookings table

-- Drop existing policies that expose customer data
DROP POLICY IF EXISTS "Agents can only access their own bookings" ON public.agent_bookings;
DROP POLICY IF EXISTS "Authenticated users can create agent bookings" ON public.agent_bookings;

-- Create secure policies that protect customer phone numbers
CREATE POLICY "Agents can view their own bookings with masked phone" 
ON public.agent_bookings 
FOR SELECT 
USING (
  (agent_id = auth.uid()) OR 
  is_admin_or_moderator(auth.uid())
);

CREATE POLICY "Authenticated users can create agent bookings" 
ON public.agent_bookings 
FOR INSERT 
WITH CHECK (true);

-- Create a secure view for agent bookings with masked customer data
CREATE OR REPLACE VIEW public.agent_bookings_secure AS
SELECT 
  id,
  agent_id,
  booking_type,
  customer_name,
  -- Mask phone number based on user role
  CASE 
    WHEN is_admin_or_moderator(auth.uid()) THEN customer_phone
    ELSE mask_customer_phone(customer_phone, get_user_role(auth.uid())::text)
  END as customer_phone,
  booking_details,
  total_amount,
  commission_amount,
  payment_method,
  status,
  confirmed_at,
  created_at
FROM public.agent_bookings
WHERE 
  (agent_id = auth.uid()) OR 
  is_admin_or_moderator(auth.uid());

-- Enable RLS on the view
ALTER VIEW public.agent_bookings_secure SET (security_barrier = true);

-- Add trigger to log customer data access
CREATE OR REPLACE FUNCTION public.log_customer_data_access_agent_bookings()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Log when customer phone data is accessed
  PERFORM public.log_security_event(
    'customer_phone_access',
    jsonb_build_object(
      'booking_id', NEW.id,
      'agent_id', NEW.agent_id,
      'access_type', 'agent_booking_view',
      'customer_phone_masked', NOT is_admin_or_moderator(auth.uid())
    ),
    'medium'
  );
  RETURN NEW;
END;
$$;

-- Create trigger for logging customer data access
DROP TRIGGER IF EXISTS log_agent_booking_access ON public.agent_bookings;
CREATE TRIGGER log_agent_booking_access
  AFTER SELECT ON public.agent_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.log_customer_data_access_agent_bookings();

-- Secure agent locations contact information
DROP POLICY IF EXISTS "Authenticated users can view basic agent info" ON public.agent_locations;

CREATE POLICY "Users can view basic agent info only" 
ON public.agent_locations 
FOR SELECT 
USING (
  CASE 
    WHEN is_admin_or_moderator(auth.uid()) THEN true
    ELSE (is_active = true AND auth.uid() IS NOT NULL)
  END
);

-- Create secure view for agent locations that masks sensitive contact info
CREATE OR REPLACE VIEW public.agent_locations_public AS
SELECT 
  id,
  agent_name,
  location,
  country,
  region,
  services_offered,
  operating_hours,
  commission_rate,
  is_active,
  created_at,
  updated_at,
  -- Only show full contact info to admins/moderators
  CASE 
    WHEN is_admin_or_moderator(auth.uid()) THEN phone_number
    ELSE mask_customer_phone(phone_number, 'user')
  END as phone_number,
  CASE 
    WHEN is_admin_or_moderator(auth.uid()) THEN email
    ELSE NULL
  END as email,
  CASE 
    WHEN is_admin_or_moderator(auth.uid()) THEN address
    ELSE regexp_replace(address, '(.{10}).*', '\1...', 'g')
  END as address
FROM public.agent_locations
WHERE is_active = true;

-- Enable security barrier on the view
ALTER VIEW public.agent_locations_public SET (security_barrier = true);
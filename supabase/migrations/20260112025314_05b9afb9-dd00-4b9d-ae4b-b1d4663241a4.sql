-- ===========================================
-- SECURITY HARDENING: Emergency Contacts Encryption & Access Control
-- ===========================================

-- Add encryption column for sensitive data (phone numbers)
ALTER TABLE public.emergency_contacts 
ADD COLUMN IF NOT EXISTS phone_number_encrypted BYTEA,
ADD COLUMN IF NOT EXISTS encryption_key_id TEXT,
ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS access_count INTEGER DEFAULT 0;

-- Create access logging for emergency contacts
CREATE TABLE IF NOT EXISTS public.emergency_contact_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emergency_contact_id UUID REFERENCES public.emergency_contacts(id) ON DELETE CASCADE NOT NULL,
  accessed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  access_type TEXT NOT NULL CHECK (access_type IN ('view', 'emergency_alert', 'admin_review')),
  access_reason TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.emergency_contact_access_logs ENABLE ROW LEVEL SECURITY;

-- Only admins and the owner can view access logs
CREATE POLICY "Users can view own contact access logs"
ON public.emergency_contact_access_logs FOR SELECT
USING (
  auth.uid() IS NOT NULL AND (
    accessed_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.emergency_contacts ec
      WHERE ec.id = emergency_contact_id AND ec.user_id = auth.uid()
    ) OR
    public.has_role(auth.uid(), 'admin')
  )
);

-- Service role can insert logs
CREATE POLICY "Service can insert access logs"
ON public.emergency_contact_access_logs FOR INSERT
WITH CHECK (true);

-- ===========================================
-- SECURITY HARDENING: Profiles Table - Remove phone_number from booking access
-- ===========================================

-- Drop existing booking-related SELECT policies that expose phone_number
DROP POLICY IF EXISTS "Guests can view host profiles for bookings" ON public.profiles;
DROP POLICY IF EXISTS "Hosts can view guest profiles for bookings" ON public.profiles;

-- Create a view for booking-related profile access WITHOUT sensitive data
CREATE OR REPLACE VIEW public.booking_profiles AS
SELECT 
  id,
  full_name,
  avatar_url,
  id_verified,
  verification_level,
  created_at
FROM public.profiles;

-- Set security invoker so RLS applies
ALTER VIEW public.booking_profiles SET (security_invoker = on);

-- Create secure function to get phone number only for confirmed bookings
CREATE OR REPLACE FUNCTION public.get_booking_contact_phone(p_booking_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT;
  v_caller_id UUID;
  v_is_host BOOLEAN;
  v_is_guest BOOLEAN;
  v_target_user_id UUID;
BEGIN
  v_caller_id := auth.uid();
  
  IF v_caller_id IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- Check if caller is the host of this booking
  SELECT EXISTS(
    SELECT 1 FROM bookings b
    WHERE b.id = p_booking_id 
    AND b.host_id = v_caller_id 
    AND b.status IN ('confirmed', 'completed')
  ) INTO v_is_host;
  
  -- Check if caller is the guest of this booking
  SELECT EXISTS(
    SELECT 1 FROM bookings b
    WHERE b.id = p_booking_id 
    AND b.guest_id = v_caller_id 
    AND b.status IN ('confirmed', 'completed')
  ) INTO v_is_guest;
  
  IF NOT v_is_host AND NOT v_is_guest THEN
    RETURN NULL;
  END IF;
  
  -- Get the other party's phone number
  IF v_is_host THEN
    SELECT p.phone_number, b.guest_id INTO v_phone, v_target_user_id
    FROM bookings b
    JOIN profiles p ON p.id = b.guest_id
    WHERE b.id = p_booking_id;
  ELSE
    SELECT p.phone_number, b.host_id INTO v_phone, v_target_user_id
    FROM bookings b
    JOIN profiles p ON p.id = b.host_id
    WHERE b.id = p_booking_id;
  END IF;
  
  -- Log the access
  INSERT INTO security_audit_logs (action, event_type, event_category, resource_type, resource_id, user_id, risk_level, status, details)
  VALUES (
    'phone_number_access',
    'data_access',
    'privacy',
    'profile',
    v_target_user_id::TEXT,
    v_caller_id,
    'medium',
    'success',
    jsonb_build_object('booking_id', p_booking_id, 'access_type', CASE WHEN v_is_host THEN 'host_viewing_guest' ELSE 'guest_viewing_host' END)
  );
  
  RETURN v_phone;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.get_booking_contact_phone(UUID) TO authenticated;

-- ===========================================
-- SECURITY HARDENING: ID Verifications - Add signed URL support
-- ===========================================

-- Add column to store file path instead of public URL
ALTER TABLE public.id_verifications 
ADD COLUMN IF NOT EXISTS document_path TEXT,
ADD COLUMN IF NOT EXISTS url_expires_at TIMESTAMPTZ;

-- Create function to generate signed URLs for admin access
CREATE OR REPLACE FUNCTION public.get_id_document_signed_url(p_verification_id UUID)
RETURNS TABLE(signed_url TEXT, expires_at TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id UUID;
  v_is_admin BOOLEAN;
  v_is_owner BOOLEAN;
  v_document_path TEXT;
BEGIN
  v_caller_id := auth.uid();
  
  IF v_caller_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Check if caller is admin
  SELECT public.has_role(v_caller_id, 'admin') INTO v_is_admin;
  
  -- Check if caller owns this verification
  SELECT EXISTS(
    SELECT 1 FROM id_verifications iv
    WHERE iv.id = p_verification_id AND iv.user_id = v_caller_id
  ) INTO v_is_owner;
  
  IF NOT v_is_admin AND NOT v_is_owner THEN
    RETURN;
  END IF;
  
  -- Get the document path
  SELECT iv.document_path INTO v_document_path
  FROM id_verifications iv
  WHERE iv.id = p_verification_id;
  
  IF v_document_path IS NULL THEN
    RETURN;
  END IF;
  
  -- Log the access
  INSERT INTO security_audit_logs (action, event_type, event_category, resource_type, resource_id, user_id, risk_level, status, details)
  VALUES (
    'id_document_access',
    'data_access',
    'privacy',
    'id_verification',
    p_verification_id::TEXT,
    v_caller_id,
    'high',
    'success',
    jsonb_build_object('is_admin', v_is_admin, 'document_path', v_document_path)
  );
  
  -- Return path and expiry (actual signed URL generation happens in edge function)
  RETURN QUERY SELECT v_document_path, (now() + interval '1 hour')::TIMESTAMPTZ;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_id_document_signed_url(UUID) TO authenticated;
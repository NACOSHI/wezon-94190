-- 1. Create property_verifications table for agent in-person verification
CREATE TABLE IF NOT EXISTS public.property_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agent_location_id uuid REFERENCES public.agent_locations(id),
  verification_type text NOT NULL DEFAULT 'in_person',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'in_progress', 'verified', 'rejected', 'expired')),
  scheduled_date timestamptz,
  verified_at timestamptz,
  photos jsonb DEFAULT '[]',
  notes text,
  checklist jsonb DEFAULT '{
    "exterior_matches_photos": null,
    "interior_matches_photos": null,
    "amenities_verified": null,
    "safety_equipment_present": null,
    "cleanliness_acceptable": null,
    "location_accurate": null,
    "host_present": null
  }',
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.property_verifications ENABLE ROW LEVEL SECURITY;

-- Policies for property_verifications
CREATE POLICY "Agents can view their verifications" 
ON public.property_verifications 
FOR SELECT 
USING (agent_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Agents can update their verifications" 
ON public.property_verifications 
FOR UPDATE 
USING (agent_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Agents can insert verifications" 
ON public.property_verifications 
FOR INSERT 
WITH CHECK (public.has_role(auth.uid(), 'agent') OR public.has_role(auth.uid(), 'admin'));

-- 2. Create sms_notifications table to track all SMS sent
CREATE TABLE IF NOT EXISTS public.sms_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_number text NOT NULL,
  message_type text NOT NULL CHECK (message_type IN ('booking_confirmation', 'payment_alert', 'check_in_reminder', 'check_out_reminder', 'host_response', 'emergency', 'promotion', 'verification')),
  message_content text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
  provider text DEFAULT 'default',
  external_id text,
  error_message text,
  sent_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.sms_notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own SMS history
CREATE POLICY "Users can view their SMS notifications" 
ON public.sms_notifications 
FOR SELECT 
USING (user_id = auth.uid());

-- Authenticated users can insert SMS records
CREATE POLICY "Authenticated users can insert SMS" 
ON public.sms_notifications 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- 3. Create user_notification_preferences table
CREATE TABLE IF NOT EXISTS public.user_notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  sms_enabled boolean DEFAULT true,
  sms_booking_confirmations boolean DEFAULT true,
  sms_payment_alerts boolean DEFAULT true,
  sms_check_in_reminders boolean DEFAULT true,
  sms_promotions boolean DEFAULT false,
  preferred_sms_language text DEFAULT 'fr' CHECK (preferred_sms_language IN ('fr', 'en', 'ewe', 'kabye')),
  email_enabled boolean DEFAULT true,
  push_enabled boolean DEFAULT true,
  quiet_hours_start time,
  quiet_hours_end time,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Users can manage their own preferences
CREATE POLICY "Users can view their notification preferences" 
ON public.user_notification_preferences 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can update their notification preferences" 
ON public.user_notification_preferences 
FOR UPDATE 
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their notification preferences" 
ON public.user_notification_preferences 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

-- Add trigger for updated_at
CREATE TRIGGER update_property_verifications_updated_at
  BEFORE UPDATE ON public.property_verifications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_notification_preferences_updated_at
  BEFORE UPDATE ON public.user_notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for faster queries
CREATE INDEX idx_property_verifications_property ON public.property_verifications(property_id);
CREATE INDEX idx_property_verifications_agent ON public.property_verifications(agent_id);
CREATE INDEX idx_property_verifications_status ON public.property_verifications(status);
CREATE INDEX idx_sms_notifications_user ON public.sms_notifications(user_id);
CREATE INDEX idx_sms_notifications_status ON public.sms_notifications(status);
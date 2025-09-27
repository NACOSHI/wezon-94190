-- Create ID verification table
CREATE TABLE public.id_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  document_type TEXT NOT NULL CHECK (document_type IN ('national_id', 'electoral_card', 'passport')),
  document_url TEXT NOT NULL,
  extracted_data JSONB DEFAULT '{}',
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create emergency contacts table
CREATE TABLE public.emergency_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  contact_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  relationship TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create emergency alerts table
CREATE TABLE public.emergency_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  alert_type TEXT NOT NULL DEFAULT 'sos',
  location_data JSONB,
  booking_id UUID,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'false_alarm')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.id_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for id_verifications
CREATE POLICY "Users can manage their own ID verifications" 
ON public.id_verifications 
FOR ALL 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all ID verifications" 
ON public.id_verifications 
FOR ALL 
USING (is_admin_or_moderator(auth.uid()));

-- RLS Policies for emergency_contacts
CREATE POLICY "Users can manage their own emergency contacts" 
ON public.emergency_contacts 
FOR ALL 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- RLS Policies for emergency_alerts
CREATE POLICY "Users can create their own emergency alerts" 
ON public.emergency_alerts 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own emergency alerts" 
ON public.emergency_alerts 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all emergency alerts" 
ON public.emergency_alerts 
FOR ALL 
USING (is_admin_or_moderator(auth.uid()));

-- Add verification fields to profiles
ALTER TABLE public.profiles 
ADD COLUMN id_verified BOOLEAN DEFAULT false,
ADD COLUMN verification_level TEXT DEFAULT 'basic' CHECK (verification_level IN ('basic', 'id_verified', 'enhanced'));

-- Create triggers for updated_at
CREATE TRIGGER update_id_verifications_updated_at
BEFORE UPDATE ON public.id_verifications
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_emergency_contacts_updated_at
BEFORE UPDATE ON public.emergency_contacts
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();
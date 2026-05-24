-- Create diaspora_bookings table for special diaspora features
CREATE TABLE public.diaspora_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  booker_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  booker_country TEXT NOT NULL,
  booker_currency TEXT NOT NULL DEFAULT 'EUR',
  local_currency TEXT NOT NULL DEFAULT 'XOF',
  exchange_rate DECIMAL(10, 4) NOT NULL,
  amount_paid_international DECIMAL(12, 2) NOT NULL,
  amount_local DECIMAL(12, 2) NOT NULL,
  is_gift_booking BOOLEAN DEFAULT false,
  gift_message TEXT,
  gift_occasion TEXT,
  agent_escort_requested BOOLEAN DEFAULT false,
  agent_escort_confirmed BOOLEAN DEFAULT false,
  agent_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create family_contacts table for relatives receiving SMS notifications
CREATE TABLE public.family_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  relationship TEXT NOT NULL,
  preferred_language TEXT DEFAULT 'fr',
  is_primary BOOLEAN DEFAULT false,
  can_receive_sms BOOLEAN DEFAULT true,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create diaspora_notifications table for tracking SMS to family
CREATE TABLE public.diaspora_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  diaspora_booking_id UUID REFERENCES public.diaspora_bookings(id) ON DELETE CASCADE,
  family_contact_id UUID REFERENCES public.family_contacts(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  message_content TEXT NOT NULL,
  language TEXT DEFAULT 'fr',
  status TEXT DEFAULT 'pending',
  sent_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.diaspora_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diaspora_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for diaspora_bookings
CREATE POLICY "Users can view their own diaspora bookings"
  ON public.diaspora_bookings FOR SELECT
  USING (auth.uid() = booker_id);

CREATE POLICY "Users can create diaspora bookings"
  ON public.diaspora_bookings FOR INSERT
  WITH CHECK (auth.uid() = booker_id);

CREATE POLICY "Users can update their own diaspora bookings"
  ON public.diaspora_bookings FOR UPDATE
  USING (auth.uid() = booker_id);

-- RLS Policies for family_contacts
CREATE POLICY "Users can view their own family contacts"
  ON public.family_contacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create family contacts"
  ON public.family_contacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own family contacts"
  ON public.family_contacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own family contacts"
  ON public.family_contacts FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for diaspora_notifications
CREATE POLICY "Users can view notifications for their bookings"
  ON public.diaspora_notifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.diaspora_bookings db
      WHERE db.id = diaspora_booking_id AND db.booker_id = auth.uid()
    )
  );

-- Triggers for updated_at
CREATE TRIGGER update_diaspora_bookings_updated_at
  BEFORE UPDATE ON public.diaspora_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
-- Create donation campaigns table
CREATE TABLE public.donation_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  target_amount NUMERIC NOT NULL DEFAULT 0,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'XOF',
  category TEXT NOT NULL DEFAULT 'general',
  cover_image TEXT,
  start_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_date TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  beneficiary_name TEXT,
  beneficiary_phone TEXT,
  beneficiary_location TEXT,
  donor_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create donations table
CREATE TABLE public.donations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES public.donation_campaigns(id) ON DELETE CASCADE,
  donor_id UUID,
  donor_name TEXT,
  donor_email TEXT,
  donor_phone TEXT,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XOF',
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  transaction_id TEXT,
  message TEXT,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  is_recurring BOOLEAN NOT NULL DEFAULT false,
  recurring_frequency TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.donation_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- RLS policies for donation_campaigns
CREATE POLICY "Anyone can view active campaigns" 
ON public.donation_campaigns FOR SELECT 
USING (is_active = true);

CREATE POLICY "Creators can view own campaigns" 
ON public.donation_campaigns FOR SELECT 
USING (auth.uid() = creator_id);

CREATE POLICY "Authenticated users can create campaigns" 
ON public.donation_campaigns FOR INSERT 
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update own campaigns" 
ON public.donation_campaigns FOR UPDATE 
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete own campaigns" 
ON public.donation_campaigns FOR DELETE 
USING (auth.uid() = creator_id);

-- RLS policies for donations
CREATE POLICY "Campaign creators can view donations" 
ON public.donations FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.donation_campaigns 
    WHERE id = donations.campaign_id AND creator_id = auth.uid()
  )
);

CREATE POLICY "Donors can view own donations" 
ON public.donations FOR SELECT 
USING (donor_id = auth.uid());

CREATE POLICY "Anyone can create donations" 
ON public.donations FOR INSERT 
WITH CHECK (true);

-- Update trigger for campaigns
CREATE TRIGGER update_donation_campaigns_updated_at
BEFORE UPDATE ON public.donation_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update trigger for donations
CREATE TRIGGER update_donations_updated_at
BEFORE UPDATE ON public.donations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update campaign totals when donation is made
CREATE OR REPLACE FUNCTION public.update_campaign_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.payment_status = 'completed' AND (OLD IS NULL OR OLD.payment_status != 'completed') THEN
    UPDATE public.donation_campaigns
    SET 
      current_amount = current_amount + NEW.amount,
      donor_count = donor_count + 1,
      updated_at = now()
    WHERE id = NEW.campaign_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger to auto-update campaign totals
CREATE TRIGGER update_campaign_on_donation
AFTER INSERT OR UPDATE ON public.donations
FOR EACH ROW
EXECUTE FUNCTION public.update_campaign_totals();
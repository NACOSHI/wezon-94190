
-- 1. Subscription plans (catalog)
CREATE TABLE public.diaspora_subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price_eur NUMERIC(10,2) NOT NULL DEFAULT 0,
  price_xof NUMERIC(12,2) NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  inspections_per_year INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.diaspora_subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active plans" ON public.diaspora_subscription_plans
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins manage plans" ON public.diaspora_subscription_plans
  FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. User subscriptions
CREATE TABLE public.diaspora_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  plan_code TEXT NOT NULL REFERENCES public.diaspora_subscription_plans(code),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','canceled','past_due','trialing')),
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  current_period_end TIMESTAMPTZ,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  inspections_used_this_year INTEGER NOT NULL DEFAULT 0,
  inspections_year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM now()),
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_diaspora_subscriptions_user ON public.diaspora_subscriptions(user_id);
ALTER TABLE public.diaspora_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own subscriptions" ON public.diaspora_subscriptions
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users create own subscriptions" ON public.diaspora_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own subscriptions" ON public.diaspora_subscriptions
  FOR UPDATE USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_diaspora_subs_updated
  BEFORE UPDATE ON public.diaspora_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Concierge requests
CREATE TABLE public.diaspora_concierge_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  subscription_id UUID REFERENCES public.diaspora_subscriptions(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('inspection','concierge','priority_transfer')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','cancelled')),
  title TEXT,
  notes TEXT,
  property_address TEXT,
  preferred_date DATE,
  assigned_agent_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_concierge_user ON public.diaspora_concierge_requests(user_id);
ALTER TABLE public.diaspora_concierge_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own requests" ON public.diaspora_concierge_requests
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users create own requests" ON public.diaspora_concierge_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own requests" ON public.diaspora_concierge_requests
  FOR UPDATE USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_concierge_updated
  BEFORE UPDATE ON public.diaspora_concierge_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Insurance add-ons
CREATE TABLE public.diaspora_insurance_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  diaspora_booking_id UUID,
  transfer_id UUID,
  product_code TEXT NOT NULL CHECK (product_code IN ('health_evac','roadside','combo')),
  product_name TEXT NOT NULL,
  partner_name TEXT NOT NULL DEFAULT 'AXA Mansard',
  partner_ref TEXT,
  price_usd NUMERIC(10,2) NOT NULL DEFAULT 5,
  price_local NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'quoted' CHECK (status IN ('quoted','active','expired','claimed','cancelled')),
  coverage_start TIMESTAMPTZ,
  coverage_end TIMESTAMPTZ,
  beneficiary_phone TEXT,
  beneficiary_name TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_insurance_user ON public.diaspora_insurance_addons(user_id);
ALTER TABLE public.diaspora_insurance_addons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own insurance" ON public.diaspora_insurance_addons
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users create own insurance" ON public.diaspora_insurance_addons
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own insurance" ON public.diaspora_insurance_addons
  FOR UPDATE USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_insurance_updated
  BEFORE UPDATE ON public.diaspora_insurance_addons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Referrals
CREATE TABLE public.diaspora_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID NOT NULL,
  gift_claim_id UUID,
  beneficiary_phone TEXT,
  beneficiary_name TEXT,
  share_token TEXT NOT NULL UNIQUE,
  invite_sent_at TIMESTAMPTZ,
  first_shared_at TIMESTAMPTZ,
  shares_count INTEGER NOT NULL DEFAULT 0,
  signups_attributed INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '90 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_referrals_referrer ON public.diaspora_referrals(referrer_user_id);
CREATE INDEX idx_referrals_token ON public.diaspora_referrals(share_token);
ALTER TABLE public.diaspora_referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Referrer views own referrals" ON public.diaspora_referrals
  FOR SELECT USING (auth.uid() = referrer_user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users create own referrals" ON public.diaspora_referrals
  FOR INSERT WITH CHECK (auth.uid() = referrer_user_id);
CREATE POLICY "Public can lookup by token" ON public.diaspora_referrals
  FOR SELECT USING (expires_at > now());

-- 6. Thank-you messages
CREATE TABLE public.diaspora_thank_you_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id UUID NOT NULL REFERENCES public.diaspora_referrals(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('video','text','voice','photo')),
  media_url TEXT,
  message_text TEXT,
  sender_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_thank_you_referral ON public.diaspora_thank_you_messages(referral_id);
ALTER TABLE public.diaspora_thank_you_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Referrer reads thank you" ON public.diaspora_thank_you_messages
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.diaspora_referrals r
            WHERE r.id = referral_id AND (r.referrer_user_id = auth.uid() OR public.has_role(auth.uid(),'admin')))
  );
CREATE POLICY "Public can submit thank you with valid referral" ON public.diaspora_thank_you_messages
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.diaspora_referrals r
            WHERE r.id = referral_id AND r.expires_at > now())
  );

-- 7. Storage bucket for thank-you media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('thank-you-media', 'thank-you-media', true, 52428800,
        ARRAY['video/mp4','video/webm','video/quicktime','audio/mpeg','audio/webm','audio/ogg','image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read thank-you media" ON storage.objects
  FOR SELECT USING (bucket_id = 'thank-you-media');

CREATE POLICY "Anyone can upload thank-you media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'thank-you-media');

-- 8. Seed plans
INSERT INTO public.diaspora_subscription_plans (code, name, description, price_eur, price_xof, features, inspections_per_year)
VALUES
  ('basic', 'Diaspora Basic', 'Free tier with standard transaction fees', 0, 0,
   '["Gift bookings","Currency exchange","Family contacts (SMS)"]'::jsonb, 0),
  ('premium', 'Diaspora Premium Concierge', 'Premium membership for the diaspora community', 19, 12500,
   '["Dedicated WhatsApp concierge","2 free local agent property inspections / year","Priority airport transfer routing","Priority support badge","Diaspora-only deals"]'::jsonb, 2)
ON CONFLICT (code) DO NOTHING;


-- 1. donations
DROP POLICY IF EXISTS "Campaign creators view non-anonymous donations" ON public.donations;
CREATE POLICY "Campaign creators view non-anonymous donations"
ON public.donations FOR SELECT TO authenticated
USING (
  donor_id IS NOT NULL
  AND COALESCE(is_anonymous, false) = false
  AND EXISTS (
    SELECT 1 FROM public.donation_campaigns dc
    WHERE dc.id = donations.campaign_id AND dc.creator_id = auth.uid()
  )
);

-- 2. sms_notifications
DROP POLICY IF EXISTS "Users insert own SMS" ON public.sms_notifications;
REVOKE INSERT ON public.sms_notifications FROM authenticated, anon;

-- 3. diaspora_referrals
DROP POLICY IF EXISTS "Public can lookup by token" ON public.diaspora_referrals;

CREATE OR REPLACE FUNCTION public.get_diaspora_referral_by_token(p_token text)
RETURNS TABLE(
  id uuid, referrer_user_id uuid, beneficiary_name text,
  share_token text, expires_at timestamptz,
  shares_count integer, signups_attributed integer
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id, referrer_user_id, beneficiary_name, share_token, expires_at,
         shares_count, signups_attributed
  FROM public.diaspora_referrals
  WHERE share_token = p_token AND expires_at > now()
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_diaspora_referral_by_token(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_diaspora_referral_by_token(text) TO anon, authenticated;

-- 4. cleaner_profiles — hide phone
REVOKE SELECT ON public.cleaner_profiles FROM authenticated, anon;
GRANT SELECT (
  id, user_id, full_name, city, latitude, longitude,
  is_available, rating, total_jobs, hourly_rate, currency,
  created_at, updated_at
) ON public.cleaner_profiles TO authenticated;

-- 5. donation_campaigns — hide beneficiary_phone
REVOKE SELECT ON public.donation_campaigns FROM anon, authenticated;
GRANT SELECT (
  id, creator_id, title, description, target_amount, current_amount,
  currency, category, cover_image, start_date, end_date,
  is_active, is_verified, beneficiary_name, beneficiary_location,
  donor_count, created_at, updated_at
) ON public.donation_campaigns TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_campaign_beneficiary_phone(p_campaign_id uuid)
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_phone text;
BEGIN
  IF auth.uid() IS NULL THEN RETURN NULL; END IF;
  SELECT beneficiary_phone INTO v_phone
  FROM public.donation_campaigns
  WHERE id = p_campaign_id
    AND (creator_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
  RETURN v_phone;
END;
$$;
REVOKE ALL ON FUNCTION public.get_campaign_beneficiary_phone(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_campaign_beneficiary_phone(uuid) TO authenticated;

-- 6. analytics_events
DROP POLICY IF EXISTS "Admins read analytics events" ON public.analytics_events;
CREATE POLICY "Admins read analytics events"
ON public.analytics_events FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

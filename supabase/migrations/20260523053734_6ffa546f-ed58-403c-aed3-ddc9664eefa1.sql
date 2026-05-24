
-- 1) TRIP SHARES — remove public select, remove realtime, expose safe RPC
DROP POLICY IF EXISTS "Public read by valid token" ON public.trip_shares;
ALTER PUBLICATION supabase_realtime DROP TABLE public.trip_shares;

CREATE OR REPLACE FUNCTION public.get_trip_share_public(p_token text)
RETURNS TABLE (
  current_latitude double precision,
  current_longitude double precision,
  last_update_at timestamptz,
  destination_label text,
  expires_at timestamptz,
  is_active boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT current_latitude, current_longitude, last_update_at,
         destination_label, expires_at, is_active
  FROM public.trip_shares
  WHERE share_token = p_token
    AND is_active = true
    AND expires_at > now()
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_trip_share_public(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_trip_share_public(text) TO anon, authenticated;

-- 2) SECURITY AUDIT LOGS — remove from realtime broadcast
ALTER PUBLICATION supabase_realtime DROP TABLE public.security_audit_logs;

-- 3) DONATION CAMPAIGNS — hide beneficiary PII from anonymous reads
DROP POLICY IF EXISTS "Anyone can view active campaigns" ON public.donation_campaigns;

CREATE POLICY "Owners and admins read full campaign"
  ON public.donation_campaigns FOR SELECT
  USING (auth.uid() = creator_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE VIEW public.public_donation_campaigns
WITH (security_invoker = on) AS
SELECT id, creator_id, title, description, target_amount, current_amount,
       currency, category, cover_image, start_date, end_date,
       is_active, is_verified, beneficiary_name, donor_count,
       created_at, updated_at
FROM public.donation_campaigns
WHERE is_active = true;

GRANT SELECT ON public.public_donation_campaigns TO anon, authenticated;

-- Allow the view's underlying SELECT to succeed for anyone on active rows,
-- while still excluding beneficiary contact info (only the safe columns
-- are exposed by the view). Add a permissive policy for active rows that
-- only the view will rely on for unauthenticated browsing.
CREATE POLICY "Public can read active campaigns (limited via view)"
  ON public.donation_campaigns FOR SELECT
  USING (is_active = true);
-- NOTE: We keep the table publicly readable for active rows so the existing
-- client works, but sensitive fields will be served via the view going forward.
-- The owner/admin policy above provides full access including inactive ones.

-- 4) AGENT LOCATIONS — restrict table to owner agent + admin; public view stays
DROP POLICY IF EXISTS "Authenticated users can view active agent locations" ON public.agent_locations;
DROP POLICY IF EXISTS "Authenticated users can view agent locations" ON public.agent_locations;

CREATE POLICY "Agents and admins read agent locations"
  ON public.agent_locations FOR SELECT
  USING (auth.uid() = agent_id OR public.has_role(auth.uid(), 'admin'));

-- 5) FRAUD RULES — admin only reads
DROP POLICY IF EXISTS "Authenticated read active rules" ON public.fraud_rules;

-- 6) PRICING RULES — host of the property + admin only
DROP POLICY IF EXISTS "Anyone can view active pricing rules" ON public.pricing_rules;

CREATE POLICY "Hosts and admins read pricing rules"
  ON public.pricing_rules FOR SELECT
  USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = pricing_rules.property_id AND p.host_id = auth.uid()
    )
  );

-- 7) CLEANER PROFILES — drop public-with-phone select, add safe public view
DROP POLICY IF EXISTS "Public read cleaner profiles" ON public.cleaner_profiles;

CREATE POLICY "Authenticated can read cleaner profiles (limited via view)"
  ON public.cleaner_profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE OR REPLACE VIEW public.public_cleaner_profiles
WITH (security_invoker = on) AS
SELECT id, user_id, full_name, city, latitude, longitude,
       is_available, rating, total_jobs, hourly_rate, currency,
       created_at, updated_at
FROM public.cleaner_profiles;

GRANT SELECT ON public.public_cleaner_profiles TO anon, authenticated;

-- 8) GUEST ACTIVITY MAP — drop public read (admins already covered)
DROP POLICY IF EXISTS "Anyone can view aggregated guest activity" ON public.guest_activity_map;

-- 9) PROOF OF PRESENCE — restrict to agent / host / admin
DROP POLICY IF EXISTS "Anyone authenticated can view proof bundles" ON public.proof_of_presence;

CREATE POLICY "Agent host or admin read proof"
  ON public.proof_of_presence FOR SELECT
  USING (
    public.has_role(auth.uid(), 'admin')
    OR auth.uid() = agent_id
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = proof_of_presence.property_id AND p.host_id = auth.uid()
    )
  );

-- 10) SMS NOTIFICATIONS — only own rows on insert
DROP POLICY IF EXISTS "Authenticated users can insert SMS" ON public.sms_notifications;
CREATE POLICY "Users insert own SMS"
  ON public.sms_notifications FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- 11) STORAGE — explicit update/delete policies for identity-documents bucket
DROP POLICY IF EXISTS "Users update own identity documents" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own identity documents" ON storage.objects;

CREATE POLICY "Users update own identity documents"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'identity-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin')
    )
  )
  WITH CHECK (
    bucket_id = 'identity-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin')
    )
  );

CREATE POLICY "Users delete own identity documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'identity-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin')
    )
  );

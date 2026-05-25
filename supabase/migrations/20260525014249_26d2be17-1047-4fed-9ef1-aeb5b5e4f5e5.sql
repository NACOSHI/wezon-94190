
-- 1. DONATIONS
DROP POLICY IF EXISTS "Campaign creators can view donations" ON public.donations;
DROP POLICY IF EXISTS "Donors can view their own donations" ON public.donations;
DROP POLICY IF EXISTS "Public can view donations" ON public.donations;
DROP POLICY IF EXISTS "Anyone can view donations" ON public.donations;
DROP POLICY IF EXISTS "Donors view own donations" ON public.donations;
DROP POLICY IF EXISTS "Admins view all donations" ON public.donations;
DROP POLICY IF EXISTS "Campaign creators view non-anonymous donations metadata" ON public.donations;

CREATE POLICY "Donors view own donations"
ON public.donations FOR SELECT TO authenticated
USING (donor_id IS NOT NULL AND donor_id = auth.uid());

CREATE POLICY "Admins view all donations"
ON public.donations FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Campaign creators view non-anonymous donations"
ON public.donations FOR SELECT TO authenticated
USING (
  donor_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.donation_campaigns dc
    WHERE dc.id = donations.campaign_id AND dc.creator_id = auth.uid()
  )
);

-- 2. FRAUD_RULES
DROP POLICY IF EXISTS "Authenticated read active rules" ON public.fraud_rules;
DROP POLICY IF EXISTS "Anyone can view active fraud rules" ON public.fraud_rules;
DROP POLICY IF EXISTS "Admins read fraud rules" ON public.fraud_rules;

CREATE POLICY "Admins read fraud rules"
ON public.fraud_rules FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 3. GUEST_ACTIVITY_MAP
DROP POLICY IF EXISTS "Anyone can view aggregated guest activity" ON public.guest_activity_map;
DROP POLICY IF EXISTS "Public can view guest activity" ON public.guest_activity_map;
DROP POLICY IF EXISTS "Guests view their own activity" ON public.guest_activity_map;
DROP POLICY IF EXISTS "Admins view all guest activity" ON public.guest_activity_map;

CREATE POLICY "Guests view their own activity"
ON public.guest_activity_map FOR SELECT TO authenticated
USING (guest_id = auth.uid());

CREATE POLICY "Admins view all guest activity"
ON public.guest_activity_map FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 4. PRICING_RULES
DROP POLICY IF EXISTS "Anyone can view active pricing rules" ON public.pricing_rules;
DROP POLICY IF EXISTS "Hosts view their pricing rules" ON public.pricing_rules;
DROP POLICY IF EXISTS "Admins view all pricing rules" ON public.pricing_rules;

CREATE POLICY "Hosts view their pricing rules"
ON public.pricing_rules FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = pricing_rules.property_id AND p.host_id = auth.uid()
  )
);

CREATE POLICY "Admins view all pricing rules"
ON public.pricing_rules FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 5. Remove security_audit_logs from realtime
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'security_audit_logs'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime DROP TABLE public.security_audit_logs';
  END IF;
END $$;

-- 6. SMS_NOTIFICATIONS
DROP POLICY IF EXISTS "Authenticated users can insert SMS" ON public.sms_notifications;
DROP POLICY IF EXISTS "Anyone can insert SMS notifications" ON public.sms_notifications;

-- 7. IDENTITY-DOCUMENTS storage
DROP POLICY IF EXISTS "Admins can update identity documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete identity documents" ON storage.objects;

CREATE POLICY "Admins can update identity documents"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'identity-documents' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'identity-documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete identity documents"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'identity-documents' AND public.has_role(auth.uid(), 'admin'));

-- 8. TRIP_SHARES
DROP POLICY IF EXISTS "Public read by valid token" ON public.trip_shares;
DROP POLICY IF EXISTS "Owners read their trip shares" ON public.trip_shares;

CREATE POLICY "Owners read their trip shares"
ON public.trip_shares FOR SELECT TO authenticated
USING (user_id = auth.uid());


-- 1. cleaner_profiles
DROP POLICY IF EXISTS "Authenticated can read cleaner profiles (limited via view)" ON public.cleaner_profiles;
CREATE POLICY "Admins view all cleaner profiles"
  ON public.cleaner_profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.list_cleaner_directory()
RETURNS TABLE (
  id uuid, user_id uuid, full_name text, city text, rating numeric,
  total_jobs integer, is_available boolean, hourly_rate numeric, currency text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id, user_id, full_name, city, rating, total_jobs, is_available, hourly_rate, currency
  FROM public.cleaner_profiles
  WHERE is_available = true;
$$;
GRANT EXECUTE ON FUNCTION public.list_cleaner_directory() TO authenticated, anon;

-- 2. cleaning_inspections
DROP POLICY IF EXISTS "Cleaners insert inspections" ON public.cleaning_inspections;
CREATE POLICY "Assigned cleaner inserts inspections"
  ON public.cleaning_inspections FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.cleaning_schedules cs
      WHERE cs.id = cleaning_inspections.cleaning_schedule_id
        AND cs.cleaner_id = auth.uid()
    )
  );

-- 3. donations: force guest anonymity
CREATE OR REPLACE FUNCTION public.enforce_guest_donation_anonymity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.donor_id IS NULL THEN
    NEW.is_anonymous := true;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_enforce_guest_donation_anonymity ON public.donations;
CREATE TRIGGER trg_enforce_guest_donation_anonymity
  BEFORE INSERT OR UPDATE ON public.donations
  FOR EACH ROW EXECUTE FUNCTION public.enforce_guest_donation_anonymity();

-- 4. driver_profiles
DROP POLICY IF EXISTS "Public read driver profiles" ON public.driver_profiles;
CREATE POLICY "Authenticated read driver public fields"
  ON public.driver_profiles FOR SELECT TO authenticated USING (true);
REVOKE SELECT (declared_gender) ON public.driver_profiles FROM anon, authenticated;
GRANT SELECT (declared_gender), UPDATE (declared_gender) ON public.driver_profiles TO service_role;

CREATE OR REPLACE FUNCTION public.get_my_driver_declared_gender()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT declared_gender FROM public.driver_profiles WHERE user_id = auth.uid();
$$;
GRANT EXECUTE ON FUNCTION public.get_my_driver_declared_gender() TO authenticated;

-- 5. food_influencers
REVOKE SELECT (affiliate_code, affiliate_rate) ON public.food_influencers FROM anon, authenticated;
GRANT SELECT (affiliate_code, affiliate_rate), UPDATE (affiliate_code, affiliate_rate)
  ON public.food_influencers TO service_role;

CREATE OR REPLACE FUNCTION public.get_my_influencer_affiliate()
RETURNS TABLE(affiliate_code text, affiliate_rate numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT affiliate_code, affiliate_rate
  FROM public.food_influencers
  WHERE user_id = auth.uid() OR public.has_role(auth.uid(), 'admin');
$$;
GRANT EXECUTE ON FUNCTION public.get_my_influencer_affiliate() TO authenticated;

-- 6. seasonal_adjustments
DROP POLICY IF EXISTS "Authenticated users can view seasonal adjustments" ON public.seasonal_adjustments;
CREATE POLICY "Property owners and admins view seasonal adjustments"
  ON public.seasonal_adjustments FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = seasonal_adjustments.property_id
        AND p.host_id = auth.uid()
    )
  );

-- 7. thank-you media: scope anon upload to valid referral folder
DROP POLICY IF EXISTS "Anyone can upload thank-you media" ON storage.objects;
CREATE POLICY "Anon upload thank-you media to valid referral folder"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'thank-you-media'
    AND EXISTS (
      SELECT 1 FROM public.diaspora_referrals dr
      WHERE dr.id::text = (storage.foldername(name))[1]
        AND dr.expires_at > now()
    )
  );

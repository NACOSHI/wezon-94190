
-- Donation campaigns: restrict beneficiary_phone column
REVOKE SELECT (beneficiary_phone) ON public.donation_campaigns FROM anon, authenticated;

-- Food influencers: restrict affiliate fields
REVOKE SELECT (affiliate_code, affiliate_rate) ON public.food_influencers FROM anon, authenticated;

-- Driver profiles: restrict declared_gender
REVOKE SELECT (declared_gender) ON public.driver_profiles FROM anon, authenticated;

-- Cleaner profiles: restrict phone column (gated via get_booking_contact_phone RPC)
REVOKE SELECT (phone) ON public.cleaner_profiles FROM anon, authenticated;

-- Cleaning schedules: allow assigned cleaners to read their own jobs
CREATE POLICY "Cleaners can view their assigned schedules"
ON public.cleaning_schedules
FOR SELECT
TO authenticated
USING (cleaner_id = auth.uid());

-- Property verifications: allow hosts to view verifications of their own properties
CREATE POLICY "Hosts can view verifications for their properties"
ON public.property_verifications
FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.properties p
  WHERE p.id = property_verifications.property_id
    AND p.host_id = auth.uid()
));

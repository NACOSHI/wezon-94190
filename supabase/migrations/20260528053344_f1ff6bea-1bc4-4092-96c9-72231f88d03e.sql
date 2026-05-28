
-- =========================================================
-- P0 #2 — Lock down `thank-you-media` storage bucket
-- =========================================================

-- Make bucket private (disables public listing/reads)
UPDATE storage.buckets SET public = false WHERE id = 'thank-you-media';

-- Drop any prior permissive policies on this bucket (safe if absent)
DROP POLICY IF EXISTS "Public read thank-you-media" ON storage.objects;
DROP POLICY IF EXISTS "Public can read thank-you-media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view thank-you-media" ON storage.objects;
DROP POLICY IF EXISTS "thank-you-media public read" ON storage.objects;

-- Owner-only read (uploads stored under <auth.uid()>/...)
CREATE POLICY "thank-you-media owner read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'thank-you-media'
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
);

-- Owner upload
CREATE POLICY "thank-you-media owner insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'thank-you-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Owner update/delete
CREATE POLICY "thank-you-media owner update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'thank-you-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "thank-you-media owner delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'thank-you-media'
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
);

-- =========================================================
-- P1 #3 — Revoke anon EXECUTE on sensitive SECURITY DEFINER functions
-- =========================================================
DO $$
DECLARE
  fn text;
  sig text;
BEGIN
  FOR fn IN SELECT unnest(ARRAY[
    'refresh_pricing_baselines',
    'bump_velocity_counter',
    'check_and_bump_ai_quota',
    'record_failed_login',
    'auto_schedule_cleaning',
    'update_campaign_totals',
    'enqueue_property_search',
    'revoke_property_verification',
    'detect_suspicious_activity'
  ])
  LOOP
    FOR sig IN
      SELECT format('public.%I(%s)', p.proname, pg_get_function_identity_arguments(p.oid))
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = fn
    LOOP
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon, public', sig);
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', sig);
    END LOOP;
  END LOOP;
END $$;

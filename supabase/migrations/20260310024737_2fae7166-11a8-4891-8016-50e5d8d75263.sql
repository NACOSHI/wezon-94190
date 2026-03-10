
-- Fix overly permissive INSERT policy
DROP POLICY "Users can insert own activity" ON public.guest_activity_map;

CREATE POLICY "Authenticated users can insert activity"
  ON public.guest_activity_map
  FOR INSERT
  TO public
  WITH CHECK (auth.uid() IS NOT NULL);

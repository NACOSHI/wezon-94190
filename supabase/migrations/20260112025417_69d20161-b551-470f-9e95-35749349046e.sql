-- Fix the overly permissive INSERT policy on emergency_contact_access_logs
DROP POLICY IF EXISTS "Service can insert access logs" ON public.emergency_contact_access_logs;

-- Create a more restrictive policy - only allow inserts through security definer functions
-- or when the user is authenticated and inserting their own access record
CREATE POLICY "Authenticated users can log own access"
ON public.emergency_contact_access_logs FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL AND (
    accessed_by = auth.uid() OR
    accessed_by IS NULL
  )
);
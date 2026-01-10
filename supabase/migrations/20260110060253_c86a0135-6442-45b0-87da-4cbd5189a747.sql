-- Fix the security definer view by setting it to SECURITY INVOKER
ALTER VIEW public.public_profiles SET (security_invoker = on);

-- Also add RLS policy for the view's underlying table access
-- The view will now respect the caller's permissions
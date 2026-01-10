-- Fix overly permissive RLS policies

-- 1. Fix security_audit_logs INSERT policy (needs service role only)
DROP POLICY IF EXISTS "System can insert security logs" ON public.security_audit_logs;
CREATE POLICY "Authenticated users can insert security logs" 
ON public.security_audit_logs 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- 2. Fix failed_login_attempts policies
DROP POLICY IF EXISTS "System can manage failed logins" ON public.failed_login_attempts;
CREATE POLICY "Admins can view failed logins" 
ON public.failed_login_attempts 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- 3. Fix mfa_tokens policies
DROP POLICY IF EXISTS "System can manage MFA tokens" ON public.mfa_tokens;
CREATE POLICY "Users can manage own MFA tokens" 
ON public.mfa_tokens 
FOR ALL 
USING (auth.uid() = user_id);

-- 4. Fix rate_limits policies (needs to work via service role for edge functions)
DROP POLICY IF EXISTS "System can manage rate limits" ON public.rate_limits;
-- Rate limits are managed by service role in edge functions, no user access needed
CREATE POLICY "Admins can view rate limits" 
ON public.rate_limits 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));
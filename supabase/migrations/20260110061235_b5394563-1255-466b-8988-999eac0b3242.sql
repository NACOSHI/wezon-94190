-- =====================================================
-- WEZON MILITARY-GRADE SECURITY HARDENING
-- =====================================================

-- 1. Create Security Audit Logs Table
CREATE TABLE IF NOT EXISTS public.security_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  event_category text NOT NULL,
  ip_address text,
  user_agent text,
  resource_type text,
  resource_id text,
  action text NOT NULL,
  status text NOT NULL DEFAULT 'success',
  risk_level text DEFAULT 'low',
  details jsonb DEFAULT '{}',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on security audit logs
ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view security logs
CREATE POLICY "Admins can view security logs" 
ON public.security_audit_logs 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- System can insert logs (via service role)
CREATE POLICY "System can insert security logs" 
ON public.security_audit_logs 
FOR INSERT 
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX idx_security_logs_user_id ON public.security_audit_logs(user_id);
CREATE INDEX idx_security_logs_event_type ON public.security_audit_logs(event_type);
CREATE INDEX idx_security_logs_created_at ON public.security_audit_logs(created_at DESC);
CREATE INDEX idx_security_logs_risk_level ON public.security_audit_logs(risk_level);

-- 2. Create Blocked IPs Table
CREATE TABLE IF NOT EXISTS public.blocked_ips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL UNIQUE,
  reason text NOT NULL,
  blocked_by uuid REFERENCES auth.users(id),
  blocked_until timestamptz,
  is_permanent boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.blocked_ips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage blocked IPs" 
ON public.blocked_ips 
FOR ALL 
USING (public.has_role(auth.uid(), 'admin'));

-- 3. Create Failed Login Attempts Table
CREATE TABLE IF NOT EXISTS public.failed_login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  ip_address text,
  user_agent text,
  attempt_count integer DEFAULT 1,
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.failed_login_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "System can manage failed logins" 
ON public.failed_login_attempts 
FOR ALL 
USING (true);

CREATE INDEX idx_failed_logins_email ON public.failed_login_attempts(email);
CREATE INDEX idx_failed_logins_ip ON public.failed_login_attempts(ip_address);

-- 4. Create MFA Tokens Table for 2FA
CREATE TABLE IF NOT EXISTS public.mfa_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  token_type text NOT NULL DEFAULT 'totp',
  phone_number text,
  expires_at timestamptz NOT NULL,
  is_used boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.mfa_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own MFA tokens" 
ON public.mfa_tokens 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage MFA tokens" 
ON public.mfa_tokens 
FOR ALL 
USING (true);

CREATE INDEX idx_mfa_tokens_user ON public.mfa_tokens(user_id);
CREATE INDEX idx_mfa_tokens_expires ON public.mfa_tokens(expires_at);

-- 5. Create Security Events Function
CREATE OR REPLACE FUNCTION public.log_security_event(
  p_event_type text,
  p_event_category text,
  p_action text,
  p_status text DEFAULT 'success',
  p_risk_level text DEFAULT 'low',
  p_resource_type text DEFAULT NULL,
  p_resource_id text DEFAULT NULL,
  p_details jsonb DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id uuid;
BEGIN
  INSERT INTO public.security_audit_logs (
    user_id,
    event_type,
    event_category,
    action,
    status,
    risk_level,
    resource_type,
    resource_id,
    details
  ) VALUES (
    auth.uid(),
    p_event_type,
    p_event_category,
    p_action,
    p_status,
    p_risk_level,
    p_resource_type,
    p_resource_id,
    p_details
  )
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- 6. Create IP Blocking Check Function
CREATE OR REPLACE FUNCTION public.is_ip_blocked(p_ip_address text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.blocked_ips
    WHERE ip_address = p_ip_address
    AND (is_permanent = true OR blocked_until > now())
  );
$$;

-- 7. Create Account Lockout Check Function
CREATE OR REPLACE FUNCTION public.check_account_lockout(p_email text)
RETURNS TABLE(is_locked boolean, locked_until timestamptz, attempt_count integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    CASE WHEN fla.locked_until > now() THEN true ELSE false END,
    fla.locked_until,
    fla.attempt_count
  FROM public.failed_login_attempts fla
  WHERE fla.email = p_email
  ORDER BY fla.last_attempt_at DESC
  LIMIT 1;
END;
$$;

-- 8. Create Record Failed Login Function
CREATE OR REPLACE FUNCTION public.record_failed_login(
  p_email text,
  p_ip_address text DEFAULT NULL,
  p_user_agent text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt_count integer;
  v_lockout_duration interval;
BEGIN
  -- Get current attempt count
  SELECT COALESCE(attempt_count, 0) + 1 INTO v_attempt_count
  FROM public.failed_login_attempts
  WHERE email = p_email
  AND last_attempt_at > now() - interval '1 hour';
  
  IF v_attempt_count IS NULL THEN
    v_attempt_count := 1;
  END IF;
  
  -- Calculate lockout duration based on attempts
  v_lockout_duration := CASE
    WHEN v_attempt_count >= 10 THEN interval '24 hours'
    WHEN v_attempt_count >= 5 THEN interval '1 hour'
    WHEN v_attempt_count >= 3 THEN interval '15 minutes'
    ELSE NULL
  END;
  
  -- Insert or update failed login record
  INSERT INTO public.failed_login_attempts (
    email, ip_address, user_agent, attempt_count, last_attempt_at, locked_until
  ) VALUES (
    p_email, p_ip_address, p_user_agent, v_attempt_count, now(), 
    CASE WHEN v_lockout_duration IS NOT NULL THEN now() + v_lockout_duration ELSE NULL END
  )
  ON CONFLICT (email) DO UPDATE SET
    attempt_count = EXCLUDED.attempt_count,
    last_attempt_at = now(),
    ip_address = EXCLUDED.ip_address,
    user_agent = EXCLUDED.user_agent,
    locked_until = CASE 
      WHEN v_lockout_duration IS NOT NULL THEN now() + v_lockout_duration 
      ELSE failed_login_attempts.locked_until 
    END;
    
  -- Log high-risk event
  IF v_attempt_count >= 5 THEN
    PERFORM public.log_security_event(
      'brute_force_attempt',
      'authentication',
      'failed_login',
      'blocked',
      'high',
      'user',
      p_email,
      jsonb_build_object('attempt_count', v_attempt_count, 'ip_address', p_ip_address)
    );
  END IF;
END;
$$;

-- 9. Fix rate_limits table RLS policies
DROP POLICY IF EXISTS "System can manage rate limits" ON public.rate_limits;
CREATE POLICY "System can manage rate limits" 
ON public.rate_limits 
FOR ALL 
USING (true);

-- 10. Harden agent_locations - remove public access to sensitive data
DROP POLICY IF EXISTS "Anyone can view active locations" ON public.agent_locations;
DROP POLICY IF EXISTS "Authenticated users view active locations" ON public.agent_locations;

CREATE POLICY "Authenticated users can view active agent locations" 
ON public.agent_locations 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL 
  AND is_active = true
);

-- 11. Add unique constraint for failed login attempts
ALTER TABLE public.failed_login_attempts 
ADD CONSTRAINT failed_login_attempts_email_unique UNIQUE (email);

-- 12. Create session validation table
CREATE TABLE IF NOT EXISTS public.active_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_token text NOT NULL,
  ip_address text,
  user_agent text,
  device_fingerprint text,
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  is_revoked boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.active_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions" 
ON public.active_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can revoke own sessions" 
ON public.active_sessions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE INDEX idx_active_sessions_user ON public.active_sessions(user_id);
CREATE INDEX idx_active_sessions_token ON public.active_sessions(session_token);

-- 13. Create suspicious activity detection trigger
CREATE OR REPLACE FUNCTION public.detect_suspicious_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Log all security-related events
  IF NEW.risk_level IN ('high', 'critical') THEN
    -- Could trigger external alerts here
    RAISE NOTICE 'High-risk security event detected: %', NEW.event_type;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER tr_detect_suspicious_activity
AFTER INSERT ON public.security_audit_logs
FOR EACH ROW
EXECUTE FUNCTION public.detect_suspicious_activity();

-- Enable realtime for security monitoring
ALTER PUBLICATION supabase_realtime ADD TABLE public.security_audit_logs;
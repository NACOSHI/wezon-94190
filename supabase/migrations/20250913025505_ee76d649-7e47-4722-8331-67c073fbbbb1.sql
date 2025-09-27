-- Fix all remaining functions missing search_path

-- Update all functions to include SET search_path = 'public'
CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.conversations 
  SET last_message_at = NEW.created_at 
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_customer_data_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Log when sensitive customer data is accessed via UPDATE or DELETE
  PERFORM public.log_security_event(
    'customer_data_access',
    jsonb_build_object(
      'booking_id', COALESCE(NEW.id, OLD.id),
      'agent_id', COALESCE(NEW.agent_id, OLD.agent_id),
      'operation', TG_OP,
      'customer_phone_accessed', true
    ),
    'high'
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.log_security_event(event_type text, event_data jsonb DEFAULT '{}'::jsonb, risk_level text DEFAULT 'low'::text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO public.security_audit_logs (
    user_id,
    event_type,
    event_data,
    risk_level
  ) VALUES (
    auth.uid(),
    event_type,
    event_data,
    risk_level
  ) RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_blacklisted(check_type text, check_value text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.security_blacklist
    WHERE type = check_type
    AND value = check_value
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.mask_customer_phone(phone_number text, user_role text DEFAULT 'user'::text)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only show full phone for admins and moderators
  IF user_role IN ('admin', 'moderator') THEN
    RETURN phone_number;
  ELSE
    -- Mask middle digits: +228 XX XX XX 45
    RETURN regexp_replace(phone_number, '(\+?\d{3})\s?(\d{2})\s?(\d{2})\s?(\d{2})', '\1 XX XX XX');
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(identifier text, endpoint text, max_requests integer DEFAULT 100, window_minutes integer DEFAULT 60)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_count INTEGER;
  window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  window_start := date_trunc('hour', now()) + (EXTRACT(minute FROM now())::int / window_minutes) * (window_minutes || ' minutes')::interval;
  
  -- Get current count for this window
  SELECT COALESCE(request_count, 0) INTO current_count
  FROM public.api_rate_limits
  WHERE api_rate_limits.identifier = check_rate_limit.identifier
  AND api_rate_limits.endpoint = check_rate_limit.endpoint
  AND api_rate_limits.window_start = window_start;
  
  -- Check if over limit
  IF current_count >= max_requests THEN
    RETURN false;
  END IF;
  
  -- Update or insert rate limit record
  INSERT INTO public.api_rate_limits (identifier, endpoint, window_start, request_count)
  VALUES (check_rate_limit.identifier, check_rate_limit.endpoint, window_start, 1)
  ON CONFLICT (identifier, endpoint, window_start)
  DO UPDATE SET request_count = public.api_rate_limits.request_count + 1;
  
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_failed_login(user_email text, client_ip inet)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  attempt_record RECORD;
  lockout_duration INTERVAL;
  max_attempts INTEGER := 5;
BEGIN
  -- Get existing record
  SELECT * INTO attempt_record
  FROM public.failed_login_attempts
  WHERE email = user_email AND ip_address = client_ip;
  
  IF attempt_record IS NULL THEN
    -- First failed attempt
    INSERT INTO public.failed_login_attempts (email, ip_address)
    VALUES (user_email, client_ip);
    
    RETURN jsonb_build_object(
      'locked', false,
      'attempts_remaining', max_attempts - 1
    );
  ELSE
    -- Increment attempt count
    UPDATE public.failed_login_attempts
    SET attempt_count = attempt_count + 1,
        last_attempt = now()
    WHERE id = attempt_record.id;
    
    -- Check if should be locked
    IF attempt_record.attempt_count + 1 >= max_attempts THEN
      lockout_duration := INTERVAL '30 minutes' * POWER(2, LEAST(attempt_record.attempt_count - max_attempts + 1, 5));
      
      UPDATE public.failed_login_attempts
      SET locked_until = now() + lockout_duration
      WHERE id = attempt_record.id;
      
      RETURN jsonb_build_object(
        'locked', true,
        'locked_until', now() + lockout_duration,
        'attempts', attempt_record.attempt_count + 1
      );
    END IF;
    
    RETURN jsonb_build_object(
      'locked', false,
      'attempts_remaining', max_attempts - (attempt_record.attempt_count + 1)
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_account_locked(user_email text, client_ip inet)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.failed_login_attempts
    WHERE email = user_email
    AND ip_address = client_ip
    AND locked_until IS NOT NULL
    AND locked_until > now()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.clear_failed_attempts(user_email text, client_ip inet)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.failed_login_attempts
  WHERE email = user_email AND ip_address = client_ip;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_profile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    PERFORM public.log_security_event(
      'profile_updated',
      jsonb_build_object(
        'old_data', to_jsonb(OLD),
        'new_data', to_jsonb(NEW)
      ),
      'medium'
    );
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Log any role changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    PERFORM public.log_security_event(
      'role_change',
      jsonb_build_object(
        'user_id', NEW.id,
        'old_role', OLD.role,
        'new_role', NEW.role,
        'changed_by', auth.uid()
      ),
      'critical'
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_moderator(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role IN ('admin', 'moderator') FROM public.profiles WHERE id = user_id;
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;
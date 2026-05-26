
-- Admin auth attempts table
CREATE TABLE IF NOT EXISTS public.admin_auth_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  user_agent text,
  is_successful boolean NOT NULL DEFAULT false,
  attempted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_auth_attempts_ip_time
  ON public.admin_auth_attempts (ip_address, attempted_at DESC);

ALTER TABLE public.admin_auth_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin auth attempts"
  ON public.admin_auth_attempts FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- AI usage counters
CREATE TABLE IF NOT EXISTS public.ai_usage_counters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  usage_date date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  request_count integer NOT NULL DEFAULT 0,
  tokens_used integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, usage_date)
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_user_date
  ON public.ai_usage_counters (user_id, usage_date DESC);

ALTER TABLE public.ai_usage_counters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own AI usage"
  ON public.ai_usage_counters FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Global AI usage tracking (one row per day)
CREATE TABLE IF NOT EXISTS public.ai_usage_global (
  usage_date date PRIMARY KEY DEFAULT (now() AT TIME ZONE 'UTC')::date,
  request_count integer NOT NULL DEFAULT 0,
  tokens_used integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_usage_global ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view global AI usage"
  ON public.ai_usage_global FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Quota check function (returns allowed + remaining)
CREATE OR REPLACE FUNCTION public.check_and_bump_ai_quota(
  p_user_id uuid,
  p_user_quota integer DEFAULT 30,
  p_global_quota integer DEFAULT 10000
)
RETURNS TABLE(allowed boolean, user_count integer, global_count integer, reason text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'UTC')::date;
  v_user_count integer;
  v_global_count integer;
  v_is_vip boolean := false;
  v_effective_quota integer := p_user_quota;
BEGIN
  -- VIP detection (premium/vip role)
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = p_user_id AND role::text IN ('admin', 'vip', 'premium')
  ) INTO v_is_vip;

  IF v_is_vip THEN v_effective_quota := 200; END IF;

  SELECT COALESCE(request_count, 0) INTO v_user_count
  FROM ai_usage_counters WHERE user_id = p_user_id AND usage_date = v_today;

  SELECT COALESCE(request_count, 0) INTO v_global_count
  FROM ai_usage_global WHERE usage_date = v_today;

  v_user_count := COALESCE(v_user_count, 0);
  v_global_count := COALESCE(v_global_count, 0);

  IF v_global_count >= p_global_quota THEN
    RETURN QUERY SELECT false, v_user_count, v_global_count, 'global_quota_exceeded'::text;
    RETURN;
  END IF;

  IF v_user_count >= v_effective_quota THEN
    RETURN QUERY SELECT false, v_user_count, v_global_count, 'user_quota_exceeded'::text;
    RETURN;
  END IF;

  INSERT INTO ai_usage_counters (user_id, usage_date, request_count)
  VALUES (p_user_id, v_today, 1)
  ON CONFLICT (user_id, usage_date)
  DO UPDATE SET request_count = ai_usage_counters.request_count + 1, updated_at = now();

  INSERT INTO ai_usage_global (usage_date, request_count)
  VALUES (v_today, 1)
  ON CONFLICT (usage_date)
  DO UPDATE SET request_count = ai_usage_global.request_count + 1, updated_at = now();

  RETURN QUERY SELECT true, v_user_count + 1, v_global_count + 1, 'ok'::text;
END;
$$;

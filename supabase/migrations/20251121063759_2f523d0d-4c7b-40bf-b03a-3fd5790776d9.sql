-- ============================================
-- WEZON SECURITY FIXES - Comprehensive Update
-- ============================================

-- 1. CREATE MISSING CSRF_TOKENS TABLE
-- Critical: Required for payment and SMS verification security
CREATE TABLE IF NOT EXISTS public.csrf_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  token text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.csrf_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own CSRF tokens" ON public.csrf_tokens
  FOR ALL 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_csrf_tokens_user_id ON public.csrf_tokens(user_id);
CREATE INDEX idx_csrf_tokens_expires ON public.csrf_tokens(expires_at);
CREATE INDEX idx_csrf_tokens_token ON public.csrf_tokens(token);

-- 2. FIX PROFILES TABLE - REMOVE PUBLIC ACCESS
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT 
  USING (auth.uid() = id);

-- Allow hosts to view profiles of their confirmed booking guests
CREATE POLICY "Hosts can view guest profiles for bookings" ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.host_id = auth.uid()
        AND bookings.guest_id = profiles.id
        AND bookings.status IN ('confirmed', 'completed')
    )
  );

-- Allow guests to view profiles of hosts they have bookings with
CREATE POLICY "Guests can view host profiles for bookings" ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.guest_id = auth.uid()
        AND bookings.host_id = profiles.id
        AND bookings.status IN ('pending', 'confirmed', 'completed')
    )
  );

-- 3. PROTECT AGENT CONTACT INFORMATION
-- Create public view without sensitive contact data
CREATE OR REPLACE VIEW public.public_agent_locations AS
SELECT 
  id,
  agent_id,
  location_name,
  address,
  city,
  latitude,
  longitude,
  is_active,
  created_at,
  updated_at
FROM public.agent_locations
WHERE is_active = true;

-- Update policy to restrict full contact access
DROP POLICY IF EXISTS "Anyone can view active agent locations" ON public.agent_locations;

-- Authenticated users can view all fields
CREATE POLICY "Authenticated users can view agent locations" ON public.agent_locations
  FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Agents can manage their own locations
-- (Keep existing policy - already secure)

-- 4. ADD ADMIN ACCESS TO ID VERIFICATIONS
CREATE POLICY "Admins can view all verifications" ON public.id_verifications
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update verification status" ON public.id_verifications
  FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. ADD PAYMENT TRANSACTION SECURITY
-- Ensure only owners can update their own transactions
DROP POLICY IF EXISTS "Users can update own transactions" ON public.payment_transactions;

CREATE POLICY "Users cannot update transactions directly" ON public.payment_transactions
  FOR UPDATE
  USING (false); -- Transactions should only be updated by edge functions with service role

-- Add policy for admins to handle refunds
CREATE POLICY "Admins can update payment transactions" ON public.payment_transactions
  FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- 6. CREATE RATE LIMITING TABLE
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier text NOT NULL, -- user_id or IP address
  endpoint text NOT NULL, -- edge function name
  request_count integer DEFAULT 1 NOT NULL,
  window_start timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- No RLS policies - only accessible by edge functions with service role
-- Create indexes for efficient rate limit checks
CREATE INDEX idx_rate_limits_identifier_endpoint ON public.rate_limits(identifier, endpoint);
CREATE INDEX idx_rate_limits_window_start ON public.rate_limits(window_start);

-- Function to check and update rate limits
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_identifier text,
  p_endpoint text,
  p_max_requests integer,
  p_window_minutes integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window_start timestamptz;
  v_request_count integer;
BEGIN
  v_window_start := now() - (p_window_minutes || ' minutes')::interval;
  
  -- Clean up old records
  DELETE FROM public.rate_limits 
  WHERE window_start < v_window_start;
  
  -- Get current count for this identifier and endpoint
  SELECT COALESCE(SUM(request_count), 0)
  INTO v_request_count
  FROM public.rate_limits
  WHERE identifier = p_identifier
    AND endpoint = p_endpoint
    AND window_start >= v_window_start;
  
  -- Check if limit exceeded
  IF v_request_count >= p_max_requests THEN
    RETURN false;
  END IF;
  
  -- Increment counter
  INSERT INTO public.rate_limits (identifier, endpoint, request_count, window_start)
  VALUES (p_identifier, p_endpoint, 1, now())
  ON CONFLICT (identifier, endpoint) 
  DO UPDATE SET 
    request_count = rate_limits.request_count + 1,
    window_start = CASE 
      WHEN rate_limits.window_start < v_window_start THEN now()
      ELSE rate_limits.window_start
    END;
  
  RETURN true;
END;
$$;

-- Add unique constraint for upsert
CREATE UNIQUE INDEX IF NOT EXISTS idx_rate_limits_unique 
ON public.rate_limits(identifier, endpoint);
-- Create table for known/trusted user devices
CREATE TABLE public.known_devices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  device_fingerprint TEXT NOT NULL,
  device_name TEXT,
  browser TEXT,
  os TEXT,
  ip_address TEXT,
  is_trusted BOOLEAN DEFAULT false,
  first_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  login_count INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique constraint for user + device combination
CREATE UNIQUE INDEX idx_known_devices_user_fingerprint ON public.known_devices(user_id, device_fingerprint);

-- Create index for faster lookups
CREATE INDEX idx_known_devices_user_id ON public.known_devices(user_id);

-- Enable RLS
ALTER TABLE public.known_devices ENABLE ROW LEVEL SECURITY;

-- Users can only view their own devices
CREATE POLICY "Users can view their own devices"
ON public.known_devices
FOR SELECT
USING (auth.uid() = user_id);

-- Users can manage their own devices
CREATE POLICY "Users can update their own devices"
ON public.known_devices
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own devices"
ON public.known_devices
FOR DELETE
USING (auth.uid() = user_id);

-- Allow authenticated users to insert their own devices
CREATE POLICY "Users can insert their own devices"
ON public.known_devices
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create function to check and register device
CREATE OR REPLACE FUNCTION public.check_device_fingerprint(
  p_device_fingerprint TEXT,
  p_device_name TEXT DEFAULT NULL,
  p_browser TEXT DEFAULT NULL,
  p_os TEXT DEFAULT NULL,
  p_ip_address TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_device RECORD;
  v_is_new_device BOOLEAN := false;
  v_device_count INTEGER;
BEGIN
  -- Get the current user
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Check if device already exists
  SELECT * INTO v_device
  FROM public.known_devices
  WHERE user_id = v_user_id AND device_fingerprint = p_device_fingerprint;
  
  IF v_device.id IS NOT NULL THEN
    -- Update existing device
    UPDATE public.known_devices
    SET 
      last_seen_at = now(),
      login_count = login_count + 1,
      ip_address = COALESCE(p_ip_address, ip_address),
      device_name = COALESCE(p_device_name, device_name),
      browser = COALESCE(p_browser, browser),
      os = COALESCE(p_os, os)
    WHERE id = v_device.id;
    
    v_is_new_device := false;
  ELSE
    -- Count existing devices
    SELECT COUNT(*) INTO v_device_count
    FROM public.known_devices
    WHERE user_id = v_user_id;
    
    -- Insert new device
    INSERT INTO public.known_devices (
      user_id, device_fingerprint, device_name, browser, os, ip_address, is_trusted
    ) VALUES (
      v_user_id, p_device_fingerprint, p_device_name, p_browser, p_os, p_ip_address,
      CASE WHEN v_device_count = 0 THEN true ELSE false END
    );
    
    v_is_new_device := true;
    
    -- Log security event for new device
    PERFORM public.log_security_event(
      p_event_type := 'new_device_login',
      p_event_category := 'authentication',
      p_action := 'device_registration',
      p_risk_level := CASE WHEN v_device_count > 0 THEN 'medium' ELSE 'low' END,
      p_details := json_build_object(
        'device_fingerprint', p_device_fingerprint,
        'browser', p_browser,
        'os', p_os,
        'ip_address', p_ip_address,
        'existing_device_count', v_device_count
      )::jsonb,
      p_status := 'success'
    );
  END IF;
  
  RETURN json_build_object(
    'success', true,
    'is_new_device', v_is_new_device,
    'is_trusted', COALESCE(v_device.is_trusted, false),
    'device_count', (SELECT COUNT(*) FROM public.known_devices WHERE user_id = v_user_id)
  );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.check_device_fingerprint(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
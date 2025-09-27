-- Fix the search path security warning for the log_customer_data_access function
CREATE OR REPLACE FUNCTION public.log_customer_data_access()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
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
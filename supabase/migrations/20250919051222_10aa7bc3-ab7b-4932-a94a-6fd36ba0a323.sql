-- CRITICAL SECURITY FIXES FOR WEZON

-- 1. Create proper user roles system to prevent role escalation
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 2. Create security definer function for role checking (prevents recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- 3. Update existing role checking functions to use new system
CREATE OR REPLACE FUNCTION public.is_admin_or_moderator(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.user_roles 
    WHERE user_roles.user_id = is_admin_or_moderator.user_id 
      AND role IN ('admin', 'moderator')
  );
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role::TEXT 
  FROM public.user_roles 
  WHERE user_roles.user_id = get_user_role.user_id 
  ORDER BY 
    CASE role 
      WHEN 'admin' THEN 1 
      WHEN 'moderator' THEN 2 
      WHEN 'user' THEN 3 
    END 
  LIMIT 1;
$$;

-- 4. RLS policies for user_roles table
CREATE POLICY "Admins can manage all user roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (user_id = auth.uid());

-- 5. Fix critical data exposure in public views by adding RLS policies

-- Fix agent_bookings_secure view exposure
CREATE POLICY "Admin only access to secure agent bookings"
ON public.agent_bookings_secure
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Fix agent_locations_public view exposure  
CREATE POLICY "Authenticated users only for public agent locations"
ON public.agent_locations_public
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Fix agent_locations_safe view exposure
CREATE POLICY "Authenticated users only for safe agent locations"
ON public.agent_locations_safe
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 6. Migrate existing roles from profiles to user_roles
INSERT INTO public.user_roles (user_id, role, created_by)
SELECT 
  id, 
  CASE 
    WHEN role = 'admin' THEN 'admin'::app_role
    WHEN role = 'moderator' THEN 'moderator'::app_role
    ELSE 'user'::app_role
  END,
  id
FROM public.profiles 
WHERE role IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- 7. Enhanced security audit trigger for role changes
CREATE OR REPLACE FUNCTION public.audit_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_security_event(
      'role_assigned',
      jsonb_build_object(
        'target_user_id', NEW.user_id,
        'new_role', NEW.role,
        'assigned_by', NEW.created_by
      ),
      'critical'
    );
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM public.log_security_event(
      'role_changed',
      jsonb_build_object(
        'target_user_id', NEW.user_id,
        'old_role', OLD.role,
        'new_role', NEW.role,
        'changed_by', auth.uid()
      ),
      'critical'
    );
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_security_event(
      'role_removed',
      jsonb_build_object(
        'target_user_id', OLD.user_id,
        'removed_role', OLD.role,
        'removed_by', auth.uid()
      ),
      'critical'
    );
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create trigger for role change auditing
CREATE TRIGGER audit_user_role_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.audit_role_changes();

-- 8. Update profiles table to prevent direct role modification
CREATE POLICY "Prevent direct role updates on profiles"
ON public.profiles
FOR UPDATE
USING (id = auth.uid())
WITH CHECK (
  (id = auth.uid()) 
  AND (
    role IS NOT DISTINCT FROM (SELECT profiles.role FROM profiles WHERE profiles.id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  )
);

-- 9. Add enhanced logging for sensitive data access
CREATE OR REPLACE FUNCTION public.log_sensitive_data_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.log_security_event(
    'sensitive_data_access',
    jsonb_build_object(
      'table_name', TG_TABLE_NAME,
      'operation', TG_OP,
      'record_id', COALESCE(NEW.id, OLD.id),
      'user_role', public.get_user_role(auth.uid())
    ),
    CASE 
      WHEN public.has_role(auth.uid(), 'admin') THEN 'low'
      WHEN public.has_role(auth.uid(), 'moderator') THEN 'medium'
      ELSE 'high'
    END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Apply logging triggers to sensitive tables
CREATE TRIGGER log_agent_bookings_access
  AFTER SELECT ON public.agent_bookings
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_data_access();

CREATE TRIGGER log_agent_locations_access
  AFTER SELECT ON public.agent_locations
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_data_access();
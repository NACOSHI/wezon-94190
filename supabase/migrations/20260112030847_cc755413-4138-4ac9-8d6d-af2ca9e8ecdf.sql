-- Create a secure function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_primary_role(p_user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role::TEXT FROM user_roles WHERE user_id = p_user_id ORDER BY created_at LIMIT 1),
    'user'
  );
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_primary_role(UUID) TO authenticated;
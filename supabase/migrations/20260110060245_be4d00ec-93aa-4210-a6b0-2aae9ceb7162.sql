-- Drop any existing overly permissive policies on profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Block anonymous access" ON public.profiles;

-- Recreate the SELECT policies with proper security
-- First, drop existing SELECT policies to recreate them with better security
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Guests can view host profiles for bookings" ON public.profiles;
DROP POLICY IF EXISTS "Hosts can view guest profiles for bookings" ON public.profiles;

-- Policy 1: Users can view their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = id);

-- Policy 2: Guests can view host profiles (limited fields via booking relationship)
CREATE POLICY "Guests can view host profiles for bookings" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.bookings
    WHERE bookings.guest_id = auth.uid()
    AND bookings.host_id = profiles.id
    AND bookings.status IN ('pending', 'confirmed', 'completed')
  )
);

-- Policy 3: Hosts can view guest profiles (limited fields via booking relationship)
CREATE POLICY "Hosts can view guest profiles for bookings" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.bookings
    WHERE bookings.host_id = auth.uid()
    AND bookings.guest_id = profiles.id
    AND bookings.status IN ('confirmed', 'completed')
  )
);

-- Create a view that hides sensitive data for public profile display
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  full_name,
  avatar_url,
  verification_level,
  id_verified,
  created_at
FROM public.profiles;

-- Note: phone_number is intentionally excluded from the public view

COMMENT ON VIEW public.public_profiles IS 'Public profile view that excludes sensitive data like phone numbers';
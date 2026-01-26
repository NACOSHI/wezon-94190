-- Fix overly permissive RLS policy for donations insert
-- Drop the current policy
DROP POLICY IF EXISTS "Anyone can create donations" ON public.donations;

-- Create a more restrictive policy - allow authenticated users OR anonymous with valid campaign
CREATE POLICY "Users can create donations for active campaigns" 
ON public.donations FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.donation_campaigns 
    WHERE id = campaign_id AND is_active = true
  )
);
-- Fix the remaining overly permissive INSERT policy on price_history
DROP POLICY IF EXISTS "System can insert price history" ON public.price_history;

-- Price history should only be insertable by authenticated hosts for their properties
CREATE POLICY "Hosts can insert price history for their properties" 
ON public.price_history 
FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.properties
    WHERE properties.id = price_history.property_id
    AND properties.host_id = auth.uid()
  )
);

-- Also fix community_reviews and seasonal_adjustments SELECT policies to require auth
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.community_reviews;
CREATE POLICY "Authenticated users can view reviews" 
ON public.community_reviews 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Anyone can view seasonal adjustments" ON public.seasonal_adjustments;
CREATE POLICY "Authenticated users can view seasonal adjustments" 
ON public.seasonal_adjustments 
FOR SELECT 
USING (auth.uid() IS NOT NULL);
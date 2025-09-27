-- Add property tier enum for luxury, normal, simple categories
CREATE TYPE public.property_tier AS ENUM ('simple', 'normal', 'luxury');

-- Add property_tier column to properties table
ALTER TABLE public.properties 
ADD COLUMN property_tier public.property_tier DEFAULT 'normal';

-- Add property_tier column to vacation_rentals table  
ALTER TABLE public.vacation_rentals
ADD COLUMN property_tier public.property_tier DEFAULT 'normal';

-- Add indexes for better query performance
CREATE INDEX idx_properties_tier ON public.properties(property_tier);
CREATE INDEX idx_vacation_rentals_tier ON public.vacation_rentals(property_tier);
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSearch } from '@/contexts/SearchContext';

interface PropertyCard {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  amenities: string[];
  type: string;
}

export const useFilteredProperties = () => {
  const { filters } = useSearch();

  return useQuery({
    queryKey: ['properties', 'filtered', filters],
    queryFn: async () => {
      let query = supabase
        .from('properties')
        .select('*')
        .eq('is_active', true)
        .eq('verification_status', 'verified');

      // Location filter
      if (filters.location) {
        query = query.ilike('location', `%${filters.location}%`);
      }

      // Price range filter
      if (filters.minPrice > 0 || filters.maxPrice < 1000000) {
        query = query
          .gte('price_per_night', filters.minPrice)
          .lte('price_per_night', filters.maxPrice);
      }

      // Guests filter
      if (filters.guests > 1) {
        query = query.gte('max_guests', filters.guests);
      }

      // Property type filter
      if (filters.propertyTypes.length > 0) {
        query = query.in('property_type', filters.propertyTypes);
      }

      // Amenities filter (check if all selected amenities are present)
      if (filters.amenities.length > 0) {
        query = query.contains('amenities', filters.amenities);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform Supabase data to PropertyCard format
      return (data || []).map((property): PropertyCard => ({
        id: property.id,
        title: property.title,
        location: property.location,
        price: property.price_per_night,
        rating: 4.5, // Default rating - could be fetched from reviews
        reviews: 0, // Default reviews count - could be fetched from reviews table
        image: property.images?.[0] || '/placeholder.svg',
        amenities: property.amenities || [],
        type: property.property_type || 'Property',
      }));
    },
    staleTime: 30000, // 30 seconds
  });
};

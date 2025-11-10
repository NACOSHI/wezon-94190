import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface SearchFilters {
  location: string;
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  propertyTypes: string[];
  amenities: string[];
}

interface SearchContextType {
  filters: SearchFilters;
  updateFilters: (updates: Partial<SearchFilters>) => void;
  resetFilters: () => void;
}

const defaultFilters: SearchFilters = {
  location: '',
  checkIn: null,
  checkOut: null,
  guests: 1,
  minPrice: 0,
  maxPrice: 1000000,
  minRating: 0,
  propertyTypes: [],
  amenities: [],
};

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<SearchFilters>(() => {
    // Initialize from URL params
    const location = searchParams.get('location') || '';
    const checkIn = searchParams.get('checkIn') ? new Date(searchParams.get('checkIn')!) : null;
    const checkOut = searchParams.get('checkOut') ? new Date(searchParams.get('checkOut')!) : null;
    const guests = parseInt(searchParams.get('guests') || '1');
    const minPrice = parseInt(searchParams.get('minPrice') || '0');
    const maxPrice = parseInt(searchParams.get('maxPrice') || '1000000');
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    const propertyTypes = searchParams.get('propertyTypes')?.split(',').filter(Boolean) || [];
    const amenities = searchParams.get('amenities')?.split(',').filter(Boolean) || [];

    return {
      location,
      checkIn,
      checkOut,
      guests,
      minPrice,
      maxPrice,
      minRating,
      propertyTypes,
      amenities,
    };
  });

  const updateFilters = (updates: Partial<SearchFilters>) => {
    setFilters(prev => {
      const newFilters = { ...prev, ...updates };
      
      // Update URL params
      const params = new URLSearchParams();
      if (newFilters.location) params.set('location', newFilters.location);
      if (newFilters.checkIn) params.set('checkIn', newFilters.checkIn.toISOString());
      if (newFilters.checkOut) params.set('checkOut', newFilters.checkOut.toISOString());
      if (newFilters.guests > 1) params.set('guests', newFilters.guests.toString());
      if (newFilters.minPrice > 0) params.set('minPrice', newFilters.minPrice.toString());
      if (newFilters.maxPrice < 1000000) params.set('maxPrice', newFilters.maxPrice.toString());
      if (newFilters.minRating > 0) params.set('minRating', newFilters.minRating.toString());
      if (newFilters.propertyTypes.length) params.set('propertyTypes', newFilters.propertyTypes.join(','));
      if (newFilters.amenities.length) params.set('amenities', newFilters.amenities.join(','));
      
      setSearchParams(params);
      return newFilters;
    });
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSearchParams(new URLSearchParams());
  };

  return (
    <SearchContext.Provider value={{ filters, updateFilters, resetFilters }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within SearchProvider');
  }
  return context;
};

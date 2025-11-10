import React, { memo } from 'react';
import PropertyCard from "@/components/PropertyCard";

interface Property {
  id: string | number;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  amenities: string[];
  type: string;
  services?: Array<{
    name: string;
    price: number;
    description: string;
  }>;
}

interface PropertyGridProps {
  properties: Property[];
}

export const PropertyGrid = memo(({ properties }: PropertyGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {properties.map((property) => (
        <div key={property.id} className="animate-fade-in">
          <PropertyCard property={property} />
        </div>
      ))}
    </div>
  );
});

PropertyGrid.displayName = 'PropertyGrid';
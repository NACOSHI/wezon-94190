import React, { memo } from 'react';
import RestaurantCard from "@/components/RestaurantCard";

interface Restaurant {
  id: number;
  name: string;
  title: string;
  location: string;
  cuisine: string[];
  priceRange: string;
  rating: number;
  reviews: number;
  image: string;
  features: string[];
  type: string;
  openingHours: string;
  services: Array<{
    name: string;
    price: number;
    description: string;
  }>;
}

interface RestaurantGridProps {
  restaurants: Restaurant[];
}

export const RestaurantGrid = memo(({ restaurants }: RestaurantGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {restaurants.map((restaurant) => (
        <div key={restaurant.id} className="animate-fade-in">
          <RestaurantCard restaurant={restaurant} />
        </div>
      ))}
    </div>
  );
});

RestaurantGrid.displayName = 'RestaurantGrid';
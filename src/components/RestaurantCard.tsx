import React, { memo } from 'react';
import { Star, MapPin, Clock, Utensils } from 'lucide-react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LazyImage } from "@/components/optimization/LazyImage";
import { HygieneRatingBadge, AgentVerifiedBadge } from '@/components/VerificationBadge';
import { CurrencyDisplay } from '@/components/CurrencyDisplay';

interface Restaurant {
  id: number;
  title: string;
  location: string;
  priceRange: string;
  rating: number;
  reviews: number;
  image: string;
  cuisine: string[];
  type: string;
  openingHours: string;
  services: Array<{
    name: string;
    price: number;
    description: string;
  }>;
  isVerifiedByAgent?: boolean;
  hygieneRating?: number;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const RestaurantCard = memo(({ restaurant }: RestaurantCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group">
      <div className="relative">
        <LazyImage
          src={restaurant.image}
          alt={restaurant.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-white/90 text-gray-800">
            {restaurant.type}
          </Badge>
        </div>
        {restaurant.isVerifiedByAgent && (
          <div className="absolute bottom-3 left-3">
            <AgentVerifiedBadge size="sm" />
          </div>
        )}
        {restaurant.hygieneRating && (
          <div className="absolute bottom-3 right-3">
            <HygieneRatingBadge rating={restaurant.hygieneRating} size="sm" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <div className="flex items-center bg-white/90 rounded-full px-2 py-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
            <span className="text-xs font-medium text-gray-800">{restaurant.rating}</span>
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-1">
              {restaurant.title}
            </h3>
            <div className="flex items-center text-gray-600 text-sm mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              <span>{restaurant.location}</span>
            </div>
            <div className="flex items-center text-gray-600 text-sm">
              <Clock className="h-4 w-4 mr-1" />
              <span>{restaurant.openingHours}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <Utensils className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium text-gray-900">{restaurant.priceRange}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
              <span>{restaurant.rating} ({restaurant.reviews} avis)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {restaurant.cuisine.slice(0, 3).map((item, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {item}
              </Badge>
            ))}
          </div>

          {restaurant.services.length > 0 && (
            <div className="border-t pt-3">
              <p className="text-sm font-medium text-gray-700 mb-2">Services disponibles:</p>
              <div className="space-y-1">
                {restaurant.services.slice(0, 2).map((service, index) => (
                  <div key={index} className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">{service.name}</span>
                    <CurrencyDisplay amount={service.price} priceClassName="text-xs font-medium text-orange-600" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
            Réserver une table
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

RestaurantCard.displayName = 'RestaurantCard';

export default RestaurantCard;

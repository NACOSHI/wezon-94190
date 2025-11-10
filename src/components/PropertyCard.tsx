
import React, { memo, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LazyImage } from "@/components/optimization/LazyImage";
import { Star, MapPin, Wifi, Car, Utensils, Snowflake, Sparkles } from 'lucide-react';

interface Service {
  name: string;
  price: number;
  description: string;
}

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
  services?: Service[];
}

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = memo(({ property }) => {
  const getAmenityIcon = useMemo(() => (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
        return <Wifi className="h-3 w-3" />;
      case 'parking':
        return <Car className="h-3 w-3" />;
      case 'cuisine':
        return <Utensils className="h-3 w-3" />;
      case 'climatisation':
        return <Snowflake className="h-3 w-3" />;
      default:
        return null;
    }
  }, []);

  const getServiceIcon = useMemo(() => (serviceName: string) => {
    switch (serviceName.toLowerCase()) {
      case 'location de voiture':
      case 'car rental':
        return <Car className="h-3 w-3" />;
      case 'nettoyage':
      case 'cleaning services':
        return <Sparkles className="h-3 w-3" />;
      default:
        return null;
    }
  }, []);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
      <div className="relative">
        <LazyImage
          src={property.image}
          alt={property.title}
          className="w-full h-48 object-cover"
        />
        <Badge className="absolute top-3 left-3 bg-white/90 text-gray-800 hover:bg-white">
          {property.type}
        </Badge>
        <div className="absolute top-3 right-3 bg-white/90 rounded-full px-2 py-1 flex items-center gap-1">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-medium">{property.rating}</span>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-gray-800 line-clamp-2 mb-1">
              {property.title}
            </h3>
            <div className="flex items-center text-gray-500 text-sm">
              <MapPin className="h-3 w-3 mr-1" />
              {property.location}
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {property.amenities.slice(0, 4).map((amenity, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="text-xs flex items-center gap-1"
              >
                {getAmenityIcon(amenity)}
                {amenity}
              </Badge>
            ))}
            {property.amenities.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{property.amenities.length - 4}
              </Badge>
            )}
          </div>

          {property.services && property.services.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Services disponibles:</h4>
              <div className="flex flex-wrap gap-1">
                {property.services.slice(0, 2).map((service, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-xs flex items-center gap-1 border-orange-300 text-orange-600"
                  >
                    {getServiceIcon(service.name)}
                    {service.name} - {service.price.toLocaleString()} FCFA
                  </Badge>
                ))}
                {property.services.length > 2 && (
                  <Badge variant="outline" className="text-xs border-orange-300 text-orange-600">
                    +{property.services.length - 2} services
                  </Badge>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-gray-800">
                {property.price.toLocaleString()} FCFA
              </span>
              <span className="text-sm text-gray-500 ml-1">/ nuit</span>
            </div>
            <div className="text-sm text-gray-500">
              {property.reviews} avis
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

PropertyCard.displayName = 'PropertyCard';

export default PropertyCard;

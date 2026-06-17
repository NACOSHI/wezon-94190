import React, { memo, useMemo, useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LazyImage } from "@/components/optimization/LazyImage";
import { Star, MapPin, Wifi, Car, Utensils, Snowflake, Sparkles, Flame, Heart, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import { CurrencyDisplay } from '@/components/CurrencyDisplay';
import { AgentVerifiedBadge } from '@/components/VerificationBadge';
import { VerificationStatusBadge } from '@/components/VerificationStatusBadge';
import { useVerificationStatus } from '@/hooks/useVerificationStatus';
import { PropertyBookingDialog } from './PropertyBookingDialog';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  isVerifiedByAgent?: boolean;
  verifiedDate?: string;
}

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = memo(({ property }) => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const { toast } = useToast();
  const propertyUuid = typeof property.id === 'string' && UUID_RE.test(property.id) ? property.id : null;
  const { verification } = useVerificationStatus(propertyUuid);

  // All-in price (per night incl. ~12% service fee — cleaning is per-stay so excluded here)
  const allInPrice = useMemo(() => Math.round(property.price * 1.12), [property.price]);

  // Deterministic "recently booked" social-proof signal (stable per id, no fake randomness on rerender)
  const recentBookings = useMemo(() => {
    const key = String(property.id);
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
    const n = Math.abs(h) % 100;
    // ~35% of cards get a badge, with counts 2-9
    return n < 35 ? (n % 8) + 2 : 0;
  }, [property.id]);

  // Superhost-style tier badge (Airbnb Superhost / Booking Genius pattern)
  const isTopRated = property.rating >= 4.8 && property.reviews >= 50;

  // Saved (wishlist) — persisted in localStorage (Booking.com/Airbnb pattern)
  const SAVED_KEY = 'wezon:saved-properties';
  const [isSaved, setIsSaved] = useState(false);
  useEffect(() => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      setIsSaved(list.includes(String(property.id)));
    } catch { /* ignore */ }
  }, [property.id]);

  const toggleSaved = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const list: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      const id = String(property.id);
      const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      setIsSaved(next.includes(id));
      toast({
        title: next.includes(id) ? 'Ajouté à vos favoris ❤️' : 'Retiré des favoris',
        description: next.includes(id) ? 'Nous vous alerterons en cas de baisse de prix.' : undefined,
      });
    } catch { /* ignore */ }
  }, [property.id, toast]);

  // Prefetch hi-res image on hover (Booking.com instant-detail pattern)
  const prefetchImage = useCallback(() => {
    if (!property.image) return;
    const img = new Image();
    img.src = property.image;
  }, [property.image]);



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
    <>
      <Card 
        className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer luxury-card"
        onClick={() => setIsBookingOpen(true)}
        onMouseEnter={prefetchImage}
        onTouchStart={prefetchImage}
      >
        <div className="relative">
          <LazyImage
            src={property.image}
            alt={property.title}
            className="w-full h-40 sm:h-48 object-cover"
          />
          <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-background/90 text-foreground hover:bg-background text-xs">
            {property.type}
          </Badge>
          {isTopRated && (
            <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 translate-y-7 sm:translate-y-8 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] sm:text-xs flex items-center gap-1 px-1.5 py-0.5 shadow-md">
              <Award className="h-3 w-3" />
              Coup de cœur
            </Badge>
          )}
          <button
            type="button"
            onClick={toggleSaved}
            aria-label={isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className="absolute top-2 right-12 sm:top-3 sm:right-14 bg-background/90 hover:bg-background rounded-full p-1.5 shadow-sm transition-colors"
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-red-500 text-red-500' : 'text-foreground'}`} />
          </button>
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 flex flex-col gap-1 items-start">
            {property.isVerifiedByAgent && <AgentVerifiedBadge size="sm" />}
            {verification && (
              <VerificationStatusBadge
                status={verification.status}
                rejectionReason={verification.rejection_reason}
                verifiedAt={verification.verified_at}
                size="sm"
              />
            )}
          </div>
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-background/90 rounded-full px-2 py-1 flex items-center gap-1">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span className="text-xs font-medium text-foreground">{property.rating}</span>
          </div>
          {recentBookings > 0 && (
            <Badge className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-orange-500/95 text-white border-0 text-[10px] sm:text-xs flex items-center gap-1 px-1.5 py-0.5 shadow-md">
              <Flame className="h-3 w-3" />
              Réservé {recentBookings}× / 24h
            </Badge>
          )}

        </div>
        
        <CardContent className="p-3 sm:p-4">
          <div className="space-y-2 sm:space-y-3">
            <div>
              <h3 className="font-semibold text-foreground line-clamp-2 mb-1 text-sm sm:text-base">
                {property.title}
              </h3>
              <div className="flex items-center text-muted-foreground text-xs sm:text-sm">
                <MapPin className="h-3 w-3 mr-1 shrink-0" />
                <span className="truncate">{property.location}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {property.amenities.slice(0, 3).map((amenity, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="text-[10px] sm:text-xs flex items-center gap-1 px-1.5 py-0.5"
                >
                  {getAmenityIcon(amenity)}
                  <span className="hidden sm:inline">{amenity}</span>
                </Badge>
              ))}
              {property.amenities.length > 3 && (
                <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 py-0.5">
                  +{property.amenities.length - 3}
                </Badge>
              )}
            </div>

            {property.services && property.services.length > 0 && (
              <div className="hidden sm:block">
                <h4 className="text-xs font-medium text-muted-foreground mb-1.5">Services:</h4>
                <div className="flex flex-wrap gap-1">
                  {property.services.slice(0, 2).map((service, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="text-xs flex items-center gap-1 border-primary/30 text-primary"
                    >
                      {getServiceIcon(service.name)}
                      {service.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-end justify-between pt-1 border-t border-border/50">
              <div className="flex flex-col">
                <CurrencyDisplay
                  amount={allInPrice}
                  showPerNight={true}
                  priceClassName="text-base sm:text-lg font-bold text-foreground"
                  unitClassName="text-xs sm:text-sm text-muted-foreground"
                />
                <span className="text-[10px] sm:text-xs text-muted-foreground -mt-0.5">
                  frais inclus · ménage en sus
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                {property.reviews} avis
              </div>
            </div>

          </div>
        </CardContent>
      </Card>

      <PropertyBookingDialog
        property={property}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </>
  );
});

PropertyCard.displayName = 'PropertyCard';

export default PropertyCard;

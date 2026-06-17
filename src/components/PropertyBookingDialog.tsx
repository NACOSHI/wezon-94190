import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import {
  Calendar,
  Users,
  MapPin,
  Star,
  Globe,
  ArrowRight,
  Shield,
  Zap,
  Gift,
} from 'lucide-react';
import { CurrencyDisplay } from './CurrencyDisplay';
import { useDiasporaMode } from '@/hooks/useDiasporaMode';
import { BookForFamily } from './BookForFamily';
import { DualPriceDisplay } from './DiasporaMode';
import { useToast } from '@/hooks/use-toast';
import { AgentVerifiedBadge } from './VerificationBadge';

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

interface PropertyBookingDialogProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

export const PropertyBookingDialog: React.FC<PropertyBookingDialogProps> = ({
  property,
  isOpen,
  onClose,
}) => {
  const { toast } = useToast();
  const { isDiasporaMode, getDualPriceDisplay } = useDiasporaMode();
  
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [showFamilyBooking, setShowFamilyBooking] = useState(false);

  // Calculate nights
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 1;
  };

  const nights = calculateNights();
  const subtotal = property.price * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const cleaningFee = 15000;
  const total = subtotal + serviceFee + cleaningFee;

  const handleStandardBooking = () => {
    if (!checkIn || !checkOut) {
      toast({
        title: "Dates requises",
        description: "Veuillez sélectionner vos dates d'arrivée et de départ",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Réservation en cours...",
      description: "Redirection vers le paiement",
    });
    
    // Here you would integrate with the actual booking system
    onClose();
  };

  const handleFamilyBookingConfirm = (options: any) => {
    toast({
      title: "Réservation Diaspora confirmée! 🎉",
      description: options.isGiftBooking 
        ? "Votre cadeau sera une belle surprise pour votre famille!"
        : "Votre famille recevra un SMS avec tous les détails",
    });
    setShowFamilyBooking(false);
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto pb-24 sm:pb-6">

          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Réserver ce logement
              {property.isVerifiedByAgent && <AgentVerifiedBadge size="sm" />}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Property Summary */}
            <Card className="bg-muted/30">
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm line-clamp-2">{property.title}</h4>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{property.location}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-accent text-accent" />
                        <span className="text-xs font-medium">{property.rating}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        ({property.reviews} avis)
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Diaspora Mode Banner */}
            {isDiasporaMode && (
              <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Mode Diaspora actif</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => setShowFamilyBooking(true)}
                    >
                      <Gift className="h-3 w-3 mr-1" />
                      Réserver pour ma famille
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Booking Details */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Arrivée</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Départ</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Voyageurs</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                  >
                    -
                  </Button>
                  <span className="w-8 text-center font-medium">{guests}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setGuests(guests + 1)}
                  >
                    +
                  </Button>
                  <Users className="h-4 w-4 text-muted-foreground ml-2" />
                </div>
              </div>
            </div>

            <Separator />

            {/* Price Summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  <CurrencyDisplay amount={property.price} /> × {nights} nuit{nights > 1 ? 's' : ''}
                </span>
                {isDiasporaMode ? (
                  <DualPriceDisplay localAmount={subtotal} />
                ) : (
                  <CurrencyDisplay amount={subtotal} />
                )}
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Frais de service</span>
                {isDiasporaMode ? (
                  <DualPriceDisplay localAmount={serviceFee} />
                ) : (
                  <CurrencyDisplay amount={serviceFee} />
                )}
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Frais de ménage</span>
                {isDiasporaMode ? (
                  <DualPriceDisplay localAmount={cleaningFee} />
                ) : (
                  <CurrencyDisplay amount={cleaningFee} />
                )}
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                {isDiasporaMode ? (
                  <DualPriceDisplay localAmount={total} showRate />
                ) : (
                  <CurrencyDisplay amount={total} priceClassName="text-lg font-bold" />
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                className="w-full bg-gradient-to-r from-primary to-accent"
                onClick={handleStandardBooking}
              >
                <Zap className="h-4 w-4 mr-2" />
                Réserver maintenant
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>

              {isDiasporaMode && (
                <Button
                  variant="outline"
                  className="w-full border-primary text-primary hover:bg-primary/10"
                  onClick={() => setShowFamilyBooking(true)}
                >
                  <Globe className="h-4 w-4 mr-2" />
                  Réserver pour ma famille
                  <Gift className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2">
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                <span>Paiement sécurisé</span>
              </div>
              <div className="flex items-center gap-1">
                <Zap className="h-3 w-3" />
                <span>Confirmation instantanée</span>
              </div>
            </div>
          </div>

          {/* Sticky mobile reserve bar (Airbnb pattern) */}
          <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-t border-border px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
            <div className="flex flex-col">
              <CurrencyDisplay amount={total} priceClassName="text-base font-bold" />
              <span className="text-[10px] text-muted-foreground">total · {nights} nuit{nights > 1 ? 's' : ''}</span>
            </div>
            <Button
              size="sm"
              className="flex-1 bg-gradient-to-r from-primary to-accent"
              onClick={handleStandardBooking}
            >
              <Zap className="h-4 w-4 mr-1.5" />
              Réserver
            </Button>
          </div>
        </DialogContent>
      </Dialog>


      {/* Family Booking Dialog */}
      <BookForFamily
        propertyTitle={property.title}
        propertyLocation={property.location}
        pricePerNight={property.price}
        totalNights={nights}
        checkIn={checkIn}
        checkOut={checkOut}
        onConfirmBooking={handleFamilyBookingConfirm}
        isOpen={showFamilyBooking}
        onClose={() => setShowFamilyBooking(false)}
      />
    </>
  );
};

export default PropertyBookingDialog;

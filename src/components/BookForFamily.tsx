import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Globe,
  Users,
  Gift,
  Shield,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  MapPin,
  Calendar,
  Phone,
  AlertCircle,
} from 'lucide-react';
import { useDiasporaMode } from '@/hooks/useDiasporaMode';
import { DiasporaMode, DualPriceDisplay, GiftBookingCard } from './DiasporaMode';
import { useToast } from '@/hooks/use-toast';

interface BookForFamilyProps {
  propertyTitle: string;
  propertyLocation: string;
  pricePerNight: number;
  totalNights: number;
  checkIn: string;
  checkOut: string;
  onConfirmBooking: (options: DiasporaBookingOptions) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface DiasporaBookingOptions {
  isGiftBooking: boolean;
  giftMessage?: string;
  giftOccasion?: string;
  agentEscort: boolean;
  sendSmsToFamily: boolean;
  selectedFamilyContactId?: string;
}

export const BookForFamily: React.FC<BookForFamilyProps> = ({
  propertyTitle,
  propertyLocation,
  pricePerNight,
  totalNights,
  checkIn,
  checkOut,
  onConfirmBooking,
  isOpen,
  onClose
}) => {
  const { toast } = useToast();
  const {
    isDiasporaMode,
    familyContacts,
    getDualPriceDisplay,
    createDiasporaBooking,
  } = useDiasporaMode();

  const [step, setStep] = useState(1);
  const [options, setOptions] = useState<DiasporaBookingOptions>({
    isGiftBooking: false,
    agentEscort: false,
    sendSmsToFamily: true,
    selectedFamilyContactId: familyContacts[0]?.id
  });

  const totalPrice = pricePerNight * totalNights;
  const agentEscortFee = 15000; // 15,000 FCFA
  const finalTotal = totalPrice + (options.agentEscort ? agentEscortFee : 0);

  const prices = getDualPriceDisplay(finalTotal);

  const handleConfirm = () => {
    if (options.sendSmsToFamily && !options.selectedFamilyContactId && familyContacts.length === 0) {
      toast({
        title: "Contact requis",
        description: "Ajoutez un contact famille pour recevoir les SMS",
        variant: "destructive"
      });
      return;
    }

    onConfirmBooking(options);
    onClose();
    
    toast({
      title: "Réservation confirmée! 🎉",
      description: options.isGiftBooking 
        ? "Votre cadeau sera une belle surprise!"
        : "Votre famille recevra un SMS de confirmation",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-primary/10">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>Réserver pour ma famille</DialogTitle>
              <DialogDescription>
                Réservez depuis l'étranger, votre famille profite sur place
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Property Summary */}
          <Card className="bg-muted/30">
            <CardContent className="p-4">
              <h4 className="font-semibold">{propertyTitle}</h4>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {propertyLocation}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {totalNights} nuit{totalNights > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-sm text-muted-foreground">Total</span>
                <DualPriceDisplay localAmount={finalTotal} showRate />
              </div>
            </CardContent>
          </Card>

          {/* Diaspora Options */}
          <div className="space-y-3">
            {/* Gift Booking */}
            <div className="flex items-start space-x-3 p-3 rounded-lg border">
              <Checkbox
                id="gift"
                checked={options.isGiftBooking}
                onCheckedChange={(checked) => 
                  setOptions({ ...options, isGiftBooking: checked as boolean })
                }
              />
              <div className="flex-1">
                <Label htmlFor="gift" className="flex items-center gap-2 cursor-pointer">
                  <Gift className="h-4 w-4 text-pink-500" />
                  Réservation Cadeau
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Gardez la surprise! Votre famille ne verra pas le prix
                </p>
              </div>
            </div>

            {/* Agent Escort */}
            <div className="flex items-start space-x-3 p-3 rounded-lg border">
              <Checkbox
                id="escort"
                checked={options.agentEscort}
                onCheckedChange={(checked) => 
                  setOptions({ ...options, agentEscort: checked as boolean })
                }
              />
              <div className="flex-1">
                <Label htmlFor="escort" className="flex items-center gap-2 cursor-pointer">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  Escorte Agent Wezon
                  <Badge variant="secondary" className="text-xs">
                    +{agentEscortFee.toLocaleString()} FCFA
                  </Badge>
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Un agent accompagne votre famille jusqu'au logement
                </p>
              </div>
            </div>

            {/* SMS to Family */}
            <div className="flex items-start space-x-3 p-3 rounded-lg border">
              <Checkbox
                id="sms"
                checked={options.sendSmsToFamily}
                onCheckedChange={(checked) => 
                  setOptions({ ...options, sendSmsToFamily: checked as boolean })
                }
              />
              <div className="flex-1">
                <Label htmlFor="sms" className="flex items-center gap-2 cursor-pointer">
                  <MessageSquare className="h-4 w-4 text-blue-500" />
                  SMS de confirmation
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Votre famille reçoit l'adresse et les détails par SMS
                </p>
              </div>
            </div>
          </div>

          {/* Family Contact Selection */}
          {options.sendSmsToFamily && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Envoyer le SMS à:
              </Label>
              {familyContacts.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed text-center">
                  <AlertCircle className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Aucun contact famille enregistré
                  </p>
                  <Button variant="link" size="sm" className="mt-1">
                    Ajouter un contact
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {familyContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        options.selectedFamilyContactId === contact.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setOptions({ ...options, selectedFamilyContactId: contact.id })}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{contact.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {contact.relationship}
                          </Badge>
                        </div>
                        {options.selectedFamilyContactId === contact.id && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 ml-6">
                        {contact.phone_number}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Price Summary */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{pricePerNight.toLocaleString()} FCFA × {totalNights} nuit{totalNights > 1 ? 's' : ''}</span>
              <span>{totalPrice.toLocaleString()} FCFA</span>
            </div>
            {options.agentEscort && (
              <div className="flex justify-between text-sm">
                <span>Escorte Agent</span>
                <span>{agentEscortFee.toLocaleString()} FCFA</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <DualPriceDisplay localAmount={finalTotal} />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Annuler
          </Button>
          <Button 
            onClick={handleConfirm}
            className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent"
          >
            Confirmer la réservation
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BookForFamily;

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageCircle, 
  Phone, 
  CalendarIcon, 
  Users, 
  MapPin, 
  Check, 
  ArrowRight,
  Smartphone,
  Clock,
  Shield
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface WhatsAppBookingProps {
  propertyName?: string;
  propertyId?: string;
  hostPhone?: string;
}

export const WhatsAppBooking = ({ 
  propertyName = "Hébergement",
  propertyId,
  hostPhone = "+228 90 XX XX XX"
}: WhatsAppBookingProps) => {
  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState<Date>();
  const [checkOut, setCheckOut] = useState<Date>();
  const [guests, setGuests] = useState('2');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [bookingType, setBookingType] = useState<'property' | 'car' | 'restaurant'>('property');

  const generateWhatsAppMessage = () => {
    const lines = [
      `🏠 *Demande de réservation WEZON*`,
      ``,
      `📍 ${propertyName}`,
      checkIn ? `📅 Arrivée: ${format(checkIn, 'dd MMMM yyyy', { locale: fr })}` : '',
      checkOut ? `📅 Départ: ${format(checkOut, 'dd MMMM yyyy', { locale: fr })}` : '',
      `👥 Voyageurs: ${guests}`,
      ``,
      message ? `💬 Message: ${message}` : '',
      ``,
      `📱 Contact: ${phone}`,
      ``,
      `Réservé via WEZON - La plateforme de voyage West Africa 🌍`
    ].filter(Boolean).join('\n');

    return encodeURIComponent(lines);
  };

  const handleWhatsAppRedirect = () => {
    const whatsappNumber = hostPhone.replace(/\D/g, '');
    const messageText = generateWhatsAppMessage();
    window.open(`https://wa.me/${whatsappNumber}?text=${messageText}`, '_blank');
  };

  const features = [
    { icon: <Clock className="h-4 w-4" />, text: 'Réponse en moins de 2h' },
    { icon: <Shield className="h-4 w-4" />, text: 'Paiement sécurisé' },
    { icon: <MessageCircle className="h-4 w-4" />, text: 'Discussion directe' },
  ];

  return (
    <Card className="border-green-200 dark:border-green-800 overflow-hidden">
      <div className="bg-gradient-to-r from-green-500 to-green-600 p-4">
        <div className="flex items-center gap-3 text-white">
          <div className="p-2 bg-white/20 rounded-full">
            <MessageCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Réservez via WhatsApp</h3>
            <p className="text-sm text-white/80">Rapide, simple et direct</p>
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= s 
                  ? 'bg-green-500 text-white' 
                  : 'bg-muted text-muted-foreground'
              }`}>
                {step > s ? <Check className="h-4 w-4" /> : s}
              </div>
              {s < 3 && (
                <div className={`w-12 sm:w-20 h-1 mx-1 ${
                  step > s ? 'bg-green-500' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Select Dates */}
        {step === 1 && (
          <div className="space-y-4">
            <h4 className="font-semibold">Sélectionnez vos dates</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Arrivée</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {checkIn ? format(checkIn, 'dd/MM/yyyy') : 'Date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkIn}
                      onSelect={setCheckIn}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label className="text-sm">Départ</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {checkOut ? format(checkOut, 'dd/MM/yyyy') : 'Date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkOut}
                      onSelect={setCheckOut}
                      disabled={(date) => date < (checkIn || new Date())}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <Label className="text-sm">Nombre de voyageurs</Label>
              <Select value={guests} onValueChange={setGuests}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <SelectItem key={n} value={n.toString()}>
                      {n} {n === 1 ? 'voyageur' : 'voyageurs'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full bg-green-500 hover:bg-green-600"
              onClick={() => setStep(2)}
              disabled={!checkIn || !checkOut}
            >
              Continuer
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Step 2: Contact Details */}
        {step === 2 && (
          <div className="space-y-4">
            <h4 className="font-semibold">Vos coordonnées</h4>
            
            <div>
              <Label className="text-sm">Numéro WhatsApp</Label>
              <div className="flex gap-2">
                <Select defaultValue="+228">
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="+228">🇹🇬 +228</SelectItem>
                    <SelectItem value="+233">🇬🇭 +233</SelectItem>
                    <SelectItem value="+234">🇳🇬 +234</SelectItem>
                    <SelectItem value="+225">🇨🇮 +225</SelectItem>
                  </SelectContent>
                </Select>
                <Input 
                  placeholder="90 XX XX XX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm">Message (optionnel)</Label>
              <Textarea 
                placeholder="Ex: Nous arrivons tard le soir, est-ce possible d'avoir les clés..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Retour
              </Button>
              <Button 
                className="flex-1 bg-green-500 hover:bg-green-600"
                onClick={() => setStep(3)}
                disabled={!phone}
              >
                Continuer
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="space-y-4">
            <h4 className="font-semibold">Récapitulatif</h4>
            
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Hébergement</span>
                <span className="font-medium">{propertyName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Arrivée</span>
                <span className="font-medium">
                  {checkIn && format(checkIn, 'dd MMMM yyyy', { locale: fr })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Départ</span>
                <span className="font-medium">
                  {checkOut && format(checkOut, 'dd MMMM yyyy', { locale: fr })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Voyageurs</span>
                <span className="font-medium">{guests}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Votre numéro</span>
                <span className="font-medium">{phone}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                Modifier
              </Button>
              <Button 
                className="flex-1 bg-green-500 hover:bg-green-600"
                onClick={handleWhatsAppRedirect}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Envoyer sur WhatsApp
              </Button>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="flex flex-wrap gap-2 pt-2 border-t">
          {features.map((feature, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {feature.icon}
              <span className="ml-1">{feature.text}</span>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WhatsAppBooking;

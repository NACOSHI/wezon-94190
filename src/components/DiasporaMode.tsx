import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  Phone,
  Gift,
  MapPin,
  MessageSquare,
  Shield,
  UserPlus,
  Trash2,
  Check,
  ArrowRightLeft,
  Heart,
  PartyPopper,
  CalendarDays,
} from 'lucide-react';
import { useDiasporaMode, FamilyContact, DIASPORA_CURRENCIES } from '@/hooks/useDiasporaMode';

interface DiasporaModeProps {
  onBookForFamily?: () => void;
  showBookingOptions?: boolean;
}

export const DiasporaMode: React.FC<DiasporaModeProps> = ({
  onBookForFamily,
  showBookingOptions = true
}) => {
  const {
    isDiasporaMode,
    userCountry,
    familyContacts,
    loading,
    setIsDiasporaMode,
    addFamilyContact,
    removeFamilyContact,
    getDualPriceDisplay,
  } = useDiasporaMode();

  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone_number: '',
    relationship: 'parent',
    preferred_language: 'fr',
    is_primary: false,
    can_receive_sms: true,
    country: 'TG'
  });

  const handleAddContact = async () => {
    await addFamilyContact(newContact as Omit<FamilyContact, 'id'>);
    setShowAddContact(false);
    setNewContact({
      name: '',
      phone_number: '',
      relationship: 'parent',
      preferred_language: 'fr',
      is_primary: false,
      can_receive_sms: true,
      country: 'TG'
    });
  };

  const diasporaCurrency = userCountry 
    ? DIASPORA_CURRENCIES[userCountry as keyof typeof DIASPORA_CURRENCIES] 
    : null;

  const giftOccasions = [
    { value: 'birthday', label: 'Anniversaire', icon: PartyPopper },
    { value: 'holiday', label: 'Vacances', icon: CalendarDays },
    { value: 'surprise', label: 'Surprise', icon: Gift },
    { value: 'celebration', label: 'Célébration', icon: Heart },
  ];

  return (
    <div className="space-y-4">
      {/* Diaspora Mode Toggle */}
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Mode Diaspora</CardTitle>
                <CardDescription>
                  Réservez depuis l'étranger pour votre famille en Afrique
                </CardDescription>
              </div>
            </div>
            <Switch
              checked={isDiasporaMode}
              onCheckedChange={setIsDiasporaMode}
            />
          </div>
        </CardHeader>

        {isDiasporaMode && (
          <CardContent className="space-y-4">
            {/* Currency Info */}
            {diasporaCurrency && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Vous payez en <strong>{diasporaCurrency.code}</strong>, 
                  votre famille voit en <strong>FCFA</strong>
                </span>
              </div>
            )}

            {/* Family Contacts */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Contacts Famille
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowAddContact(true)}
                >
                  <UserPlus className="h-4 w-4 mr-1" />
                  Ajouter
                </Button>
              </div>

              {familyContacts.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Ajoutez un contact pour qu'il reçoive les SMS de confirmation</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {familyContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{contact.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {contact.phone_number} • {contact.relationship}
                          </p>
                        </div>
                        {contact.is_primary && (
                          <Badge variant="secondary" className="text-xs">
                            Principal
                          </Badge>
                        )}
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removeFamilyContact(contact.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Features */}
            {showBookingOptions && (
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg border bg-card text-center">
                  <Gift className="h-5 w-5 mx-auto mb-1 text-pink-500" />
                  <p className="text-xs font-medium">Réservation Cadeau</p>
                  <p className="text-[10px] text-muted-foreground">Surprise pour la famille</p>
                </div>
                <div className="p-3 rounded-lg border bg-card text-center">
                  <Shield className="h-5 w-5 mx-auto mb-1 text-emerald-500" />
                  <p className="text-xs font-medium">Escorte Agent</p>
                  <p className="text-[10px] text-muted-foreground">Accompagnement sur place</p>
                </div>
                <div className="p-3 rounded-lg border bg-card text-center">
                  <MessageSquare className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                  <p className="text-xs font-medium">SMS Famille</p>
                  <p className="text-[10px] text-muted-foreground">Confirmation en local</p>
                </div>
                <div className="p-3 rounded-lg border bg-card text-center">
                  <MapPin className="h-5 w-5 mx-auto mb-1 text-orange-500" />
                  <p className="text-xs font-medium">Reçu Local</p>
                  <p className="text-[10px] text-muted-foreground">En devise locale</p>
                </div>
              </div>
            )}

            {onBookForFamily && (
              <Button 
                className="w-full bg-gradient-to-r from-primary to-accent"
                onClick={onBookForFamily}
              >
                <Gift className="h-4 w-4 mr-2" />
                Réserver pour ma famille
              </Button>
            )}
          </CardContent>
        )}
      </Card>

      {/* Add Contact Dialog */}
      <Dialog open={showAddContact} onOpenChange={setShowAddContact}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un contact famille</DialogTitle>
            <DialogDescription>
              Ce contact recevra les SMS de confirmation de réservation
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input
                id="name"
                placeholder="Ex: Maman Ama"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Numéro de téléphone</Label>
              <Input
                id="phone"
                placeholder="+228 90 XX XX XX"
                value={newContact.phone_number}
                onChange={(e) => setNewContact({ ...newContact, phone_number: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Lien de parenté</Label>
                <Select
                  value={newContact.relationship}
                  onValueChange={(value) => setNewContact({ ...newContact, relationship: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent">Parent</SelectItem>
                    <SelectItem value="sibling">Frère/Sœur</SelectItem>
                    <SelectItem value="grandparent">Grand-parent</SelectItem>
                    <SelectItem value="aunt_uncle">Oncle/Tante</SelectItem>
                    <SelectItem value="cousin">Cousin(e)</SelectItem>
                    <SelectItem value="friend">Ami(e)</SelectItem>
                    <SelectItem value="other">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pays</Label>
                <Select
                  value={newContact.country || 'TG'}
                  onValueChange={(value) => setNewContact({ ...newContact, country: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TG">🇹🇬 Togo</SelectItem>
                    <SelectItem value="BJ">🇧🇯 Bénin</SelectItem>
                    <SelectItem value="GH">🇬🇭 Ghana</SelectItem>
                    <SelectItem value="NG">🇳🇬 Nigeria</SelectItem>
                    <SelectItem value="CI">🇨🇮 Côte d'Ivoire</SelectItem>
                    <SelectItem value="SN">🇸🇳 Sénégal</SelectItem>
                    <SelectItem value="BF">🇧🇫 Burkina Faso</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Langue préférée pour les SMS</Label>
              <Select
                value={newContact.preferred_language}
                onValueChange={(value) => setNewContact({ ...newContact, preferred_language: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">🇫🇷 Français</SelectItem>
                  <SelectItem value="en">🇬🇧 English</SelectItem>
                  <SelectItem value="ewe">🇹🇬 Ewe</SelectItem>
                  <SelectItem value="kabye">🇹🇬 Kabyè</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="primary">Contact principal</Label>
              <Switch
                id="primary"
                checked={newContact.is_primary}
                onCheckedChange={(checked) => setNewContact({ ...newContact, is_primary: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddContact(false)}>
              Annuler
            </Button>
            <Button onClick={handleAddContact} disabled={loading || !newContact.name || !newContact.phone_number}>
              <Check className="h-4 w-4 mr-1" />
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Dual Price Display Component
export const DualPriceDisplay: React.FC<{
  localAmount: number;
  showRate?: boolean;
  className?: string;
}> = ({ localAmount, showRate = false, className = '' }) => {
  const { getDualPriceDisplay, isDiasporaMode } = useDiasporaMode();
  const prices = getDualPriceDisplay(localAmount);

  if (!isDiasporaMode) {
    return (
      <span className={className}>
        {localAmount.toLocaleString()} <span className="text-muted-foreground">FCFA</span>
      </span>
    );
  }

  return (
    <div className={className}>
      <div className="font-bold text-lg">{prices.primary}</div>
      {prices.secondary && (
        <div className="text-sm text-muted-foreground">
          ≈ {prices.secondary}
        </div>
      )}
      {showRate && prices.rate && (
        <div className="text-xs text-muted-foreground mt-1">
          {prices.rate}
        </div>
      )}
    </div>
  );
};

// Gift Booking Card
export const GiftBookingCard: React.FC<{
  onGiftBooking: (occasion: string, message: string) => void;
}> = ({ onGiftBooking }) => {
  const [occasion, setOccasion] = useState('surprise');
  const [message, setMessage] = useState('');

  const occasions = [
    { value: 'birthday', label: 'Anniversaire 🎂', emoji: '🎂' },
    { value: 'holiday', label: 'Vacances 🌴', emoji: '🌴' },
    { value: 'surprise', label: 'Surprise 🎁', emoji: '🎁' },
    { value: 'wedding', label: 'Mariage 💒', emoji: '💒' },
    { value: 'graduation', label: 'Diplôme 🎓', emoji: '🎓' },
    { value: 'retirement', label: 'Retraite 🎉', emoji: '🎉' },
  ];

  return (
    <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Gift className="h-5 w-5 text-pink-500" />
          Réservation Cadeau
        </CardTitle>
        <CardDescription>
          Offrez un séjour surprise à votre famille
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Occasion</Label>
          <Select value={occasion} onValueChange={setOccasion}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {occasions.map((occ) => (
                <SelectItem key={occ.value} value={occ.value}>
                  {occ.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Message personnel (optionnel)</Label>
          <Textarea
            placeholder="Ex: Joyeux anniversaire Maman! Profite bien de ce séjour 💕"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
          />
        </div>

        <Button 
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
          onClick={() => onGiftBooking(occasion, message)}
        >
          <Heart className="h-4 w-4 mr-2" />
          Confirmer le cadeau
        </Button>
      </CardContent>
    </Card>
  );
};

export default DiasporaMode;

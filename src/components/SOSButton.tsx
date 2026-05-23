import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AlertTriangle, Phone, MapPin, Clock, Shield, Users, Settings2, PhoneCall } from 'lucide-react';

interface SOSButtonProps {
  userId: string;
  currentBookingId?: string;
}

const SOS_NUMBER_KEY = 'wezon_sos_quick_number';
const SOS_NAME_KEY = 'wezon_sos_quick_name';

export const SOSButton: React.FC<SOSButtonProps> = ({ userId, currentBookingId }) => {
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [emergencyContacts, setEmergencyContacts] = useState<any[]>([]);
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [quickNumber, setQuickNumber] = useState<string>(() => (typeof window !== 'undefined' ? localStorage.getItem(SOS_NUMBER_KEY) ?? '' : ''));
  const [quickName, setQuickName] = useState<string>(() => (typeof window !== 'undefined' ? localStorage.getItem(SOS_NAME_KEY) ?? '' : ''));
  const [showSettings, setShowSettings] = useState(false);
  const [draftNumber, setDraftNumber] = useState('');
  const [draftName, setDraftName] = useState('');
  const { toast } = useToast();

  const saveQuickContact = () => {
    const sanitized = draftNumber.replace(/[^\d+\s-]/g, '').trim().slice(0, 20);
    if (!sanitized) {
      toast({ title: 'Numéro invalide', description: 'Entrez un numéro de téléphone valide.', variant: 'destructive' });
      return;
    }
    const name = draftName.trim().slice(0, 60);
    localStorage.setItem(SOS_NUMBER_KEY, sanitized);
    localStorage.setItem(SOS_NAME_KEY, name);
    setQuickNumber(sanitized);
    setQuickName(name);
    setShowSettings(false);
    toast({ title: 'Contact SOS enregistré', description: name ? `${name} · ${sanitized}` : sanitized });
  };

  const openSettings = () => {
    setDraftNumber(quickNumber);
    setDraftName(quickName);
    setShowSettings(true);
  };

  const callQuickContact = () => {
    if (!quickNumber) { openSettings(); return; }
    window.open(`tel:${quickNumber}`, '_self');
  };

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation(position),
        (error) => console.warn('Location access denied:', error)
      );
    }

    // Load emergency contacts
    loadEmergencyContacts();
  }, [userId]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            triggerSOS();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);

  const loadEmergencyContacts = async () => {
    try {
      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', userId)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      setEmergencyContacts(data || []);
    } catch (error) {
      console.error('Error loading emergency contacts:', error);
    }
  };

  const handleSOSPress = () => {
    setShowConfirmDialog(true);
    setCountdown(10); // 10 second countdown
  };

  const cancelSOS = () => {
    setCountdown(0);
    setShowConfirmDialog(false);
    toast({
      title: "SOS Annulé",
      description: "L'alerte d'urgence a été annulée",
    });
  };

  const triggerSOS = async () => {
    setIsSOSActive(true);
    setShowConfirmDialog(false);
    setCountdown(0);

    try {
      // Create emergency alert record
      const alertData = {
        user_id: userId,
        alert_type: 'sos',
        booking_id: currentBookingId || null,
        location_data: location ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp
        } : null,
        status: 'active'
      };

      const { data: alert, error: alertError } = await supabase
        .from('emergency_alerts')
        .insert(alertData)
        .select()
        .single();

      if (alertError) throw alertError;

      // Send notifications via edge function
      const { error: notifyError } = await supabase.functions.invoke('send-emergency-alerts', {
        body: {
          alertId: alert.id,
          userId,
          emergencyContacts,
          location: alertData.location_data,
          bookingId: currentBookingId
        }
      });

      if (notifyError) {
        console.error('Error sending emergency alerts:', notifyError);
      }

      toast({
        title: "🚨 SOS Activé",
        description: "Les services d'urgence et vos contacts ont été alertés",
        variant: "destructive",
      });

    } catch (error) {
      console.error('Error triggering SOS:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer l'alerte. Appelez directement les secours.",
        variant: "destructive",
      });
      setIsSOSActive(false);
    }
  };

  const resolveAlert = async () => {
    try {
      const { error } = await supabase
        .from('emergency_alerts')
        .update({ 
          status: 'resolved',
          resolved_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('status', 'active');

      if (error) throw error;

      setIsSOSActive(false);
      toast({
        title: "Alerte Résolue",
        description: "L'alerte d'urgence a été marquée comme résolue",
      });
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {!isSOSActive ? (
          <>
            <div className="flex items-center gap-2">
              <Button
                onClick={openSettings}
                size="icon"
                variant="secondary"
                className="h-10 w-10 rounded-full shadow-lg"
                title="Configurer le contact SOS"
                aria-label="Configurer le contact SOS"
              >
                <Settings2 className="w-4 h-4" />
              </Button>
              <Button
                onClick={callQuickContact}
                size="lg"
                className="h-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-xl px-4 gap-2"
                title={quickNumber ? `Appeler ${quickName || quickNumber}` : 'Définir un contact SOS'}
              >
                <PhoneCall className="w-5 h-5" />
                <span className="text-sm font-semibold max-w-[140px] truncate">
                  {quickNumber ? (quickName || quickNumber) : 'Définir SOS'}
                </span>
              </Button>
            </div>
            <Button
              onClick={handleSOSPress}
              size="lg"
              className="h-16 w-16 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-2xl border-4 border-white dark:border-gray-800 pulse-animation"
            >
              <AlertTriangle className="w-8 h-8" />
            </Button>
          </>
        ) : (
          <Card className="w-64 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-red-800 dark:text-red-200 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                🚨 ALERTE ACTIVE
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                <Badge variant="destructive" className="w-full justify-center">
                  Services d'urgence alertés
                </Badge>
                <Button
                  onClick={resolveAlert}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  Je suis en sécurité
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Confirmation SOS
            </DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de déclencher une alerte d'urgence
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-6xl font-bold text-red-600 mb-2">
                {countdown}
              </div>
              <p className="text-sm text-muted-foreground">
                L'alerte sera envoyée automatiquement
              </p>
            </div>

            <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg border border-red-200 dark:border-red-800">
              <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Ce qui va se passer :
              </h4>
              <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                <li className="flex items-center gap-2">
                  <Phone className="w-3 h-3" />
                  SMS aux services d'urgence locaux
                </li>
                <li className="flex items-center gap-2">
                  <Users className="w-3 h-3" />
                  Notification à vos contacts d'urgence
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-3 h-3" />
                  Partage de votre localisation
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  Alerte dans l'application Wezon
                </li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={cancelSOS}
                variant="outline" 
                className="flex-1"
              >
                Annuler
              </Button>
              <Button 
                onClick={triggerSOS}
                variant="destructive" 
                className="flex-1"
              >
                Envoyer Maintenant
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-orange-500" />
              Contact SOS rapide
            </DialogTitle>
            <DialogDescription>
              Définissez le numéro à appeler en un seul appui depuis le bouton SOS.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sos-name">Nom (optionnel)</Label>
              <Input id="sos-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder="Maman, Ami, Médecin..." maxLength={60} />
            </div>
            <div>
              <Label htmlFor="sos-number">Numéro de téléphone</Label>
              <Input id="sos-number" type="tel" inputMode="tel" value={draftNumber} onChange={(e) => setDraftNumber(e.target.value)} placeholder="+228 90 00 00 00" maxLength={20} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowSettings(false)}>Annuler</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={saveQuickContact}>Enregistrer</Button>
            </div>
            {quickNumber && (
              <p className="text-xs text-muted-foreground text-center">
                Actuel: {quickName ? `${quickName} · ` : ''}{quickNumber}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <style dangerouslySetInnerHTML={{
        __html: `
          .pulse-animation {
            animation: pulse 2s infinite;
          }
          
          @keyframes pulse {
            0% {
              box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
            }
            70% {
              box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
            }
          }
        `
      }} />
    </>
  );
};
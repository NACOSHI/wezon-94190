import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Check, Phone, Bell, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WhatsAppSettings {
  phoneNumber: string;
  bookingConfirmations: boolean;
  paymentAlerts: boolean;
  travelReminders: boolean;
  hostMessages: boolean;
}

export const WhatsAppIntegration: React.FC = () => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [settings, setSettings] = useState<WhatsAppSettings>({
    phoneNumber: '',
    bookingConfirmations: true,
    paymentAlerts: true,
    travelReminders: true,
    hostMessages: true,
  });

  const handleConnect = () => {
    if (!phoneNumber || phoneNumber.length < 8) {
      toast({
        title: "Numéro invalide",
        description: "Veuillez entrer un numéro de téléphone valide",
        variant: "destructive"
      });
      return;
    }

    // Format number for WhatsApp
    const formattedNumber = phoneNumber.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(
      "Bonjour! Je souhaite activer les notifications WhatsApp pour mon compte WEZON."
    )}`;
    
    window.open(whatsappUrl, '_blank');
    
    setSettings(prev => ({ ...prev, phoneNumber: formattedNumber }));
    setIsConnected(true);
    
    toast({
      title: "WhatsApp connecté!",
      description: "Vous recevrez désormais vos confirmations sur WhatsApp"
    });
  };

  const handleSettingChange = (key: keyof WhatsAppSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Paramètres mis à jour",
      description: `${key === 'bookingConfirmations' ? 'Confirmations de réservation' : 
                      key === 'paymentAlerts' ? 'Alertes de paiement' :
                      key === 'travelReminders' ? 'Rappels de voyage' : 'Messages hôtes'} ${value ? 'activés' : 'désactivés'}`
    });
  };

  const sendTestMessage = () => {
    const formattedNumber = settings.phoneNumber || phoneNumber.replace(/\D/g, '');
    const testMessage = "🎉 Ceci est un message test de WEZON! Vos notifications WhatsApp sont bien configurées.";
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(testMessage)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Card className="luxury-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-green-500" />
          WhatsApp Notifications
          {isConnected && (
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              <Check className="h-3 w-3 mr-1" />
              Connecté
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isConnected ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Recevez vos confirmations de réservation, alertes de paiement et rappels directement sur WhatsApp.
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Numéro WhatsApp</Label>
              <div className="flex gap-2">
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+228 90 00 00 00"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleConnect} className="bg-green-500 hover:bg-green-600">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Connecter
                </Button>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <h4 className="font-medium text-green-700 dark:text-green-300 mb-2">
                Pourquoi WhatsApp?
              </h4>
              <ul className="text-sm text-green-600 dark:text-green-400 space-y-1">
                <li>✓ Fonctionne même avec une connexion faible</li>
                <li>✓ Pas besoin de data mobile (WiFi suffit)</li>
                <li>✓ Messages sécurisés de bout en bout</li>
                <li>✓ Réponse directe aux hôtes</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Phone className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Numéro connecté</p>
                <p className="text-sm text-muted-foreground">+{settings.phoneNumber}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="ml-auto"
                onClick={sendTestMessage}
              >
                <Send className="h-4 w-4 mr-1" />
                Tester
              </Button>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Types de notifications
              </h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Confirmations de réservation</p>
                    <p className="text-sm text-muted-foreground">Recevoir les confirmations par WhatsApp</p>
                  </div>
                  <Switch
                    checked={settings.bookingConfirmations}
                    onCheckedChange={(value) => handleSettingChange('bookingConfirmations', value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Alertes de paiement</p>
                    <p className="text-sm text-muted-foreground">Notifications de paiement reçu/envoyé</p>
                  </div>
                  <Switch
                    checked={settings.paymentAlerts}
                    onCheckedChange={(value) => handleSettingChange('paymentAlerts', value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Rappels de voyage</p>
                    <p className="text-sm text-muted-foreground">Rappels 24h avant check-in</p>
                  </div>
                  <Switch
                    checked={settings.travelReminders}
                    onCheckedChange={(value) => handleSettingChange('travelReminders', value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Messages des hôtes</p>
                    <p className="text-sm text-muted-foreground">Recevoir les messages des hôtes</p>
                  </div>
                  <Switch
                    checked={settings.hostMessages}
                    onCheckedChange={(value) => handleSettingChange('hostMessages', value)}
                  />
                </div>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full text-red-500 hover:text-red-600"
              onClick={() => setIsConnected(false)}
            >
              Déconnecter WhatsApp
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WhatsAppIntegration;

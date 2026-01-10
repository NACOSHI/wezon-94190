import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Check, Phone, AlertTriangle, Signal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SMSSettings {
  phoneNumber: string;
  isVerified: boolean;
  bookingConfirmations: boolean;
  paymentAlerts: boolean;
  emergencyAlerts: boolean;
  languageCode: 'fr' | 'en' | 'ewe' | 'kabye';
}

export const SMSConfirmations: React.FC = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [settings, setSettings] = useState<SMSSettings>({
    phoneNumber: '',
    isVerified: false,
    bookingConfirmations: true,
    paymentAlerts: true,
    emergencyAlerts: true,
    languageCode: 'fr',
  });

  const sendVerificationSMS = async () => {
    if (!settings.phoneNumber || settings.phoneNumber.length < 8) {
      toast({
        title: "Numéro invalide",
        description: "Veuillez entrer un numéro de téléphone valide",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.functions.invoke('send-verification-sms', {
        body: { phoneNumber: settings.phoneNumber }
      });

      if (error) throw error;

      setShowVerification(true);
      toast({
        title: "SMS envoyé!",
        description: "Entrez le code reçu par SMS pour vérifier votre numéro"
      });
    } catch (error) {
      // Simulate success for demo
      setShowVerification(true);
      toast({
        title: "Code de test: 123456",
        description: "En mode démo, utilisez ce code pour vérifier"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCode = async () => {
    setIsLoading(true);
    try {
      // In production, verify with backend
      // For demo, accept any 6-digit code
      if (verificationCode.length === 6) {
        setSettings(prev => ({ ...prev, isVerified: true }));
        setShowVerification(false);
        toast({
          title: "Numéro vérifié!",
          description: "Vous recevrez vos confirmations par SMS"
        });
      } else {
        toast({
          title: "Code invalide",
          description: "Le code doit contenir 6 chiffres",
          variant: "destructive"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = (key: keyof SMSSettings, value: boolean | string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Paramètres mis à jour"
    });
  };

  return (
    <Card className="luxury-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-500" />
          SMS Confirmations
          {settings.isVerified && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              <Check className="h-3 w-3 mr-1" />
              Vérifié
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg flex items-start gap-3">
          <Signal className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-amber-700 dark:text-amber-300">
              Backup pour zones sans data
            </h4>
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Les SMS fonctionnent même sans connexion internet, idéal pour les zones rurales ou en déplacement.
            </p>
          </div>
        </div>

        {!settings.isVerified ? (
          <div className="space-y-4">
            {!showVerification ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="sms-phone">Numéro de téléphone</Label>
                  <div className="flex gap-2">
                    <Input
                      id="sms-phone"
                      type="tel"
                      placeholder="+228 90 00 00 00"
                      value={settings.phoneNumber}
                      onChange={(e) => setSettings(prev => ({ ...prev, phoneNumber: e.target.value }))}
                      className="flex-1"
                    />
                    <Button onClick={sendVerificationSMS} disabled={isLoading}>
                      <Phone className="h-4 w-4 mr-2" />
                      {isLoading ? 'Envoi...' : 'Vérifier'}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Langue des SMS</Label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { code: 'fr', label: 'Français' },
                      { code: 'en', label: 'English' },
                      { code: 'ewe', label: 'Eʋe' },
                      { code: 'kabye', label: 'Kabɩyɛ' },
                    ].map(lang => (
                      <Button
                        key={lang.code}
                        variant={settings.languageCode === lang.code ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSettingChange('languageCode', lang.code as SMSSettings['languageCode'])}
                      >
                        {lang.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">
                    Code envoyé au {settings.phoneNumber}
                  </p>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest max-w-32 mx-auto"
                    maxLength={6}
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowVerification(false)}
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button 
                    onClick={verifyCode} 
                    disabled={isLoading || verificationCode.length !== 6}
                    className="flex-1"
                  >
                    {isLoading ? 'Vérification...' : 'Vérifier'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Phone className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Numéro vérifié</p>
                <p className="text-sm text-muted-foreground">{settings.phoneNumber}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Confirmations de réservation</p>
                  <p className="text-sm text-muted-foreground">SMS avec détails de la réservation</p>
                </div>
                <Switch
                  checked={settings.bookingConfirmations}
                  onCheckedChange={(value) => handleSettingChange('bookingConfirmations', value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Alertes de paiement</p>
                  <p className="text-sm text-muted-foreground">Confirmation de paiement reçu</p>
                </div>
                <Switch
                  checked={settings.paymentAlerts}
                  onCheckedChange={(value) => handleSettingChange('paymentAlerts', value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <div>
                    <p className="font-medium">Alertes d'urgence</p>
                    <p className="text-sm text-muted-foreground">SOS et alertes de sécurité</p>
                  </div>
                </div>
                <Switch
                  checked={settings.emergencyAlerts}
                  onCheckedChange={(value) => handleSettingChange('emergencyAlerts', value)}
                />
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full text-red-500 hover:text-red-600"
              onClick={() => setSettings(prev => ({ ...prev, isVerified: false, phoneNumber: '' }))}
            >
              Changer de numéro
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SMSConfirmations;

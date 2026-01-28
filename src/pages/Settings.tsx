import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import Header from '@/components/Header';
import { 
  Wifi, 
  WifiOff, 
  MessageSquare, 
  Phone, 
  Banknote, 
  Zap,
  Globe,
  Bell,
  Shield,
  Palette,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { EnhancedOfflineSync } from '@/components/EnhancedOfflineSync';
import { LowDataModeToggle } from '@/components/LowDataModeToggle';
import { WhatsAppIntegration } from '@/components/WhatsAppIntegration';
import { SMSConfirmations } from '@/components/SMSConfirmations';
import { OfflineBookingQueue } from '@/components/booking/OfflineBookingQueue';
import { PushNotificationSettings } from '@/components/notifications/PushNotificationSettings';
import { useToast } from '@/hooks/use-toast';
import LanguageSelector from '@/components/LanguageSelector';
import CountrySelector from '@/components/CountrySelector';

const Settings = () => {
  const { toast } = useToast();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSavePreferences = () => {
    toast({
      title: "Préférences sauvegardées",
      description: "Vos paramètres ont été mis à jour avec succès.",
    });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <main className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border/50 flex items-center justify-between px-4 lg:px-6 bg-background/95 backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold">Paramètres</h1>
            </div>
            <Header />
          </header>

          <div className="flex-1 p-4 lg:p-6 overflow-auto">
            <div className="max-w-4xl mx-auto space-y-6">
              <Tabs defaultValue="connectivity" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 mb-6">
                  <TabsTrigger value="connectivity" className="flex items-center gap-2">
                    <Wifi className="h-4 w-4" />
                    <span className="hidden sm:inline">Connectivité</span>
                  </TabsTrigger>
                  <TabsTrigger value="notifications" className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    <span className="hidden sm:inline">Notifications</span>
                  </TabsTrigger>
                  <TabsTrigger value="messaging" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    <span className="hidden sm:inline">Messagerie</span>
                  </TabsTrigger>
                  <TabsTrigger value="preferences" className="flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    <span className="hidden sm:inline">Préférences</span>
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span className="hidden sm:inline">Sécurité</span>
                  </TabsTrigger>
                </TabsList>

                {/* Connectivity Tab */}
                <TabsContent value="connectivity" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <WifiOff className="h-5 w-5 text-amber-500" />
                        Mode Hors Ligne
                      </CardTitle>
                      <CardDescription>
                        Téléchargez des données pour une utilisation hors connexion dans les zones à faible connectivité.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <EnhancedOfflineSync />
                    </CardContent>
                  </Card>

                  {/* Offline Booking Queue */}
                  <OfflineBookingQueue />

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-green-500" />
                        Mode Données Réduites
                      </CardTitle>
                      <CardDescription>
                        Optimisez l'utilisation des données avec des images compressées et moins d'animations.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <LowDataModeToggle />
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="space-y-6">
                  {/* Push Notifications Settings Component */}
                  <PushNotificationSettings />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Préférences de Notifications</CardTitle>
                      <CardDescription>
                        Choisissez comment vous souhaitez recevoir les notifications.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="notifications">Notifications générales</Label>
                          <p className="text-sm text-muted-foreground">
                            Recevoir les notifications de réservation et mises à jour
                          </p>
                        </div>
                        <Switch
                          id="notifications"
                          checked={notificationsEnabled}
                          onCheckedChange={setNotificationsEnabled}
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="push">Notifications Push</Label>
                          <p className="text-sm text-muted-foreground">
                            Notifications sur votre appareil
                          </p>
                        </div>
                        <Switch
                          id="push"
                          checked={pushEnabled}
                          onCheckedChange={setPushEnabled}
                          disabled={!notificationsEnabled}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="email">Notifications Email</Label>
                          <p className="text-sm text-muted-foreground">
                            Recevoir les confirmations par email
                          </p>
                        </div>
                        <Switch
                          id="email"
                          checked={emailEnabled}
                          onCheckedChange={setEmailEnabled}
                          disabled={!notificationsEnabled}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <Label htmlFor="whatsapp-notif">WhatsApp</Label>
                            <Badge variant="secondary" className="text-xs">Recommandé</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Confirmations instantanées via WhatsApp
                          </p>
                        </div>
                        <Switch
                          id="whatsapp-notif"
                          checked={whatsappEnabled}
                          onCheckedChange={setWhatsappEnabled}
                          disabled={!notificationsEnabled}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <Label htmlFor="sms-notif">SMS</Label>
                            <Badge variant="outline" className="text-xs">Zones sans data</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Backup pour les zones sans internet
                          </p>
                        </div>
                        <Switch
                          id="sms-notif"
                          checked={smsEnabled}
                          onCheckedChange={setSmsEnabled}
                          disabled={!notificationsEnabled}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Messaging Tab */}
                <TabsContent value="messaging" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-green-500" />
                        Intégration WhatsApp
                      </CardTitle>
                      <CardDescription>
                        Recevez vos confirmations de réservation directement sur WhatsApp.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="whatsapp-number">Numéro WhatsApp</Label>
                        <div className="flex gap-2">
                          <Input
                            id="whatsapp-number"
                            placeholder="+228 XX XX XX XX"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                          />
                          <Button variant="outline">
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Vérifier
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Un message de confirmation sera envoyé pour vérifier votre numéro.
                        </p>
                      </div>

                      <WhatsAppIntegration />

                      <SMSConfirmations />
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Preferences Tab */}
                <TabsContent value="preferences" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Langue et Région
                      </CardTitle>
                      <CardDescription>
                        Personnalisez votre expérience selon votre localisation.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-2">
                        <Label>Langue de l'application</Label>
                        <LanguageSelector />
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <Label>Pays / Devise</Label>
                        <CountrySelector />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Palette className="h-5 w-5" />
                        Apparence
                      </CardTitle>
                      <CardDescription>
                        Personnalisez l'apparence de l'application.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="dark-mode">Mode sombre</Label>
                          <p className="text-sm text-muted-foreground">
                            Activez le thème sombre pour réduire la fatigue oculaire
                          </p>
                        </div>
                        <Switch
                          id="dark-mode"
                          checked={darkMode}
                          onCheckedChange={setDarkMode}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-green-500" />
                        Sécurité du Compte
                      </CardTitle>
                      <CardDescription>
                        Gérez la sécurité de votre compte WEZON.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-lg border">
                        <div className="space-y-0.5">
                          <p className="font-medium">Authentification à deux facteurs</p>
                          <p className="text-sm text-muted-foreground">
                            Ajoutez une couche de sécurité supplémentaire
                          </p>
                        </div>
                        <Button variant="outline">Configurer</Button>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg border">
                        <div className="space-y-0.5">
                          <p className="font-medium">Changer le mot de passe</p>
                          <p className="text-sm text-muted-foreground">
                            Mettez à jour votre mot de passe régulièrement
                          </p>
                        </div>
                        <Button variant="outline">Modifier</Button>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg border">
                        <div className="space-y-0.5">
                          <p className="font-medium">Sessions actives</p>
                          <p className="text-sm text-muted-foreground">
                            Gérez les appareils connectés à votre compte
                          </p>
                        </div>
                        <Button variant="outline">Voir</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Banknote className="h-5 w-5 text-amber-500" />
                        Moyens de Paiement
                      </CardTitle>
                      <CardDescription>
                        Gérez vos méthodes de paiement préférées.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-3">
                        <div className="flex items-center justify-between p-4 rounded-lg border bg-green-50 dark:bg-green-950/30">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold">
                              T
                            </div>
                            <div>
                              <p className="font-medium">T-Money (Mixx by YAS)</p>
                              <p className="text-sm text-muted-foreground">Connecté</p>
                            </div>
                          </div>
                          <Badge className="bg-green-500">Actif</Badge>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                              F
                            </div>
                            <div>
                              <p className="font-medium">FLOOZ</p>
                              <p className="text-sm text-muted-foreground">Non connecté</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">Connecter</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                              S
                            </div>
                            <div>
                              <p className="font-medium">Stripe (Carte bancaire)</p>
                              <p className="text-sm text-muted-foreground">Non connecté</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">Connecter</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Save Button */}
              <div className="flex justify-end">
                <Button onClick={handleSavePreferences} className="bg-primary">
                  Sauvegarder les préférences
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Settings;

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MessageSquare, 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Send,
  Settings,
  Globe
} from 'lucide-react';
import { useSMSNotifications, SMSNotification } from '@/hooks/useSMSNotifications';
import { supabase } from '@/integrations/supabase/client';

const SMSNotificationCenter: React.FC = () => {
  const [userId, setUserId] = useState<string | null>(null);
  
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
    };
    getUser();
  }, []);

  const {
    preferences,
    smsHistory,
    isLoading,
    updatePreferences,
  } = useSMSNotifications(userId);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'sent':
        return <Send className="h-4 w-4 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      delivered: 'default',
      sent: 'secondary',
      failed: 'destructive',
      pending: 'outline',
    };
    return variants[status] || 'outline';
  };

  const getMessageTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      booking_confirmation: 'Confirmation',
      payment_alert: 'Paiement',
      check_in_reminder: 'Check-in',
      check_out_reminder: 'Check-out',
      host_response: 'Réponse hôte',
      emergency: 'Urgence',
      promotion: 'Promotion',
      verification: 'Vérification',
    };
    return labels[type] || type;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!userId) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Connectez-vous pour gérer vos notifications SMS
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Notifications SMS
        </CardTitle>
        <CardDescription>
          SMS fonctionne partout - même sans internet
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="settings" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Paramètres
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Historique
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="space-y-4 mt-4">
            {/* SMS Global Toggle */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Notifications SMS</p>
                  <p className="text-sm text-muted-foreground">
                    Recevoir les alertes par SMS
                  </p>
                </div>
              </div>
              <Switch
                checked={preferences?.sms_enabled ?? true}
                onCheckedChange={(checked) => updatePreferences({ sms_enabled: checked })}
                disabled={isLoading}
              />
            </div>

            {/* Language Selection */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Langue des SMS</p>
                  <p className="text-sm text-muted-foreground">
                    Choisissez votre langue préférée
                  </p>
                </div>
              </div>
              <Select
                value={preferences?.preferred_sms_language || 'fr'}
                onValueChange={(value) => updatePreferences({ preferred_sms_language: value })}
                disabled={isLoading}
              >
                <SelectTrigger className="w-32">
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

            {/* Notification Types */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Types de notifications</p>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Confirmations de réservation</span>
                <Switch
                  checked={preferences?.sms_booking_confirmations ?? true}
                  onCheckedChange={(checked) => updatePreferences({ sms_booking_confirmations: checked })}
                  disabled={isLoading || !preferences?.sms_enabled}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Alertes de paiement</span>
                <Switch
                  checked={preferences?.sms_payment_alerts ?? true}
                  onCheckedChange={(checked) => updatePreferences({ sms_payment_alerts: checked })}
                  disabled={isLoading || !preferences?.sms_enabled}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Rappels check-in/check-out</span>
                <Switch
                  checked={preferences?.sms_check_in_reminders ?? true}
                  onCheckedChange={(checked) => updatePreferences({ sms_check_in_reminders: checked })}
                  disabled={isLoading || !preferences?.sms_enabled}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Promotions et offres</span>
                <Switch
                  checked={preferences?.sms_promotions ?? false}
                  onCheckedChange={(checked) => updatePreferences({ sms_promotions: checked })}
                  disabled={isLoading || !preferences?.sms_enabled}
                />
              </div>
            </div>

            {/* SMS Benefits */}
            <div className="p-4 bg-accent/10 rounded-lg space-y-2">
              <p className="text-sm font-medium text-accent-foreground">
                Pourquoi les SMS ?
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>✅ Fonctionne sans internet</li>
                <li>✅ Reçu instantanément partout en Afrique</li>
                <li>✅ Pas besoin de smartphone</li>
                <li>✅ Fiable même en zone rurale</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <ScrollArea className="h-[400px]">
              {smsHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Aucun SMS envoyé</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {smsHistory.map((sms: SMSNotification) => (
                    <div
                      key={sms.id}
                      className="p-3 border rounded-lg space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(sms.status)}
                          <Badge variant={getStatusBadge(sms.status)}>
                            {getMessageTypeLabel(sms.message_type)}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(sms.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {sms.message_content}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        → {sms.phone_number}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default SMSNotificationCenter;

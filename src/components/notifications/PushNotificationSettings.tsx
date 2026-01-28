import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Bell, 
  BellOff, 
  Smartphone, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2
} from "lucide-react";
import { usePushNotifications } from '@/hooks/usePushNotifications';

export const PushNotificationSettings = () => {
  const {
    isSupported,
    isSubscribed,
    permission,
    subscribe,
    unsubscribe,
    showLocalNotification
  } = usePushNotifications();

  const [loading, setLoading] = React.useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (isSubscribed) {
        await unsubscribe();
      } else {
        await subscribe();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    await showLocalNotification('Test Wezon 🎉', {
      body: 'Vos notifications push fonctionnent correctement !',
      tag: 'test-notification',
      data: { url: '/notifications' }
    });
  };

  const getStatusBadge = () => {
    if (!isSupported) {
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          Non supporté
        </Badge>
      );
    }

    if (permission === 'denied') {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="h-3 w-3" />
          Bloqué
        </Badge>
      );
    }

    if (isSubscribed) {
      return (
        <Badge variant="default" className="gap-1 bg-green-600">
          <CheckCircle2 className="h-3 w-3" />
          Activé
        </Badge>
      );
    }

    return (
      <Badge variant="secondary" className="gap-1">
        <BellOff className="h-3 w-3" />
        Désactivé
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications Push
          </CardTitle>
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!isSupported ? (
          <div className="flex items-center gap-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
            <Smartphone className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-sm">Navigateur non compatible</p>
              <p className="text-xs text-muted-foreground">
                Votre navigateur ne supporte pas les notifications push. Essayez Chrome ou Safari.
              </p>
            </div>
          </div>
        ) : permission === 'denied' ? (
          <div className="flex items-center gap-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-sm">Notifications bloquées</p>
              <p className="text-xs text-muted-foreground">
                Les notifications sont bloquées. Modifiez les paramètres dans votre navigateur pour les autoriser.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Main Toggle */}
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${isSubscribed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-muted'}`}>
                  {isSubscribed ? (
                    <Bell className="h-4 w-4 text-green-600" />
                  ) : (
                    <BellOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <Label className="font-medium">Recevoir les notifications</Label>
                  <p className="text-xs text-muted-foreground">
                    Alertes de réservation, messages, offres
                  </p>
                </div>
              </div>
              <Switch
                checked={isSubscribed}
                onCheckedChange={handleToggle}
                disabled={loading}
              />
            </div>

            {/* Test Notification */}
            {isSubscribed && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleTestNotification}
                className="w-full"
              >
                <Bell className="h-4 w-4 mr-2" />
                Tester les notifications
              </Button>
            )}

            {/* Enable Button */}
            {!isSubscribed && (
              <Button 
                onClick={handleToggle} 
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Activation...
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4 mr-2" />
                    Activer les notifications push
                  </>
                )}
              </Button>
            )}
          </>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
          <p className="font-medium mb-1">📱 Notifications push</p>
          <ul className="space-y-0.5">
            <li>• Recevez des alertes même quand l'app est fermée</li>
            <li>• Confirmations de réservation instantanées</li>
            <li>• Alertes de prix et promotions</li>
            <li>• Messages des hôtes en temps réel</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default PushNotificationSettings;

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Monitor, Tablet, Trash2, Shield, ShieldCheck } from 'lucide-react';
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface KnownDevice {
  id: string;
  device_fingerprint: string;
  device_name: string;
  browser: string;
  os: string;
  ip_address: string | null;
  is_trusted: boolean;
  first_seen_at: string;
  last_seen_at: string;
  login_count: number;
}

const DeviceManagement = () => {
  const [devices, setDevices] = useState<KnownDevice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { deviceInfo, getKnownDevices, removeDevice, trustDevice } = useDeviceFingerprint();
  const { toast } = useToast();

  const loadDevices = async () => {
    setIsLoading(true);
    const data = await getKnownDevices();
    setDevices(data as KnownDevice[]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleRemoveDevice = async (deviceId: string, deviceName: string) => {
    const success = await removeDevice(deviceId);
    if (success) {
      toast({
        title: "Appareil supprimé",
        description: `${deviceName} a été retiré de vos appareils connus`,
      });
      loadDevices();
    } else {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer cet appareil",
        variant: "destructive",
      });
    }
  };

  const handleTrustDevice = async (deviceId: string, deviceName: string) => {
    const success = await trustDevice(deviceId);
    if (success) {
      toast({
        title: "Appareil approuvé",
        description: `${deviceName} est maintenant un appareil de confiance`,
      });
      loadDevices();
    } else {
      toast({
        title: "Erreur",
        description: "Impossible d'approuver cet appareil",
        variant: "destructive",
      });
    }
  };

  const getDeviceIcon = (os: string) => {
    if (os.includes('Android') || os.includes('iOS')) {
      return <Smartphone className="h-5 w-5" />;
    }
    if (os.includes('iPad')) {
      return <Tablet className="h-5 w-5" />;
    }
    return <Monitor className="h-5 w-5" />;
  };

  const isCurrentDevice = (fingerprint: string) => {
    return deviceInfo?.fingerprint === fingerprint;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Appareils connectés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Appareils connectés
        </CardTitle>
        <CardDescription>
          Gérez les appareils qui ont accès à votre compte. Supprimez ceux que vous ne reconnaissez pas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {devices.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            Aucun appareil enregistré
          </p>
        ) : (
          devices.map((device) => (
            <div
              key={device.id}
              className={`flex items-center justify-between p-4 rounded-lg border ${
                isCurrentDevice(device.device_fingerprint)
                  ? 'border-primary bg-primary/5'
                  : 'border-border'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-muted rounded-lg">
                  {getDeviceIcon(device.os)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{device.device_name || 'Appareil inconnu'}</span>
                    {isCurrentDevice(device.device_fingerprint) && (
                      <Badge variant="secondary" className="text-xs">
                        Cet appareil
                      </Badge>
                    )}
                    {device.is_trusted && (
                      <Badge variant="default" className="text-xs bg-green-500">
                        <ShieldCheck className="h-3 w-3 mr-1" />
                        Approuvé
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {device.browser} • {device.os}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Dernière activité: {formatDistanceToNow(new Date(device.last_seen_at), { 
                      addSuffix: true, 
                      locale: fr 
                    })}
                    {' • '}
                    {device.login_count} connexion{device.login_count > 1 ? 's' : ''}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!device.is_trusted && !isCurrentDevice(device.device_fingerprint) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTrustDevice(device.id, device.device_name || 'Appareil')}
                  >
                    <ShieldCheck className="h-4 w-4 mr-1" />
                    Approuver
                  </Button>
                )}
                {!isCurrentDevice(device.device_fingerprint) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveDevice(device.id, device.device_name || 'Appareil')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default DeviceManagement;

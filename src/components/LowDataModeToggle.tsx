import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Image as ImageIcon, 
  Gauge, 
  Wifi, 
  Battery,
  Sparkles,
  CheckCircle
} from 'lucide-react';
import { useLowDataMode } from '@/hooks/useLowDataMode';

export const LowDataModeToggle: React.FC = () => {
  const {
    isEnabled,
    imageQuality,
    disableAnimations,
    connectionInfo,
    toggleLowDataMode,
    enableLowDataMode,
    disableLowDataMode,
  } = useLowDataMode();

  const getConnectionLabel = (type: string) => {
    switch (type) {
      case '4g': return '4G';
      case '3g': return '3G';
      case '2g': return '2G (Lent)';
      case 'slow-2g': return 'Très Lent';
      default: return 'Inconnu';
    }
  };

  const getConnectionColor = (type: string) => {
    switch (type) {
      case '4g': return 'bg-green-100 text-green-700';
      case '3g': return 'bg-yellow-100 text-yellow-700';
      case '2g': 
      case 'slow-2g': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card className="luxury-card">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Mode Économie de Données
          </div>
          {isEnabled && (
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              <CheckCircle className="h-3 w-3 mr-1" />
              Actif
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Connection Status */}
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-3">
            <Wifi className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">Connexion actuelle</p>
              <p className="text-sm text-muted-foreground">
                {connectionInfo.downlink > 0 ? `${connectionInfo.downlink} Mbps` : 'Détection...'}
              </p>
            </div>
          </div>
          <Badge className={getConnectionColor(connectionInfo.effectiveType)}>
            {getConnectionLabel(connectionInfo.effectiveType)}
          </Badge>
        </div>

        {/* Main Toggle */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <p className="font-medium">Mode économie de données</p>
            <p className="text-sm text-muted-foreground">
              Réduit la consommation de données
            </p>
          </div>
          <Switch checked={isEnabled} onCheckedChange={toggleLowDataMode} />
        </div>

        {/* Current Settings */}
        {isEnabled && (
          <div className="space-y-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <h4 className="font-medium text-amber-700 dark:text-amber-300">
              Optimisations actives
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <ImageIcon className="h-4 w-4 text-amber-600" />
                <span>Images: {imageQuality === 'low' ? 'Basse' : imageQuality === 'medium' ? 'Moyenne' : 'Haute'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Animations: {disableAnimations ? 'Off' : 'On'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Gauge className="h-4 w-4 text-amber-600" />
                <span>JS minimal: Actif</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Battery className="h-4 w-4 text-amber-600" />
                <span>Batterie: Économie</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant={isEnabled ? 'outline' : 'default'}
            onClick={enableLowDataMode}
            disabled={isEnabled}
            className="flex-1"
          >
            <Zap className="h-4 w-4 mr-2" />
            Activer
          </Button>
          <Button 
            variant={!isEnabled ? 'outline' : 'default'}
            onClick={disableLowDataMode}
            disabled={!isEnabled}
            className="flex-1"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Désactiver
          </Button>
        </div>

        {/* Savings Info */}
        <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p className="text-sm text-green-700 dark:text-green-300">
            💚 En mode économie, vous économisez environ <strong>70%</strong> de données
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LowDataModeToggle;

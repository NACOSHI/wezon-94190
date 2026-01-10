import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Wifi, 
  WifiOff, 
  Download, 
  Upload, 
  RefreshCw, 
  Check, 
  AlertTriangle,
  Database,
  Image,
  Map,
  Clock,
  Trash2,
  HardDrive
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useOfflineCache } from '@/hooks/useOfflineCache';

interface OfflineData {
  properties: number;
  restaurants: number;
  vehicles: number;
  mapTiles: number;
  images: number;
  totalSize: string;
}

interface PendingSync {
  type: 'booking' | 'search' | 'review' | 'message';
  count: number;
  status: 'pending' | 'syncing' | 'error';
}

export const EnhancedOfflineSync: React.FC = () => {
  const { toast } = useToast();
  const { isOnline, syncAllData, getBookingDrafts, clearOldData } = useOfflineCache();
  
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [autoSync, setAutoSync] = useState(true);
  const [autoDownload, setAutoDownload] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  
  const [offlineData, setOfflineData] = useState<OfflineData>({
    properties: 0,
    restaurants: 0,
    vehicles: 0,
    mapTiles: 0,
    images: 0,
    totalSize: '0 MB'
  });

  const [pendingSyncs, setPendingSyncs] = useState<PendingSync[]>([
    { type: 'booking', count: 2, status: 'pending' },
    { type: 'search', count: 5, status: 'pending' },
  ]);

  useEffect(() => {
    loadOfflineStats();
    
    // Check for pending syncs
    loadPendingSyncs();
    
    // Auto-sync when coming online
    if (isOnline && autoSync) {
      syncPendingData();
    }
  }, [isOnline, autoSync]);

  const loadOfflineStats = () => {
    // Calculate cached data size
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('wezon-')) {
        const value = localStorage.getItem(key);
        totalBytes += value ? value.length * 2 : 0; // UTF-16
      }
    }

    const cachedData = localStorage.getItem('wezon-offline-data');
    if (cachedData) {
      try {
        const data = JSON.parse(cachedData);
        setOfflineData({
          properties: data.properties?.length || 0,
          restaurants: data.restaurants?.length || 0,
          vehicles: data.vehicles?.length || 0,
          mapTiles: data.mapTiles || 0,
          images: data.images || 0,
          totalSize: formatBytes(totalBytes)
        });
      } catch (e) {
        // Use defaults
      }
    }
  };

  const loadPendingSyncs = async () => {
    const drafts = await getBookingDrafts();
    if (drafts.length > 0) {
      setPendingSyncs(prev => [
        ...prev.filter(p => p.type !== 'booking'),
        { type: 'booking', count: drafts.length, status: 'pending' }
      ]);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const downloadOfflineData = async () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      // Simulate progressive download
      const steps = [
        { progress: 20, message: 'Téléchargement des propriétés...' },
        { progress: 40, message: 'Téléchargement des restaurants...' },
        { progress: 60, message: 'Téléchargement des véhicules...' },
        { progress: 80, message: 'Optimisation des images...' },
        { progress: 100, message: 'Terminé!' },
      ];

      for (const step of steps) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setDownloadProgress(step.progress);
      }

      // Store demo data
      const offlineDataToStore = {
        properties: Array(50).fill(null).map((_, i) => ({ id: i, name: `Property ${i}` })),
        restaurants: Array(30).fill(null).map((_, i) => ({ id: i, name: `Restaurant ${i}` })),
        vehicles: Array(20).fill(null).map((_, i) => ({ id: i, name: `Vehicle ${i}` })),
        mapTiles: 100,
        images: 200,
        downloadedAt: new Date().toISOString()
      };

      localStorage.setItem('wezon-offline-data', JSON.stringify(offlineDataToStore));
      
      setOfflineData({
        properties: 50,
        restaurants: 30,
        vehicles: 20,
        mapTiles: 100,
        images: 200,
        totalSize: '15.2 MB'
      });

      toast({
        title: "Données téléchargées!",
        description: "Vous pouvez maintenant utiliser l'app hors ligne"
      });
    } catch (error) {
      toast({
        title: "Erreur de téléchargement",
        description: "Veuillez réessayer",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const syncPendingData = async () => {
    if (!isOnline) {
      toast({
        title: "Pas de connexion",
        description: "Les données seront synchronisées quand vous serez en ligne",
        variant: "destructive"
      });
      return;
    }

    setPendingSyncs(prev => prev.map(p => ({ ...p, status: 'syncing' as const })));

    try {
      await syncAllData();
      setPendingSyncs([]);
      setLastSyncTime(new Date());
      
      toast({
        title: "Synchronisation réussie!",
        description: "Toutes vos données sont à jour"
      });
    } catch (error) {
      setPendingSyncs(prev => prev.map(p => ({ ...p, status: 'error' as const })));
      toast({
        title: "Erreur de synchronisation",
        variant: "destructive"
      });
    }
  };

  const clearOfflineData = async () => {
    await clearOldData(0); // Clear all data
    
    // Clear localStorage items
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('wezon-offline')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));

    setOfflineData({
      properties: 0,
      restaurants: 0,
      vehicles: 0,
      mapTiles: 0,
      images: 0,
      totalSize: '0 MB'
    });

    toast({
      title: "Données supprimées",
      description: "Les données hors ligne ont été effacées"
    });
  };

  const totalPending = pendingSyncs.reduce((sum, p) => sum + p.count, 0);

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className={`luxury-card ${isOnline ? 'border-green-500/30' : 'border-amber-500/30'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isOnline ? (
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                  <Wifi className="h-5 w-5 text-green-600" />
                </div>
              ) : (
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-full animate-pulse">
                  <WifiOff className="h-5 w-5 text-amber-600" />
                </div>
              )}
              <div>
                <p className="font-medium">
                  {isOnline ? 'Connecté' : 'Mode Hors Ligne'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isOnline 
                    ? lastSyncTime 
                      ? `Dernière sync: ${lastSyncTime.toLocaleTimeString('fr-FR')}`
                      : 'Prêt à synchroniser'
                    : 'Données locales disponibles'}
                </p>
              </div>
            </div>
            {totalPending > 0 && (
              <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                {totalPending} en attente
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pending Syncs */}
      {totalPending > 0 && (
        <Card className="luxury-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Upload className="h-5 w-5 text-amber-500" />
              Actions en attente de synchronisation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 mb-4">
              {pendingSyncs.map((sync, i) => (
                <div key={i} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                  <span className="text-sm capitalize">
                    {sync.type === 'booking' ? 'Réservations' : 
                     sync.type === 'search' ? 'Recherches' :
                     sync.type === 'review' ? 'Avis' : 'Messages'}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{sync.count}</Badge>
                    {sync.status === 'syncing' && (
                      <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                    )}
                    {sync.status === 'error' && (
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Button 
              onClick={syncPendingData} 
              disabled={!isOnline}
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Synchroniser maintenant
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Offline Data Storage */}
      <Card className="luxury-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Données Hors Ligne
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Download Progress */}
          {isDownloading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Téléchargement en cours...</span>
                <span>{downloadProgress}%</span>
              </div>
              <Progress value={downloadProgress} className="h-2" />
            </div>
          )}

          {/* Data Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-muted rounded-lg text-center">
              <p className="text-2xl font-bold">{offlineData.properties}</p>
              <p className="text-xs text-muted-foreground">Propriétés</p>
            </div>
            <div className="p-3 bg-muted rounded-lg text-center">
              <p className="text-2xl font-bold">{offlineData.restaurants}</p>
              <p className="text-xs text-muted-foreground">Restaurants</p>
            </div>
            <div className="p-3 bg-muted rounded-lg text-center">
              <p className="text-2xl font-bold">{offlineData.vehicles}</p>
              <p className="text-xs text-muted-foreground">Véhicules</p>
            </div>
            <div className="p-3 bg-muted rounded-lg text-center">
              <div className="flex items-center justify-center gap-1">
                <HardDrive className="h-4 w-4" />
                <p className="font-bold">{offlineData.totalSize}</p>
              </div>
              <p className="text-xs text-muted-foreground">Stockage</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button 
              onClick={downloadOfflineData} 
              disabled={isDownloading || !isOnline}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              {offlineData.properties > 0 ? 'Actualiser' : 'Télécharger'}
            </Button>
            {offlineData.properties > 0 && (
              <Button variant="outline" onClick={clearOfflineData}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Sync automatique</p>
                <p className="text-sm text-muted-foreground">Synchroniser quand en ligne</p>
              </div>
              <Switch checked={autoSync} onCheckedChange={setAutoSync} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Téléchargement auto</p>
                <p className="text-sm text-muted-foreground">Via WiFi uniquement</p>
              </div>
              <Switch checked={autoDownload} onCheckedChange={setAutoDownload} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="luxury-card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">
            💡 Conseils Mode Hors Ligne
          </h4>
          <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
            <li>• Téléchargez les données avant de voyager dans des zones sans réseau</li>
            <li>• Les réservations faites hors ligne seront confirmées à la reconnexion</li>
            <li>• Activez les confirmations SMS pour les zones sans internet</li>
            <li>• Les cartes hors ligne couvrent vos destinations enregistrées</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedOfflineSync;

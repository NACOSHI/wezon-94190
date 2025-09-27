import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Download, RotateCcw, MapPin, Calendar, Phone, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

interface OfflineData {
  properties: any[];
  restaurants: any[];
  emergencyContacts: any[];
  lastSync: Date;
  size: number;
}

const OfflineSupport = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [offlineData, setOfflineData] = useState<OfflineData | null>(null);
  const [queuedActions, setQueuedActions] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Monitor online/offline status
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "Connexion rétablie",
        description: "Synchronisation des données en cours...",
      });
      syncQueuedActions();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "Mode hors ligne activé",
        description: "Vos données locales sont disponibles",
        variant: "destructive"
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline data from localStorage
    loadOfflineData();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineData = () => {
    const savedData = localStorage.getItem('wezon_offline_data');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setOfflineData({
          ...data,
          lastSync: new Date(data.lastSync)
        });
      } catch (error) {
        console.error('Error loading offline data:', error);
      }
    }
  };

  const downloadOfflineData = async () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      // Simulate downloading essential data
      const essentialData = {
        properties: [
          // Mock essential property data
          {
            id: 1,
            title: "Villa Cotonou Centre",
            location: "Cotonou, Bénin",
            price: 45000,
            rating: 4.8,
            phone: "+229 XX XX XX XX",
            address: "Rue des Palmiers, Cotonou",
            amenities: ["WiFi", "Climatisation", "Parking"]
          },
          {
            id: 2,
            title: "Hôtel Lomé Business",
            location: "Lomé, Togo",
            price: 35000,
            rating: 4.6,
            phone: "+228 XX XX XX XX",
            address: "Boulevard du Mono, Lomé",
            amenities: ["WiFi", "Restaurant", "Salle de conférence"]
          }
        ],
        restaurants: [
          {
            id: 1,
            title: "Restaurant Chez Fatou",
            location: "Lomé, Togo",
            cuisine: "Cuisine locale",
            phone: "+228 XX XX XX XX",
            priceRange: "15,000 - 25,000 FCFA"
          }
        ],
        emergencyContacts: [
          { country: "Togo", police: "117", fire: "118", medical: "116" },
          { country: "Bénin", police: "117", fire: "118", medical: "115" },
          { country: "Burkina Faso", police: "17", fire: "18", medical: "15" }
        ],
        lastSync: new Date(),
        size: 2.5 // MB
      };

      // Simulate download progress
      for (let i = 0; i <= 100; i += 10) {
        setDownloadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Save to localStorage
      localStorage.setItem('wezon_offline_data', JSON.stringify(essentialData));
      setOfflineData(essentialData);

      toast({
        title: "Données téléchargées",
        description: "Mode hors ligne prêt à l'utilisation",
      });

    } catch (error) {
      toast({
        title: "Erreur de téléchargement",
        description: "Impossible de télécharger les données",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const syncQueuedActions = async () => {
    if (queuedActions.length === 0) return;

    try {
      // Simulate syncing queued actions
      console.log('Syncing queued actions:', queuedActions);
      
      // Clear queue after successful sync
      setQueuedActions([]);
      localStorage.removeItem('wezon_queued_actions');
      
      toast({
        title: "Synchronisation terminée",
        description: `${queuedActions.length} actions synchronisées`,
      });
    } catch (error) {
      toast({
        title: "Erreur de synchronisation",
        description: "Certaines actions n'ont pas pu être synchronisées",
        variant: "destructive"
      });
    }
  };

  const addToQueue = (action: any) => {
    const newQueue = [...queuedActions, { ...action, timestamp: new Date() }];
    setQueuedActions(newQueue);
    localStorage.setItem('wezon_queued_actions', JSON.stringify(newQueue));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className={`border-2 ${isOnline ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isOnline ? (
                <Wifi className="h-6 w-6 text-green-600" />
              ) : (
                <WifiOff className="h-6 w-6 text-red-600" />
              )}
              <div>
                <p className="font-medium">
                  {isOnline ? 'Connecté' : 'Hors ligne'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isOnline 
                    ? 'Toutes les fonctionnalités sont disponibles'
                    : 'Fonctionnalités limitées - Données locales disponibles'
                  }
                </p>
              </div>
            </div>
            <Badge variant={isOnline ? "default" : "destructive"}>
              {isOnline ? 'EN LIGNE' : 'HORS LIGNE'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Offline Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Données Hors Ligne
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!offlineData ? (
            <div className="text-center py-8">
              <Download className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">Aucune donnée hors ligne</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Téléchargez les données essentielles pour utiliser WEZON sans connexion
              </p>
              <Button 
                onClick={downloadOfflineData} 
                disabled={isDownloading || !isOnline}
                className="w-full sm:w-auto"
              >
                {isDownloading ? (
                  <>
                    <RotateCcw className="h-4 w-4 mr-2 animate-spin" />
                    Téléchargement...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger données (≈ 2.5 MB)
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <MapPin className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">{offlineData.properties.length}</p>
                  <p className="text-xs text-muted-foreground">Logements</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <Phone className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">{offlineData.restaurants.length}</p>
                  <p className="text-xs text-muted-foreground">Restaurants</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-red-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">{offlineData.emergencyContacts.length}</p>
                  <p className="text-xs text-muted-foreground">Urgences</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Calendar className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">{formatFileSize(offlineData.size * 1024 * 1024)}</p>
                  <p className="text-xs text-muted-foreground">Taille</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">Dernière synchronisation</p>
                  <p className="text-xs text-muted-foreground">
                    {offlineData.lastSync.toLocaleDateString()} à {offlineData.lastSync.toLocaleTimeString()}
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={downloadOfflineData}
                  disabled={!isOnline || isDownloading}
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Actualiser
                </Button>
              </div>
            </div>
          )}

          {isDownloading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Téléchargement en cours...</span>
                <span>{downloadProgress}%</span>
              </div>
              <Progress value={downloadProgress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Queued Actions */}
      {queuedActions.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
            <RotateCcw className="h-5 w-5" />
            Actions en attente de synchronisation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-orange-700 mb-3">
              {queuedActions.length} action(s) seront synchronisées lors de la reconnexion
            </p>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {queuedActions.map((action, index) => (
                <div key={index} className="p-2 bg-white rounded border text-sm">
                  <span className="font-medium">{action.type}</span>
                  <span className="text-muted-foreground ml-2">
                    {new Date(action.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
            {isOnline && (
              <Button 
                onClick={syncQueuedActions} 
                size="sm" 
                className="w-full mt-3"
              >
                Synchroniser maintenant
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Offline Tips */}
      {!isOnline && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <h4 className="font-medium text-blue-800 mb-2">Mode hors ligne activé</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Consultez vos réservations sauvegardées</li>
              <li>• Accédez aux numéros d'urgence</li>
              <li>• Visualisez les informations des logements téléchargés</li>
              <li>• Vos nouvelles actions seront synchronisées à la reconnexion</li>
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default OfflineSupport;
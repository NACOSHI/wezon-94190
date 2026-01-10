import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  WifiOff, 
  Wifi, 
  Clock, 
  Check, 
  AlertCircle, 
  RefreshCw,
  CloudOff,
  Cloud,
  Trash2,
  Send
} from "lucide-react";
import { useOfflineCache } from '@/hooks/useOfflineCache';
import { toast } from "sonner";

interface QueuedBooking {
  id: string;
  type: 'property' | 'car' | 'restaurant';
  name: string;
  dates: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  createdAt: string;
  retryCount: number;
}

export const OfflineBookingQueue = () => {
  const { isOnline, saveBookingDraft, getBookingDrafts, syncAllData } = useOfflineCache();
  const [queuedBookings, setQueuedBookings] = useState<QueuedBooking[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  // Demo queued bookings for UI
  useEffect(() => {
    // In production, this would come from IndexedDB via useOfflineCache
    const demoBookings: QueuedBooking[] = [
      {
        id: '1',
        type: 'property',
        name: 'Villa Océan - Lomé',
        dates: '15-20 Jan 2025',
        status: 'pending',
        createdAt: '2025-01-10T10:30:00',
        retryCount: 0
      },
      {
        id: '2',
        type: 'car',
        name: 'Toyota Corolla - Accra',
        dates: '18-22 Jan 2025',
        status: 'pending',
        createdAt: '2025-01-10T09:15:00',
        retryCount: 0
      }
    ];
    setQueuedBookings(demoBookings);
  }, []);

  const handleSync = async () => {
    if (!isOnline) {
      toast.error("Pas de connexion internet");
      return;
    }

    setIsSyncing(true);
    setSyncProgress(0);

    // Simulate sync process
    for (let i = 0; i < queuedBookings.length; i++) {
      setQueuedBookings(prev => prev.map((b, idx) => 
        idx === i ? { ...b, status: 'syncing' } : b
      ));
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSyncProgress(((i + 1) / queuedBookings.length) * 100);
      
      setQueuedBookings(prev => prev.map((b, idx) => 
        idx === i ? { ...b, status: 'synced' } : b
      ));
    }

    setIsSyncing(false);
    toast.success("Toutes les réservations ont été synchronisées !");

    // Clear synced bookings after delay
    setTimeout(() => {
      setQueuedBookings(prev => prev.filter(b => b.status !== 'synced'));
    }, 2000);
  };

  const handleRemove = (id: string) => {
    setQueuedBookings(prev => prev.filter(b => b.id !== id));
    toast.success("Réservation supprimée de la file d'attente");
  };

  const handleRetry = (id: string) => {
    setQueuedBookings(prev => prev.map(b => 
      b.id === id ? { ...b, status: 'pending', retryCount: b.retryCount + 1 } : b
    ));
  };

  const getStatusIcon = (status: QueuedBooking['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'synced':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusLabel = (status: QueuedBooking['status']) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'syncing':
        return 'Synchronisation...';
      case 'synced':
        return 'Synchronisé';
      case 'failed':
        return 'Échec';
    }
  };

  const getTypeIcon = (type: QueuedBooking['type']) => {
    switch (type) {
      case 'property':
        return '🏠';
      case 'car':
        return '🚗';
      case 'restaurant':
        return '🍽️';
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">Réservations hors ligne</CardTitle>
            <Badge variant={isOnline ? 'default' : 'secondary'} className="gap-1">
              {isOnline ? (
                <>
                  <Wifi className="h-3 w-3" />
                  En ligne
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  Hors ligne
                </>
              )}
            </Badge>
          </div>
          <Button 
            size="sm" 
            onClick={handleSync}
            disabled={!isOnline || isSyncing || queuedBookings.length === 0}
          >
            {isSyncing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                Sync...
              </>
            ) : (
              <>
                <Cloud className="h-4 w-4 mr-1" />
                Synchroniser
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Sync Progress */}
        {isSyncing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Synchronisation en cours...</span>
              <span>{Math.round(syncProgress)}%</span>
            </div>
            <Progress value={syncProgress} className="h-2" />
          </div>
        )}

        {/* Offline Mode Banner */}
        {!isOnline && (
          <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <CloudOff className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="font-medium text-sm">Mode hors ligne actif</p>
              <p className="text-xs text-muted-foreground">
                Vos réservations seront synchronisées dès que vous serez connecté
              </p>
            </div>
          </div>
        )}

        {/* Queued Bookings List */}
        {queuedBookings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Cloud className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Aucune réservation en attente</p>
            <p className="text-sm">Les réservations hors ligne apparaîtront ici</p>
          </div>
        ) : (
          <div className="space-y-3">
            {queuedBookings.map((booking) => (
              <div 
                key={booking.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  booking.status === 'synced' 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                    : booking.status === 'failed'
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    : 'bg-muted/50 border-border'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getTypeIcon(booking.type)}</span>
                  <div>
                    <p className="font-medium text-sm">{booking.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.dates}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1">
                    {getStatusIcon(booking.status)}
                    {getStatusLabel(booking.status)}
                  </Badge>
                  
                  {booking.status === 'failed' && (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8"
                      onClick={() => handleRetry(booking.id)}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {booking.status !== 'syncing' && booking.status !== 'synced' && (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleRemove(booking.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {queuedBookings.length > 0 && (
          <div className="flex justify-between text-sm text-muted-foreground pt-2 border-t">
            <span>{queuedBookings.filter(b => b.status === 'pending').length} en attente</span>
            <span>{queuedBookings.filter(b => b.status === 'synced').length} synchronisées</span>
          </div>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
          <p className="font-medium mb-1">💡 Comment ça marche ?</p>
          <ul className="space-y-1">
            <li>• Réservez même sans connexion internet</li>
            <li>• Vos réservations sont sauvegardées localement</li>
            <li>• Elles se synchronisent automatiquement quand vous êtes en ligne</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default OfflineBookingQueue;

import React from 'react';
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
  Trash2
} from "lucide-react";
import { useOfflineBookingQueue, QueuedBooking } from '@/hooks/useOfflineBookingQueue';

export const OfflineBookingQueue = () => {
  const { 
    isOnline, 
    isSyncing, 
    queuedBookings,
    removeFromQueue,
    syncAllBookings,
    retryBooking,
    getPendingCount,
    getFailedCount
  } = useOfflineBookingQueue();

  const handleSync = async () => {
    if (!isOnline) return;
    await syncAllBookings();
  };

  const handleRemove = (id: string) => {
    removeFromQueue(id);
  };

  const handleRetry = (id: string) => {
    retryBooking(id);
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

  const formatDates = (dates: { start: string; end: string }) => {
    const start = new Date(dates.start).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const end = new Date(dates.end).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${start} - ${end}`;
  };

  const pendingCount = getPendingCount();
  const failedCount = getFailedCount();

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
            </div>
            <Progress value={50} className="h-2" />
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
                    <p className="font-medium text-sm">{booking.entityName}</p>
                    <p className="text-xs text-muted-foreground">{formatDates(booking.dates)}</p>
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
            <span>{pendingCount} en attente</span>
            {failedCount > 0 && <span className="text-red-500">{failedCount} échoué(s)</span>}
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

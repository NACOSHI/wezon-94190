import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface QueuedBooking {
  id: string;
  type: 'property' | 'car' | 'restaurant';
  entityId: string;
  entityName: string;
  dates: {
    start: string;
    end: string;
  };
  guests?: number;
  totalPrice: number;
  currency: string;
  extras?: Record<string, any>;
  dropOffLocation?: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  createdAt: string;
  retryCount: number;
  lastError?: string;
}

const DB_NAME = 'wezon-offline-bookings';
const DB_VERSION = 1;
const STORE_NAME = 'booking-queue';

export const useOfflineBookingQueue = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [queuedBookings, setQueuedBookings] = useState<QueuedBooking[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Initialize IndexedDB
  useEffect(() => {
    const initDB = async () => {
      return new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = request.result;
          setDb(database);
          resolve(database);
        };
        
        request.onupgradeneeded = (event) => {
          const database = (event.target as IDBOpenDBRequest).result;
          
          if (!database.objectStoreNames.contains(STORE_NAME)) {
            const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('status', 'status', { unique: false });
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
        };
      });
    };

    initDB().then(() => loadQueuedBookings());
  }, []);

  // Online/offline listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Connexion rétablie ! Synchronisation en cours...');
      syncAllBookings();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('Mode hors ligne activé. Vos réservations seront synchronisées automatiquement.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [db]);

  const loadQueuedBookings = useCallback(async () => {
    if (!db) return;

    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const bookings = request.result as QueuedBooking[];
      setQueuedBookings(bookings.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    };
  }, [db]);

  const addToQueue = useCallback(async (booking: Omit<QueuedBooking, 'id' | 'status' | 'createdAt' | 'retryCount'>): Promise<QueuedBooking> => {
    if (!db) throw new Error('Database not initialized');

    const queuedBooking: QueuedBooking = {
      ...booking,
      id: crypto.randomUUID(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      retryCount: 0
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.add(queuedBooking);

      request.onsuccess = () => {
        setQueuedBookings(prev => [queuedBooking, ...prev]);
        
        // Try to sync immediately if online
        if (navigator.onLine) {
          syncBooking(queuedBooking);
        } else {
          toast.info('Réservation sauvegardée hors ligne. Elle sera envoyée dès que vous serez connecté.');
        }
        
        resolve(queuedBooking);
      };

      request.onerror = () => reject(request.error);
    });
  }, [db]);

  const updateBookingStatus = useCallback(async (id: string, status: QueuedBooking['status'], error?: string) => {
    if (!db) return;

    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(id);

    getRequest.onsuccess = () => {
      const booking = getRequest.result as QueuedBooking;
      if (booking) {
        booking.status = status;
        if (error) booking.lastError = error;
        if (status === 'failed') booking.retryCount += 1;
        
        store.put(booking);
        
        setQueuedBookings(prev => 
          prev.map(b => b.id === id ? { ...b, status, lastError: error, retryCount: booking.retryCount } : b)
        );
      }
    };
  }, [db]);

  const removeFromQueue = useCallback(async (id: string) => {
    if (!db) return;

    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);

    setQueuedBookings(prev => prev.filter(b => b.id !== id));
    toast.success('Réservation supprimée de la file d\'attente');
  }, [db]);

  const syncBooking = useCallback(async (booking: QueuedBooking) => {
    await updateBookingStatus(booking.id, 'syncing');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');

      let result;

      switch (booking.type) {
        case 'property':
          const { data: propData, error: propError } = await supabase
            .from('bookings')
            .insert({
              property_id: booking.entityId,
              guest_id: user.id,
              host_id: booking.extras?.hostId || user.id, // Fallback for demo
              check_in: booking.dates.start,
              check_out: booking.dates.end,
              guests: booking.guests || 1,
              total_price: booking.totalPrice
            })
            .select()
            .single();
          
          if (propError) throw propError;
          result = propData;
          break;

        case 'car':
          const { data: carData, error: carError } = await supabase
            .from('vehicle_bookings')
            .insert({
              vehicle_id: booking.entityId,
              renter_id: user.id,
              owner_id: booking.extras?.ownerId || user.id,
              pickup_date: booking.dates.start,
              return_date: booking.dates.end,
              pickup_location: booking.extras?.pickupLocation || '',
              return_location: booking.dropOffLocation || booking.extras?.pickupLocation || '',
              total_days: booking.extras?.totalDays || 1,
              daily_rate: booking.extras?.dailyRate || booking.totalPrice,
              total_price: booking.totalPrice,
              currency: booking.currency,
              extras: booking.extras?.options || {}
            })
            .select()
            .single();
          
          if (carError) throw carError;
          result = carData;
          break;

        case 'restaurant':
          const { data: restData, error: restError } = await supabase
            .from('restaurant_bookings')
            .insert({
              restaurant_id: booking.entityId,
              user_id: user.id,
              booking_date: booking.dates.start,
              booking_time: booking.extras?.time || '19:00',
              number_of_guests: booking.guests || 2,
              special_requests: booking.extras?.specialRequests || null
            })
            .select()
            .single();
          
          if (restError) throw restError;
          result = restData;
          break;
      }

      await updateBookingStatus(booking.id, 'synced');
      
      // Remove synced bookings after a delay
      setTimeout(() => {
        removeFromQueue(booking.id);
      }, 3000);

      toast.success(`Réservation ${booking.entityName} synchronisée !`);
      return result;
    } catch (error: any) {
      console.error('Sync error:', error);
      await updateBookingStatus(booking.id, 'failed', error.message);
      
      if (booking.retryCount >= 3) {
        toast.error(`Échec de synchronisation pour ${booking.entityName}. Veuillez réessayer manuellement.`);
      }
      
      return null;
    }
  }, [updateBookingStatus, removeFromQueue]);

  const syncAllBookings = useCallback(async () => {
    if (isSyncing || !navigator.onLine) return;
    
    setIsSyncing(true);
    
    const pendingBookings = queuedBookings.filter(b => 
      b.status === 'pending' || (b.status === 'failed' && b.retryCount < 3)
    );

    for (const booking of pendingBookings) {
      await syncBooking(booking);
      // Small delay between syncs
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsSyncing(false);
    await loadQueuedBookings();
  }, [queuedBookings, isSyncing, syncBooking, loadQueuedBookings]);

  const retryBooking = useCallback(async (id: string) => {
    const booking = queuedBookings.find(b => b.id === id);
    if (booking) {
      await syncBooking(booking);
    }
  }, [queuedBookings, syncBooking]);

  const getPendingCount = useCallback(() => {
    return queuedBookings.filter(b => b.status === 'pending' || b.status === 'syncing').length;
  }, [queuedBookings]);

  const getFailedCount = useCallback(() => {
    return queuedBookings.filter(b => b.status === 'failed').length;
  }, [queuedBookings]);

  return {
    isOnline,
    isSyncing,
    queuedBookings,
    addToQueue,
    removeFromQueue,
    syncAllBookings,
    retryBooking,
    getPendingCount,
    getFailedCount,
    loadQueuedBookings
  };
};

export default useOfflineBookingQueue;

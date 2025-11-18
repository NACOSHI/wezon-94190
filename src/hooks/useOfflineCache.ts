import { useState, useEffect, useCallback } from 'react';

interface BookingDraft {
  id: string;
  property_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: 'draft' | 'pending' | 'synced';
  created_at: string;
  updated_at: string;
}

interface SavedSearch {
  id: string;
  query: string;
  filters: Record<string, any>;
  results?: any[];
  created_at: string;
}

const DB_NAME = 'wezon-offline-db';
const DB_VERSION = 1;
const BOOKING_STORE = 'booking-drafts';
const SEARCH_STORE = 'saved-searches';

export const useOfflineCache = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [db, setDb] = useState<IDBDatabase | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncAllData();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    initDB();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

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
        
        if (!database.objectStoreNames.contains(BOOKING_STORE)) {
          const bookingStore = database.createObjectStore(BOOKING_STORE, { keyPath: 'id' });
          bookingStore.createIndex('status', 'status', { unique: false });
        }
        
        if (!database.objectStoreNames.contains(SEARCH_STORE)) {
          const searchStore = database.createObjectStore(SEARCH_STORE, { keyPath: 'id' });
          searchStore.createIndex('created_at', 'created_at', { unique: false });
        }
      };
    });
  };

  const saveBookingDraft = useCallback(async (draft: Omit<BookingDraft, 'id' | 'created_at' | 'updated_at'>) => {
    if (!db) return;

    const bookingDraft: BookingDraft = {
      ...draft,
      id: crypto.randomUUID(),
      status: 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const tx = db.transaction(BOOKING_STORE, 'readwrite');
    const store = tx.objectStore(BOOKING_STORE);
    await store.add(bookingDraft);

    // Register background sync
    if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
      const registration = await navigator.serviceWorker.ready;
      await (registration as any).sync.register('sync-bookings');
    }

    return bookingDraft;
  }, [db]);

  const getBookingDrafts = useCallback(async (): Promise<BookingDraft[]> => {
    if (!db) return [];

    const tx = db.transaction(BOOKING_STORE, 'readonly');
    const store = tx.objectStore(BOOKING_STORE);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }, [db]);

  const saveSearch = useCallback(async (query: string, filters: Record<string, any>, results?: any[]) => {
    if (!db) return;

    const search: SavedSearch = {
      id: crypto.randomUUID(),
      query,
      filters,
      results,
      created_at: new Date().toISOString()
    };

    const tx = db.transaction(SEARCH_STORE, 'readwrite');
    const store = tx.objectStore(SEARCH_STORE);
    await store.add(search);

    return search;
  }, [db]);

  const getSavedSearches = useCallback(async (): Promise<SavedSearch[]> => {
    if (!db) return [];

    const tx = db.transaction(SEARCH_STORE, 'readonly');
    const store = tx.objectStore(SEARCH_STORE);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }, [db]);

  const syncAllData = async () => {
    if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
      const registration = await navigator.serviceWorker.ready;
      await (registration as any).sync.register('sync-bookings');
      await (registration as any).sync.register('sync-searches');
    }
  };

  const clearOldData = useCallback(async (daysToKeep = 30) => {
    if (!db) return;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffTime = cutoffDate.toISOString();

    // Clear old searches
    const tx = db.transaction(SEARCH_STORE, 'readwrite');
    const store = tx.objectStore(SEARCH_STORE);
    const index = store.index('created_at');
    const range = IDBKeyRange.upperBound(cutoffTime);
    const request = index.openCursor(range);

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
  }, [db]);

  return {
    isOnline,
    saveBookingDraft,
    getBookingDrafts,
    saveSearch,
    getSavedSearches,
    syncAllData,
    clearOldData
  };
};

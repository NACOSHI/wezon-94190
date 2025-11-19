const CACHE_NAME = 'wezon-v1.0.0';
const STATIC_CACHE = 'wezon-static-v1';
const DYNAMIC_CACHE = 'wezon-dynamic-v1';
const SEARCH_CACHE = 'wezon-search-v1';
const BOOKING_DRAFT_CACHE = 'wezon-booking-drafts-v1';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/auth',
  '/properties',
  '/restaurants',
  '/tools',
  '/manifest.json',
  '/favicon.ico'
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /.*\/rest\/v1\/(properties|restaurants|experiences).*/,
  /.*\/storage\/v1\/object\/public.*/
];

// IndexedDB for booking drafts
const DB_NAME = 'wezon-offline-db';
const DB_VERSION = 1;
const BOOKING_STORE = 'booking-drafts';
const SEARCH_STORE = 'saved-searches';

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => 
              cacheName !== STATIC_CACHE && 
              cacheName !== DYNAMIC_CACHE
            )
            .map((cacheName) => caches.delete(cacheName))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (API_CACHE_PATTERNS.some(pattern => pattern.test(request.url))) {
    event.respondWith(
      caches.open(DYNAMIC_CACHE)
        .then((cache) => {
          return cache.match(request)
            .then((cachedResponse) => {
              const fetchPromise = fetch(request)
                .then((networkResponse) => {
                  cache.put(request, networkResponse.clone());
                  return networkResponse;
                })
                .catch(() => cachedResponse);

              return cachedResponse || fetchPromise;
            });
        })
    );
    return;
  }

  // Handle static assets
  if (request.method === 'GET') {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          return fetch(request)
            .then((response) => {
              if (response.status === 200) {
                const responseClone = response.clone();
                caches.open(DYNAMIC_CACHE)
                  .then((cache) => cache.put(request, responseClone));
              }
              return response;
            });
        })
        .catch(() => {
          // Return offline page for navigation requests
          if (request.mode === 'navigate') {
            return caches.match('/');
          }
        })
    );
  }
});

// Initialize IndexedDB
async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(BOOKING_STORE)) {
        db.createObjectStore(BOOKING_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(SEARCH_STORE)) {
        db.createObjectStore(SEARCH_STORE, { keyPath: 'id' });
      }
    };
  });
}

// Background sync for offline bookings
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-bookings') {
    event.waitUntil(syncBookingDrafts());
  } else if (event.tag === 'sync-searches') {
    event.waitUntil(syncSavedSearches());
  }
});

async function syncBookingDrafts() {
  try {
    const db = await initDB();
    const tx = db.transaction(BOOKING_STORE, 'readonly');
    const store = tx.objectStore(BOOKING_STORE);
    const drafts = await store.getAll();
    
    for (const draft of drafts) {
      if (draft.status === 'pending') {
        // Send to backend when online
        await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(draft)
        });
      }
    }
  } catch (error) {
    console.error('Failed to sync booking drafts:', error);
  }
}

async function syncSavedSearches() {
  try {
    const db = await initDB();
    const tx = db.transaction(SEARCH_STORE, 'readonly');
    const store = tx.objectStore(SEARCH_STORE);
    const searches = await store.getAll();
    console.log('Synced saved searches:', searches.length);
  } catch (error) {
    console.error('Failed to sync searches:', error);
  }
}

// Push notifications with rich features
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: data.icon || '/icons/icon-192.png',
      badge: '/favicon.ico',
      data: data.data,
      actions: data.actions || [],
      tag: data.tag || 'default',
      requireInteraction: data.requireInteraction || false,
      image: data.image,
      vibrate: [200, 100, 200],
      timestamp: Date.now()
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Notification click handling with deeplinks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';
  const action = event.action;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Check if there's already a window open
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        // Open new window with deeplink
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen + (action ? `?action=${action}` : ''));
        }
      })
  );
});
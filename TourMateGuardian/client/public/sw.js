const CACHE_NAME = 'tourmate-v1.0.0';
const urlsToCache = [
  '/',
  '/src/main.tsx',
  '/src/index.css',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // Add other static assets
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        return self.skipWaiting();
      })
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch event - Cache first, then network
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle API requests differently - network first
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Don't cache API responses, just return them
          return response;
        })
        .catch(() => {
          // Return offline page or cached response for API failures
          return new Response(
            JSON.stringify({ 
              error: 'Offline', 
              message: 'You are currently offline. Some features may not be available.' 
            }),
            {
              status: 503,
              statusText: 'Service Unavailable',
              headers: {
                'Content-Type': 'application/json'
              }
            }
          );
        })
    );
    return;
  }

  // For static assets and pages - cache first strategy
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version if available
        if (response) {
          return response;
        }
        
        // Otherwise fetch from network
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (event.request.destination === 'document') {
              return caches.match('/');
            }
            
            // Return a generic offline response for other requests
            return new Response('Offline content not available', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Handle background sync tasks
      console.log('Background sync triggered')
    );
  }
});

// Push notification handling
self.addEventListener('push', (event) => {
  if (!event.data) {
    return;
  }

  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    data: data.data,
    actions: [
      {
        action: 'open',
        title: 'Open TourMate'
      },
      {
        action: 'close',
        title: 'Close'
      }
    ],
    requireInteraction: true,
    vibrate: [200, 100, 200],
    tag: data.tag || 'tourmate-notification'
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open' || event.action === '') {
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then((clientList) => {
        // If TourMate is already open, focus it
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Otherwise open a new window
        if (clients.openWindow) {
          const urlToOpen = event.notification.data?.url || '/';
          return clients.openWindow(urlToOpen);
        }
      })
    );
  }
});

// Periodic background sync for location updates
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'location-sync') {
    event.waitUntil(
      // Handle periodic location sync
      console.log('Periodic background sync for location')
    );
  }
});

// Handle installation prompt
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Emergency notification with high priority
function showEmergencyNotification(data) {
  const options = {
    body: data.body || 'Emergency situation detected',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    requireInteraction: true,
    silent: false,
    vibrate: [300, 100, 300, 100, 300],
    actions: [
      {
        action: 'emergency',
        title: 'View Emergency'
      },
      {
        action: 'call',
        title: 'Call Emergency'
      }
    ],
    tag: 'emergency',
    renotify: true
  };

  return self.registration.showNotification('TourMate Emergency Alert', options);
}

// Geofencing notifications
function showGeofenceNotification(type, zoneName) {
  const options = {
    body: type === 'enter' 
      ? `You have entered the safe zone: ${zoneName}`
      : `You have left the safe zone: ${zoneName}`,
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    vibrate: [200, 100, 200],
    tag: 'geofence',
    data: {
      type: 'geofence',
      action: type,
      zone: zoneName
    }
  };

  return self.registration.showNotification('TourMate Safety Alert', options);
}

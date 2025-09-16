const CACHE_NAME = 'certificate-generator-v1.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/admin-login.html',
  '/admin-dashboard-new.html',
  '/student-verify-new.html',
  '/css/styles.css',
  '/css/animations.css',
  '/js/animations.js',
  '/manifest.json'
];

// Install event - cache resources
self.addEventListener('install', event => {
  console.log('📦 Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📦 Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('✅ Service Worker: Installation complete');
        self.skipWaiting();
      })
      .catch(err => {
        console.error('❌ Service Worker: Installation failed', err);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('🔄 Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Service Worker: Activation complete');
      self.clients.claim();
    })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip API requests - let them fail gracefully
  if (event.request.url.includes('/api/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version if available
        if (response) {
          console.log('📄 Service Worker: Serving from cache:', event.request.url);
          return response;
        }

        // Otherwise fetch from network
        console.log('🌐 Service Worker: Fetching from network:', event.request.url);
        return fetch(event.request)
          .then(response => {
            // Don't cache if not a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            // Add to cache
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(err => {
            console.log('❌ Service Worker: Network fetch failed:', err);
            
            // Return a basic offline page for navigation requests
            if (event.request.mode === 'navigate') {
              return new Response(`
                <!DOCTYPE html>
                <html>
                <head>
                  <title>Certificate Generator - Offline</title>
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <style>
                    body {
                      font-family: 'Inter', sans-serif;
                      background: linear-gradient(135deg, #1B2951 0%, #4A9B8E 50%, #F9F3D9 100%);
                      margin: 0;
                      padding: 2rem;
                      min-height: 100vh;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                    }
                    .offline-container {
                      background: rgba(255, 255, 255, 0.95);
                      backdrop-filter: blur(20px);
                      border-radius: 24px;
                      padding: 3rem;
                      text-align: center;
                      max-width: 400px;
                      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
                    }
                    .offline-icon {
                      font-size: 4rem;
                      margin-bottom: 1rem;
                    }
                    h1 {
                      color: #1B2951;
                      margin-bottom: 1rem;
                    }
                    p {
                      color: #666;
                      margin-bottom: 2rem;
                    }
                    .retry-btn {
                      background: linear-gradient(135deg, #4A9B8E, #1B2951);
                      color: white;
                      border: none;
                      padding: 1rem 2rem;
                      border-radius: 12px;
                      font-weight: 600;
                      cursor: pointer;
                      transition: all 0.3s ease;
                    }
                    .retry-btn:hover {
                      transform: translateY(-2px);
                      box-shadow: 0 10px 25px rgba(74, 155, 142, 0.4);
                    }
                  </style>
                </head>
                <body>
                  <div class="offline-container">
                    <div class="offline-icon">📡</div>
                    <h1>You're Offline</h1>
                    <p>Certificate Generator is not available right now. Please check your internet connection and try again.</p>
                    <button class="retry-btn" onclick="window.location.reload()">
                      🔄 Try Again
                    </button>
                  </div>
                </body>
                </html>
              `, {
                headers: { 'Content-Type': 'text/html' }
              });
            }
          });
      })
  );
});

// Handle push notifications (for future use)
self.addEventListener('push', event => {
  console.log('📱 Service Worker: Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'New certificate notification',
    icon: '/manifest.json',
    badge: '/manifest.json',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    }
  };

  event.waitUntil(
    self.registration.showNotification('Certificate Generator', options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', event => {
  console.log('📱 Service Worker: Notification clicked');
  event.notification.close();

  event.waitUntil(
    clients.openWindow('/')
  );
});

console.log('🚀 Service Worker: Script loaded and ready!');

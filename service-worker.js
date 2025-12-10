const CACHE_NAME = "pwa-test-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/manifest.json"
];

// INSTALL
self.addEventListener("install", event => {
  console.log("✅ SW: installed");
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log("📦 SW: caching assets");
        return cache.addAll(ASSETS);
      })
      .catch(err => {
        console.error("❌ SW: cache addAll failed", err);
      })
  );
  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
  console.log("✅ SW: activated");
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            console.log("🗑️ SW: removing old cache", key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// FETCH
self.addEventListener("fetch", event => {
  // Faqat HTTP/HTTPS request'larni handle qilish
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        console.log("📦 SW: serving from cache", event.request.url);
        return cached;
      }
      
      console.log("🌐 SW: fetching from network", event.request.url);
      return fetch(event.request).then(response => {
        if (response && response.status === 200 && response.type !== 'opaque') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }).catch(err => {
        console.error("❌ SW: fetch failed", err);
        return new Response("Offline - Cache'da topilmadi", { 
          status: 503,
          headers: { 'Content-Type': 'text/plain' }
        });
      });
    })
  );
});
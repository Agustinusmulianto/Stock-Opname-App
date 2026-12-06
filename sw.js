const CACHE_NAME = "aset-opname-pro-v11";

const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/css/variables.css",
  "./assets/css/main.css",
  "./assets/css/scanner.css",
  "./libs/html5-qrcode.min.js",
  "./libs/xlsx.full.min.js",
  "./js/main.js",
  "./js/config.js",
  "./js/db.js",
  "./js/scanner.js",
  "./js/excelHandler.js",
  "./js/audio.js",
  "./js/components/Header.js",
  "./js/components/StatsDashboard.js",
  "./js/components/ScannerPanel.js",
  "./js/components/AssetTable.js",
  "./js/components/Modals.js",
  "./js/components/MobileNav.js",
  "./js/actions.js",
  "./js/state.js",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(ASSETS_TO_CACHE.map((url) => cache.add(url)))
      )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("script.google.com")) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});

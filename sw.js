const CACHE_NAME = 'aset-opname-pro-v2';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './assets/css/variables.css',
    './assets/css/main.css',
    './assets/css/scanner.css',
    './libs/html5-qrcode.min.js',
    './libs/xlsx.full.min.js',
    './js/main.js',
    './js/config.js',
    './js/db.js',
    './js/scanner.js',
    './js/excelHandler.js',
    './js/audio.js',
    './js/components/Header.js',
    './js/components/StatsDashboard.js',
    './js/components/ScannerPanel.js',
    './js/components/AssetTable.js',
    './js/components/Modals.js',
    './js/components/MobileNav.js',
    './js/actions.js',
    './js/state.js',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
});
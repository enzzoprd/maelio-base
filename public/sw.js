// Service worker volontairement minimal : il ne met en cache AUCUN contenu de l'application
// (pas de risque de voir une ancienne version ni des données périmées).
// Son seul rôle : afficher une page claire quand l'appareil est hors ligne.
const CACHE = 'maelio-offline-v1';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return; // tout le reste passe directement par le réseau
  event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
});

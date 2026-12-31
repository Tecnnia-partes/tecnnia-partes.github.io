// Partes SAT Tecnnia: guarda la app en la tablet para que funcione sin cobertura.
// Al cambiar la app, subir el número de versión para que las tablets cojan la nueva.
const VERSION = 'partes-sat-v5';
const ARCHIVOS = ['./', './index.html', './manifest.json', './logo-tecnnia.png', './icono-192.png', './icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la red (para coger cambios); si no hay cobertura, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;   // lo de Google (avisos) no se guarda
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

/* Service worker: rende l'app installabile e la fa aprire anche senza rete.
   Quando aggiorni i file, cambia il numero di VERSIONE così i telefoni scaricano la nuova app. */
const VERSIONE = 'titolare-v3';
const FILE = ['./', './index.html', './installa.html', './manifest.webmanifest', './qrcode.js', '../firebase-config.js',
  './icone/icona-192.png', './icone/icona-512.png', './icone/icona-maskable-512.png', './icone/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

/* Prima la rete (così vedi subito gli aggiornamenti), se non c'è rete usa la copia salvata */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSIONE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

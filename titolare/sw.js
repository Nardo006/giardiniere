/* Service worker: rende l'app installabile e la fa aprire anche senza rete.
   Quando aggiorni i file, cambia il numero di VERSIONE così i telefoni scaricano la nuova app. */
const VERSIONE = 'titolare-v4';
const FILE = ['./', './index.html', './installa.html', './manifest.webmanifest', './qrcode.js', '../firebase-config.js',
  '../comune/app.js', '../comune/stile.css', '../comune/rubik.woff2',
  './icone/icona-192.png', './icone/icona-512.png', './icone/icona-maskable-512.png', './icone/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

/* cancella solo le vecchie versioni di QUESTA app: l'altra ha la sua copia */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('titolare-') && n !== VERSIONE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  /* librerie di Firebase: non cambiano mai, quindi prima la copia salvata (così l'app si apre anche senza rete) */
  if (u.origin === 'https://www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => {
      if (n.ok || n.type === 'opaque') c.put(e.request, n.clone());
      return n;
    }))));
    return;
  }
  if (u.origin !== location.origin) return;
  /* il resto: prima la rete (così vedi subito gli aggiornamenti), se manca usa la copia salvata */
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSIONE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.open(VERSIONE).then(c => c.match(e.request)).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});

/* tocco su un avviso: apre l'app, o la riporta davanti */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(L => {
    const w = L.find(x => x.url.startsWith(self.registration.scope));
    return w ? w.focus() : self.clients.openWindow('./index.html#titolare');
  }));
});

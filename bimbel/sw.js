/* Bimbel BGA: hanya kerangka aplikasi yang disimpan di perangkat; data anak tidak pernah disimpan di sini. */
const VERSI = 'bimbelbga-7d82b0cb4724', ISI = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bimbelbga-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const simpanan = await (await caches.open(VERSI)).match('./');
      const jaringan = fetch(r).then(j => { if (!j.ok) throw 0; return j; });
      if (!simpanan) return jaringan;
      return Promise.race([jaringan, new Promise(ok => setTimeout(() => ok(simpanan), 4000))]).catch(() => simpanan);
    })());
    return;
  }
  e.respondWith(caches.open(VERSI).then(c => c.match(r)).then(x => x || fetch(r)));
});
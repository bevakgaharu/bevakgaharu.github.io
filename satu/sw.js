/* SATU BGA: kerangka aplikasi disimpan di perangkat; data lembaga tidak pernah disimpan di sini. */
const VERSI = 'satubga-cdf364d5dc1c', HURUF = 'satubga-huruf', TITIPAN = 'satubga-titipan';
const ISI = ['./', 'manifest.webmanifest', 'ikon-tab.png', 'ikon-192.png', 'ikon-512.png', 'ikon-iphone.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('satubga-') && ![VERSI, HURUF, TITIPAN].includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(HURUF).then(async c => { const ada = await c.match(r); if (ada) return ada; const j = await fetch(r); if (j.ok || j.type === 'opaque') c.put(r, j.clone()); return j; }));
    return;
  }
  const dasar = new URL('./', self.registration.scope).pathname;
  if (u.origin !== location.origin || !u.pathname.startsWith(dasar)) return;
  /* halaman: ambil yang terbaru dulu, pakai simpanan bila sinyal tidak ada atau terlalu lambat */
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(VERSI), simpanan = await c.match('./');
      const jaringan = fetch(r).then(j => { if (!j.ok) throw 0; return j; });
      if (!simpanan) return jaringan;
      return Promise.race([jaringan, new Promise(ok => setTimeout(() => ok(simpanan), 4000))]).catch(() => simpanan);
    })());
    return;
  }
  e.respondWith(caches.open(VERSI).then(c => c.match(r)).then(x => x || fetch(r)));
});

self.addEventListener('push', e => e.waitUntil((async () => {
  let kabar = [];
  try {
    const t = await (await (await caches.open(TITIPAN)).match('lid')).json();
    const j = await (await fetch(t.server, { method: 'POST', body: JSON.stringify({ n: 'dorong_isi', a: { lid: t.lid } }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit' })).json();
    if (j.ok) kabar = j.hasil.kabar || [];
  } catch (x) { }
  /* iPhone mewajibkan setiap ketukan menampilkan pemberitahuan */
  if (!kabar.length) kabar = [{ id: 'umum', judul: 'SATU BGA', isi: 'Ada kabar baru. Buka aplikasi untuk melihatnya.', lembaga: '', hal: '' }];
  for (const k of kabar) await self.registration.showNotification(k.judul, { body: k.isi, tag: k.id, icon: 'ikon-192.png', badge: 'ikon-192.png', lang: 'id', data: { buka: k.lembaga ? [k.lembaga, k.hal] : null } });
  /* aplikasi yang sedang terbuka ikut memuat kabar dan membunyikan nada khas */
  for (const c of await self.clients.matchAll({ type: 'window' })) if (c.url.startsWith(self.registration.scope)) c.postMessage({ kabar: true });
  if (self.navigator.setAppBadge) { try { await self.navigator.setAppBadge(kabar.length); } catch (x) { } }
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const b = (e.notification.data || {}).buka;
  e.waitUntil((async () => {
    const jendela = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.startsWith(self.registration.scope));
    if (jendela.length) { const c = await jendela[0].focus(); if (b) c.postMessage({ buka: b }); return; }
    await self.clients.openWindow('./' + (b ? '?buka=' + encodeURIComponent(b.join('.')) : ''));
  })());
});

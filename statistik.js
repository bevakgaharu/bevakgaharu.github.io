/* Statistik kunjungan bevakgaharu.com (Google Analytics).
   Hanya untuk halaman umum: beranda, unduh, ppdb. Jangan dipasang di bimbel, satu, cbt, cek, atau lms.
   Isi pesan, nama, dan nomor pengunjung tidak pernah dikirim: dari tautan hanya jenisnya yang dicatat. */
(function () {
  'use strict';
  var ID = 'G-QYWXYG3P1E', lari = document.currentScript, pindah = lari && lari.getAttribute('data-pindah'), sudah = false;
  function lanjut() { if (pindah && !sudah) { sudah = true; location.replace(pindah); } }
  if (pindah) setTimeout(lanjut, 1000);
  if (location.hostname !== 'bevakgaharu.com') { lanjut(); return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; s.onerror = lanjut;
  document.head.appendChild(s);

  gtag('js', new Date());
  gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });

  /* Asal kampanye (utm) saja yang diteruskan dari alamat; parameter lain dibuang. */
  var utm = location.search.replace(/^\?/, '').split('&').filter(function (p) { return /^utm_[a-z]+=/.test(p); }).join('&');
  function alamat() {
    if (location.pathname !== '/' && location.pathname !== '/index.html') return location.pathname;
    var v = document.querySelector('[data-view].aktif'), n = v ? v.getAttribute('data-view') : 'beranda', h = location.hash.slice(1);
    if (n === 'berita' && /^artikel-[\w-]+$/.test(h)) return '/berita/' + h.slice(8);
    var bagian = /^[\w-]+$/.test(h) && h !== n && n !== 'berita' && document.getElementById(h) ? '/' + h : '';
    return n === 'beranda' ? '/' : '/' + n + bagian;
  }
  var kini = null;
  function catat() {
    var a = alamat(); if (a === kini) return;
    var p = { page_location: location.origin + a + (kini === null && utm ? '?' + utm : ''), page_title: document.title };
    if (kini !== null) p.page_referrer = location.origin + kini;
    kini = a;
    if (pindah) p.event_callback = lanjut;
    gtag('event', 'page_view', p);
  }
  catat();
  window.addEventListener('hashchange', function () { setTimeout(catat, 0); });

  function jenis(a) {
    var h = a.hostname, p = a.pathname;
    if (a.protocol === 'mailto:') return 'email';
    if (/\.apk$/i.test(p)) return 'unduh ' + p.split('/').pop();
    if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(h)) return 'whatsapp';
    var m = h.match(/(?:^|\.)(instagram|facebook|tiktok|youtube)\.com$/); if (m) return m[1];
    if (h === location.hostname) { m = p.match(/^\/(ppdb|lms|bimbel|satu|cek|unduh|kursus|usaha)\//); if (m) return m[1]; }
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), j = a && jenis(a);
    if (j) gtag('event', 'klik_tautan', { tujuan: j, page_location: location.origin + alamat() });
  }, true);
})();

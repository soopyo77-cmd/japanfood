/* もぐもぐ offline cache: page network-first (always fresh when online), fonts cache-first */
const C = 'mogu-v3';
const CORE = ['./', './index.html', './data.json', './manifest.webmanifest', './icon-192.png', './icon-512.png', './favicon.svg',
  './emoji/1f354.svg', './emoji/1f357.svg', './emoji/1f359.svg', './emoji/1f35a.svg', './emoji/1f35b.svg', './emoji/1f35c.svg', './emoji/1f35d.svg', './emoji/1f35e.svg', './emoji/1f361.svg', './emoji/1f362.svg', './emoji/1f363.svg', './emoji/1f364.svg', './emoji/1f367.svg', './emoji/1f368.svg', './emoji/1f369.svg', './emoji/1f36e.svg', './emoji/1f370.svg', './emoji/1f371.svg', './emoji/1f372.svg', './emoji/1f373.svg', './emoji/1f375.svg', './emoji/1f376.svg', './emoji/1f37a.svg', './emoji/1f419.svg', './emoji/1f950.svg', './emoji/1f95e.svg', './emoji/1f95f.svg', './emoji/1f969.svg', './emoji/1f96a.svg', './emoji/1f980.svg', './emoji/1f9aa.svg', './emoji/2615.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const FONT = /(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/;
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined))));
  } else if (FONT.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res;
    })));
  }
});

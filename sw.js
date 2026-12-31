// Versi web (iPhone lewat Safari > Tambah ke Layar Utama): berkas aplikasi disimpan setelah pertama dibuka supaya jalan tanpa internet.
const V = 'tafakkur-4.61.1-myaudwb4';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'manifest.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && /^(tafakkur|tadabbur)-/.test(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Pengingat: server hanya membangunkan pada jamnya. Kalimatnya diambil dari perangkat ini sendiri.
self.addEventListener('push', e => e.waitUntil((async () => {
  let L = []; try { L = await (await (await caches.open('ingat')).match('ingat.json')).json(); } catch { /* belum ada */ } const n = Date.now() + 9e4, x = L.filter(y => y.w <= n).pop() || { judul: 'Tafakkur', isi: 'Waktunya membaca Al-Qur’an.', buka: 'ingat:baca' };
  await self.registration.showNotification(x.judul, { body: x.isi, icon: 'ikon/192.png', badge: 'ikon/lencana.png', tag: 'ingat-' + x.buka, renotify: true, data: { buka: x.buka } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const b = e.notification.data?.buka || 'ingat:baca'; e.waitUntil((async () => {
  const j = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0]; if (j) { await j.focus().catch(() => {}); return j.postMessage({ buka: b }); } return self.clients.openWindow('./?buka=' + encodeURIComponent(b));
})()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || /\/penuh\.(json|bin)$/.test(u.pathname)) return;
  const halaman = e.request.mode === 'navigate';
  e.respondWith((async () => { const c = await caches.open(V), ada = await c.match(halaman ? './' : e.request); if (ada && !halaman) return ada;
    try { const r = await (halaman ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request)); /* halaman utama selalu ditanyakan ke server, supaya tidak memanggil berkas versi lama */ if (r.ok && r.status === 200) e.waitUntil(c.put(halaman ? './' : e.request, r.clone())); return r; } catch (x) { if (ada) return ada; throw x; } })());
});

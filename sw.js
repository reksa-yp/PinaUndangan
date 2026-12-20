/* Service worker minimal agar aplikasi bisa dipasang. Sengaja tidak menyimpan cache,
   supaya pembaruan dari GitHub Pages langsung terpakai. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});

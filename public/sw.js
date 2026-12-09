// Service worker mínimo: hace la web instalable sin guardar nada en caché,
// así los datos de cuentas y citas nunca quedan desfasados.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});

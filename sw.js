/* PDX GUIDE: caché para que funcione sin cobertura.
   IMPORTANTE: sube el número de VERSION cada vez que publiques cambios. */
const VERSION = "pdx-guia-v21";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./img/icon-192.png",
  "./img/xmas/x01.webp", "./img/xmas/x02.webp", "./img/xmas/x03.webp", "./img/xmas/x04.webp", "./img/xmas/x05.webp", "./img/xmas/x06.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* La página: primero la red (para ver siempre la última versión) y, sin cobertura, la copia.
   Imágenes y demás: primero la copia. Los datos del HUB (POST) no pasan por aquí. */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate" || req.url.endsWith("/index.html")) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { if (n.ok) { const c = n.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return n; })));
});

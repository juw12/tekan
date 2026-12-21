// Offline copy of the app. Bump CACHE with every release (it follows VERSION in data.js).
const CACHE = "tekan-1.0.1";
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./body.js",
  "./assets/scene-review/Pulse.js",
  "./data.js",
  "./strings.js",
  "./points_geo.js",
  "./versions.json",
  "./manifest.webmanifest",
  "./vendor/three.module.min.js",
  "./assets/body.json",
  "./assets/body.bin",
  "./icons/seal.png",
  "./icons/favicon.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  // Fresh from the network when there is one, the saved copy when there is not.
  event.respondWith(
    fetch(request)
      .then((reply) => {
        if (reply.ok) {
          const copy = reply.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return reply;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((saved) => saved || caches.match("./index.html"))),
  );
});

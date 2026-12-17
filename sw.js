// Bump the cache name in app.js and here together on every release.
const CACHE = "vidyasetu-nm-phase13-1";
const root = self.registration.scope;
const shell = [
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
].map((name) => root + name);
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(shell.map((url) => new Request(url, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const name of await caches.keys()) {
        if (name.startsWith("vidyasetu-nm-") && name !== CACHE) await caches.delete(name);
      }
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const path = url.origin + url.pathname;
  const key = path === root ? shell[0] : path;
  if (!shell.includes(key)) return;
  // Only the versioned app shell is cached. Questions and API responses are excluded.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(key);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.ok && !response.redirected) await cache.put(key, response.clone());
      return response;
    })(),
  );
});

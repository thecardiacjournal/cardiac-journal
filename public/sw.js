/* The Cardiac Journal — Offline Study Service Worker
 * Caches core study pages and static assets for zero-signal revision.
 * Strictly NEVER caches /api/* so answers and security stay server-controlled.
 */
const CACHE_NAME = "tcj-offline-v4";
const PRECACHE_ROUTES = [
  "/",
  "/dashboard",
  "/shunts-lab",
  "/emergency-icu",
  "/risk-scores",
  "/abg-lab",
  "/pacemaker-lab",
  "/angiography",
  "/echo-grading",
  "/drugs",
  "/lead-placement",
  "/iabp-lab",
  "/osce",
  "/ecg-lab",
  "/calculators",
  "/flashcards",
  "/heart-sounds",
  "/cath-lab",
  "/ecg-axis",
  "/echo-windows",
  "/animation-lab",
  "/about",
  "/faqs",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(PRECACHE_ROUTES.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never cache API endpoints or Next RSC mutation requests
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match("/"));

      return cached || networkFetch;
    })
  );
});

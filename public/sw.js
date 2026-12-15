// Service Worker PWA minimal et sûr : laisse passer 100 % des requêtes Next.js, navigations et API
const CACHE_PREFIX = "marketscope-";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Nettoyer tout ancien cache qui pourrait provoquer des erreurs d'ouverture
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!url.protocol.startsWith("http")) return;
  if (url.origin !== self.location.origin) return;

  // Ne jamais intercepter ni mettre en cache les navigations, redirections d'auth, API ou assets Next.js
  if (
    request.mode === "navigate" ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/") ||
    url.pathname.startsWith("/auth") ||
    url.pathname.startsWith("/dashboard")
  ) {
    return;
  }

  // Pour les ressources statiques publiques (icônes, manifest), relais réseau direct sans blocage
  event.respondWith(fetch(request));
});

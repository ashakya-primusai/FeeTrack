const CACHE = "feetrack-v2";

// App shell only — do NOT intercept Firestore/Firebase (breaks realtime Listen)
const PRECACHE = ["/manifest.webmanifest", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

// Offline fallback for navigations only
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Never touch cross-origin (Firestore, Firebase Auth, etc.)
  if (url.origin !== self.location.origin) return;

  // Let Next.js dev HMR, chunks, and API routes go to the network
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api")
  ) {
    return;
  }

  if (event.request.mode !== "navigate") return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match("/") || fetch(event.request)),
  );
});

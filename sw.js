const SHELL = "guardian-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/v1/")) return;
  event.respondWith(networkFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(SHELL);
  try {
    const fresh = await fetch(request);
    if (fresh.ok && request.mode === "navigate") await cache.put("/", fresh.clone());
    else if (fresh.ok) await cache.put(request, fresh.clone());
    return fresh;
  } catch (error) {
    const cached = await cache.match(request.mode === "navigate" ? "/" : request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("push", (event) => {
  const show = self.registration.showNotification("Guardian", {
    body: "A payment is waiting. Open Guardian. This alert cannot approve it.",
    icon: "/icon-192.png",
  });
  event.waitUntil(show);
});

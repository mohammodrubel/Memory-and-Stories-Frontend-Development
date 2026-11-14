// Intentionally empty. Firebase Cloud Messaging is not configured for this
// site; some browser extensions and PWA checks probe this path. Returning an
// empty 200 silences the noisy 404 in dev/prod logs.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

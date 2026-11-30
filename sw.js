// Sheet Video Downloader service worker: network first, so new versions load right away; cached copy when offline.
const CACHE = "svd-shell";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("version.json")) return;
  e.respondWith((async () => {
    try{
      const res = await fetch(req, { cache: "no-store" });
      if (res && res.ok){ const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    }catch(err){
      const hit = await caches.match(req, { ignoreSearch: true });
      return hit || caches.match("./");
    }
  })());
});

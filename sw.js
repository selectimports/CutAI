/* CutAI — service worker: abrir e editar sem internet. Só a transcrição (/api/transcribe) precisa de rede. */
const V = "cutai-v3";
const BASE = ["./", "index.html", "styles.css", "app.js", "fonts/fonts.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r }).catch(() => hit);
    return hit || rede;
  }));
});

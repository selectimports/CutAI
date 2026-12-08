/* CutAI v3 — service worker.
   Versão por build (data + sufixo; nunca um V fixo).
   index.html / app.js / styles.css / legendas: rede primeiro (a versão nova
   aparece na PRIMEIRA abertura). Fontes e ícones: cache primeiro, e só o
   essencial é pré-carregado (Inter + preset ativo entram no cache no uso). */
var V = "cutai-v3-fase12-a";
var CORE = ["./", "index.html", "styles.css", "app.js", "legendas/legendas.js", "legendas-adapter.js", "anim-grid.js", "cloud-sync.js", "fonts/fonts.css", "manifest.webmanifest", "fonts/fonts/legendas/Inter/Inter-VariableFont_opsz-wght.woff", "fonts/fonts/legendas/Inter/Inter-Italic-VariableFont_opsz-wght.woff", "legendas/presets.json", "fonts/fonts/legendas/Poppins/Poppins-ExtraBold.woff", "fonts/fonts/legendas/Poppins/Poppins-Bold.woff"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () { }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function isCore(u) {
  return /(^|\/)(index\.html|app\.js|styles\.css|legendas\.js|legendas-adapter\.js|cloud-sync\.js|fonts\.css|manifest\.webmanifest)$/.test(u.pathname) || u.pathname.endsWith("/");
}
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.indexOf("/api/") === 0) return; /* nunca cachear a API */
  if (isCore(u)) {
    e.respondWith(fetch(e.request).then(function (r) {
      var copy = r.clone();
      caches.open(V).then(function (c) { c.put(e.request, copy); });
      return r;
    }).catch(function () {
      /* offline: a URL pode trazer ?teste=1 ou outra query — o cache guarda
         a URL sem query; sem ignoreSearch o reload offline falhava. */
      return caches.match(e.request)
        .then(function (r) { return r || caches.match(e.request, { ignoreSearch: true }); })
        .then(function (r) { return r || (e.request.mode === "navigate" ? caches.match("index.html") : null); })
        .then(function (r) { return r || caches.match("./"); });
    }));
    return;
  }
  /* fontes, ícones, presets: cache primeiro, rede como fallback */
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (r) {
      if (r && r.ok) { var copy = r.clone(); caches.open(V).then(function (c) { c.put(e.request, copy); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

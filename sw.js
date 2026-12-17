/* CutAI v3 — service worker.
   Versão por build (data + sufixo; nunca um V fixo).
   index.html / app.js / styles.css / legendas: rede primeiro (a versão nova
   aparece na PRIMEIRA abertura). Fontes e ícones: cache primeiro, e só o
   essencial é pré-carregado (Inter + preset ativo entram no cache no uso). */
var V = "cutai-202612170325";
var CORE = ["./", "index.html", "styles.css", "app.js", "legendas/legendas.js", "legendas-adapter.js", "anim-grid.js", "fase14.js", "fix15.js", "icons.js", "cloud-sync.js", "fonts/fonts.css", "manifest.webmanifest", "favicon.ico", "apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/favicon.svg", "icons/favicon-32.png", "icons/favicon-48.png", "fonts/fonts/legendas/Inter/Inter-VariableFont_opsz-wght.woff", "fonts/fonts/legendas/Inter/Inter-Italic-VariableFont_opsz-wght.woff", "legendas/presets.json", "fonts/fonts/legendas/Poppins/Poppins-ExtraBold.woff", "fonts/fonts/legendas/Poppins/Poppins-Bold.woff"];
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
  return /(^|\/)(index\.html|app\.js|styles\.css|legendas\.js|legendas-adapter\.js|anim-grid\.js|fase14\.js|fix15\.js|cloud-sync\.js|fonts\.css|manifest\.webmanifest)$/.test(u.pathname) || u.pathname.endsWith("/");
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
  /* ícones (favicon, apple-touch-icon, icons/*): stale-while-revalidate, ignorando ?v= — atualiza em segundo plano */
  if (/(^\/favicon\.ico$|^\/apple-touch-icon\.png$|\/icons\/)/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(function (c) {
      return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
        var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  /* fontes, presets: cache primeiro, rede como fallback */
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

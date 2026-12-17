/* CutAI Fase 10 (4) — Salvamento automático de projeto na nuvem.
   Cliente local-first: o projeto continua a ser guardado no aparelho
   (localStorage "cutai-lib" + IndexedDB, como no v3) e, quando a nuvem
   está configurada, uma cópia do ESTADO (só o JSON de S, nunca o vídeo)
   é enviada para /api/sync/put. Sem nuvem configurada (servidor responde
   503 "nuvem_nao_configurada") o app continua 100% local e mostra isso
   no painel de projetos — nunca finge que sincronizou.
   Sem conta nem login: cada aparelho tem um id anónimo em
   localStorage "cutai-device". Conflito: last-write-wins por `t`;
   se o servidor tiver uma versão mais recente, a local fica guardada
   como cópia de segurança ("cutai-cloud-bak:<id>") e a da nuvem é
   descarregada. Fila offline: ids pendentes em "cutai-cloud-queue",
   reenviados quando a ligação volta (evento "online" + intervalo).
   Este ficheiro não edita app.js: observa "cutai-lib" por intervalo
   (hash) e pelo evento "storage" entre abas. */
(function () {
  "use strict";
  var LS_LIB = "cutai-lib", LS_DEV = "cutai-device", LS_SEC = "cutai-secret", LS_Q = "cutai-cloud-queue", LS_BAK = "cutai-cloud-bak:";
  var device = "", secret = "";
  /* `device` é só um rótulo público ("quem gravou"); a credencial é o `secret`
     (192 bits aleatórios), que o servidor usa para isolar os projetos. */
  function novoSegredo() {
    var u = new Uint8Array(24); crypto.getRandomValues(u);
    var s = ""; for (var i = 0; i < u.length; i++) s += (u[i] < 16 ? "0" : "") + u[i].toString(16);
    return s;
  }
  try {
    device = localStorage.getItem(LS_DEV) || "";
    if (!device) { device = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem(LS_DEV, device); }
    secret = localStorage.getItem(LS_SEC) || "";
    if (!/^[A-Za-z0-9_-]{32,100}$/.test(secret)) { secret = novoSegredo(); localStorage.setItem(LS_SEC, secret); }
  } catch (e) { device = device || "anon"; secret = secret || novoSegredo(); /* sem localStorage: segredo só nesta sessão */ }
  var st = { modo: "local", ultimo: 0, erro: "", pendentes: 0 }; /* modo: local | nuvem | offline | erro */
  var nuvemOk = null; /* null = ainda não sondado; false = sem nuvem; true = nuvem ativa */
  var lastHash = "", pushTimer = null, pullTimer = null;

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return h + ":" + s.length; }
  function readLib() { try { return JSON.parse(localStorage.getItem(LS_LIB) || "[]"); } catch (e) { return []; } }
  function readQueue() { try { return JSON.parse(localStorage.getItem(LS_Q) || "[]"); } catch (e) { return []; } }
  function writeQueue(q) { try { localStorage.setItem(LS_Q, JSON.stringify(q)); st.pendentes = q.length; } catch(e){window.cutaiErr&&cutaiErr(e)} }
  function enqueue(id) { var q = readQueue(); if (q.indexOf(id) < 0) q.push(id); writeQueue(q); }
  function dequeue(id) { writeQueue(readQueue().filter(function (x) { return x !== id; })); }
  function pill() {
    var el = document.getElementById("cloudst");
    if (!el) {
      var h = document.querySelector("#db h2");
      if (!h) return null;
      el = document.createElement("div"); el.id = "cloudst"; el.setAttribute("role", "status");
      h.parentNode.insertBefore(el, h.nextSibling);
    }
    return el;
  }
  function renderStatus() {
    var el = pill(); if (!el) return;
    /* Fase 13: indisponibilidade da nuvem NUNCA é erro — o projeto está seguro no aparelho. */
    var txt = st.modo === "nuvem" ? "Nuvem ativa" + (st.ultimo ? " · sincronizado às " + new Date(st.ultimo).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "")
      : "Salvo neste aparelho" + (st.modo === "offline" && st.pendentes ? " · " + st.pendentes + " por enviar quando a nuvem voltar" : "");
    el.textContent = txt;
    el.style.cssText = "font-size:12px;color:var(--mu);margin:4px 0 0";
  }
  async function api(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({}, opts.headers, { "X-Cutai-Secret": secret });
    var r = await fetch(path, opts);
    var j = null; try { j = await r.json(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    if (!r.ok) { var err = new Error((j && j.error) || ("http_" + r.status)); err.status = r.status; err.body = j; throw err; }
    return j;
  }
  async function pushOne(e) {
    if (!e || !e.id || !e.state) return "sem_projeto";
    if (nuvemOk === false) return "nuvem_nao_configurada";
    /* Sem rede, não sondar: enfileirar logo (sondar offline só gerava erro de consola). */
    if (navigator.onLine === false) { st.modo = "offline"; enqueue(e.id); renderStatus(); return "sem_ligacao"; }
    try {
      var res = await api("/api/sync/put", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: e.id, name: e.name, state: e.state, t: e.t || Date.now(), device: device }) });
      st.modo = "nuvem"; st.ultimo = Date.now(); st.erro = ""; dequeue(e.id); renderStatus();
      return res && res.ok ? "ok" : "ok";
    } catch (err) {
      if (err && err.status === 409 && err.body && err.body.servidor) {
        /* Servidor mais recente: guardar a local como cópia de segurança e aceitar a da nuvem. */
        try { localStorage.setItem(LS_BAK + e.id, e.state); } catch(x){window.cutaiErr&&cutaiErr(x)}
        st.modo = "nuvem"; dequeue(e.id); renderStatus();
        return "conflito_servidor_mais_recente";
      }
      if (err && err.status === 503) { st.modo = "local"; st.erro = "nuvem_nao_configurada"; renderStatus(); return "nuvem_nao_configurada"; }
      st.modo = navigator.onLine === false ? "offline" : "erro"; st.erro = String(err && err.message || err);
      enqueue(e.id); renderStatus();
      return "falhou";
    }
  }
  function pushAll() {
    var lib = readLib().filter(function (e) { return !e.del; });
    var chain = Promise.resolve();
    lib.forEach(function (e) { chain = chain.then(function () { return pushOne(e); }); });
    chain.then(function () { renderStatus(); });
    return chain;
  }
  function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(pushAll, 2000); }
  async function pull() {
    var list;
    if (navigator.onLine === false) { st.modo = "offline"; renderStatus(); return "sem_ligacao"; }
    try { list = await api("/api/sync/list"); nuvemOk = !!(list && list.nuvem); if (!nuvemOk) { st.modo = "local"; renderStatus(); return "nuvem_nao_configurada"; } }
    catch (err) {
      if (err && err.status === 503) { st.modo = "local"; renderStatus(); return "nuvem_nao_configurada"; }
      st.modo = navigator.onLine === false ? "offline" : "erro"; renderStatus(); return "falhou";
    }
    var lib = readLib(), changed = false, baixados = 0;
    for (var i = 0; i < (list.projetos || []).length; i++) {
      var p = list.projetos[i], local = null;
      for (var j = 0; j < lib.length; j++) if (lib[j].id === p.id) local = lib[j];
      if (local && (local.t || 0) >= (p.t || 0)) continue;
      if (local && local.device === device && (local.t || 0) === (p.t || 0)) continue;
      try {
        var rec = await api("/api/sync/get?id=" + encodeURIComponent(p.id));
        if (!rec || typeof rec.state !== "string") continue;
        if (local) { try { localStorage.setItem(LS_BAK + p.id, local.state); } catch(e){window.cutaiErr&&cutaiErr(e)} }
        var entry = { id: rec.id, name: rec.name, state: rec.state, t: rec.t, d: 0, w: 540, h: 960, th: local ? local.th || "" : "" };
        if (local) { for (var k = 0; k < lib.length; k++) if (lib[k].id === p.id) lib[k] = entry; }
        else lib.push(entry);
        changed = true; baixados++;
      } catch (e) { /* um projeto que falha não bloqueia os outros */ }
    }
    if (changed) { try { localStorage.setItem(LS_LIB, JSON.stringify(lib)); } catch(e){window.cutaiErr&&cutaiErr(e)} }
    st.modo = "nuvem"; st.ultimo = Date.now(); renderStatus();
    return baixados ? "baixados:" + baixados : "sem_novidades";
  }
  function check() {
    var raw = ""; try { raw = localStorage.getItem(LS_LIB) || ""; } catch(e){window.cutaiErr&&cutaiErr(e)}
    var h = hash(raw);
    if (h !== lastHash) { lastHash = h; schedulePush(); }
  }
  function boot() {
    try { lastHash = hash(localStorage.getItem(LS_LIB) || ""); } catch(e){window.cutaiErr&&cutaiErr(e)}
    var q = readQueue(); st.pendentes = q.length;
    renderStatus();
    pull().then(function () { if (readQueue().length) pushAll(); });
    setInterval(check, 3000);
    setInterval(function () { if (readQueue().length) pushAll(); }, 30000);
    window.addEventListener("online", function () { pull().then(pushAll); });
    window.addEventListener("storage", function (e) { if (e && e.key === LS_LIB) check(); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderStatus);
    else renderStatus();
  }
  window.CutAICloud = {
    device: device,
    status: function () { return { modo: st.modo, ultimo: st.ultimo, erro: st.erro, pendentes: st.pendentes, device: device }; },
    pushNow: function () { return pushAll(); },
    pullNow: function () { return pull(); },
    pushProjeto: function (id) { var lib = readLib(); for (var i = 0; i < lib.length; i++) if (lib[i].id === id) return pushOne(lib[i]); return Promise.resolve("sem_projeto"); },
    fila: function () { return readQueue(); }
  };
  /* Gancho de teste (?teste=1): o harness lê window.__cutaiT.cloud. */
  var attach = setInterval(function () {
    if (window.__cutaiT) { window.__cutaiT.cloud = window.CutAICloud; clearInterval(attach); }
  }, 500);
  setTimeout(function () { clearInterval(attach); }, 10000);
  boot();
})();

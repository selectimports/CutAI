/* Fase 14 — camada de interface: lista Editar legendas, barras de submenu,
   preenchimento dos sliders, legenda visível/selecionável ao abrir a folha. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var A = function () { return window.CutAI14; };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(s) { s = Math.max(0, s || 0); var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ":" + (r < 10 ? "0" : "") + r; }
  var ICO = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    cap: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 12h6M7 15.5h10"/></svg>',
    wand: '<svg class="i" viewBox="0 0 24 24"><path d="m4 20 11-11M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/></svg>',
    type: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>',
    font: '<svg class="i" viewBox="0 0 24 24"><path d="M5 20 12 4l7 16M7.8 14h8.4"/></svg>',
    style: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.1"/><circle cx="14.5" cy="9" r="1.1"/><circle cx="15.5" cy="14" r="1.1"/></svg>',
    edit: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    anim: '<svg class="i" viewBox="0 0 24 24"><path d="M4 18c4-9 12-9 16 0"/><circle cx="4" cy="18" r="1.6"/><circle cx="20" cy="18" r="1.6"/></svg>',
    filt: '<svg class="i" viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4"/></svg>',
    qual: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>'
  };

  /* ---------- sliders: trecho preenchido ---------- */
  function paint(r) {
    var min = +r.min || 0, max = +r.max || 100, v = +r.value;
    var p = max > min ? ((v - min) / (max - min)) * 100 : 0;
    r.style.setProperty("--fill", p.toFixed(1) + "%");
  }
  function paintAll() { if (window.__cutaiScrollUntil && performance.now() < window.__cutaiScrollUntil) return; document.querySelectorAll('input[type=range]').forEach(paint); }
  document.addEventListener("input", function (e) { if (e.target.type === "range") paint(e.target); }, true);
  setInterval(paintAll, 1200); paintAll();

  /* ---------- legenda visível e selecionada ao abrir a folha ---------- */
  function ensureCaptionVisible() {
    var a = A(); if (!a || !a.hasV()) return;
    var W = a.words(); if (!W.length) return;
    var t = a.t(), idx = -1;
    var C = a.CL();
    for (var j = 0; j < C.length; j++) {
      var g = W.slice(C[j][0], C[j][1]);
      if (t >= g[0].s && t <= g[g.length - 1].e) { idx = j; break; }
    }
    if (idx < 0) { a.seek(W[0].s + 0.05); idx = 0; }
    if (a.selC() !== idx) a.setSelC(idx);
    a.draw();
  }

  /* ---------- barras de submenu (Legendas / Texto / Efeitos) ---------- */
  var SUBS = {
    cp: [["Legendas automáticas", ICO.cap, "cp", "g"], ["Modelos", ICO.wand, "cp", "m"],
         ["Fontes", ICO.font, "cp", "n"], ["Estilos", ICO.style, "cp", "s"],
         ["Editar legendas", ICO.edit, "cp", "e"]],
    tx: [["Adicionar texto", ICO.type, "tx", null], ["Legendas automáticas", ICO.cap, "cp", "g"],
         ["Editar legendas", ICO.edit, "cp", "e"]],
    fx: [["Efeitos de legenda", ICO.wand, "cp", "f"], ["Animações", ICO.anim, "cp", "a"],
         ["Filtros", ICO.filt, "an", "f"], ["Ajustar", ICO.filt, "an", "j"],
         ["Qualidade", ICO.qual, "qa", null]]
  };
  var sub = document.createElement("div");
  sub.id = "f14sub"; sub.setAttribute("role", "toolbar"); sub.setAttribute("aria-label", "Submenu da ferramenta");
  var nv = $("nv");
  if (nv && nv.parentNode) nv.parentNode.insertBefore(sub, nv.nextSibling);
  function closeSub() { sub.classList.remove("on"); sub.innerHTML = ""; if (nv) nv.style.display = ""; var app=$("app"); if(app)app.classList.remove("f14sub-on"); }
  function openSub(key) {
    var items = SUBS[key]; if (!items) return;
    sub.innerHTML = '<button type="button" class="voltar" aria-label="Voltar">' + ICO.back + "</button>" +
      items.map(function (it, i) {
        return '<button type="button" data-i="' + i + '">' + it[1] + "<span>" + esc(it[0]) + "</span></button>";
      }).join("");
    sub.classList.add("on"); if (nv) nv.style.display = "none"; var app=$("app"); if(app)app.classList.add("f14sub-on");
    sub.querySelector(".voltar").onclick = closeSub;
    sub.querySelectorAll("[data-i]").forEach(function (b) {
      b.onclick = function () {
        var it = items[+b.dataset.i];
        closeSub();
        if (window.CutAIEd) window.CutAIEd.open(it[2]);
        if (it[3]) {
          var bar = document.querySelector('.pa[data-p="' + it[2] + '"] .csub [data-u="' + it[3] + '"]');
          if (bar) bar.click();
        }
        if (it[2] === "cp") setTimeout(ensureCaptionVisible, 60);
        if (it[2] === "cp" && it[3] === "e") setTimeout(renderList, 80);
      };
    });
  }
  if (nv) nv.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var key = null;
    if (b.dataset.tab === "cp" && !b.dataset.sub) key = "cp";
    else if (b.dataset.tab === "tx") key = "tx";
    else if (b.dataset.tab === "cp" && b.dataset.sub === "f") key = "fx";
    if (key && A() && A().hasV()) { e.preventDefault(); e.stopPropagation(); openSub(key); }
  }, true);

  /* ---------- lista Editar legendas ---------- */
  var panel = document.querySelector('.pa[data-p="cp"]');
  var list = document.createElement("div");
  list.id = "f14list"; list.dataset.g = "e";
  var selMode = false, marked = {};
  if (panel) {
    var csub = $("csub");
    if (csub && csub.nextSibling) panel.insertBefore(list, csub.nextSibling);
    else panel.appendChild(list);
  }
  var playTimer = null;
  function playSeg(a, b) {
    var x = A(); if (!x) return;
    clearTimeout(playTimer);
    x.seek(Math.max(0, a)); x.play();
    playTimer = setTimeout(function () { x.pause(); }, Math.max(200, (b - a) * 1000 + 60));
  }
  function blocks() {
    var a = A(); if (!a) return [];
    var W = a.words(), C = a.CL();
    return C.map(function (c, j) {
      var g = W.slice(c[0], c[1]);
      return { j: j, i0: c[0], i1: c[1], s: g[0].s, e: g[g.length - 1].e,
               txt: g.map(function (w) { return w.w; }).join(" ") };
    });
  }
  function setWords(nw) {
    if (window.__cutai && window.__cutai.set) window.__cutai.set(nw);
    renderList();
  }
  var _listSig = "";
  function renderList() {
    if (!panel || panel.dataset.sub !== "e") return;
    if (window.__cutaiScrollUntil && performance.now() < window.__cutaiScrollUntil) return;
    var a = A(), bs = blocks(), t = a ? a.t() : 0;
    var nMarked = Object.keys(marked).filter(function (k) { return marked[k]; }).length;
    var h = "";
    if (!bs.length) {
      h = '<div class="f14vazio">Ainda não há legendas. Gere as legendas automáticas para editar aqui.</div>';
    } else if (selMode) {
      h = '<div class="f14top"><button type="button" class="btn" id="f14cancel">Cancelar</button>' +
          "<b>" + nMarked + (nMarked === 1 ? " selecionada" : " selecionadas") + "</b>" +
          '<button type="button" class="btn" id="f14done">Concluído</button></div>';
    } else {
      h = '<div class="f14top"><b>Editar legendas</b>' +
          '<button type="button" class="btn" id="f14selbtn">Selecionar</button></div>';
    }
    h += bs.map(function (b) {
      var atual = t >= b.s && t <= b.e;
      return '<div class="f14row' + (atual ? " atual" : "") + (marked[b.j] ? " marcada" : "") + '" data-j="' + b.j + '">' +
        '<button type="button" class="f14play" data-play="' + b.j + '" aria-label="Ouvir este trecho">' + ICO.play + "</button>" +
        '<button type="button" class="f14sel" data-mark="' + b.j + '" aria-label="Selecionar esta legenda">' + (marked[b.j] ? "✓" : "") + "</button>" +
        '<span class="f14time">' + fmt(b.s) + "</span>" +
        '<div class="f14txt" data-txt="' + b.j + '" role="textbox" aria-label="Texto da legenda">' + esc(b.txt) + "</div></div>";
    }).join("");
    if (bs.length && selMode) {
      h += '<div class="f14bar"><button type="button" class="btn" id="f14all">Selecionar tudo</button>' +
           '<button type="button" class="btn" id="f14sty"' + (nMarked ? "" : " disabled") + ">Estilo</button>" +
           '<button type="button" class="btn" id="f14del"' + (nMarked ? "" : " disabled") + ">Excluir</button></div>";
    } else if (bs.length) {
      h += '<div class="f14bar"><button type="button" class="btn" id="f14fill">Remover palavras extras</button></div>';
    }
    var sig = h.length + "|" + selMode + "|" + nMarked;
    if (sig === _listSig && list.innerHTML) return;
    _listSig = sig;
    list.classList.toggle("sel", selMode);
    list.innerHTML = h;
    wireList(bs);
  }
  function wireList(bs) {
    var by = {}; bs.forEach(function (b) { by[b.j] = b; });
    list.querySelectorAll("[data-play]").forEach(function (el) {
      el.onclick = function () { var b = by[+el.dataset.play]; if (b) playSeg(b.s, b.e); };
    });
    list.querySelectorAll("[data-mark]").forEach(function (el) {
      el.onclick = function () { var j = +el.dataset.mark; marked[j] = !marked[j]; renderList(); };
    });
    list.querySelectorAll("[data-txt]").forEach(function (el) {
      el.onclick = function () {
        if (selMode) { var j = +el.dataset.txt; marked[j] = !marked[j]; renderList(); return; }
        if (el.contentEditable === "true") return;
        el.contentEditable = "true"; el.focus();
        document.execCommand && document.execCommand("selectAll", false, null);
      };
      el.onblur = function () {
        if (el.contentEditable !== "true") return;
        el.contentEditable = "false";
        var b = by[+el.dataset.txt]; if (!b) return;
        var novo = el.textContent.trim().replace(/\s+/g, " ");
        if (!novo || novo === b.txt) { renderList(); return; }
        var a = A(), W = a.words().map(function (w) { return { w: w.w, s: w.s, e: w.e }; });
        var parts = novo.split(" "), span = Math.max(0.1, b.e - b.s), step = span / parts.length;
        var seg = parts.map(function (p, k) {
          return { w: p, s: +(b.s + k * step).toFixed(3), e: +(b.s + (k + 1) * step - 0.02).toFixed(3) };
        });
        setWords(W.slice(0, b.i0).concat(seg, W.slice(b.i1)));
        if (a.toast) a.toast("Legenda corrigida.");
      };
      el.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); el.blur(); } };
    });
    var q = function (id) { return $(id); };
    if (q("f14selbtn")) q("f14selbtn").onclick = function () { selMode = true; marked = {}; renderList(); };
    if (q("f14cancel")) q("f14cancel").onclick = function () { selMode = false; marked = {}; renderList(); };
    if (q("f14done")) q("f14done").onclick = function () { selMode = false; marked = {}; renderList(); };
    if (q("f14all")) q("f14all").onclick = function () { bs.forEach(function (b) { marked[b.j] = true; }); renderList(); };
    if (q("f14sty")) q("f14sty").onclick = function () {
      var first = bs.filter(function (b) { return marked[b.j]; })[0];
      selMode = false; marked = {};
      if (first && A()) A().setSelC(first.j);
      var bar = document.querySelector('#csub [data-u="s"]'); if (bar) bar.click();
      setTimeout(ensureCaptionVisible, 60);
    };
    if (q("f14del")) q("f14del").onclick = function () {
      var a = A(), drop = {};
      bs.forEach(function (b) { if (marked[b.j]) for (var i = b.i0; i < b.i1; i++) drop[i] = 1; });
      var W = a.words().filter(function (_, i) { return !drop[i]; })
        .map(function (w) { return { w: w.w, s: w.s, e: w.e }; });
      selMode = false; marked = {};
      setWords(W);
      if (a.toast) a.toast("Legendas excluídas.");
    };
    if (q("f14fill")) q("f14fill").onclick = function () {
      var gfl = $("gfl"); if (gfl) { gfl.click(); setTimeout(renderList, 120); }
    };
  }
  /* atualiza a lista ao trocar de aba e destaca a linha atual */
  var csubEl = $("csub");
  if (csubEl) csubEl.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.u === "e") setTimeout(renderList, 60);
    if (["m", "n", "s", "f", "a"].indexOf(b.dataset.u) >= 0) setTimeout(ensureCaptionVisible, 60);
    /* Correção 2026-12-15: removidos os timers que forçavam scrollTop aos
       90/350/800 ms — lutavam contra o dedo e geravam fantasmas. */
  });
  setInterval(function () {
    if (panel && panel.dataset.sub === "e" && $("app").classList.contains("open") &&
        !list.querySelector('[contenteditable="true"]')) renderList();
  }, 1600);

  /* ---------- Gerar: linha "Modelos ›" e apagar legendas atuais ---------- */
  var gcar = $("gcar");
  if (gcar && !$("f14modrow")) {
    var row = document.createElement("div");
    row.className = "r gl2"; row.id = "f14modrow"; row.dataset.g = "g";
    row.innerHTML = "<label>Modelos</label><span id=\"f14modname\"></span>";
    gcar.parentNode.insertBefore(row, gcar);
    row.style.cursor = "pointer";
    row.onclick = function () {
      var bar = document.querySelector('#csub [data-u="m"]'); if (bar) bar.click();
    };
  }
  var gen = $("gen");
  if (gen && !$("f14wipe")) {
    var wr = document.createElement("label");
    wr.className = "r"; wr.dataset.g = "g";
    wr.style.cssText = "justify-content:flex-start;gap:10px;cursor:pointer";
    wr.innerHTML = '<input type="checkbox" id="f14wipe" style="width:20px;height:20px;accent-color:var(--ac)">' +
                   "<span>Apagar legendas atuais</span>";
    gen.parentNode.insertBefore(wr, gen.nextSibling);
    gen.addEventListener("click", function () {
      var cb = $("f14wipe");
      if (cb && cb.checked && window.__cutai) { window.__cutai.set([]); cb.checked = false; }
    }, true);
  }
  window.CutAI14UI = { renderList: renderList, ensureCaptionVisible: ensureCaptionVisible, openSub: openSub, closeSub: closeSub };
})();
/* Fase 14: emendas e áudio (J-cut, normalização, ducking) no painel Editar */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var cu = document.querySelector('.pa[data-p="cu"]');
  if (!cu || $("f14audio")) return;
  var box = document.createElement("div");
  box.id = "f14audio";
  box.innerHTML =
    '<div class="t">Emendas e áudio</div><div class="g">' +
    '<div class="r"><span>J-cut (áudio entra antes do corte)</span><input type="checkbox" class="sw" id="f14jc" aria-label="J-cut"></div>' +
    '<div class="r" id="f14jrow"><label>Antecipação</label><span class="tp"><input type="range" id="f14jd" min="16" max="66" step="17" value="33" aria-label="Antecipação do J-cut"><output id="f14jdo">33 ms</output></span></div>' +
    '<div class="r"><span>Normalizar volume (-14 LUFS)</span><input type="checkbox" class="sw" id="f14loud" aria-label="Normalizar volume"></div>' +
    '<div class="r"><span>Limpar voz (grave + compressor)</span><input type="checkbox" class="sw" id="f14voz" aria-label="Limpar voz"></div>' +
    '<div class="r"><span>Abaixar música sob a voz</span><input type="checkbox" class="sw" id="f14duck" aria-label="Abaixar música sob a voz"></div>' +
    "</div>";
  cu.appendChild(box);
  function S() { return window.CutAI14 && window.CutAI14.S(); }
  function syncUI() {
    var s = S(); if (!s) return;
    $("f14jc").checked = (+s.jc || 0) > 0;
    $("f14jd").value = Math.round(Math.min(+s.jc || 0.033, 0.066) * 1000);
    $("f14jdo").textContent = $("f14jd").value + " ms";
    $("f14jrow").style.display = $("f14jc").checked ? "" : "none";
    $("f14loud").checked = s.loud !== 0;
    $("f14duck").checked = s.duck !== 0;
    $("f14voz").checked = s.voz !== 0;
  }
  function commit() { if (window.CutAI14) window.CutAI14.commit(); }
  $("f14jc").onchange = function () { var s = S(); if (!s) return; s.jc = this.checked ? (+$("f14jd").value) / 1000 : 0; commit(); syncUI(); };
  $("f14jd").oninput = function () { var s = S(); if (!s) return; if ($("f14jc").checked) s.jc = (+this.value) / 1000; $("f14jdo").textContent = this.value + " ms"; };
  $("f14jd").onchange = commit;
  $("f14loud").onchange = function () { var s = S(); if (!s) return; s.loud = this.checked ? 1 : 0; commit(); };
  $("f14voz").onchange = function () { var s = S(); if (!s) return; s.voz = this.checked ? 1 : 0; commit(); };
  $("f14duck").onchange = function () { var s = S(); if (!s) return; s.duck = this.checked ? 1 : 0; commit(); };
  setInterval(syncUI, 1500); syncUI();
})();

/* ============================================================
   Refinamento Fase 14 — folha idêntica à referência, sem ruído
   ============================================================ */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var panel = document.querySelector('.pa[data-p="cp"]');
  var csub = $("csub");
  if (!panel || !csub) return;

  /* ✓ de fechar na faixa de abas (referência), no lugar do título+Concluir */
  if (!csub.querySelector(".f14ok")) {
    var ok = document.createElement("button");
    ok.type = "button"; ok.className = "f14ok"; ok.setAttribute("aria-label", "Concluir e fechar");
    ok.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
    ok.onclick = function () { var x = $("shx"); if (x) x.click(); };
    csub.appendChild(ok);
  }

  /* Escopo Este trecho/Todas dentro da folha (sai de cima do vídeo).
     Proxya os botões originais #sbm para não duplicar lógica. */
  if (!$("f14scope")) {
    var sc = document.createElement("div");
    sc.id = "f14scope";
    sc.innerHTML = '<div class="sg" role="group" aria-label="Onde aplicar">' +
      '<button type="button" data-fsc="c" aria-pressed="true">Este trecho</button>' +
      '<button type="button" data-fsc="a" aria-pressed="false">Todas</button></div>' +
      '<button type="button" id="f14scoper" hidden>Redefinir trecho</button>';
    csub.parentNode.insertBefore(sc, csub.nextSibling);
    sc.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var orig = document.querySelector('#sbm button[data-sc="' + (b.dataset.fsc || "r") + '"]');
      if (orig) orig.click();
      syncScope();
    });
    function syncScope() {
      var o = document.querySelectorAll("#sbm button");
      var bs = sc.querySelectorAll("[data-fsc]");
      if (o[0] && bs[0]) bs[0].setAttribute("aria-pressed", o[0].getAttribute("aria-pressed") || "true");
      if (o[1] && bs[1]) bs[1].setAttribute("aria-pressed", o[1].getAttribute("aria-pressed") || "false");
      var r = $("f14scoper");
      if (r && o[2]) r.hidden = !!o[2].hidden;
    }
    setInterval(syncScope, 1200);
  }

  /* Gerar limpo como a referência: sincronia, trechos e ações em massa
     moram na aba Editar (função preservada, fora do caminho de gerar). */
  var list = $("f14list");
  if (list) {
    var mover = [];
    panel.querySelectorAll(".gsync, #syL, .gb2").forEach(function (el) { mover.push(el); });
    var gl = $("gl");
    if (gl) {
      var t = gl.previousElementSibling;
      if (t && t.classList.contains("t")) mover.push(t);
      mover.push(gl);
    }
    /* seções seguintes até o fim do grupo "g" (Substituir, texto completo…) */
    var visto = false;
    Array.prototype.forEach.call(panel.children, function (el) {
      if (el === gl) { visto = true; return; }
      if (visto && el.dataset && el.dataset.g === "g") mover.push(el);
    });
    mover.forEach(function (el) {
      el.dataset.g = "e";
      if (panel.dataset.sub !== "e") el.classList.add("gh");
      panel.appendChild(el);
    });
  }

  /* Lista Editar: rodapé Selecionar + Remover palavras extras (referência),
     sem cabeçalho duplicado. Reescreve só o topo/rodapé via observação. */
  var obs = new MutationObserver(function () {
    if (!list) return;
    var top = list.querySelector(".f14top");
    if (top && top.querySelector("b") && top.querySelector("#f14selbtn")) {
      var orig = top.querySelector("#f14selbtn");
      top.remove();
      var bar = list.querySelector(".f14bar");
      if (bar && !bar.querySelector("#f14selbtn2")) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "btn"; b.id = "f14selbtn2"; b.textContent = "Selecionar";
        b.onclick = function () { orig.click(); };
        bar.insertBefore(b, bar.firstChild);
      }
    }
  });
  if (list) obs.observe(list, { childList: true });

  /* Toque duplo na legenda da prévia abre a edição do texto */
  var sw = $("sw"), ultimoToque = 0;
  if (sw) sw.addEventListener("pointerup", function (e) {
    var agora = Date.now();
    if (agora - ultimoToque < 350 && window.CutAI14 && window.CutAI14.words().length) {
      var bar = document.querySelector('#csub [data-u="e"]');
      if (window.CutAI14.openTab) window.CutAI14.openTab("cp");
      if (bar) bar.click();
      setTimeout(function () {
        if (window.CutAI14UI) window.CutAI14UI.renderList();
        var atual = list && list.querySelector(".f14row.atual .f14txt");
        if (atual) atual.click();
      }, 160);
    }
    ultimoToque = agora;
  });

  /* Arrastar a folha para baixo fecha (alça + faixa de abas) */
  var pn = $("pn"), y0 = null;
  if (pn) {
    pn.addEventListener("touchstart", function (e) {
      var r = pn.getBoundingClientRect();
      y0 = (e.touches[0].clientY - r.top < 56) ? e.touches[0].clientY : null;
    }, { passive: true });
    pn.addEventListener("touchmove", function (e) {
      if (y0 == null) return;
      var dy = e.touches[0].clientY - y0;
      if (dy > 0) pn.style.transform = "translateY(" + dy + "px)";
    }, { passive: true });
    pn.addEventListener("touchend", function (e) {
      if (y0 == null) return;
      var dy = e.changedTouches[0].clientY - y0;
      pn.style.transform = "";
      y0 = null;
      if (dy > 90) { var x = $("shx"); if (x) x.click(); }
    }, { passive: true });
  }
})();

/* Refinamento: Ajustar em botões circulares + um slider (referência).
   Os sliders originais continuam no DOM (mesma lógica), só um visível. */
(function () {
  var an = document.querySelector('.pa[data-p="an"]');
  if (!an || document.querySelector(".f14adj")) return;
  var rows = Array.prototype.slice.call(an.querySelectorAll(".r input[data-fx]"))
    .map(function (i) { return i.closest(".r"); }).filter(Boolean);
  if (rows.length < 2) return;
  var ICO = {
    br: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    co: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    sa: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    te: '<path d="M14 4a2 2 0 1 0-4 0v9.3a4.5 4.5 0 1 0 4 0z"/>',
    sh: '<path d="M4 20L20 4M9 20h11M4 15V4"/>',
    vg: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/>'
  };
  var bar = document.createElement("div");
  bar.className = "f14adj"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Ajustes");
  rows.forEach(function (row, i) {
    var input = row.querySelector("input[data-fx]");
    var nome = (row.querySelector("label") || {}).textContent || input.dataset.fx;
    row.classList.add("f14adjrow");
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-pressed", String(i === 0));
    b.innerHTML = '<span class="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (ICO[input.dataset.fx] || ICO.br) + "</svg></span><span>" + nome + "</span>";
    b.onclick = function () {
      bar.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      rows.forEach(function (r) { r.classList.toggle("on", r === row); });
    };
    bar.appendChild(b);
    if (i === 0) row.classList.add("on");
  });
  rows[0].parentNode.insertBefore(bar, rows[0]);
})();

/* Refinamento: título da folha acompanha a sub-aba (Filtros/Ajustar/…) */
(function () {
  document.querySelectorAll('.pa .csub').forEach(function (bar) {
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-u]");
      if (!b) return;
      var sht = document.getElementById("sht");
      var panel = bar.closest(".pa");
      if (sht && panel && panel.dataset.p !== "cp") sht.textContent = b.textContent.trim();
    });
  });
})();

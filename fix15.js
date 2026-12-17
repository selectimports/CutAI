/* Correção urgente 2026-12-15 (teste real no iPhone do dono).
   Arquitetura da folha: cabeçalho fixo (título + abas + escopo) fora da
   área rolável; só o conteúdo rola. Antes tudo vivia num único scroll com
   vários sticky e três comandos de scroll brigando por clique — no Safari
   real isso virava sobreposição, linhas fantasmas e resíduo de aba. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- viewport visual real (barra do Safari / teclado) ---------- */
  function viewport() {
    var vv = window.visualViewport;
    var h = vv ? vv.height : window.innerHeight;
    var chrome = vv ? Math.max(0, window.innerHeight - (vv.height + vv.offsetTop)) : 0;
    var r = document.documentElement.style;
    r.setProperty("--vvh", Math.round(h) + "px");
    r.setProperty("--chrome", Math.round(chrome) + "px");
  }
  viewport();
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", viewport);
    visualViewport.addEventListener("scroll", viewport);
  }
  addEventListener("resize", viewport);
  addEventListener("orientationchange", function () { setTimeout(viewport, 120); });

  /* ---------- folha: cabeçalho fixo + conteúdo rolável ---------- */
  var pn = $("pn");
  function wrapPanel(pa) {
    if (!pa || pa.querySelector(":scope > .pa-scroll")) return;
    var head = document.createElement("div"); head.className = "pa-head";
    var scroll = document.createElement("div"); scroll.className = "pa-scroll";
    var kids = Array.prototype.slice.call(pa.children);
    kids.forEach(function (el) {
      var isHead = el.classList.contains("csub") || el.id === "f14scope";
      (isHead ? head : scroll).appendChild(el);
    });
    pa.appendChild(head); pa.appendChild(scroll);
    scroll.addEventListener("scroll", function () {
      window.__cutaiScrollUntil = performance.now() + 180;
    }, { passive: true });
  }
  if (pn) Array.prototype.forEach.call(pn.querySelectorAll(".pa"), wrapPanel);

  /* Busca/categorias de cada grade: fixas no topo da área rolável
     (sticky dentro do único scroll, fundo opaco, sem colisão). */
  function stick(el, top) {
    if (!el) return;
    el.classList.add("stickhead");
    if (top) el.style.top = top + "px";
  }
  var qest = $("qest"), catest = $("catest");
  if (qest) stick(qest.closest(".r"));
  stick(catest, 52);
  var fontcats = $("fontcats"), qfon = $("qfon");
  stick(fontcats);
  if (qfon) stick(qfon.closest(".r"), 44);
  stick($("fxbar"));
  stick($("aachips"));
  stick($("estilosub"), 50);

  /* Qualidade: o título já está no cabeçalho da folha; o .t interno
     duplicava ("Qualidade" fantasma) e cortava os cards. */
  var qa = document.querySelector('.pa[data-p="qa"]');
  if (qa) {
    var t = qa.querySelector(".t");
    if (t && /qualidade/i.test(t.textContent)) t.style.display = "none";
    var qcard = $("qcard");
    if (qcard) qcard.dataset.g = "c";
  }
  /* Emendas e áudio só na aba Cortes (não vazar para Velocidade). */
  ["brs", "ban", "am"].forEach(function (id) {
    var el = $(id); if (el) { el.dataset.g = "c"; el.classList.remove("gh"); }
  });
  var f14audio = $("f14audio");
  if (f14audio) { f14audio.dataset.g = "c"; f14audio.classList.add("gh"); }

  /* ---------- abas: ✓ fora da fileira rolável; ativa sempre inteira ---------- */
  var csub = $("csub");
  if (csub && !csub.querySelector(".csub-scroll")) {
    var row = document.createElement("div"); row.className = "csub-scroll";
    Array.prototype.slice.call(csub.children).forEach(function (el) {
      if (!el.classList.contains("f14ok")) row.appendChild(el);
    });
    csub.insertBefore(row, csub.firstChild);
  }
  function ensureVisible(bar, btn) {
    if (!bar || !btn) return;
    var bl = bar.getBoundingClientRect(), br = btn.getBoundingClientRect();
    if (br.left < bl.left + 4) bar.scrollLeft -= (bl.left + 4 - br.left);
    else if (br.right > bl.right - 4) bar.scrollLeft += (br.right - (bl.right - 4));
  }
  function resetScroll(pa) {
    if (!pa) return;
    var sc = pa.querySelector(":scope > .pa-scroll");
    if (sc) sc.scrollTop = 0;
    if (pn) pn.scrollTop = 0;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".csub button[data-u], #nv button");
    if (!b) return;
    requestAnimationFrame(function () {
      var pa = document.querySelector(".pa.on");
      resetScroll(pa);
      var rowEl = document.querySelector("#csub .csub-scroll");
      ensureVisible(rowEl, rowEl && rowEl.querySelector('[aria-pressed="true"]'));
      var nv = $("nv");
      ensureVisible(nv, nv && nv.querySelector('[aria-pressed="true"]'));
    });
  }, true);
  window.CutAISheetReset = resetScroll;

  /* ---------- iOS: sem seleção/callout nos controles ---------- */
  document.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t.closest && t.closest("input, textarea, select, [contenteditable='true']")) return;
    if (t.closest && t.closest("button, canvas, #pn, #nv, #tl, #tk, #sw, .pa, dialog")) e.preventDefault();
  });

  /* ---------- modal Vídeo pronto: fecha limpo (Esc/gesto também) ---------- */
  var xok = $("xok"), xvp = $("xvp");
  if (xok && xvp) {
    xok.addEventListener("close", function () {
      try { xvp.pause(); } catch(e){window.cutaiErr&&cutaiErr(e)}
      xvp.removeAttribute("src"); xvp.removeAttribute("poster");
      try { xvp.load(); } catch(e){window.cutaiErr&&cutaiErr(e)}
    });
  }
})();

/* Rolagem não pode acionar toggle/card (vídeos do dono: J-cut alternando
   enquanto ele rolava). Se a folha rolou entre o toque e o clique, o
   clique é descartado. */
(function () {
  var startTop = null, startT = 0;
  document.addEventListener('pointerdown', function (e) {
    var sc = e.target.closest && e.target.closest('.pa-scroll');
    startTop = sc ? sc.scrollTop : null; startT = Date.now();
  }, true);
  document.addEventListener('click', function (e) {
    var sc = e.target.closest && e.target.closest('.pa-scroll');
    if (sc && startTop != null && Math.abs(sc.scrollTop - startTop) > 8 && Date.now() - startT < 600) {
      e.preventDefault(); e.stopPropagation();
    }
    startTop = null;
  }, true);
})();

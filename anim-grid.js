/* Fase 12 — grade de animações estilo CapCut (arquivo enviado pelo usuário, Adendo 3).
   Lista de 21 animações (L) e ligação ao <select id="edan">: o app já escuta o
   change dele e aplica a animação (ovPut base/hero an) — a grade só escolhe.
   ADAPTAÇÃO (Fase 12, decisão documentada no relatório): a prévia de cada card
   NÃO é mais o "ABC" animado por keyframes CSS. CSS não consegue mostrar a
   entrada palavra por palavra, a fonte real nem a cor da palavra ativa — e a
   prévia tem de representar fielmente o que a legenda faz no vídeo. Cada card
   agora renderiza uma prévia ANIMADA AO VIVO com o próprio motor
   (Legendas.draw, o mesmo da prévia e da exportação), em loop, com o texto de
   exemplo "sua legenda aqui". Os keyframes CSS foram removidos (código morto).
   O <select id="edan"> continua visível (não é escondido): é o controle
   acessível equivalente dentro de "Mais opções". */
(function () {
  var L = [["none", "Nenhum"], ["rise", "Subir"], ["fade", "Aparecer"], ["blur", "Desfocar"], ["pop", "Pular"],
    ["fairy", "Pó de fada"], ["echo", "Eco de projeção"], ["tw", "Máquina de escrever"], ["slideup", "Deslizar para cima"],
    ["swap", "Troca única"], ["jump", "Salto de palavras"], ["popup", "Pop-up"], ["stars", "Estrelas cadentes"],
    ["wave", "Onda torta"], ["drop3d", "Posicionamento 3D"], ["draw", "Desenhar texto"], ["punch", "Soco etéreo"],
    ["flash", "Piscar e trocar"], ["skate", "Patinação graciosa"], ["shake", "Tremor granulado"], ["impact", "Impacto brilhante"]];
  window.CutAIAnimGrid = L;
  function ovFor(id) { return { base: { an: id }, hero: { an: id } }; }
  /* Um quadro estático do motor (meio do grupo), para o card nunca ficar vazio
     enquanto a prévia ao vivo não arranca. */
  function staticPaint(cv, id) {
    try {
      var g = cv.getContext("2d");
      g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, cv.width, cv.height);
      var ws = Legendas.chunk("sua legenda aqui", {});
      CutAILeg.drawLegenda(g, { preset: "dynamic-bold", ov: { global: ovFor(id) }, B: .09, pos: { cx: .5, cy: .5 }, per: 3 }, ws, .6, cv.width, cv.height);
    } catch (e) {}
  }
  function liveInit(grid) {
    var tries = 0;
    (function tick() {
      var reg = window.CutAIF12 && window.CutAIF12.registrarPrevia;
      if (reg) {
        Array.prototype.forEach.call(grid.querySelectorAll("[data-an]"), function (b) {
          var cv = b.querySelector("canvas");
          if (cv && !cv.__live) { try { reg(cv, "dynamic-bold", ovFor(b.dataset.an)); } catch (e) {} }
        });
        return;
      }
      if (++tries < 25) setTimeout(tick, 200);
    })();
  }
  function init() {
    var sel = document.getElementById("edan"); if (!sel) return;
    /* O <select> tem de aceitar qualquer modo do motor (não só os 21 da grade):
       sem isto, sel.value = "fairy" (ou "letters", de um preset) não casa com
       nenhuma <option> e o valor volta a "" — e o change aplicaria an="". */
    try {
      var all = (window.Legendas && Legendas.anims) || L;
      sel.innerHTML = all.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("");
    } catch (e) {}
    var grid = document.getElementById("angrid");
    if (grid && grid.querySelector("[data-an]")) return; /* já construída */
    if (!grid) {
      grid = document.createElement("div");
      grid.id = "angrid"; grid.className = "angrid";
      grid.setAttribute("role", "listbox"); grid.setAttribute("aria-label", "Animações");
      sel.parentNode.insertBefore(grid, sel.nextSibling);
    }
    var css = ".angrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:6px 0 4px}" +
      ".anc{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer}" +
      ".anb{width:100%;aspect-ratio:1;border-radius:12px;background:rgba(255,255,255,.07);display:grid;place-items:center;overflow:hidden;border:2px solid transparent}" +
      ".anc[aria-pressed=true] .anb{border-color:#fff}.anb canvas{width:100%;height:100%;display:block}" +
      ".anc small{font-size:11px;opacity:.75;text-align:center;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      "@media (prefers-reduced-motion:reduce){.anb canvas{animation:none}}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    grid.innerHTML = L.map(function (x) {
      return '<button type="button" class="anc" data-an="' + x[0] + '" aria-pressed="false"><span class="anb"><canvas width="360" height="200"></canvas></span><small>' + x[1] + "</small></button>";
    }).join("");
    Array.prototype.forEach.call(grid.querySelectorAll("[data-an]"), function (b) {
      var cv = b.querySelector("canvas");
      if (cv) staticPaint(cv, b.dataset.an);
    });
    liveInit(grid);
    function mark() { [].forEach.call(grid.children, function (b) { b.setAttribute("aria-pressed", b.dataset.an === sel.value ? "true" : "false"); }); }
    grid.addEventListener("click", function (e) {
      var b = e.target.closest("[data-an]"); if (!b) return;
      sel.value = b.dataset.an; sel.dispatchEvent(new Event("change", { bubbles: true })); mark();
    });
    sel.addEventListener("change", mark);
    new MutationObserver(mark).observe(sel, { attributes: true }); setInterval(mark, 1500); mark();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

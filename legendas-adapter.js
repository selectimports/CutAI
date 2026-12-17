/* CutAI v3 — adaptador do motor de legendas premium (legendas.js + presets.json)
   Único sistema de legendas do app. Não contém cópia dos presets nem das fontes:
   os presets vêm de legendas/presets.json e as fontes de fonts/fonts.css.
   Funções puras: recebem o estado (S.leg) e devolvem desenho / grupos / migração.
   Regras v3: vars = "auto" (o motor varia entre grupos, comportamento padrão do
   pacote); pre/post seguem Principal; num/alt seguem Destaque. */
(function () {
  "use strict";
  var PRESETS = null, BY_ID = {};
  var FONT_SUBS = {
    "Geist": "Inter", "Lobster": "Pacifico", "Bangers": "Bebas Neue",
    "Bowlby One": "Archivo Black", "Permanent Marker": "Caveat",
    "Rubik": "Poppins", "Plus Jakarta Sans": "Montserrat",
    "Inter Tight": "Inter", "Coolvetica": "Anton",
    "Georgia": "Playfair Display", "Impact": "Anton",
    "Arial Black": "Archivo Black", "Trebuchet MS": "Nunito Sans",
    "Courier New": "JetBrains Mono", "system-ui": "Poppins"
  };
  var FONT_LABELS = { /* botões antigos index.html:63 -> família real */
    "Moderna": "Sora", "Clássica": "Playfair Display", "Impacto": "Anton",
    "Black": "Archivo Black", "Humana": "Nunito Sans", "Máquina": "JetBrains Mono"
  };
  var PS_MAP = { /* 19 PS antigos -> preset (Fase 0, § 8.2). Sem correspondente 1:1 -> fallback documentado */
    "Karaokê": "karaoke", "Palavra destacada": "marcador", "Contorno": "contorno",
    "Marcador": "marcador", "Empilhada": "empilhado", "Minimalista": "simples",
    "Cinematográfica": "amarelo-cinema", "Neon": "neon", "Glass": "vidro",
    "Pop": "amarelo-viral", "Jornal": "jornal", "Editorial": "editorial-amarelo",
    "Impacto": "impacto", "Dinâmica": "dinamica-classica",
    "Palavra por palavra": "legenda-limpa", "Duas linhas": "empilhado",
    "Caixa colorida": "caixa-vermelha", "Destaque alternado": "bicolor-cinema",
    "Creator": "dynamic-bold"
  };
  var TP_MAP = { /* 9 TP antigos -> preset (§ 8.1) */
    "b1": "branco-1", "b2": "branco-destaque", "fl": "fernando-luz",
    "dyb": "dynamic-bold", "mnb": "minimal-bold", "smt": "smart-type",
    "edi": "editorial-amarelo", "mnp": "mint-pop", "cyg": "amarelo-glow"
  };
  var DYS_MAP = { "essi": "essential-italico", "glws": "laranja-serifa" };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hk(x) { return Math.round(x * 100) / 100; }

  function loadPresets() {
    if (PRESETS) return Promise.resolve(PRESETS);
    return fetch("legendas/presets.json").then(function (r) { return r.json(); }).then(function (p) {
      PRESETS = p; p.forEach(function (x) { BY_ID[x.id] = x; }); return p;
    });
  }
  function presetById(id) { return BY_ID[id] || (PRESETS && PRESETS[0]) || null; }
  function categories() {
    var out = {};
    (PRESETS || []).forEach(function (p) { (out[p.cat] = out[p.cat] || []).push(p); });
    return out;
  }
  /* overrides: ov = {base:{f,c,w,i,tt,z}, hero:{...}, B, box:{...}, act:{...}}
     Principal = st.base (+sm/pre/post); Destaque = st.hero (+num/alt). */
  function applyOv(preset, ov) {
    var P = clone(preset); if (!ov) return P;
    if (ov.B != null) P.B = ov.B;
    if (ov.box !== undefined) P.box = ov.box;
    if (ov.act !== undefined) P.act = ov.act;
    if (ov.aln !== undefined) P.aln = ov.aln;
    ["base", "hero", "sm", "pre", "post", "alt", "num"].forEach(function (role) {
      if (ov[role]) { P.st[role] = P.st[role] || {}; Object.keys(ov[role]).forEach(function (k) { P.st[role][k] = ov[role][k]; }); }
    });
    /* atalhos de interface. Principal = base+sm+pre+post; Destaque = hero+num+alt.
       Sem isto, presets "stack" (ex.: amarelo-cinema, creme-cinema) ignoravam a
       cor/fonte do usuário: o texto visível vive em pre/post, não em base.
       E a cor/fonte do usuário vence a variação: vary() aplica vars depois do
       override, por isso as entradas de cor/fonte nas vars são removidas
       (a variação mantém z, an e o resto). */
    function tiraDasVars(campo, papeis) {
      (P.vars || []).forEach(function (v) {
        if (!v.st) return;
        papeis.forEach(function (r) { if (v.st[r]) delete v.st[r][campo]; });
      });
    }
    if (ov.cor) {
      ["base", "sm", "pre", "post"].forEach(function (r) { P.st[r] = P.st[r] || {}; P.st[r].c = ov.cor; });
      tiraDasVars("c", ["base", "sm", "pre", "post"]);
    }
    if (ov.corDestaque) {
      ["hero", "num", "alt"].forEach(function (r) { P.st[r] = P.st[r] || {}; P.st[r].c = ov.corDestaque; });
      if (P.act) P.act.c = ov.corDestaque;
      tiraDasVars("c", ["hero", "num", "alt"]);
    }
    if (ov.fonte) {
      ["base", "sm", "pre", "post"].forEach(function (r) { P.st[r] = P.st[r] || {}; P.st[r].f = ov.fonte; });
      tiraDasVars("f", ["base", "sm", "pre", "post"]);
    }
    if (ov.fonteDestaque) {
      ["hero", "num", "alt"].forEach(function (r) { P.st[r] = P.st[r] || {}; P.st[r].f = ov.fonteDestaque; });
      tiraDasVars("f", ["hero", "num", "alt"]);
    }
    return P;
  }
  /* Hash do estilo (cor/fonte/peso/caixa/animação...): o motor guarda o layout
     em cache pela chave P.id (legendas.js:144) SEM incluir o estilo — por isso,
     sem isto, trocar cor ou fonte não mudava os pixels (o layout antigo, com o
     estilo antigo, era reutilizado; é a causa do defeito N22 do vídeo).
     O id efetivo carrega o hash do estilo: mesmo preset + estilo diferente =
     id diferente = layout novo. Não toca no motor. */
  function styleHash(P) {
    var s = JSON.stringify([P.st, P.box, P.act, P.vars, P.hold, P.lead, P.out, P.xf, P.jit, P.cyc, P.layout, P.fit, P.gap, P.maxh, P.pick, P.v, P.stag, P.scrim, P.scrimMax, P.B, P.per, P.aln]);
    var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function effectivePreset(leg, trechoKey, palavraKey) {
    var base = presetById(leg.preset) || (PRESETS && PRESETS[0]);
    if (!base) return null;
    var P = applyOv(base, leg.ov && leg.ov.global);
    if (trechoKey && leg.ov && leg.ov.trechos && leg.ov.trechos[trechoKey]) P = applyOv(P, leg.ov.trechos[trechoKey]);
    if (palavraKey && leg.ov && leg.ov.palavras && leg.ov.palavras[palavraKey]) P = applyOv(P, leg.ov.palavras[palavraKey]);
    /* N21: scrim adaptativo mais forte (o motor lê P.scrimMax; o padrão 0.6
       não chegava a 4,5:1 em fundos claros). Antes do id, pois o hash inclui
       scrimMax. Motor intocado. */
    if (P.scrimMax == null) P.scrimMax = 0.9;
    P.id = base.id + "@" + styleHash(P);
    return P;
  }
  /* Agrupamento com quebras manuais (S.gb = índices de palavra onde começa novo trecho).
     Dentro de cada segmento manual, vale o group() automático do motor. */
  function groupComQuebras(words, per, quebras) {
    if (!window.Legendas || !words || !words.length) return [];
    if (!quebras || !quebras.length) return Legendas.group(words, per);
    var out = [], start = 0, br = quebras.filter(function (q) { return q > 0 && q < words.length; }).sort(function (a, b) { return a - b; });
    br.forEach(function (b) { out.push.apply(out, Legendas.group(words.slice(start, b), per)); start = b; });
    out.push.apply(out, Legendas.group(words.slice(start), per));
    /* Fase 12 — Defeito 13: o último grupo de cada segmento manual não tinha cut
       (group() só marca cut dentro do segmento) e guardava o hold de .35 s —
       sobreposição de até ~0,39 s na quebra manual. Marcar cut como group() faz. */
    out.forEach(function (gr, i) { if (out[i + 1]) gr.cut = out[i + 1][0].s; });
    return out;
  }
  function groupsFor(words, leg, quebras) {
    /* Correção 2026-12-15: quebras manuais EXATAS (S.gb) — dividir/juntar na
       timeline/lista tem de ser o que a prévia e a exportação desenham.
       Antes drawLegenda lia leg.quebras (nunca preenchido) e reagrupava
       sozinho: as palavras pulavam de grupo. */
    var qb = quebras && quebras.length ? quebras : (leg && leg.quebras);
    if (qb && qb.length && leg && leg.quebrasExact) {
      var out = [], starts = [0].concat(qb.filter(function (q) { return q > 0 && q < words.length; }).sort(function (a, b) { return a - b; }));
      starts.forEach(function (st, i) {
        var en = i + 1 < starts.length ? starts[i + 1] : words.length;
        if (en > st) out.push(words.slice(st, en));
      });
      out.forEach(function (gr, i) { if (out[i + 1]) gr.cut = out[i + 1][0].s; });
      return out;
    }
    /* per: o usuário manda (edper -> leg.perUser); senão vale o per do preset. */
    var per = leg.perUser ? (leg.per || 3) : (((presetById(leg.preset) || {}).per) || leg.per || 3);
    return groupComQuebras(words, per, qb);
  }
  /* Desenha a legenda no canvas X (W0 x H0). leg.B é fração da largura; pos é fração. */
  var _dlK = "", _dlG = null, _dlP = null;
  function drawLegenda(ctx, leg, words, t, W, H, bg) {
    if (!window.Legendas || !words || !words.length) return null;
    /* Correção 2026-12-15: cache por assinatura — antes cada quadro
       clonava o preset, calculava hash e reagrupava todas as palavras
       (prévia/exportação travando no iPhone). */
    var key = leg.preset + "|" + JSON.stringify(leg.ov || {}) + "|" + (leg.perUser ? leg.per : "") +
      "|" + (leg.quebras ? leg.quebras.join(",") : "") + "|" + words.length +
      "|" + words[0].s + "|" + words[words.length - 1].e + "|" +
      words.map(function (x) { return x.w; }).join(" ");
    var groups, P;
    if (key === _dlK && _dlG && _dlP) { groups = _dlG; P = _dlP; }
    else {
      groups = groupsFor(words, leg, leg.quebras);
      if (!groups.length) return null;
      P = effectivePreset(leg);
      if (!P) return null;
      _dlK = key; _dlG = groups; _dlP = P;
    }
    var o = { cx: (leg.pos ? leg.pos.cx : .5) * W, cy: (leg.pos ? leg.pos.cy : .65) * H, B: (leg.B || .09) * W };
    if (bg) o.bg = bg;
    return Legendas.render(ctx, P, groups, t, W, H, o);
  }
  /* Caixas das palavras (teste sem_sobreposicao / video_N19): usa Legendas._layout. */
  function boxes(leg, words, t, W, H) {
    if (!window.Legendas || !window.Legendas._layout || !words || !words.length) return [];
    var groups = groupsFor(words, leg, leg.quebras), P = effectivePreset(leg), out = [];
    if (!P || !groups.length) return out;
    /* _layout() lê P._R, que só existe depois de prep(P) (o motor prepara
       dentro de draw/render). Sem isto _layout lança e o catch devolve []. */
    if (window.Legendas._prep) { try { P = window.Legendas._prep(P) || P; } catch(e){window.cutaiErr&&cutaiErr(e)} }
    var o = { cx: (leg.pos ? leg.pos.cx : .5) * W, cy: (leg.pos ? leg.pos.cy : .65) * H, B: (leg.B || .09) * W };
    var c = document.createElement("canvas"); c.width = W; c.height = H; var ctx = c.getContext("2d");
    groups.forEach(function (g) {
      try {
        /* Fase 10 (3): cada grupo pode ter uma variação (vars) com geometria
           própria — usar o preset variado desse grupo, como draw() faz. */
        var Pg = (window.Legendas.variedFor) ? (window.Legendas.variedFor(P, g) || P) : P;
        var L = Legendas._layout(ctx, Pg, g, W, H, o);
        (L.words || []).forEach(function (w) {
          var k = w.k || 1, ww = w.w * k, ch = (w.cap || w.sz * .7) * k;
          out.push({ txt: w.txt, x: w.cx - ww / 2, w: ww, y: w.base - ch, h: ch * 1.4 });
        });
      } catch (e) { /* layout pode falhar sem fontes carregadas; o teste regista isso */ }
    });
    return out;
  }
  function ensureFontsFor(leg) {
    if (!window.Legendas || !document.fonts) return Promise.resolve(false);
    var P = effectivePreset(leg); if (!P) return Promise.resolve(false);
    /* Correção 2026-12-15: fontsOf devolve strings de fonte completas
       ('800 40px "Poppins",sans-serif'). O código antigo testava
       f.split(" ")[0] ("800") e passava as strings ao Legendas.load, que
       espera presets — ou seja, nunca carregava nada e a exportação media
       com fonte de reserva. Agora carrega as strings direto. */
    var fams = Legendas.fontsOf ? Legendas.fontsOf(P) : [];
    if (!fams.length) return Promise.resolve(true);
    return Promise.all(fams.map(function (f) {
      return document.fonts.load(f, "AaÇãõé0123").catch(function () {});
    })).then(function () { return true; }).catch(function () { return false; });
  }
  /* Migração ver:2 -> ver:3. Preserva vídeo, palavras, cortes, títulos, destaques,
     quebras manuais, posição/tamanho. Devolve {leg, per, pos, warnings}. */
  function migrarProjeto(old) {
    var leg = { preset: "dynamic-bold", variacao: "auto", ov: { global: {}, trechos: {}, palavras: {} }, pos: { cx: .5, cy: .65 }, B: .09 };
    var warnings = [];
    if (old.tpl && TP_MAP[old.tpl]) leg.preset = TP_MAP[old.tpl];
    else if (old.dys && DYS_MAP[old.dys]) leg.preset = DYS_MAP[old.dys];
    else if (old.pid != null && old._psName && PS_MAP[old._psName]) leg.preset = PS_MAP[old._psName];
    else if (old.cap === "karaoke") leg.preset = "karaoke";
    else if (old.cap === "outline") leg.preset = "contorno";
    else if (old.cap === "marker") leg.preset = "marcador";
    else if (old.cap === "stack") leg.preset = "empilhado";
    if (old.font && FONT_SUBS[old.font]) leg.ov.global.fonte = FONT_SUBS[old.font];
    else if (old.font) leg.ov.global.fonte = old.font;
    if (old.f2 && FONT_SUBS[old.f2]) leg.ov.global.fonteDestaque = FONT_SUBS[old.f2];
    else if (old.f2) leg.ov.global.fonteDestaque = old.f2;
    if (old.tc && old.tc !== "#ffffff") leg.ov.global.cor = old.tc;
    if (old.ac && old.ac !== "#ffd84d") leg.ov.global.corDestaque = old.ac;
    if (old.cx != null) leg.pos.cx = old.cx / 100;
    if (old.cy != null) leg.pos.cy = old.cy / 100;
    else if (old.pos === "top") leg.pos.cy = .24; else if (old.pos === "center") leg.pos.cy = .5; else leg.pos.cy = .65;
    /* S.size 52 (px de canvas 540) -> B fração: 52*1.2/540 ≈ .115, limitado ao padrão .09-.12 */
    if (old.size) leg.B = Math.max(.06, Math.min(.16, (old.size * 1.2) / 540));
    if (old.up === false) { leg.ov.global.base = leg.ov.global.base || {}; leg.ov.global.base.tt = "n"; }
    if (!Object.keys(leg.ov.global).length) leg.ov.global = {};
    return { leg: leg, warnings: warnings };
  }
  function humanLabel(kind, v) {
    if (kind === "lhm") return v <= 100 ? "Justo" : v <= 130 ? "Normal" : v <= 160 ? "Solto" : "Muito solto";
    if (kind === "sw") return v === 0 ? "Sem contorno" : v < 10 ? "Fino" : v < 20 ? "Médio" : "Grosso";
    if (kind === "sh") return v === 0 ? "Sem sombra" : v < 15 ? "Suave" : v < 30 ? "Média" : "Forte";
    if (kind === "ls") return v === 0 ? "Normal" : (v > 0 ? "+" + v + " px" : v + " px");
    if (kind === "size") return Math.round(v * 100) + "%";
    return String(v);
  }
  window.CutAILeg = {
    loadPresets: loadPresets, presetById: presetById, categories: categories,
    applyOv: applyOv, effectivePreset: effectivePreset,
    groupComQuebras: groupComQuebras, groupsFor: groupsFor,
    drawLegenda: drawLegenda, boxes: boxes, ensureFontsFor: ensureFontsFor,
    migrarProjeto: migrarProjeto, humanLabel: humanLabel,
    FONT_SUBS: FONT_SUBS, FONT_LABELS: FONT_LABELS, PS_MAP: PS_MAP, TP_MAP: TP_MAP, DYS_MAP: DYS_MAP,
    get presets() { return PRESETS; }, hk: hk
  };
})();

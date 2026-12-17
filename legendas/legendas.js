/* Legendas Premium — motor de legendas animadas em canvas 2D. Sem dependências.
   Desenha UMA legenda (grupo de palavras) no instante t. Tudo é função do tempo (sem estado),
   então funciona igual no play, no scrub da timeline e na exportação quadro a quadro.
   API: Legendas.draw(ctx, preset, grupo, t, W, H, {cx,cy,B}) · Legendas.chunk(texto) · Legendas.play(canvas, preset, chunk)
        Legendas.load(presets) (carrega as fontes) · Legendas.group(palavras, per) · Legendas.at(grupos, t) */
(function (g) {
"use strict";
var FAM = {"Playfair Display":{"w":[400,900],"v":1,"it":1,"gen":"serif"},"Cormorant Garamond":{"w":[300,700],"v":1,"it":1,"gen":"serif"},"Bodoni Moda":{"w":[400,900],"v":1,"it":1,"gen":"serif"},"DM Serif Display":{"w":[400],"v":0,"it":1,"gen":"serif"},"Cinzel":{"w":[400,900],"v":1,"it":0,"gen":"serif"},"Prata":{"w":[400],"v":0,"it":0,"gen":"serif"},"Lora":{"w":[400,700],"v":1,"it":1,"gen":"serif"},"Libre Baskerville":{"w":[400,700],"v":1,"it":1,"gen":"serif"},"Abril Fatface":{"w":[400],"v":0,"it":0,"gen":"serif"},"Anton":{"w":[400],"v":0,"it":0,"gen":"sans-serif"},"Bebas Neue":{"w":[400],"v":0,"it":0,"gen":"sans-serif"},"Oswald":{"w":[200,700],"v":1,"it":0,"gen":"sans-serif"},"League Spartan":{"w":[100,900],"v":1,"it":0,"gen":"sans-serif"},"Archivo Black":{"w":[400],"v":0,"it":0,"gen":"sans-serif"},"Barlow Condensed":{"w":[250,275,300,400,500,600,700,800,900],"v":0,"it":1,"gen":"sans-serif"},"Teko":{"w":[300,700],"v":1,"it":0,"gen":"sans-serif"},"Black Ops One":{"w":[400],"v":0,"it":0,"gen":"sans-serif"},"Poppins":{"w":[250,275,300,400,500,600,700,800,900],"v":0,"it":1,"gen":"sans-serif"},"Montserrat":{"w":[100,900],"v":1,"it":1,"gen":"sans-serif"},"Inter":{"w":[100,900],"v":1,"it":1,"gen":"sans-serif"},"Roboto":{"w":[100,900],"v":1,"it":1,"gen":"sans-serif"},"DM Sans":{"w":[100,1000],"v":1,"it":1,"gen":"sans-serif"},"Manrope":{"w":[200,800],"v":1,"it":0,"gen":"sans-serif"},"Nunito Sans":{"w":[200,1000],"v":1,"it":1,"gen":"sans-serif"},"Sora":{"w":[100,800],"v":1,"it":0,"gen":"sans-serif"},"Outfit":{"w":[100,900],"v":1,"it":0,"gen":"sans-serif"},"Dancing Script":{"w":[400,700],"v":1,"it":0,"gen":"cursive"},"Pacifico":{"w":[400],"v":0,"it":0,"gen":"cursive"},"Caveat":{"w":[400,700],"v":1,"it":0,"gen":"cursive"},"Great Vibes":{"w":[400],"v":0,"it":0,"gen":"cursive"},"Kaushan Script":{"w":[400],"v":0,"it":0,"gen":"cursive"},"Sacramento":{"w":[400],"v":0,"it":0,"gen":"cursive"}};
var CFG = { noFilter: false, noLS: false };
var EPOCH = 0;

/* ---------- utilidades ---------- */
function cl(x, a, b) { return x < a ? a : x > b ? b : x }
function lerp(a, b, k) { return a + (b - a) * k }
function sm(k) { k = cl(k, 0, 1); return k * k * (3 - 2 * k) }
var EA = {
  out3: function (p) { return 1 - Math.pow(1 - p, 3) },
  out5: function (p) { return 1 - Math.pow(1 - p, 5) },
  expo: function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p) },
  back: function (p, s) { var q = p - 1; return 1 + (s + 1) * q * q * q + s * q * q },
  spring: function (p) { return p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(11 * p) }
};
var CC = {};
function pcol(s) {
  if (CC[s]) return CC[s];
  var m, r, h; s = String(s).trim();
  if ((m = /^#([0-9a-f]{3,8})$/i.exec(s))) {
    h = m[1]; if (h.length < 6) h = h.split("").map(function (x) { return x + x }).join("");
    r = [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16), h.length === 8 ? parseInt(h.substr(6, 2), 16) / 255 : 1];
  } else if ((m = /^rgba?\(([^)]+)\)/i.exec(s))) {
    var p = m[1].split(",").map(parseFloat); r = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  } else r = [255, 255, 255, 1];
  return (CC[s] = r);
}
function mix(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  var A = pcol(a), B = pcol(b);
  return "rgba(" + Math.round(lerp(A[0], B[0], k)) + "," + Math.round(lerp(A[1], B[1], k)) + "," + Math.round(lerp(A[2], B[2], k)) + "," + (+lerp(A[3], B[3], k).toFixed(3)) + ")";
}
function ink(c) { var A = pcol(c); return (.2126 * A[0] + .7152 * A[1] + .0722 * A[2]) > 150 ? "#111" : "#fff" }
/* Fase 12 — Adendo B: gira o matiz de uma cor hex (animação "Arco-íris"). */
function hueShift(col, deg) { var A = pcol(col); if (A[3] < 1) return col; var r = A[0] / 255, g2 = A[1] / 255, b = A[2] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s2 = 0; if (d) { s2 = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = ((g2 - b) / d + (g2 < b ? 6 : 0)) * 60; else if (mx === g2) h = ((b - r) / d + 2) * 60; else h = ((r - g2) / d + 4) * 60; } h = (((h + deg) % 360) + 360) % 360; var q = l < .5 ? l * (1 + s2) : l + s2 - l * s2, p2 = 2 * l - q; function f(t2) { if (t2 < 0) t2 += 1; if (t2 > 1) t2 -= 1; if (t2 < 1 / 6) return p2 + (q - p2) * 6 * t2; if (t2 < 1 / 2) return q; if (t2 < 2 / 3) return p2 + (q - p2) * (2 / 3 - t2) * 6; return p2; } var hx = function (v) { return ("0" + Math.round(v * 255).toString(16)).slice(-2); }; return "#" + hx(f(h / 360 + 1 / 3)) + hx(f(h / 360)) + hx(f(h / 360 - 1 / 3)); }
function hash(x) { var r = Math.sin((x + 1.37) * 12.9898) * 43758.5453; return r - Math.floor(r) }
function nz(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "") }
function rrect(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath();
  if (c.roundRect) { c.roundRect(x, y, w, h, r); return }
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function scaleA(col, k) { var A = pcol(col); return "rgba(" + A[0] + "," + A[1] + "," + A[2] + "," + (+cl(A[3] * k, 0, 1).toFixed(3)) + ")" }
function lumOf(col) { var A = pcol(Array.isArray(col) ? col[0] : col); return (.2126 * A[0] + .7152 * A[1] + .0722 * A[2]) / 255 }
function rawW(c, txt, font, ls) { c.font = font; if (hasLS(c)) { c.letterSpacing = ls + "px"; var w = c.measureText(txt).width; c.letterSpacing = "0px"; return w } var t = 0, i; for (i = 0; i < txt.length; i++) t += c.measureText(txt[i]).width + ls; return t }

/* ---------- fontes ---------- */
function wtOf(F, w) {
  var a = F.w; w = w || 400;
  if (F.v) return cl(w, a[0], a[a.length - 1]);
  var b = a[0], d = 1e9; a.forEach(function (x) { if (Math.abs(x - w) < d) { d = Math.abs(x - w); b = x } }); return b;
}
function fontStr(st, sz) {
  var F = FAM[st.f] || { w: [400, 700], v: 1, it: 0, gen: "sans-serif" };
  return (st.i && F.it ? "italic " : "") + wtOf(F, st.w) + " " + sz.toFixed(2) + 'px "' + st.f + '",' + F.gen;
}
var CAPR = {};
function capRatio(c, st) {
  var F = FAM[st.f] || {}, k = st.f + "|" + wtOf(F.w ? F : { w: [400, 700], v: 1 }, st.w) + "|" + (st.i ? 1 : 0) + "|" + EPOCH;
  if (CAPR[k]) return CAPR[k];
  c.font = fontStr(st, 100); var r = c.measureText("H").actualBoundingBoxAscent / 100;
  if (!(r > .3 && r < 1.2)) r = .7; return (CAPR[k] = r);
}

/* ---------- texto com letter-spacing (com fallback) ---------- */
function hasLS(c) { return !CFG.noLS && "letterSpacing" in c }
function tw(c, txt, font, ls) {
  c.font = font;
  var adv, ink = 0, m;
  if (hasLS(c)) { c.letterSpacing = ls + "px"; m = c.measureText(txt); adv = m.width - (txt.length ? ls : 0); c.letterSpacing = "0px"; }
  else if (ls === 0) { m = c.measureText(txt); adv = m.width; }
  else { var t = 0, i; for (i = 0; i < txt.length; i++) t += c.measureText(txt[i]).width + (i < txt.length - 1 ? ls : 0); adv = t; m = c.measureText(txt); }
  /* Correção 2026-12-15: a tinta pode vazar do advance (itálico, script,
     acentos). Reservar o vazamento na largura para a palavra vizinha
     nunca encostar ("outraquestãoque" no iPhone). */
  if (m && m.actualBoundingBoxLeft != null) ink = Math.max(0, m.actualBoundingBoxLeft) + Math.max(0, (m.actualBoundingBoxRight || 0) - adv);
  return Math.max(1, adv + ink);
}
function dt(c, txt, x, y, font, ls, stroke) {
  c.font = font;
  if (hasLS(c)) { c.letterSpacing = ls + "px"; stroke ? c.strokeText(txt, x, y) : c.fillText(txt, x, y); c.letterSpacing = "0px"; return }
  if (!ls) { stroke ? c.strokeText(txt, x, y) : c.fillText(txt, x, y); return }
  var i, cx = x; for (i = 0; i < txt.length; i++) { stroke ? c.strokeText(txt[i], cx, y) : c.fillText(txt[i], cx, y); cx += c.measureText(txt[i]).width + ls }
}
var TFS = null;
function canFilter(c) {
  if (CFG.noFilter) return false;
  if (TFS === null) { try { var t = document.createElement("canvas").getContext("2d"); t.filter = "blur(1px)"; TFS = t.filter === "blur(1px)" } catch (e) { TFS = false } }
  return TFS;
}

/* ---------- estilos e presets ---------- */
var DEF = { f: "Poppins", w: 700, i: 0, z: 1, ls: 0, tt: "n", c: "#ffffff", sp: .26, an: "rise", sh: { c: "rgba(0,0,0,.5)", b: .22, y: .05 }, op: 1, rot: 0 };
var ANDUR = { none: .01, fade: .28, rise: .4, drop: .4, pop: .42, blur: .5, mask: .52, slide: .46, zoom: .46, track: .6, spring: .7, wipe: .5, tilt: .5, letters: .75, stamp: .38, ghost: .9, wave: .55, flip: .5, shake: .45, sparkle: .7, impact: .4, paper: .6, blink: .5, rainbow: .8, shrink: .35, echo: .5, twinkle: .6, fairy: .7, tw: .75, slideup: .46, swap: .5, jump: .5, popup: .45, stars: .6, drop3d: .5, draw: .5, punch: .45, flash: .5, skate: .6 }; /* Fase 12 — Adendo B + Adendo 3 (zip do usuário): 25 modos novos em canvas 2D */
function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; if (b) for (k in b) o[k] = b[k]; return o }
function prep(P) {
  if (P._R) return P;
  var s = P.st || {}, R = {};
  R.base = merge(DEF, s.base); R.hero = merge(R.base, s.hero || {});
  R.sm = merge(R.base, s.sm || {});
  R.pre = merge(R.sm, s.pre || {}); R.post = merge(R.sm, s.post || s.pre || {});
  R.alt = merge(R.base, s.alt || {});
  R.num = s.num ? merge(R.hero, s.num) : null;
  Object.defineProperty(P, "_R", { value: R, enumerable: false });
  return P;
}

/* ---------- destaque (herói) ---------- */
var STOP = " a o as os um uma uns umas de da do das dos e em no na nos nas que com por para pra se ao à é era foi eu você tá mas ou isso esse essa essas esses nem já mais como meu minha seu sua lá aqui ele ela me te não sim vai vou tem nenhuma nenhum delas dela deles muito tudo todo toda todos todas ainda ";
function isStop(w) { return STOP.indexOf(" " + nz(w) + " ") > -1 && nz(w).length > 0 }
function pickHero(grp, mode) {
  var n = grp.length, i, b = 0, sc = -1, h0, h1;
  if (mode === "none") return null;
  var mk = -1; for (i = 0; i < n; i++) if (grp[i].em) { mk = i; break }
  if (mk >= 0) { h0 = h1 = mk; while (h1 + 1 < n && grp[h1 + 1].em) h1++; return [h0, h1] }
  if (n === 1) return [0, 0];
  if (mode === "first") return [0, 0]; if (mode === "last") return [n - 1, n - 1]; if (mode === "mid") { i = Math.floor((n - 1) / 2); return [i, i] }
  for (i = 0; i < n; i++) { var z = nz(grp[i].w), v = z.length + (isStop(grp[i].w) ? 0 : 6) + (/[?!]$/.test(grp[i].w) ? 2 : 0); if (/\d/.test(z)) v += 3; if (v > sc) { sc = v; b = i } }
  h0 = h1 = b;
  if (mode !== "longest") {
    if (h1 + 1 < n && !isStop(grp[h1 + 1].w) && nz(grp[b].w).length + nz(grp[h1 + 1].w).length < 15) h1++;
    else if (h0 > 0 && !isStop(grp[h0 - 1].w) && nz(grp[b].w).length + nz(grp[h0 - 1].w).length < 15) h0--;
  }
  return [h0, h1];
}

/* ---------- quebra de linhas equilibrada ---------- */
function wrapLines(ws, maxW) {
  var n = ws.length;
  function lw(a, b) { var t = 0, i; for (i = a; i <= b; i++) t += ws[i].w + (i < b ? ws[i].gap : 0); return t }
  if (n === 1 || lw(0, n - 1) <= maxW) return [[0, n - 1]];
  var L = [], s = 0, i; for (i = 1; i < n; i++) if (lw(s, i) > maxW) { L.push([s, i - 1]); s = i } L.push([s, n - 1]);
  if (L.length === 1 || L.length > 3 || n > 10) return L;
  var best = null, bm = 1e9, a, b, m;
  if (L.length === 2) { for (a = 0; a < n - 1; a++) { m = Math.max(lw(0, a), lw(a + 1, n - 1)); if (m < bm - .01) { bm = m; best = [[0, a], [a + 1, n - 1]] } } }
  else { for (a = 0; a < n - 2; a++) for (b = a + 1; b < n - 1; b++) { m = Math.max(lw(0, a), lw(a + 1, b), lw(b + 1, n - 1)); if (m < bm - .01) { bm = m; best = [[0, a], [a + 1, b], [b + 1, n - 1]] } } }
  return best || L;
}

/* ---------- layout (cacheado) ---------- */
var LC = {}, LCN = 0;
function layout(c, P, grp, W, H, o) {
  var B = o.B || W * .1, cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? H * .62 : o.cy;
  /* Fase 12 — o cache de layout (LC) era chaveado só pelas palavras, sem o
     instante/seed do grupo — e o layout guarda referências aos objetos de
     palavra (src.s/src.e), que o draw() usa para o tempo da animação. Desenhar
     as MESMAS palavras com tempos DIFERENTES (ex.: miniatura vs. prévia, ou
     uma nova transcrição com as mesmas palavras) reutilizava o layout com os
     tempos antigos e a legenda sumia/adiantava. A chave agora inclui o seed. */
  var seed = grp.seed != null ? grp.seed : hash(grp[0].s);
  var key = [P.id, W, H, B, cx, cy, EPOCH, CFG.noLS ? 1 : 0, seed, grp.map(function (x) { return x.w + (x.em ? "*" : "") + "@" + x.s.toFixed(2) + "-" + x.e.toFixed(2) + (x.ov ? JSON.stringify(x.ov) : "") }).join(" ")].join("|");
  if (LC[key]) return LC[key];
  var R = P._R, n = grp.length, lay = P.layout || "flow";
  var hr = pickHero(grp, P.pick || "auto"), maxW = W * (P.fit || .88), words = [], i;
  for (i = 0; i < n; i++) {
    var role, isH = hr && i >= hr[0] && i <= hr[1];
    if (lay === "stack") role = hr ? (i < hr[0] ? "pre" : i > hr[1] ? "post" : "hero") : "hero";
    else if (P.cyc) role = i % 2 ? "alt" : "base";
    else role = isH ? "hero" : "base";
    var st = R[role], dig = /\d/.test(grp[i].w);
    if (R.num && dig && (lay !== "stack" || role === "hero")) { st = R.num; role = "num" }
    if (st.i === "rand") st = merge(st, { i: hash(seed * 7 + i + (role === "pre" ? 1 : 2)) > .55 ? 1 : 0 });
    /* Correção 2026-12-15: formato por palavra entra no layout (desenha uma
       vez, já com fit/animação). Antes o app redesenhava por cima sem apagar
       (ovWf) e a palavra formatada caía deslocada sobre as vizinhas. */
    if (grp[i].ov) { var _o = grp[i].ov, _p = {};
      if (_o.f) _p.f = _o.f; if (_o.c) _p.c = _o.c;
      if (_o.b != null) _p.w = _o.b ? 900 : 400;
      if (_o.i != null) _p.i = _o.i ? 1 : 0;
      if (_o.z) _p.z = st.z * _o.z;
      if (_o.ul) _p.ul = 1;
      st = merge(st, _p); }
    var txt = st.tt === "u" ? grp[i].w.toUpperCase() : st.tt === "l" ? grp[i].w.toLowerCase() : st.tt === "t" ? grp[i].w.charAt(0).toUpperCase() + grp[i].w.slice(1).toLowerCase() : grp[i].w;
    var sz = st.z * B, font = fontStr(st, sz), ls = st.ls * sz;
    words.push({ i: i, src: grp[i], role: role, st: st, txt: txt, sz: sz, font: font, ls: ls, w: tw(c, txt, font, ls) * (st.sx || 1), cap: capRatio(c, st) * sz, desc: /[gjpqyçÇ,;()@]/.test(txt), sp: Math.max(st.sp, .30) * sz + Math.max(0, st.ls * sz) + ((st.s || st.s2) ? Math.max(st.s ? st.s.w : 0, st.s2 ? st.s2.w : 0) * sz * 1.4 : 0) });
  }
  /* largura útil: desconta contorno, sobra da animação (pop) e preenchimento da caixa */
  var ov = P.act && P.act.sc ? P.act.sc : 1, msw = 0, msz = 0;
  words.forEach(function (w) { if (w.st.an === "pop" || w.st.an === "spring") ov = Math.max(ov, 1.07); if (w.st.an === "zoom" || w.st.an === "track") ov = Math.max(ov, 1.06); if (w.st.kick) ov = Math.max(ov, 1 + w.st.kick * .62 + (w.st.an === "pop" || w.st.an === "spring" ? .05 : 0)); if (w.st.s || w.st.s2) msw = Math.max(msw, 2 * Math.max(w.st.s ? w.st.s.w : 0, w.st.s2 ? w.st.s2.w : 0) * w.sz); msz = Math.max(msz, w.sz) });
  maxW = Math.max(W * .2, maxW / ov - msw - (P.box ? 2 * P.box.px * msz : 0));
  /* separa em linhas */
  var lines = [], runs = [];
  if (lay === "col") words.forEach(function (w) { runs.push([w]) });
  else if (lay === "stack") { words.forEach(function (w) { var l = runs[runs.length - 1]; if (l && l[0].role === w.role) l.push(w); else runs.push([w]) }) }
  else runs.push(words);
  runs.forEach(function (run) {
    var ws = run.map(function (w, j) { var nx = run[j + 1]; return { w: w.w, gap: nx ? Math.max(w.sp, nx.sp) : 0 } });
    wrapLines(ws, maxW).forEach(function (r) {
      var ln = { ws: run.slice(r[0], r[1] + 1), role: run[r[0]].role }; ln.w = 0; ln.cap = 0; ln.sz = 0; ln.desc = false;
      ln.ws.forEach(function (w, j) { ln.w += w.w + (j < ln.ws.length - 1 ? Math.max(w.sp, ln.ws[j + 1].sp) : 0); ln.cap = Math.max(ln.cap, w.cap); ln.sz = Math.max(ln.sz, w.sz); if (w.desc) ln.desc = true });
      lines.push(ln);
    });
  });
  /* escala para caber */
  var k = 1, wmax = 0, wk = 0; lines.forEach(function (l) { wmax = Math.max(wmax, l.w); l.ws.forEach(function (w) { wk = Math.max(wk, w.w) }) });
  if (wmax > maxW) k = maxW / wmax; k = Math.max(k, .12);
  /* Curvo real: reserva a flecha do arco na altura (caixa de seleção e
     margens não mentem; cv ausente/0 = layout antigo, pixel-idêntico). */
  var cvAbs = 0; words.forEach(function (w) { cvAbs = Math.max(cvAbs, Math.abs(w.st.cv || 0)) });
  var curveA = cvAbs * B * .9;
  /* posição vertical */
  var yc = [0], j;
  for (j = 1; j < lines.length; j++) {
    var pv = lines[j - 1], cu = lines[j], stc = R[cu.role] || R.base;
    var gb = stc.gb != null ? stc.gb : (P.gap != null ? P.gap : .22); /* Fase 11: padrão 0.12 -> 0.22; gb explícito do preset prevalece */
    if (cu.role === pv.role && P.lgap != null) gb = P.lgap; else if (cu.role === pv.role && stc.gb == null) gb = .12; /* Fase 11: mesmo papel 0.08 -> 0.12 */
    yc[j] = yc[j - 1] + pv.cap / 2 + cu.cap / 2 + gb * B + curveA * .55 + (gb > 0 ? (pv.desc ? .2 * pv.sz : .03 * pv.sz) : 0);
  }
  var Hn = yc[lines.length - 1] - yc[0] + (lines[0].cap + lines[lines.length - 1].cap) / 2, maxHh = H * (P.maxh || .34);
  if (Hn * k > maxHh) k = Math.max(.12, maxHh / Hn);
  var an = 0, ac = 0; lines.forEach(function (l, j2) { if (l.role === "hero" || l.role === "num") { an += yc[j2]; ac++ } });
  var anchor = ac ? an / ac : (yc[0] + yc[lines.length - 1]) / 2;
  var top = 1e9, bot = -1e9;
  lines.forEach(function (l, j2) { l.yc = cy + (yc[j2] - anchor) * k; top = Math.min(top, l.yc - l.cap * k / 2 - curveA * k); bot = Math.max(bot, l.yc + l.cap * k / 2 + curveA * k) });
  var sh = 0, mt = H * .05, mb = H * .94; if (bot > mb) sh = mb - bot; if (top + sh < mt) sh = mt - top;
  lines.forEach(function (l) { l.yc += sh; l.base = l.yc + l.cap * k / 2 });
  /* posição horizontal */
  var hl = 1e9, hrr = -1e9; lines.forEach(function (l) { if (l.role === "hero" || l.role === "num") { hl = Math.min(hl, cx - l.w * k / 2); hrr = Math.max(hrr, cx + l.w * k / 2) } });
  if (hl > hrr) { hl = cx - wmax * k / 2; hrr = cx + wmax * k / 2 }
  var mg = W * .04, bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  lines.forEach(function (l) {
    var stl = R[l.role] || R.base, al = stl.al || "c", lw = l.w * k, x0;
    if (al === "rand") { var r = hash(seed * 3 + (l.role === "pre" ? 1 : 2)); al = r < .4 ? "l" : r < .78 ? "r" : "c" }
    var hw = hrr - hl, ox = (stl.ox || 0) * hw;
    l.gapMul = 1;
    if (P.aln) { /* Espaçamento: alinhamento do bloco (override do usuário) */
      var bl = cx - wmax * k / 2, br = cx + wmax * k / 2;
      if (P.aln === "l" || P.aln === "j") x0 = bl;
      else if (P.aln === "r") x0 = br - lw;
      else x0 = cx - lw / 2;
      if (P.aln === "j" && l.ws.length > 1) {
        var gsum = 0; l.ws.forEach(function (w, j3) { if (j3 < l.ws.length - 1) gsum += Math.max(w.sp, l.ws[j3 + 1].sp) * k });
        if (gsum > 0 && lw < wmax * k) l.gapMul = 1 + (wmax * k - lw) / gsum;
      }
    }
    else if ((l.role === "pre" || l.role === "post") && al === "l") x0 = hl + ox;
    else if ((l.role === "pre" || l.role === "post") && al === "r") x0 = hrr - lw + ox;
    else x0 = cx - lw / 2 + ox;
    x0 = cl(x0, mg, Math.max(mg, W - mg - lw));
    var x = x0; l.x0 = x0;
    l.ws.forEach(function (w, j2) {
      w.cx = x + w.w * k / 2; w.base = l.base; w.k = k; w.line = l; x += w.w * k + (j2 < l.ws.length - 1 ? Math.max(w.sp, l.ws[j2 + 1].sp) * k * (l.gapMul || 1) : 0);
      bb.x0 = Math.min(bb.x0, w.cx - w.w * k / 2); bb.x1 = Math.max(bb.x1, w.cx + w.w * k / 2);
    });
    bb.y0 = Math.min(bb.y0, l.yc - l.cap * k / 2 - curveA * k); bb.y1 = Math.max(bb.y1, l.base + (l.desc ? .22 * l.sz * k : 0) + curveA * k);
  });
  var lsum = 0; words.forEach(function (w) { lsum += lumOf(w.st.c) }); var V = { words: words, lines: lines, k: k, B: B, bb: bb, cx: cx, cy: cy, seed: seed, light: lsum / words.length > .5, col: (function () { var h = words.filter(function (w) { return w.role === "hero" || w.role === "num" })[0] || words[0]; return Array.isArray(h.st.c) ? h.st.c[0] : h.st.c })() };
  if (LCN >= 24) { LC = {}; LCN = 0 } LC[key] = V; LCN++; return V;
}

/* ---------- animações de entrada ---------- */
function animState(an, p, sz) { var r = animState0(an, p, sz); if (r.s != null) r.s = Math.max(.9, Math.min(1.06, r.s)); return r }
function animState0(an, p, sz) {
  var s = { a: 1, s: 1, dx: 0, dy: 0, bl: 0, mk: 0, ls: 0, rot: 0, wp: 1, lt: null, gp: 1, sx: 1, hu: 0, sp: 0 }, e; /* Fase 12: sx=escala X (virar), hu=matiz (arco-íris), sp=faíscas */
  if (p <= 0) { s.a = 0; return s } if (p > 1) p = 1;
  switch (an) {
    case "none": break;
    case "fade": s.a = EA.out3(p); break;
    case "rise": e = EA.out5(p); s.a = Math.min(1, p * 3.2); s.dy = (1 - e) * .42 * sz; break;
    case "drop": e = EA.out5(p); s.a = Math.min(1, p * 3.2); s.dy = -(1 - e) * .42 * sz; break;
    case "pop": e = .9 + .1 * EA.out3(p); s.s = e; s.a = Math.min(1, p * 6); break;
    case "blur": e = EA.out3(p); s.a = e; s.s = .9 + .1 * e; s.bl = (1 - e) * sz * .26; break;
    case "mask": e = EA.expo(p); s.dy = (1 - e) * 1.05 * sz; s.mk = 1; break;
    case "slide": e = EA.out5(p); s.dx = -(1 - e) * .8 * sz; s.a = Math.min(1, p * 4); break;
    case "zoom": e = EA.out5(p); s.s = 1.2 - .2 * e; s.a = Math.min(1, p * 3); s.bl = (1 - e) * sz * .1; break;
    case "track": e = EA.out3(p); s.a = e; s.ls = (1 - e) * .07; s.bl = (1 - e) * sz * .08; break;
    case "spring": e = EA.spring(p); s.s = .9 + .1 * Math.min(1, e); s.a = Math.min(1, p * 5); s.dy = (1 - e) * .18 * sz; break;
    case "wipe": s.wp = EA.out3(p); s.a = 1; break;
    case "letters": s.lt = p; s.a = 1; break;
    case "tilt": e = EA.out5(p); s.rot = -(1 - e) * 7; s.dy = (1 - e) * .25 * sz; s.a = e; s.s = .9 + .1 * e; break;
    /* Fase 12 — Adendo B: modos novos (só canvas 2D, sem mudar os 45 presets). */
    case "stamp": e = EA.out3(p); s.s = 1.7 - .7 * e; s.rot = (1 - e) * 8; s.a = Math.min(1, p * 8); break; /* Carimbado */
    case "ghost": s.lt = p; s.bl = (1 - p) * sz * .22; s.dy = (1 - EA.out3(p)) * .1 * sz; break; /* Escritor fantasma */
    case "wave": s.rot = Math.sin(p * Math.PI * 3) * (1 - p) * 12; s.dy = Math.sin(p * Math.PI * 2) * (1 - p) * .2 * sz; s.a = Math.min(1, p * 4); break; /* Onda torta (zip do usuário, Adendo 3) */
    case "flip": e = EA.out5(p); s.sx = Math.max(.05, Math.cos((1 - e) * Math.PI / 2)); s.a = Math.min(1, p * 3); s.dy = (1 - e) * .15 * sz; break; /* Virar para frente */
    case "shake": s.dx = Math.sin(p * 80) * (1 - p) * .12 * sz; s.dy = Math.cos(p * 67) * (1 - p) * .08 * sz; s.a = Math.min(1, p * 5); break; /* Tremor granulado (zip do usuário, Adendo 3) */
    case "sparkle": e = EA.out3(p); s.a = e; s.sp = 1 - p; s.s = .92 + .08 * e; break; /* Faíscas */
    case "impact": e = EA.out5(p); s.s = 1.4 - .4 * e; s.bl = (1 - e) * .15 * sz; s.a = Math.min(1, p * 4); break; /* Impacto brilhante (zip do usuário, Adendo 3) */
    case "paper": e = EA.out5(p); s.dx = -(1 - e) * 1.1 * sz; s.dy = -(1 - e) * .7 * sz; s.rot = -(1 - e) * 22; s.a = Math.min(1, p * 3.5); break; /* Avião de papel */
    case "blink": s.a = cl(.25 + .75 * p + .45 * Math.sin(p * Math.PI * 5) * (1 - p), 0, 1); break; /* Piscar */
    case "rainbow": e = EA.out3(p); s.a = e; s.hu = 360 * p; s.s = .94 + .06 * e; break; /* Arco-íris */
    case "shrink": e = EA.out5(p); s.s = 1.5 - .5 * e; s.a = Math.min(1, p * 5); break; /* Encolher rápido */
    case "echo": e = EA.out3(p); s.s = 1.6 - .6 * e; s.a = e; s.bl = (1 - e) * .3 * sz; break; /* Eco de projeção (zip do usuário, Adendo 3) */
    case "twinkle": s.a = .55 + .45 * EA.out3(p); s.gp = .5 + 1.6 * Math.abs(Math.sin(p * Math.PI * 4)) * (1 - p); break; /* Cintilar */
    /* Adendo 3 — modos do zip do usuário (todos usam só campos que o paintWord
       já suporta: lt/wp/ls/dx/dy/rot/bl/s/a). Verificados pelo teste
       animacoes_efeitos_motor: cada um muda pixels entre t=.30 e t=.50. */
    case "fairy": e = EA.out3(p); s.a = e; s.bl = (1 - e) * .4 * sz; s.dy = -(1 - e) * .2 * sz; s.ls = (1 - e) * .12; break; /* Pó de fada */
    case "tw": s.lt = p; s.a = 1; break; /* Máquina de escrever (letra a letra; mesmo motor de "letters") */
    case "slideup": e = EA.out5(p); s.dy = (1 - e) * .8 * sz; s.a = Math.min(1, p * 3); break; /* Deslizar para cima */
    case "swap": e = EA.out5(p); s.s = .4 + .6 * e; s.rot = (1 - e) * -25; s.a = Math.min(1, p * 4); break; /* Troca única */
    case "jump": s.dy = -Math.sin(p * Math.PI) * .45 * sz; s.a = Math.min(1, p * 5); break; /* Salto de palavras */
    case "popup": e = .88 + .12 * EA.out3(p); s.s = e; s.a = Math.min(1, p * 6); break; /* Pop-up */
    case "stars": e = EA.out5(p); s.dx = (1 - e) * 1.2 * sz; s.dy = -(1 - e) * .6 * sz; s.rot = (1 - e) * 15; s.a = Math.min(1, p * 3); break; /* Estrelas cadentes */
    case "drop3d": e = EA.out5(p); s.s = 2.2 - 1.2 * e; s.a = Math.min(1, p * 2); s.bl = (1 - e) * .12 * sz; break; /* Posicionamento 3D */
    case "draw": s.wp = EA.out3(p); s.a = 1; break; /* Desenhar texto (revelação; mesmo motor de "wipe") */
    case "punch": e = .2 + .8 * EA.back(p, 2.8); s.s = e; s.bl = (1 - p) * .1 * sz; s.a = Math.min(1, p * 5); break; /* Soco etéreo */
    case "flash": s.a = p < .6 ? (Math.floor(p * 12) % 2 ? 1 : .15) : 1; break; /* Piscar e trocar */
    case "skate": e = EA.out5(p); s.dx = -(1 - e) * 1.5 * sz; s.rot = (1 - e) * -10; s.a = Math.min(1, p * 3); break; /* Patinação graciosa */
    default: s.a = EA.out3(p);
  }
  /* Correção 2026-12-15 (vídeo do dono, animação "Estrelas cadentes"):
     entradas extremas faziam a palavra nascer minúscula/deslocada e colar
     na vizinha ("outraquestãoque", "Nós" minúsculo por 0,75 s). Limites
     que preservam o movimento sem quebrar espaçamento/legibilidade. */
  s.s = cl(s.s, .72, 1.28); s.dx = cl(s.dx, -.45 * sz, .45 * sz);
  s.dy = cl(s.dy, -.45 * sz, .45 * sz); s.rot = cl(s.rot, -8, 8);
  return s;
}

/* ---------- pintura de uma palavra ---------- */
var AUTOSH = { c: "rgba(0,0,0,.55)", b: .24, y: .05 };
function paintWord(c, w, S, act, actK, a, DS, P, t, bst) {
  var st = w.st, k = w.k, sz = w.sz * k, ls = (w.ls + S.ls * w.sz) * k, wpx = w.w * k, cap = w.cap * k;
  var sc = S.s * (1 + ((act && act.sc ? act.sc - 1 : 0) * actK)), dsw = DS * sc;
  var font = fontStr(st, sz), fill = st.c, solid, lightFill = lumOf(st.c) > .55;
  if (act && actK > 0 && (act.mode === "color" || act.mode === "marker") && typeof fill === "string") {
    fill = act.mode === "marker" ? mix(fill, act.tc || ink(act.c), actK) : mix(fill, act.c, actK);
  }
  /* Fase 12 — Adendo B: efeito "Fogo" (gradiente laranja/amarelo que pisca com
     o tempo; vale só para a palavra ativa, via actK) e matiz da animação
     "Arco-íris" (S.hu gira a cor durante a entrada). */
  if (act && actK > 0 && act.mode === "fire") { var _fl = .5 + .5 * Math.sin(t * 11 + (w.src ? w.src.s * 7 : 0)); fill = _fl > .5 ? ["#ff6a00", "#ffd21f"] : ["#ff5f00", "#ffae1c"]; }
  if (S.hu) { if (typeof fill === "string") fill = hueShift(fill, S.hu); else if (Array.isArray(fill)) fill = [hueShift(fill[0], S.hu), hueShift(fill[1], S.hu)]; }
  c.save(); c.globalAlpha = cl(a, 0, 1);
  var px = w.dcx + S.dx * k, py = w.base - cap / 2 + S.dy * k;
  if (S.mk) { c.beginPath(); c.rect(w.dcx - wpx / 2 - sz * .3, w.base - sz * 1.02, wpx + sz * .6, sz * 1.45); c.clip() }
  var sxv = st.sx || 1;
  c.translate(px, py); if (S.rot || st.rot) c.rotate((S.rot + (st.rot || 0)) * Math.PI / 180); c.scale(sc * (S.sx == null ? 1 : S.sx) * sxv, sc);
  var x0 = -wpx / 2, y0 = cap / 2;
  if (S.wp < 1) { c.beginPath(); c.rect(x0 - sz * .3, -sz * 1.2, (wpx + sz * .6) * S.wp, sz * 2.6); c.clip() }
  if (Array.isArray(fill)) { var gr = c.createLinearGradient(0, -cap * .62, 0, cap * .62 + (w.desc ? sz * .18 : 0)); gr.addColorStop(0, fill[0]); gr.addColorStop(1, fill[1]); solid = fill[0]; fill = gr }
  else solid = fill;
  var useF = S.bl > .6 && canFilter(c);
  if (useF) c.filter = "blur(" + (S.bl * k * DS).toFixed(2) + "px)";
  var shd = st.sh, gl = st.gl;
  /* Fase 12 — Adendo B: "Fogo" e "Neon" forçam brilho na palavra ativa. */
  if (act && actK > 0 && act.mode === "fire") gl = { c: "#ff8c1a", b: .45 + .15 * Math.sin(t * 11) };
  else if (act && actK > 0 && act.mode === "neon") gl = { c: (act.c && typeof act.c === "string" ? act.c : "#59e0ff"), b: .6 };
  if (!shd && bst > .3 && lightFill && !gl && !st.s) shd = AUTOSH;
  else if (shd && bst > 0) shd = { c: scaleA(shd.c, 1 + bst * .8), b: shd.b * (1 + bst * .5), y: shd.y, x: shd.x, o: shd.o };
  if (S.bl > .6 && !useF && !st.cv) {
    c.shadowColor = typeof solid === "string" ? solid : "#fff"; c.shadowBlur = S.bl * k * DS * 2; c.shadowOffsetX = 3000; c.fillStyle = fill; dt(c, w.txt, x0 - 3000 / dsw, y0, font, ls, false);
    c.restore(); return;
  }
  /* modo letra a letra (animação 'letters' ou cor que muda no meio da palavra) */
  var tailOn = st.tail && typeof fill === "string", perChar = S.lt != null || tailOn || !!st.cv, chars = null, offs = null, chw = null, tailAt = 1e9;
  if (perChar) {
    chars = Array.from(w.txt); offs = []; chw = []; var q;
    for (q = 0; q < chars.length; q++) { offs.push(q ? rawW(c, chars.slice(0, q).join(""), font, ls) : 0); chw.push(rawW(c, chars[q], font, 0)); }
    if (tailOn) tailAt = Math.ceil(chars.length * (st.tail.r == null ? .5 : st.tail.r));
  }
  /* Curvo real por letra: arco parabólico da LINHA inteira (centro da linha
     = topo do arco), letra girada pela derivada. cv>0 arqueia para cima,
     cv<0 para baixo; amplitude limitada para não virar ferradura. */
  function curveOf(i) {
    if (!st.cv) return null;
    var half = Math.max(1, w.lineHalf || wpx / 2);
    var centerPost = x0 + (offs[i] + chw[i] / 2) * sxv;
    var u = cl(((w.dcx || w.cx) - (w.lineCx || w.cx) + centerPost) / half, -1, 1);
    var A = st.cv * Math.min(half * .55, sz * 1.15);
    return { dy: -A * (1 - u * u), ang: Math.atan(2 * A * u / half) };
  }
  function put(stroke, karaokePr) {
    if (!perChar) { dt(c, w.txt, x0 / sxv, y0, font, ls, stroke); return }
    var n = chars.length, i, base = c.globalAlpha, fs = c.fillStyle;
    for (i = 0; i < n; i++) {
      var loc = S.lt != null ? cl((S.lt - (i / n) * .55) / .45, 0, 1) : 1; if (loc <= 0) continue;
      if (karaokePr != null && (offs[i] + chw[i] / 2) * sxv > wpx * karaokePr) continue;
      var e = EA.out5(loc);
      if (!stroke && tailOn) c.fillStyle = i >= tailAt ? st.tail.c : fill;
      if (karaokePr != null) c.fillStyle = act.c;
      c.globalAlpha = base * Math.min(1, loc * 3);
      var yy = y0 + (S.lt != null ? (1 - e) * .5 * sz : 0), cvv = curveOf(i);
      if (cvv) {
        c.save();
        c.translate(x0 / sxv + offs[i] + chw[i] / 2, yy + cvv.dy);
        c.rotate(cvv.ang);
        dt(c, chars[i], -chw[i] / 2, 0, font, ls, stroke);
        c.restore();
      } else dt(c, chars[i], x0 / sxv + offs[i], yy, font, ls, stroke);
    }
    c.globalAlpha = base; c.fillStyle = fs;
  }
  function sdw(d) { c.shadowColor = d.o == null ? d.c : scaleA(d.c, d.o); c.shadowBlur = (d.b || 0) * sz * dsw; c.shadowOffsetY = (d.y || 0) * sz * dsw; c.shadowOffsetX = (d.x || 0) * sz * dsw }
  function nosh() { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; c.shadowOffsetX = 0 }
  c.lineJoin = "round"; c.miterLimit = 2;
  if (st.s2) { c.lineWidth = st.s2.w * sz * 2; c.strokeStyle = st.s2.c; if (shd) sdw(shd); put(true); nosh() }
  if (st.s) {
    c.lineWidth = st.s.w * sz * 2; c.strokeStyle = (act && act.mode === "marker" && actK > 0) ? mix(st.s.c, act.c, actK) : st.s.c;
    if (shd && !st.s2) sdw(shd); put(true); nosh();
  }
  if (gl) {
    var gc = gl.c; if (gl.act && act && actK > 0) gc = mix(gl.c, act.c, actK);
    if (bst > .3) { c.shadowColor = "rgba(0,0,0," + (.55 * bst).toFixed(2) + ")"; c.shadowBlur = .3 * sz * dsw; c.shadowOffsetY = .06 * sz * dsw; c.fillStyle = fill; put(false); nosh() }
    c.shadowColor = gc; c.shadowBlur = gl.b * sz * dsw * (S.gp || 1); c.fillStyle = fill; put(false); put(false); nosh();
  } else if (shd && !st.s && !st.s2) sdw(shd);
  c.fillStyle = fill; put(false); nosh();
  if (st.ul) { c.fillRect(x0, y0 + sz * .1, wpx, Math.max(2, sz * .06)); }
  /* Fase 12 — Adendo B: faíscas do "Faíscas" (estrelas de 4 pontas em
     posições fixas por palavra, piscando com t). */
  if (S.sp > .02) {
    var _sd = hash((w.src ? w.src.s * 13 : 0) + w.txt.length * 3 + 1);
    c.save(); c.globalAlpha = cl(a, 0, 1) * S.sp;
    for (var _si = 0; _si < 5; _si++) {
      var _hx = hash(_sd * 91 + _si * 7.3), _hy = hash(_sd * 57 + _si * 13.7);
      var _sx = x0 + (_hx - .5) * (wpx + sz * 1.1), _sy = -cap * .95 + _hy * cap * 1.5;
      var _sr = (2 + _hx * 4) * sz * .055 * (.5 + .5 * Math.sin(t * 9 + _si * 2.1));
      c.strokeStyle = _si % 2 ? "#ffe14a" : "#fff"; c.lineWidth = Math.max(1, sz * .035);
      c.beginPath(); c.moveTo(_sx - _sr, _sy); c.lineTo(_sx + _sr, _sy); c.moveTo(_sx, _sy - _sr); c.lineTo(_sx, _sy + _sr); c.stroke();
    }
    c.restore();
  }
  if (act && act.mode === "karaoke" && perChar && st.cv) {
    var wd2 = w.src, pr2 = cl((t - wd2.s) / Math.max(.12, wd2.e - wd2.s), 0, 1); if (act.keep && t > wd2.e) pr2 = 1;
    var kk2 = act.keep ? (t >= wd2.s ? 1 : 0) : actK;
    if (pr2 > 0 && kk2 > 0) { c.save(); c.globalAlpha = c.globalAlpha * kk2; put(false, pr2); c.restore(); }
  }
  if (act && act.mode === "karaoke" && !perChar) {
    var wd = w.src, pr = cl((t - wd.s) / Math.max(.12, wd.e - wd.s), 0, 1); if (act.keep && t > wd.e) pr = 1;
    var kk = act.keep ? (t >= wd.s ? 1 : 0) : actK;
    if (pr > 0 && kk > 0) {
      c.save(); c.beginPath(); c.rect(x0 - sz * .3, -sz * 1.3, (wpx + sz * .3) * pr + sz * .3 * (pr > .99 ? 1 : 0), sz * 2.8); c.clip();
      c.globalAlpha = c.globalAlpha * kk; c.fillStyle = act.c; dt(c, w.txt, x0, y0, font, ls, false); c.restore();
    }
  }
  c.restore();
}

/* ---------- variações por legenda ---------- */
function vary(P, seed) {
  if (!P.vars || !P.vars.length) return P;
  var n = P.vars.length + 1, i = Math.floor(hash(seed * 13.7 + 3) * n); if (i === 0) return P;
  if (!P._V) Object.defineProperty(P, "_V", { value: [], enumerable: false });
  if (!P._V[i]) {
    var v = P.vars[i - 1], Q = {}, k;
    for (k in P) if (k !== "vars" && k.charAt(0) !== "_") Q[k] = P[k];
    for (k in v) if (k !== "st") Q[k] = v[k];
    Q.st = {}; for (k in P.st) Q.st[k] = P.st[k];
    if (v.st) for (k in v.st) Q.st[k] = merge(P.st[k] || {}, v.st[k]);
    Q.id = P.id + "#" + i; P._V[i] = prep(Q);
  }
  return P._V[i];
}

/* ---------- desenho principal ---------- */
/* Fase 10 (3): a variação que draw() aplica a um grupo, exposta para o
   adaptador/app replicarem a mesma geometria no overlay por palavra e nas
   caixas. Sem isto o overlay usava o preset base e errava a posição quando
   a variação mudava a geometria. */
function variedFor(P, grp) {
  if (!P || !grp || !grp.length) return P;
  P = prep(P); return vary(P, grp.seed != null ? grp.seed : hash(grp[0].s));
}
function draw(c, P, grp, t, W, H, o) {
  if (!grp || !grp.length) return null;
  o = o || {}; P = prep(P); P = vary(P, grp.seed != null ? grp.seed : hash(grp[0].s));
  /* Fase 12 — Defeito 13 (legendas sobrepostas no início das frases):
     antes, o grupo anterior ficava visível até cut + (P.xf || .08) com fade de
     saída, enquanto o grupo novo já entrava com lead de .04 s antes da 1ª
     palavra — um crossfade de ~0,12 s em TODA troca de grupo. Agora a
     transição é limpa: o grupo anterior some completamente no instante em
     que o próximo começa (eN = cut, sem cauda) e o grupo novo nunca aparece
     antes da sua 1ª palavra (lead = 0, ignorado mesmo se o preset o definir —
     nenhum dos 45 presets define lead/xf/hold/out). O fade de saída (outD)
     continua, mas termina exatamente em cut, antes do novo grupo aparecer. */
  var s0 = grp[0].s, hold = P.hold == null ? .35 : P.hold, eN = grp[grp.length - 1].e + hold, lead = 0, outD = P.out || .2;
  if (grp.cut != null) { eN = grp.cut; outD = .001 } /* corte duro: outA fica 1 até cut e some; fade de saída com outD=xf deixaria um buraco visível (grupo some antes do próximo aparecer) */
  if (t < s0 - lead - .001 || t > eN || (grp.cut != null && t >= eN)) return null;
  var L = layout(c, P, grp, W, H, o), n = L.words.length, B = L.B;
  var tr = c.getTransform ? c.getTransform() : null, DS = tr ? Math.hypot(tr.a, tr.b) || 1 : 1;
  var outA = EA.out3(cl((eN - t) / outD, 0, 1)), inB = cl((t - (s0 - lead)) / .18, 0, 1);
  var act = P.act || null, speak = (P.v || "speak") === "speak", dimm = P.v === "dim", stag = P.stag == null ? .07 : P.stag;
  /* contraste adaptativo: o.lum = luminância (0..1) do vídeo atrás da legenda */
  var need = 0;
  if (P.scrim !== false && !P.box) {
    if (o.bg) { var tcl = pcol(L.col), rm = (tcl[0] + o.bg[0]) / 2, dr = tcl[0] - o.bg[0], dg = tcl[1] - o.bg[1], db = tcl[2] - o.bg[2], dist = Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); need = cl((300 - dist) / 150, 0, 1) }
    else if (o.lum != null) need = L.light ? cl((o.lum - .36) / .4, 0, 1) : cl((.64 - o.lum) / .4, 0, 1);
  }
  c.save();
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.lineJoin = "round"; c.fontKerning = "normal"; try { c.textRendering = "geometricPrecision" } catch(e){window.cutaiErr&&cutaiErr(e)}
  var ex = lerp(.965, 1, outA); c.translate(L.cx, L.cy + (1 - outA) * B * .1); c.scale(ex, ex); c.translate(-L.cx, -L.cy);
  if (P.jit) {
    var jr = hash(L.seed * 5 + 1) * 2 - 1, jx = hash(L.seed * 5 + 2) * 2 - 1, jy = hash(L.seed * 5 + 3) * 2 - 1;
    c.translate(L.cx + jx * (P.jit.x || 0) * B, L.cy + jy * (P.jit.y || 0) * B); c.rotate(jr * (P.jit.r || 0) * Math.PI / 180); c.translate(-L.cx, -L.cy);
  }
  if (need > .02) {
    var bs = L.bb, rw = (bs.x1 - bs.x0) / 2 + .9 * B, rh = (bs.y1 - bs.y0) / 2 + .75 * B, al = need * (P.scrimMax || .6) * inB * outA, rgb = L.light ? "0,0,0" : "255,255,255";
    c.save(); c.translate((bs.x0 + bs.x1) / 2, (bs.y0 + bs.y1) / 2); c.scale(1, rh / rw);
    var sg = c.createRadialGradient(0, 0, rw * .1, 0, 0, rw); sg.addColorStop(0, "rgba(" + rgb + "," + al.toFixed(3) + ")"); sg.addColorStop(.6, "rgba(" + rgb + "," + (al * .55).toFixed(3) + ")"); sg.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = sg; c.beginPath(); c.arc(0, 0, rw, 0, Math.PI * 2); c.fill(); c.restore();
  }
  var bx = P.box;
  if (bx) {
    var boxes = [];
    if (bx.scope === "line") L.lines.forEach(function (l) { var x1 = l.x0, x2 = l.x0 + l.w * L.k; boxes.push([x1, l.yc - l.cap * L.k / 2, x2 - x1, l.cap * L.k, l.sz * L.k]) });
    else { var bbx = L.bb, h1 = bbx.y1 - bbx.y0; boxes.push([bbx.x0, bbx.y0, bbx.x1 - bbx.x0, h1, L.lines[0].sz * L.k]) }
    boxes.forEach(function (b) {
      var px = bx.px * b[4], py = bx.py * b[4], bw = b[2] + px * 2, bh = b[3] + py * 2, bxx = b[0] - px, byy = b[1] - py;
      c.save(); c.globalAlpha = inB * outA; var bsc = lerp(.94, 1, EA.out3(inB)); c.translate(bxx + bw / 2, byy + bh / 2); c.scale(bsc, bsc); c.translate(-(bxx + bw / 2), -(byy + bh / 2));
      if (bx.sh) { c.shadowColor = bx.sh; c.shadowBlur = .5 * b[4] * DS; c.shadowOffsetY = .12 * b[4] * DS }
      rrect(c, bxx, byy, bw, bh, bx.r * b[4]);
      if (Array.isArray(bx.c)) { var bg = c.createLinearGradient(0, byy, 0, byy + bh); bg.addColorStop(0, bx.c[0]); bg.addColorStop(1, bx.c[1]); c.fillStyle = bg } else c.fillStyle = bx.c;
      c.fill(); c.shadowColor = "transparent";
      if (bx.b) { c.lineWidth = Math.max(1, (bx.bw || .03) * b[4]); c.strokeStyle = bx.b; c.stroke() }
      if (bx.b2) { var ins = (bx.in == null ? .16 : bx.in) * b[4]; rrect(c, bxx + ins, byy + ins, bw - ins * 2, bh - ins * 2, Math.max(0, bx.r * b[4] - ins)); c.lineWidth = Math.max(1, (bx.bw2 || .016) * b[4]); c.strokeStyle = bx.b2; c.stroke() }
      c.restore();
    });
  }
  var actK = [], j;
  for (j = 0; j < n; j++) {
    var wd = L.words[j].src, nx = L.words[j + 1] && L.words[j + 1].src, en = nx && nx.s - wd.e < .35 ? nx.s : wd.e + .1;
    actK[j] = sm((t - wd.s) / .1) * (1 - sm((t - en) / .13));
  }
  /* Correção 2026-12-15: posições fixas pré-calculadas. Antes a linha
     refluía a cada quadro conforme a escala da palavra ativa (dcx) e as
     palavras pulavam/colidiam. Agora cada palavra fica no seu lugar; a
     ativa escala no lugar, com o espaço reservado no gap. */
  L.lines.forEach(function (l) {
    l.ws.forEach(function (w) { w.dcx = w.cx; w.lineCx = l.x0 + l.w * L.k / 2; w.lineHalf = Math.max(1, l.w * L.k / 2); });
  });
  var cur = -1; for (j = 0; j < n; j++) if (L.words[j].src.s <= t + .001) cur = j;
  if (act && act.mode === "pill" && cur >= 0) {
    var wB = L.words[cur], pB = L.words[Math.max(0, cur - 1)], q = EA.back(cl((t - wB.src.s) / .2, 0, 1), 1.2), pa = cl(1 - (t - (L.words[n - 1].src.e + .12)) / .15, 0, 1);
    var rb = function (w) { var s2 = w.sz * w.k, pxx = (act.px == null ? .34 : act.px) * s2, pyy = (act.py == null ? .2 : act.py) * s2; return [w.dcx - w.w * w.k / 2 - pxx, w.base - w.cap * w.k - pyy + s2 * .02, w.w * w.k + pxx * 2, w.cap * w.k + pyy * 2 + s2 * .04, s2] };
    var A = rb(pB), Bb = rb(wB), rr = [lerp(A[0], Bb[0], q), lerp(A[1], Bb[1], q), lerp(A[2], Bb[2], q), lerp(A[3], Bb[3], q), lerp(A[4], Bb[4], q)];
    c.save(); c.globalAlpha = pa * outA * sm((t - wB.src.s + .05) / .08); if (act.sh) { c.shadowColor = act.sh; c.shadowBlur = .4 * rr[4] * DS; c.shadowOffsetY = .1 * rr[4] * DS }
    rrect(c, rr[0], rr[1], rr[2], rr[3], (act.r == null ? .3 : act.r) * rr[4]); c.fillStyle = act.c; c.fill(); c.restore();
  }
  var ord = [], oi; for (j = 0; j < n; j++) if (!(P.layout === "stack" && L.words[j].role === "hero")) ord.push(j);
  for (j = 0; j < n; j++) if (P.layout === "stack" && L.words[j].role === "hero") ord.push(j);
  for (oi = 0; oi < n; oi++) {
    j = ord[oi];
    var w = L.words[j], st = w.st, dur = st.d || ANDUR[st.an] || .4, t0;
    /* Fase 12 — Defeito 13: nenhuma palavra pode começar antes do seu próprio s.
       st.dl positivo adiantava a entrada (bicolor-cinema alt dl=.02, essential-tight
       hero dl=.03) e deixava 1–2 quadros de sobreposição mesmo com lead=0. */
    if (speak) t0 = Math.max(w.src.s, w.src.s - lead - (st.dl || 0)); else t0 = Math.max(s0, s0 - lead + j * stag + (st.dl || 0));
    var S = animState(st.an, (t - t0) / dur, w.sz * w.k), al = S.a * outA * (st.op == null ? 1 : st.op);
    if (st.kick) { var dk = t - w.src.s; if (dk >= 0 && dk < .7) { S.s *= 1 + st.kick * Math.exp(-9 * dk) * Math.sin(15 * dk); S.gp = 1 + 1.4 * Math.exp(-8 * dk) } }
    if (dimm) { var br = sm((t - w.src.s + .03) / .22); al *= lerp(P.dm == null ? .3 : P.dm, 1, br) }
    if (act && act.mode === "dim") al *= lerp(act.dim == null ? .6 : act.dim, 1, actK[j]);
    if (al <= .002) continue;
    var ak = actK[j];
    if (act && act.mode === "marker" && ak > .01) {
      var wx = w.dcx - w.w * w.k / 2, s2 = w.sz * w.k, pxx = (act.px == null ? .22 : act.px) * s2, grow = EA.out3(cl((t - w.src.s) / .12, 0, 1));
      c.save(); c.globalAlpha = ak * outA * Math.min(1, al * 2); rrect(c, wx - pxx, w.base - w.cap * w.k - .2 * s2, (w.w * w.k + pxx * 2) * grow, w.cap * w.k + .4 * s2 + (w.desc ? .1 * s2 : 0), (act.r == null ? .16 : act.r) * s2); c.fillStyle = act.c; c.fill(); c.restore();
    }
    var ulc = act && (act.mode === "underline" ? act.c : act.ul);
    if (ulc && ak > .01) {
      var s3 = w.sz * w.k; c.save(); c.globalAlpha = ak * outA * Math.min(1, al * 1.2); c.fillStyle = ulc; var uw = w.w * w.k * EA.out3(ak); rrect(c, w.dcx - uw / 2, w.base + s3 * .1, uw, Math.max(2, s3 * (act.h || .07)), s3 * .04); c.fill(); c.restore();
    }
    paintWord(c, w, S, act, ak, al, DS, P, t, need);
  }
  c.restore();
  return { x: L.bb.x0, y: L.bb.y0, w: L.bb.x1 - L.bb.x0, h: L.bb.y1 - L.bb.y0 };
}

/* ---------- auxiliares públicos ---------- */
function chunk(text, o) {
  o = o || {}; var dtm = 1 / (o.wps || 3.1), ws = [], on = false;
  String(text).trim().split(/\s+/).forEach(function (w) {
    if (w[0] === "*") { on = true; w = w.slice(1) } var end = w.slice(-1) === "*"; if (end) w = w.slice(0, -1);
    var i = ws.length; ws.push({ w: w, s: .2 + i * dtm, e: .2 + (i + 1) * dtm - .02, em: on ? 1 : 0 }); if (end) on = false;
  });
  var gp = ws; gp.end = ws[ws.length - 1].e; return gp;
}
function group(words, per) {
  per = Math.max(1, per || 3); var out = [], cur = [];
  words.forEach(function (x, i) {
    var pv = cur[cur.length - 1];
    if (cur.length && (cur.length >= per || x.s - pv.e > .35 || /[.?!…,;:]$/.test(pv.w) || (x.s - pv.e > .08 && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ú]/.test(x.w)))) { out.push(cur); cur = [] }
    cur.push(x);
  }); if (cur.length) out.push(cur);
  for (var j = out.length - 1; j > 0; j--) { var g1 = out[j], p0 = out[j - 1], last = p0[p0.length - 1]; if (g1.length === 1 && p0.length <= per && g1[0].s - last.e <= .35 && !/[.?!…]$/.test(last.w) && !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ú]/.test(g1[0].w)) { p0.push(g1[0]); out.splice(j, 1) } }
  out.forEach(function (gr, i) { if (out[i + 1]) gr.cut = out[i + 1][0].s }); return out;
}
function at(groups, t) { var r = null, i; for (i = 0; i < groups.length; i++) { if (groups[i][0].s - .05 <= t) r = groups[i]; else break } return r }
/* luminância média (0..1) de uma região de um vídeo/canvas/imagem: use 1x por grupo e passe em {lum} */
var _sc = null;
function sample(src, sx, sy, sw, sh) {
  try { if (!_sc) { _sc = document.createElement("canvas"); _sc.width = _sc.height = 8; } var t = _sc; var q = t.getContext("2d", { willReadFrequently: true }); q.drawImage(src, sx, sy, sw, sh, 0, 0, 8, 8); var d = q.getImageData(0, 0, 8, 8).data, i, r = 0, g2 = 0, b = 0; for (i = 0; i < 256; i += 4) { r += d[i]; g2 += d[i + 1]; b += d[i + 2] } r /= 64; g2 /= 64; b /= 64; return { lum: (.2126 * r + .7152 * g2 + .0722 * b) / 255, bg: [r, g2, b] } } catch (e) { return null }
}
function render(c, P, groups, t, W, H, o) {
  var i, cur = -1; for (i = 0; i < groups.length; i++) { if (groups[i][0].s - .05 <= t) cur = i; else break }
  if (cur < 0) return null; var pv = cur > 0 ? draw(c, P, groups[cur - 1], t, W, H, o) : null, cu = draw(c, P, groups[cur], t, W, H, o); return cu || pv;
}
function luma(src, sx, sy, sw, sh) {
  try { var t = document.createElement("canvas"); t.width = t.height = 8; var q = t.getContext("2d", { willReadFrequently: true }); q.drawImage(src, sx, sy, sw, sh, 0, 0, 8, 8); var d = q.getImageData(0, 0, 8, 8).data, i, a = 0; for (i = 0; i < 256; i += 4) a += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; return a / 64 / 255 } catch (e) { return null }
}
function fontsOf(P) {
  P = prep(P); var out = {}, list = [P];
  (P.vars || []).forEach(function (v, i) { var Q = {}, k; for (k in P) if (k !== "vars" && k.charAt(0) !== "_") Q[k] = P[k]; Q.st = {}; for (k in P.st) Q.st[k] = P.st[k]; if (v.st) for (k in v.st) Q.st[k] = merge(P.st[k] || {}, v.st[k]); list.push(prep(Q)) });
  list.forEach(function (PP) { ["base", "hero", "sm", "pre", "post", "alt", "num"].forEach(function (r) { var s = PP._R[r]; if (s) { out[fontStr(s, 40)] = 1; if (s.i === "rand") out[fontStr(merge(s, { i: 1 }), 40)] = 1 } }) }); return Object.keys(out);
}
function load(list) {
  if (!g.document || !document.fonts) return Promise.resolve();
  list = Array.isArray(list) ? list : [list]; var all = {}; list.forEach(function (P) { fontsOf(P).forEach(function (f) { all[f] = 1 }) });
  return Promise.all(Object.keys(all).map(function (f) { return document.fonts.load(f, "AaÇãõé0123").catch(function () { }) })).then(function () { EPOCH++; });
}
function play(cv, P, ch, o) {
  o = o || {}; var hold = o.hold == null ? 1.3 : o.hold, id, t0 = performance.now(), dead = false;
  function fit() { var r = window.devicePixelRatio || 1, w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r) } return { r: r, w: w, h: h } }
  function go(now) {
    if (dead) return; var d = fit(), c = cv.getContext("2d"), t = (now - t0) / 1000, tot = ch.end + .35 + hold;
    if (t > tot) { t0 = now; t = 0 }
    c.setTransform(d.r, 0, 0, d.r, 0, 0); c.clearRect(0, 0, d.w, d.h);
    draw(c, P, ch, t, d.w, d.h, { cx: d.w / 2, cy: d.h * (o.cy || .5), B: d.w * (o.b || .1) });
    id = requestAnimationFrame(go);
  }
  id = requestAnimationFrame(go); return function () { dead = true; cancelAnimationFrame(id) };
}
if (g.document && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", function () { EPOCH++ });
/* Fase 12 — Adendo B: listas que as grades do app usam. Nomes em pt-BR, descritivos;
   nada aqui muda os 45 presets — são ADIÇÕES ao motor. */
var ANIMS = [
 ["none", "Nenhum"], ["fade", "Aparecer"], ["rise", "Subir"], ["drop", "Cair"], ["pop", "Pular"], ["blur", "Desfocar"], ["mask", "Revelar"], ["slide", "Deslizar"], ["zoom", "Aproximar"], ["track", "Espaçar"], ["spring", "Mola"], ["wipe", "Varredura"], ["tilt", "Inclinar"], ["letters", "Letra a letra"],
 ["fairy", "Pó de fada"], ["echo", "Eco de projeção"], ["tw", "Máquina de escrever"], ["slideup", "Deslizar para cima"], ["swap", "Troca única"], ["jump", "Salto de palavras"], ["popup", "Pop-up"], ["stars", "Estrelas cadentes"], ["wave", "Onda torta"], ["drop3d", "Posicionamento 3D"], ["draw", "Desenhar texto"], ["punch", "Soco etéreo"], ["flash", "Piscar e trocar"], ["skate", "Patinação graciosa"], ["shake", "Tremor granulado"], ["impact", "Impacto brilhante"],
 ["stamp", "Carimbo"], ["ghost", "Fantasma"], ["flip", "Virar"], ["sparkle", "Faíscas"], ["paper", "Avião de papel"], ["blink", "Piscar"], ["rainbow", "Arco-íris"], ["shrink", "Encolher"], ["twinkle", "Cintilar"]]; /* Fase 12: 39 modos — 14 originais + 16 do zip (Adendo 3) + 9 do Adendo B. A grade mostra os 21 da curadoria do usuário (anim-grid.js); os demais continuam no motor e nos presets que os usam. */
var EFEITOS = [
 ["none", "Nenhum"], ["color", "Cor de destaque"], ["marker", "Marcador"], ["underline", "Sublinhado"], ["pill", "Pílula"], ["dim", "Escurecer resto"], ["karaoke", "Karaokê"],
 ["glow", "Brilho"], ["stroke", "Traço"], ["shadow", "Sombra"], ["fire", "Fogo"], ["neon", "Neon"]];
g.Legendas = { sample: sample, render: render, luma: luma, draw: draw, variedFor: variedFor, chunk: chunk, group: group, at: at, load: load, play: play, config: CFG, fonts: FAM, anims: ANIMS, efeitos: EFEITOS, _layout: layout, _prep: prep, _pick: pickHero };
})(typeof window !== "undefined" ? window : this);

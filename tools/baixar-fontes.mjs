#!/usr/bin/env node
// Baixa as fontes usadas pelo CutAI (woff2, subconjuntos latin e latin-ext) para ./fonts e gera fonts/fonts.css.
// Uso:  node tools/baixar-fontes.mjs            (baixa e escreve fonts/fonts.css)
//       node tools/baixar-fontes.mjs --aplicar  (também remove os <link> do Google Fonts do index.html)
// Precisa de internet e Node 18+. Rode uma vez e faça commit da pasta fonts/.
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const FAMILIAS = [
  "Geist:wght@400;500;600;700", "Sora:wght@500;600;700;800", "Montserrat:wght@400;800;900",
  "Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600;1,700;1,800;1,900",
  "Inter+Tight:ital,wght@0,500;0,600;1,600;1,900", "Inter:wght@400;800", "Rubik:wght@400;800", "Oswald:wght@400;700",
  "Anton", "Bebas+Neue", "Archivo+Black", "Bowlby+One", "Bangers", "Permanent+Marker",
  "Playfair+Display:ital,wght@0,400;0,500;0,800;1,400;1,500;1,800", "Kaushan+Script", "DM+Serif+Display:ital@0;1",
  "Caveat:wght@700", "Lobster", "Pacifico", "Plus+Jakarta+Sans:wght@800", "Outfit:wght@800",
];
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"; // pede woff2
const SUBS = new Set(["latin", "latin-ext"]);

await mkdir("fonts", { recursive: true });
let css = "/* gerado por tools/baixar-fontes.mjs — não edite à mão */\n:root{--fonte-fallback:system-ui,-apple-system,\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif}\n";
let n = 0;
for (const fam of FAMILIAS) {
  const url = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) { console.error("falhou:", fam, r.status); continue; }
  const txt = await r.text();
  for (const bloco of txt.split("/*").slice(1)) {
    const sub = bloco.slice(0, bloco.indexOf("*/")).trim();
    if (!SUBS.has(sub)) continue;
    const face = bloco.slice(bloco.indexOf("*/") + 2).trim();
    const src = /url\((https:[^)]+\.woff2)\)/.exec(face)?.[1];
    if (!src) continue;
    const nome = src.split("/").slice(-1)[0];
    if (!existsSync(`fonts/${nome}`)) {
      const f = await fetch(src);
      await writeFile(`fonts/${nome}`, Buffer.from(await f.arrayBuffer()));
    }
    css += `/* ${sub} */\n` + face.replace(src, `${nome}`) + "\n";
    n++;
  }
}
await writeFile("fonts/fonts.css", css);
console.log(`${n} @font-face escritos em fonts/fonts.css`);
if (process.argv.includes("--aplicar")) {
  let html = await readFile("index.html", "utf8");
  html = html.replace(/<link[^>]*fonts\.googleapis\.com[^>]*>\s*/g, "").replace(/<link[^>]*fonts\.gstatic\.com[^>]*>\s*/g, "");
  await writeFile("index.html", html);
  console.log("links do Google Fonts removidos do index.html");
}

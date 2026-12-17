const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

const RATE = new Map();

function punct(text, words) {
  const toks = String(text).trim().split(/\s+/);
  let j = 0;
  return words.map((w) => {
    const n = norm(w.word);
    for (let k = j; k < Math.min(toks.length, j + 4); k++) {
      if (norm(toks[k]) === n) { j = k + 1; return { w: toks[k], s: w.start, e: w.end }; }
    }
    return { w: String(w.word).trim(), s: w.start, e: w.end };
  });
}

export async function onRequestPost({ request, env }) {
  const send = (c, o) => new Response(JSON.stringify(o), { status: c, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  const o = request.headers.get("origin") || request.headers.get("referer") || "";
  let okOrigin = false;
  try { okOrigin = !!o && new URL(o).host === new URL(request.url).host; } catch (e) { okOrigin = false; }
  if (!okOrigin) return send(403, { error: "origem" });
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return send(403, { error: "origem" });
  const ip = request.headers.get("cf-connecting-ip") || "x", now = Date.now();
  /* Limite REAL: binding de Rate Limiting do Cloudflare (compartilhado entre
     isolates). O Map abaixo é só rede de segurança local — por isolate, ele
     sozinho não protege a chave. */
  if (env.TRANSCRIBE_RL) {
    let ok = true;
    try { ok = (await env.TRANSCRIBE_RL.limit({ key: ip })).success; } catch (e) { ok = true; }
    if (!ok) return new Response(JSON.stringify({ error: "limite", retry: 60 }), { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60" } });
  }
  const cl = +request.headers.get("content-length") || 0;
  if (cl > 4.4e6) return send(413, { error: "grande" });
  const hits = (RATE.get(ip) || []).filter((t) => now - t < 600000);
  if (hits.length >= 40) return new Response(JSON.stringify({ error: "limite", retry: 60 }), { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60" } });
  hits.push(now); RATE.set(ip, hits);
  if (RATE.size > 5000) RATE.clear();

  const key = env.GROQ_API_KEY || env.OPENAI_API_KEY;
  if (!key && !env.WHISPER_URL) return send(500, { error: "sem_chave" });
  const groq = !!env.GROQ_API_KEY;
  const url = env.WHISPER_URL || (groq ? "https://api.groq.com/openai/v1/audio/transcriptions" : "https://api.openai.com/v1/audio/transcriptions");
  const model = env.WHISPER_MODEL || (groq ? "whisper-large-v3-turbo" : "whisper-1");

  const buf = await request.arrayBuffer();
  if (buf.byteLength > 4.4e6) return send(413, { error: "grande" });
  if (buf.byteLength < 1000) return send(400, { error: "vazio" });

  const f = new FormData();
  f.append("file", new Blob([buf], { type: "audio/wav" }), "audio.wav");
  const lang = new URL(request.url).searchParams.get("lang") || "";
  f.append("model", model); if (/^[a-z]{2}$/.test(lang)) f.append("language", lang); f.append("temperature", "0");
  f.append("response_format", "verbose_json"); f.append("timestamp_granularities[]", "word");
  if (lang === "pt") f.append("prompt", "Transcrição em português do Brasil, com pontuação e acentuação corretas.");
  try {
    const r = await fetch(url, { method: "POST", headers: key ? { Authorization: "Bearer " + key } : {}, body: f });
    const j = await r.json().catch(() => null);
    if (r.status === 429) { const ra = r.headers.get("retry-after") || "20"; return new Response(JSON.stringify({ error: "limite", retry: +ra || 20 }), { status: 429, headers: { "Content-Type": "application/json", "Retry-After": ra } }); }
    if (!r.ok || !j) return send(502, { error: "servico", detalhe: (j && j.error && (j.error.message || j.error)) || r.status });
    return send(200, { text: j.text || "", words: punct(j.text || "", j.words || []) });
  } catch (e) { return send(502, { error: "servico", detalhe: String(e.message || e) }); }
}

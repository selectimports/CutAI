/* CutAI — Sincronização de projetos na nuvem.
   Rotas: GET /api/sync/list | GET /api/sync/get?id= | PUT /api/sync/put |
          DELETE /api/sync/del?id=
   Armazenamento: Cloudflare KV (binding env.CUTAI_KV), chave
   "proj:<espaço>:<id>", onde <espaço> = SHA-256 do segredo do aparelho.
   Sem binding, responde 503 {error:"nuvem_nao_configurada"} — nunca finge
   que guardou. Só guarda o ESTADO do projeto (JSON de S); o vídeo fica no
   aparelho.

   Isolamento: cada aparelho gera um SEGREDO aleatório (>=128 bits) e o envia
   no header X-Cutai-Secret. O servidor só deriva dele um espaço próprio:
   list/get/put/del enxergam apenas os projetos desse espaço. Quem não tem o
   segredo não lê nem escreve nada. (Não há conta: perder o segredo —
   limpar os dados do site — é perder o acesso aos projetos da nuvem.)
   Conflito: last-write-wins por `t` (ms); 409 devolve a versão do servidor.
   A lista usa os metadados do KV (1 chamada por página, sem N+1). */
var MAX_STATE = 2 * 1024 * 1024; /* 2 MB por projeto */
var MAX_BODY = MAX_STATE + 4096;
var MAX_PROJ = 300;               /* projetos por aparelho */
var SECRET_RE = /^[A-Za-z0-9_-]{32,100}$/;

function send(c, o) {
  return new Response(JSON.stringify(o), { status: c, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function sameOrigin(request) {
  var o = request.headers.get("origin") || request.headers.get("referer") || "";
  try { return !!o && new URL(o).host === new URL(request.url).host; } catch (e) { return false; }
}
function cleanId(id) { return String(id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80); }
async function space(secret) {
  var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("cutai-sync:" + secret));
  var u = new Uint8Array(buf), h = "";
  for (var i = 0; i < 16; i++) h += (u[i] < 16 ? "0" : "") + u[i].toString(16);
  return h; /* 128 bits em hex */
}

export async function onRequestSync({ request, env }) {
  var url = new URL(request.url);
  var path = url.pathname;
  if (!sameOrigin(request)) return send(403, { error: "origem" });
  var site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return send(403, { error: "origem" });
  var kv = env.CUTAI_KV;

  /* A lista responde 200 {nuvem:false} sem KV para o cliente sondar a
     capacidade sem gerar erro; put/get/del sem KV continuam 503. */
  if (!kv) {
    if (path === "/api/sync/list" && request.method === "GET") return send(200, { projetos: [], nuvem: false });
    return send(503, { error: "nuvem_nao_configurada" });
  }

  var secret = request.headers.get("x-cutai-secret") || "";
  if (!SECRET_RE.test(secret)) return send(401, { error: "sem_segredo" });
  var ns = await space(secret);
  var pre = "proj:" + ns + ":";
  function key(id) { return pre + cleanId(id); }

  if (path === "/api/sync/list" && request.method === "GET") {
    var out = [], cursor, page = 0;
    do {
      var l = await kv.list({ prefix: pre, cursor: cursor });
      for (var i = 0; i < l.keys.length; i++) {
        var m = l.keys[i].metadata;
        if (m && m.id) out.push({ id: m.id, name: m.name || "Projeto", t: m.t || 0, device: m.device || "" });
      }
      cursor = l.list_complete ? null : l.cursor;
    } while (cursor && ++page < 5);
    out.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    return send(200, { projetos: out, nuvem: true });
  }

  if (path === "/api/sync/get" && request.method === "GET") {
    var id = cleanId(url.searchParams.get("id") || "");
    if (!id) return send(400, { error: "sem_id" });
    var got = await kv.get(key(id), "json");
    if (!got) return send(404, { error: "nao_encontrado" });
    return send(200, got);
  }

  if (path === "/api/sync/put" && request.method === "PUT") {
    var len = +request.headers.get("content-length") || 0;
    if (len > MAX_BODY) return send(413, { error: "grande" });
    var body;
    try { body = await request.json(); } catch (e) { return send(400, { error: "json_invalido" }); }
    if (!body || !cleanId(body.id || "") || typeof body.state !== "string") return send(400, { error: "invalido" });
    if (body.state.length > MAX_STATE) return send(413, { error: "grande" });
    var rec = { id: cleanId(body.id), name: String(body.name || "Projeto").slice(0, 60), state: body.state, t: +body.t || Date.now(), device: String(body.device || "").slice(0, 40) };
    var cur = await kv.get(key(rec.id), "json");
    if (cur && (cur.t || 0) > rec.t) return send(409, { error: "conflito", servidor: cur });
    if (!cur) {
      var n = 0, c2;
      do { var lp = await kv.list({ prefix: pre, cursor: c2 }); n += lp.keys.length; c2 = lp.list_complete ? null : lp.cursor; } while (c2 && n <= MAX_PROJ);
      if (n >= MAX_PROJ) return send(413, { error: "limite_projetos" });
    }
    await kv.put(key(rec.id), JSON.stringify(rec), { metadata: { id: rec.id, name: rec.name, t: rec.t, device: rec.device } });
    return send(200, { ok: true, t: rec.t });
  }

  if (path === "/api/sync/del" && request.method === "DELETE") {
    var did = cleanId(url.searchParams.get("id") || "");
    if (!did) return send(400, { error: "sem_id" });
    await kv.delete(key(did));
    return send(200, { ok: true });
  }

  return send(404, { error: "rota" });
}

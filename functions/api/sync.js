/* CutAI Fase 10 (4) — Sincronização de projetos na nuvem.
   Rotas: GET /api/sync/list | GET /api/sync/get?id= | PUT /api/sync/put |
          DELETE /api/sync/del?id=
   Armazenamento: Cloudflare KV, binding env.CUTAI_KV, chave "proj:<id>".
   Sem binding, responde 503 {error:"nuvem_nao_configurada"} — nunca finge
   que guardou. Só guarda o ESTADO do projeto (JSON de S); o vídeo nunca
   sai do aparelho (os bytes ficam no IndexedDB local).
   Regra de conflito: last-write-wins por `t` (ms). Se o servidor tiver
   uma versão mais recente, o PUT responde 409 com a versão do servidor
   e o cliente guarda a local como cópia de segurança.
   Autenticação: nenhuma conta — cada aparelho tem um id anónimo
   (localStorage "cutai-device"). Quem conhece o id do projeto pode
   ler/escrever; é o modelo de "projeto pessoal sem login", documentado
   no relatório da Fase 10. Não usar para projetos partilhados. */
var MAX_STATE = 2 * 1024 * 1024; /* 2 MB por projeto (o estado JSON é ~10-50 KB) */

function send(c, o) {
  return new Response(JSON.stringify(o), { status: c, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function sameOrigin(request) {
  var o = request.headers.get("origin") || request.headers.get("referer") || "";
  try { return !!o && new URL(o).host === new URL(request.url).host; } catch (e) { return false; }
}
function key(id) { return "proj:" + String(id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80); }

export async function onRequestSync({ request, env }) {
  var url = new URL(request.url);
  var path = url.pathname;
  if (!sameOrigin(request)) return send(403, { error: "origem" });
  var site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return send(403, { error: "origem" });
  var kv = env.CUTAI_KV;
  /* A lista responde sempre 200 (com nuvem:false sem KV) para o cliente
     poder sondar a capacidade sem gerar erro de consola; put/get/del
     sem KV continuam 503 — o cliente nunca os chama quando nuvem:false. */
  if (path === "/api/sync/list" && request.method === "GET") {
    if (!kv) return send(200, { projetos: [], nuvem: false });
    var list0 = await kv.list({ prefix: "proj:" });
    var list = list0;
    var out = [];
    for (var i = 0; i < list.keys.length; i++) {
      var v = await kv.get(list.keys[i].name, "json");
      if (v) out.push({ id: v.id, name: v.name || "Projeto", t: v.t || 0, device: v.device || "" });
    }
    out.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    return send(200, { projetos: out, nuvem: true });
  }

  /* put/get/del sem KV: 503 honesto (antes lançava exceção e virava 500). */
  if (!kv && path !== "/api/sync/list") return send(503, { error: "nuvem_nao_configurada" });

  if (path === "/api/sync/get" && request.method === "GET") {
    var id = url.searchParams.get("id") || "";
    if (!id) return send(400, { error: "sem_id" });
    var got = await kv.get(key(id), "json");
    if (!got) return send(404, { error: "nao_encontrado" });
    return send(200, got);
  }

  if (path === "/api/sync/put" && request.method === "PUT") {
    var body;
    try { body = await request.json(); } catch (e) { return send(400, { error: "json_invalido" }); }
    if (!body || !body.id || typeof body.state !== "string") return send(400, { error: "invalido" });
    if (body.state.length > MAX_STATE) return send(413, { error: "grande" });
    var rec = { id: String(body.id).slice(0, 80), name: String(body.name || "Projeto").slice(0, 60), state: body.state, t: +body.t || Date.now(), device: String(body.device || "").slice(0, 40) };
    var cur = await kv.get(key(rec.id), "json");
    if (cur && (cur.t || 0) > rec.t) return send(409, { error: "conflito", servidor: cur });
    await kv.put(key(rec.id), JSON.stringify(rec));
    return send(200, { ok: true, t: rec.t });
  }

  if (path === "/api/sync/del" && request.method === "DELETE") {
    var did = url.searchParams.get("id") || "";
    if (!did) return send(400, { error: "sem_id" });
    await kv.delete(key(did));
    return send(200, { ok: true });
  }

  return send(404, { error: "rota" });
}

/* Fase 10 (4) — teste unitário do worker de sincronização com um KV falso.
   Uso: node tests/f10_sync_node.mjs  (a partir da raiz do app)
   Imprime uma linha JSON: {ok, testes:{...}} */
import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// sync.js é ES module do worker; copiado para /tmp com extensão .mjs para importar.
const src = readFileSync(new URL("../functions/api/sync.js", import.meta.url), "utf8");
writeFileSync("/tmp/f10_sync_test.mjs", src);
const { onRequestSync } = await import(pathToFileURL("/tmp/f10_sync_test.mjs").href);

function kvFalso() {
  const m = new Map(), meta = new Map();
  return {
    async get(k, fmt) { const v = m.get(k); if (v == null) return null; return fmt === "json" ? JSON.parse(v) : v; },
    async put(k, v, o) { m.set(k, v); meta.set(k, o && o.metadata); },
    async delete(k) { m.delete(k); meta.delete(k); },
    async list(o) { return { keys: [...m.keys()].filter((k) => k.startsWith(o.prefix)).map((name) => ({ name, metadata: meta.get(name) })), list_complete: true }; },
  };
}
const SEG_A = "a".repeat(48), SEG_B = "b".repeat(48);
const H = { origin: "https://cutai.test", referer: "https://cutai.test/app" };
async function req(path, { method = "GET", body = null, env = null, headers = {} } = {}) {
  const r = new Request("https://cutai.test" + path, {
    method,
    headers: { origin: H.origin, referer: H.referer, "x-cutai-secret": SEG_A, ...headers },
    body: body == null ? null : JSON.stringify(body),
  });
  const res = await onRequestSync({ request: r, env: env || {} });
  let j = null; try { j = await res.json(); } catch (e) {}
  return { status: res.status, j };
}
const t = {};
const kv = kvFalso();
const env = { CUTAI_KV: kv };

// sem KV: lista 200 nuvem:false; put 503 (nunca finge que guardou)
let r = await req("/api/sync/list");
t.lista_sem_kv_200_nuvem_false = r.status === 200 && r.j.nuvem === false && r.j.projetos.length === 0;
r = await req("/api/sync/put", { method: "PUT", body: { id: "a", state: "{}" } });
t.put_sem_kv_503 = r.status === 503;

// com KV: put -> get -> list -> conflito 409 -> put mais recente -> del -> get 404
r = await req("/api/sync/put", { method: "PUT", env, body: { id: "p1", name: "Teste", state: "{\"x\":1}", t: 1000, device: "d1" } });
t.put_ok = r.status === 200 && r.j.ok === true;
r = await req("/api/sync/get?id=p1", { env });
t.get_ok = r.status === 200 && r.j.state === "{\"x\":1}" && r.j.t === 1000;
r = await req("/api/sync/list", { env });
t.lista_ok = r.status === 200 && r.j.nuvem === true && r.j.projetos.length === 1 && r.j.projetos[0].id === "p1";
r = await req("/api/sync/put", { method: "PUT", env, body: { id: "p1", state: "{\"x\":0}", t: 500, device: "d2" } });
t.conflito_409_com_servidor = r.status === 409 && r.j.servidor && r.j.servidor.t === 1000;
r = await req("/api/sync/put", { method: "PUT", env, body: { id: "p1", state: "{\"x\":2}", t: 2000, device: "d1" } });
t.put_recente_ok = r.status === 200;
r = await req("/api/sync/del?id=p1", { method: "DELETE", env });
t.del_ok = r.status === 200 && r.j.ok === true;
r = await req("/api/sync/get?id=p1", { env });
t.get_apos_del_404 = r.status === 404;
// ISOLAMENTO: outro aparelho (outro segredo) não vê, não lê e não apaga nada
await req("/api/sync/put", { method: "PUT", env, body: { id: "p9", name: "Meu", state: "{}", t: 5, device: "d1" } });
r = await req("/api/sync/list", { env, headers: { "x-cutai-secret": SEG_B } });
t.outro_aparelho_lista_vazia = r.status === 200 && r.j.projetos.length === 0;
r = await req("/api/sync/get?id=p9", { env, headers: { "x-cutai-secret": SEG_B } });
t.outro_aparelho_get_404 = r.status === 404;
await req("/api/sync/del?id=p9", { method: "DELETE", env, headers: { "x-cutai-secret": SEG_B } });
r = await req("/api/sync/get?id=p9", { env });
t.outro_aparelho_nao_apaga = r.status === 200;
r = await req("/api/sync/list", { env, headers: { "x-cutai-secret": "" } });
t.sem_segredo_401 = r.status === 401;
r = await req("/api/sync/list", { env, headers: { "x-cutai-secret": "curto" } });
t.segredo_fraco_401 = r.status === 401;
// origem estranha: 403
r = await req("/api/sync/list", { headers: { origin: "https://mal.example", referer: "https://mal.example/" } });
t.origem_estranha_403 = r.status === 403;
// estado grande demais: 413
r = await req("/api/sync/put", { method: "PUT", env, body: { id: "g", state: "x".repeat(2 * 1024 * 1024 + 1) } });
t.estado_grande_413 = r.status === 413;

const ok = Object.values(t).every(Boolean);
console.log(JSON.stringify({ ok, testes: t }));
process.exit(ok ? 0 : 1);

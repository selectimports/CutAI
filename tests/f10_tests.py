#!/usr/bin/env python3
"""CutAI Fase 10 — testes dos itens novos (performance, cortes/emendas,
timeline, edição por palavra nos 16 presets com vars, nuvem, 4K).
Uso:
  python3 tests/f10_tests.py [--only nome] [--list]
  Saída: tests/saida/f10.json
Reutiliza o harness (abrir/pelo_assistente/palavras_*). Cada teste devolve um
dict com as medidas. Os cenários antigos (v3_tests.py, ci_por_partes.py)
continuam a ser a referência de regressão.
"""
import argparse, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness as H

RAIZ = H.RAIZ
SAIDA = os.path.join(RAIZ, "tests", "saida", "f10.json")

_srv = [None]
_orig_servidor = H.servidor
def _servidor_cache():
    if _srv[0] is None:
        _srv[0] = _orig_servidor()
    return _srv[0]
H.servidor = _servidor_cache

MARK = """(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
  window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
  window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n};
  window.__vermelho=()=>{const b=s();let n=0;for(let i=0;i<b.length;i+=4){if(b[i]>200&&b[i+1]<110&&b[i+2]<110)n++}return n}})()"""

VARS16 = ["dynamic-bold", "editorial-amarelo", "essential-italico", "amarelo-cinema",
          "creme-cinema", "bicolor-cinema", "mini-amarelo", "essential-tight",
          "vazio-glow", "titulos-virais", "fantasma", "amarelo-viral",
          "bebas-vermelho", "ouro-italico", "impacto", "divertido"]
CONTROLES = ["branco-1", "simples"]  # sem vars: regressão

def editor(b, video="b_fala_pausas.mp4", mock=None, qs="?teste=1"):
    pg, erros = H.abrir(b, video, mock=mock if mock is not None else H.palavras_fala(), erros=[], qs=qs)
    ok = H.pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()")
    return pg, erros, ok

def ir_t(pg, t, espera=500):
    pg.evaluate(f"document.getElementById('v').currentTime={t}")
    pg.wait_for_timeout(espera)

def cen_vars_palavra(b):
    """(3) Override por palavra (cor vermelha + negrito + 1,6x) tem de mudar os
    pixels da prévia nos 16 presets com vars (antes: guardado mas não desenhado)
    e continuar a funcionar nos presets sem vars."""
    pg, erros, _ = editor(b)
    pg.evaluate(MARK)
    res = {}
    for pid in VARS16 + CONTROLES:
        pg.evaluate(f"window.__cutaiT.sty(null,'{pid}')")
        pg.wait_for_timeout(400)
        pg.evaluate("window.__cutaiT.wf(0,null)")
        pg.wait_for_timeout(250)
        # A palavra 0 só está no grupo 0 (0,47-1,17 s) e o motor tem
        # instantes de transição entre palavras em que o texto some
        # (fade out/in) — amostrar vários instantes e ficar com o máximo.
        dif, v0, v1 = 0, 0, 0
        for tt in (0.6, 0.65, 0.7, 0.75, 0.85, 0.9, 1.0):
            ir_t(pg, tt, 250)
            pg.evaluate("window.__mark()")
            v0 = max(v0, pg.evaluate("window.__vermelho()"))
            pg.evaluate("window.__cutaiT.wf(0,{c:'#ff0000',b:1,z:1.6})")
            pg.wait_for_timeout(250)
            dif = max(dif, pg.evaluate("window.__cmp()"))
            v1 = max(v1, pg.evaluate("window.__vermelho()"))
            pg.evaluate("window.__cutaiT.wf(0,null)")
            pg.wait_for_timeout(150)
        res[pid] = {"pixels_mudados_max": dif, "vermelho_antes": v0, "vermelho_depois": v1,
                    "ok": dif > 100}
    pg.context.close()
    res["falhados"] = [k for k, v in res.items() if isinstance(v, dict) and not v["ok"]]
    res["erros_console"] = H.relevantes(erros)[:6]
    return res

def cen_timeline_f10(b):
    """(2) Timeline Fase 10: quantização ao quadro, magnetismo com interruptor,
    multisseleção + duplicar + desfazer, marcador, lista acessível, bolha,
    zoom até o quadro, arrastar a alça do clipe."""
    pg, erros, _ = editor(b)
    H.abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    # o diálogo de revisão (#crv, modal) fica aberto depois de aplicar: fechar
    # pelo X dele, senão ele cobre a linha do tempo e o arrastar não chega lá
    pg.evaluate("document.querySelector('#crv [data-a=x]')&&document.querySelector('#crv [data-a=x]').click()")
    pg.wait_for_timeout(400)
    r = {}
    st = pg.evaluate("window.__cutaiT.st()")
    r["trechos"] = len(st["segs"])
    r["qf_1_234"] = pg.evaluate("window.__cutaiT.tlAct('qf',1.234)")
    r["qf_ok"] = abs(r["qf_1_234"] - round(1.234 * 30) / 30) < 0.001
    s0 = pg.evaluate("window.__cutaiT.tl2().snap")
    pg.evaluate("window.__cutaiT.tlAct('snap')")
    s1 = pg.evaluate("window.__cutaiT.tl2().snap")
    pg.evaluate("window.__cutaiT.tlAct('snap')")
    r["magnetismo_alterna"] = (s0 != s1) and pg.evaluate("window.__cutaiT.tl2().snap") == s0
    pg.evaluate("window.__cutaiT.tlAct('multi',[0,1])")
    r["multisselecao"] = pg.evaluate("window.__cutaiT.tl2().selSet")
    n_antes = len(pg.evaluate("window.__cutaiT.st().segs"))
    n_validos = len([i for i in (0, 1) if i < n_antes])
    pg.evaluate("window.__cutaiT.tlAct('dup')")
    pg.wait_for_timeout(300)
    n_dup = len(pg.evaluate("window.__cutaiT.st().segs"))
    pg.evaluate("window.__cutaiT.undo()")
    pg.wait_for_timeout(300)
    n_undo = len(pg.evaluate("window.__cutaiT.st().segs"))
    r["duplicar"] = {"antes": n_antes, "depois": n_dup, "desfazer": n_undo,
                     "ok": n_dup == n_antes + n_validos and n_undo == n_antes}
    pg.keyboard.press("m")
    pg.wait_for_timeout(300)
    r["marcador_tecla_m"] = pg.evaluate("window.__cutaiT.tl2().marks")
    r["lista_acessivel_opcoes"] = pg.evaluate("window.__cutaiT.tl2().acc")
    # arrastar a alça direita do primeiro clipe +36 px (antes do zoom, para
    # a borda estar na tela: pôr o cursor perto do fim do trecho 0)
    pg.evaluate("document.getElementById('v').currentTime=3.0")
    pg.wait_for_timeout(500)
    # a alça pertence ao trecho selecionado: selecionar o trecho 0 primeiro
    pg.evaluate("window.__cutaiT.tlAct('sel',0)")
    pg.wait_for_timeout(300)
    g = pg.evaluate("window.__cutaiT.tlGeo()")
    r["alca_arrasto"] = {"ok": False}
    bolha = ""
    if g.get("clips"):
        x0, x1 = g["clips"][0]
        y = g["top"] + 30 + 32
        b0 = pg.evaluate("window.__cutaiT.st().segs")[0]["b"]
        pg.mouse.move(g["left"] + x1 - 4, y)
        pg.mouse.down()
        pg.mouse.move(g["left"] + x1 + 32, y, steps=6)
        pg.wait_for_timeout(200)
        bolha = pg.evaluate("(()=>{const e=document.getElementById('tlbub');return e&&!e.hidden?e.textContent:''})()")
        pg.mouse.up()
        pg.wait_for_timeout(400)
        b1 = pg.evaluate("window.__cutaiT.st().segs")[0]["b"]
        pxs = pg.evaluate("window.__cutaiT.pxs()")
        r["alca_arrasto"] = {"fim_antes": round(b0, 3), "fim_depois": round(b1, 3),
                             "delta_s": round(b1 - b0, 3), "bolha_durante": bolha,
                             "pxs": pxs,
                             "ok": abs((b1 - b0) - 36 / pxs) < 0.12
                             and abs(b1 - round(b1 * 30) / 30) < 0.001}
    r["bolha_existe"] = bool(bolha)
    pg.keyboard.press("0")
    pg.wait_for_timeout(300)
    r["zoom_ate_quadro_pxs"] = pg.evaluate("window.__cutaiT.pxs()")
    pg.context.close()
    r["erros_console"] = H.relevantes(erros)[:6]
    return r

def cen_nuvem(b):
    """(4) Nuvem: sem KV o cliente fica em modo local (sem erro de consola) e a
    lista responde 200 com nuvem:false; a lógica do worker (KV falso) é testada
    em Node (tests/f10_sync_node.mjs)."""
    pg, erros, _ = editor(b)
    st = pg.evaluate("window.CutAICloud ? window.CutAICloud.status() : null")
    pill = pg.evaluate("(()=>{const e=document.getElementById('cloudst');return e?e.textContent:''})()")
    r = {"status_cliente": st, "pill": pill,
         "modo_local_sem_kv": bool(st and st.get("modo") == "local" and "não configurada" in pill),
         "fila_vazia": bool(st and st.get("pendentes", 0) == 0),
         "erros_console": H.relevantes(erros)[:6]}
    pg.context.close()
    node = subprocess.run(["node", "tests/f10_sync_node.mjs"], capture_output=True,
                          text=True, cwd=RAIZ, timeout=60)
    try:
        r["worker_kv_falso"] = json.loads(node.stdout.strip().splitlines()[-1])
    except Exception:
        r["worker_kv_falso"] = {"ok": False, "saida": node.stdout[-500:], "erro": node.stderr[-500:]}
    return r

def cen_4k(b):
    """(5) 4K: resolução 2160x3840, bitrate 45 Mbps (alta), sonda HEVC, canvas
    4K aloca; exportação 4K de verdade (ficheiro ffprobe) quando o headless
    aguentar — senão fica registado como pendente de iPhone."""
    pg, erros, _ = editor(b)
    r = {}
    r["res_2160"] = pg.evaluate("window.__cutaiT.res(2160)")
    r["res_1440"] = pg.evaluate("window.__cutaiT.res(1440)")
    r["res_1080"] = pg.evaluate("window.__cutaiT.res(1080)")
    pg.evaluate("window.__cutaiT.res(2160)")
    r["canvas_4k_aloca"] = pg.evaluate("window.__cutaiT.big(4)")
    pg.evaluate("window.__cutaiT.res(0)")
    r["exp4k_antes"] = pg.evaluate("window.__cutaiT.exp4k()")
    # exportação 4K do projeto cortado (a_bipe_flash, 4 s editados)
    pg.context.close()
    pg2, erros2, _ = editor(b, video="a_bipe_flash.mp4", mock=H.palavras_bipe())
    H.abas(pg2, "Editar")
    pg2.click("#btr"); pg2.wait_for_timeout(3000)
    pg2.get_by_role("button", name="Cortar", exact=False).last.click(); pg2.wait_for_timeout(2500)
    pg2.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    pg2.evaluate("window.__cutaiT.res(2160)")
    pg2.evaluate("document.getElementById('ex').click()"); pg2.wait_for_timeout(600)
    import tempfile
    try:
        with pg2.expect_download(timeout=180000) as dl:
            pg2.evaluate("document.getElementById('xgo').click()")
            pg2.wait_for_function("document.getElementById('xok').open", timeout=170000)
            pg2.click("#xsv")
        arq = os.path.join(tempfile.gettempdir(), "cutai_f10_4k" + os.path.splitext(dl.value.suggested_filename)[1])
        dl.value.save_as(arq)
        r["exp4k_registo"] = pg2.evaluate("window.__cutaiT.exp4k()")
        pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                             "stream=width,height,codec_name:format=duration,size",
                             "-of", "json", arq], capture_output=True, text=True, timeout=60)
        info = json.loads(pr.stdout or "{}")
        streams = info.get("streams", [])
        r["exp4k_ficheiro"] = {"streams": streams,
                               "duracao_s": float(info.get("format", {}).get("duration", 0) or 0),
                               "tamanho_mb": round(float(info.get("format", {}).get("size", 0) or 0) / 1048576, 2),
                               "ok": any(s.get("width") == 2160 and s.get("height") == 3840 for s in streams)}
    except Exception as e:
        r["exp4k_ficheiro"] = {"ok": False, "motivo": f"{type(e).__name__}: {e}",
                               "registo": pg2.evaluate("window.__cutaiT.exp4k()")}
    r["erros_console"] = H.relevantes(erros2)[:6]
    pg2.context.close()
    return r

def cen_cortes_f10(b):
    """(1b) Cortes refinados: o cenário antigo + cortes_fala, 3 rodadas do
    primeiro (a métrica é ruidosa em headless)."""
    r = {"rodadas": []}
    for _ in range(3):
        c = H.cen_cortes(b)
        r["rodadas"].append({k: c.get(k) for k in
            ["visivel_acima_de_50ms_nas_emendas", "visivel_acima_de_50ms_fora_das_emendas",
             "emendas_detectadas", "erro_de_posicao_max_ms", "cortes_aplicados",
             "duracao_depois_s", "erros_console"]})
    f = H.cen_cortes_fala(b)
    r["fala"] = {k: f.get(k) for k in
        ["bordas_fora_do_silencio", "cortes_com_fala_dentro", "distancia_da_fala_min_ms",
         "maior_perda_de_voz_ms", "cortado_a_mais_que_o_silencio_s",
         "cortado_a_menos_que_o_silencio_s", "erros_console"]}
    return r

def cen_layout_f10(b):
    """(1) Performance: fps do cenário layout depois dos fixes."""
    return H.cen_layout(b)

CENARIOS = {
    "vars_palavra": cen_vars_palavra,
    "timeline_f10": cen_timeline_f10,
    "nuvem": cen_nuvem,
    "quatro_k": cen_4k,
    "cortes_f10": cen_cortes_f10,
    "layout_f10": cen_layout_f10,
}

# (cenário, caminho) -> (operador, valor)
LIMITES = {
    "vars_palavra.falhados": ("==", []),
    "timeline_f10.qf_ok": ("==", True),
    "timeline_f10.magnetismo_alterna": ("==", True),
    "timeline_f10.duplicar.ok": ("==", True),
    "timeline_f10.bolha_existe": ("==", True),
    "timeline_f10.alca_arrasto.ok": ("==", True),
    "nuvem.modo_local_sem_kv": ("==", True),
    "nuvem.worker_kv_falso.ok": ("==", True),
    "quatro_k.res_2160.w": ("==", 2160),
    "quatro_k.res_2160.h": ("==", 3840),
    "quatro_k.res_2160.bitrate": ("==", 45000000),
    "quatro_k.res_1440.bitrate": ("==", 25000000),
    "quatro_k.canvas_4k_aloca": ("==", [2160, 3840]),
    "quatro_k.exp4k_ficheiro.ok": ("==", True),
    "cortes_f10.fala.bordas_fora_do_silencio": ("==", 0),
    "cortes_f10.fala.cortes_com_fala_dentro": ("==", 0),
    "cortes_f10.fala.distancia_da_fala_min_ms": (">=", 60),
    "cortes_f10.fala.maior_perda_de_voz_ms": ("<=", 30),
    "layout_f10.celular_390x844.fps_raf": (">=", 50),
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list:
        print("\n".join(CENARIOS))
        sys.exit(0)
    nomes = [a.only] if a.only else list(CENARIOS)
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    srv = H.servidor()
    res = {}
    with H.sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                    "--mute-audio=false"])
        for n in nomes:
            t0 = time.time()
            try:
                res[n] = CENARIOS[n](b)
            except Exception as e:
                res[n] = {"erro": f"{type(e).__name__}: {e}"}
            print(f"[{n}] {time.time()-t0:.0f}s")
            print(json.dumps(res[n], ensure_ascii=False)[:1500])
    try:
        prev = json.load(open(SAIDA)) if os.path.exists(SAIDA) else {}
    except Exception:
        prev = {}
    prev.update(res)
    json.dump(prev, open(SAIDA, "w"), ensure_ascii=False, indent=1)
    falhas = H.checar(res, {k: v for k, v in LIMITES.items() if k.split(".")[0] in nomes})
    print("FALHAS F10:", *falhas, sep="\n  - ") if falhas else print("F10: sem falhas nos limites")

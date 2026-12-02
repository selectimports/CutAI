#!/usr/bin/env python3
"""CutAI — harness de medição (Fase 1).

Uso:
  python3 tests/harness.py --base           grava tests/linha-de-base.json
  python3 tests/harness.py --ci             compara com tests/limites.json; sai com 1 se falhar
  python3 tests/harness.py --only cortes    roda só um cenário

Tudo é medido por fora (caixa-preta): o app não expõe variáveis globais, então
instrumentamos drawImage, currentTime, requestVideoFrameCallback e o áudio que
chega ao destino do AudioContext.
"""
import argparse, json, os, random, statistics, sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(RAIZ, "tests", "media")
PORTA = 8765
URL = f"http://localhost:{PORTA}/index.html"
BIPES = [1, 3, 5, 8, 11, 14, 17, 20, 23]  # a_bipe_flash.mp4: bipe e flash de 0,2 s

INSTR = r"""
(()=>{
const M=window.__m={tap:null,calls:0,pico:0,draws:[],seeks:[],vfc:[],aud:[],lat:null,sample:false,strip:false,raf:0};
const dI=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(s,...a){
  const r=dI.apply(this,[s,...a]);
  if(s instanceof HTMLVideoElement&&this.canvas.id==='c'){
    let lum=-1,cap=-1;
    if(M.sample){try{const c=this.canvas,d=this.getImageData(c.width>>1,c.height>>1,1,1).data;lum=(d[0]+d[1]+d[2])/3;
      if(M.strip){const h=Math.round(c.height*.1),y=Math.round(c.height*.62),q=this.getImageData(0,y,c.width,h).data;let t=0;for(let i=0;i<q.length;i+=16)t+=(q[i]+q[i+1]+q[i+2])/3;cap=t/(q.length/16)}}catch(e){}}
    M.draws.push([performance.now(),s.currentTime,lum,cap]);
  }
  return r};
const dsc=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return dsc.get.call(this)},set(v){
  M.seeks.push([performance.now(),+v,this.paused,this.id||'']);return dsc.set.call(this,v)},configurable:true});
// quadros apresentados de cada <video>
const hook=v=>{if(v.__h||!v.requestVideoFrameCallback)return;v.__h=1;const f=(n,md)=>{M.vfc.push([performance.now(),md.mediaTime,v.id||'?']);v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)};
new MutationObserver(()=>document.querySelectorAll('video').forEach(hook)).observe(document,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('video').forEach(hook));
// áudio: tap na saída do MediaElementSource do vídeo principal (antes de qualquer ganho do app)
const mk=(node,ctx)=>{const sp=ctx.createScriptProcessor(256,1,1),z=ctx.createGain();z.gain.value=0;let on=false,quiet=0;M.tap=ctx.state;
  sp.onaudioprocess=e=>{M.calls++;const x=e.inputBuffer.getChannelData(0);let s=0;for(let i=0;i<x.length;i++)s+=x[i]*x[i];const rms=Math.sqrt(s/x.length);if(rms>M.pico)M.pico=rms;
    const t=e.playbackTime-x.length/ctx.sampleRate;
    if(!on&&rms>0.05){on=true;quiet=0;const ts=ctx.getOutputTimestamp?ctx.getOutputTimestamp():{contextTime:ctx.currentTime,performanceTime:performance.now()};
      M.aud.push(['on',t,ts.contextTime,ts.performanceTime,ctx.outputLatency||0,ctx.baseLatency||0])}
    else if(on&&rms<0.01){if(++quiet>3){on=false;M.aud.push(['off',t])}}else if(on)quiet=0;};
  cn.call(node,sp);cn.call(sp,z);cn.call(z,ctx.destination)};
const cn=AudioNode.prototype.connect;
M.mes=[];const mes=AudioContext.prototype.createMediaElementSource;
AudioContext.prototype.createMediaElementSource=function(v){const n=mes.call(this,v);M.mes.push(v);try{mk(n,this)}catch(e){}return n};
const ce=document.createElement.bind(document);M.vids=[];document.createElement=function(t,...a){const e=ce(t,...a);if(String(t).toLowerCase()==='video')M.vids.push(e);return e};
// fps de rAF
let n=0;(function f(){n++;M.raf=n;requestAnimationFrame(f)})();
})();
"""


def servidor():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=RAIZ)
    h.func.log_message = lambda *a, **k: None
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(("127.0.0.1", PORTA), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def palavras_fala():
    segs = [(0.5, 3.8, "Pessoal, gente, hoje eu vou mostrar como ganhar tempo."),
            (4.6, 8.9, "Primeiro, abra o aplicativo e escolha o vídeo."),
            (10.2, 14.1, "Depois, toque em remover silêncios."),
            (15.0, 18.7, "O resultado fica limpo e muito mais rápido."),
            (19.8, 24.4, "Link na bio, comenta aí o que achou.")]
    w = []
    for a, b, t in segs:
        tk = t.split(); d = (b - a) / len(tk)
        for i, x in enumerate(tk):
            w.append({"w": x, "s": round(a + i * d, 3), "e": round(a + (i + 1) * d - .02, 3)})
    return {"text": " ".join(s[2] for s in segs), "words": w}


def palavras_bipe():
    """Cada bipe T ganha 3 palavras coladas começando em T+0,25 s (depois do flash)."""
    w = []
    for T in BIPES:
        for i, x in enumerate(["um", "dois", "três"]):
            w.append({"w": x, "s": round(T + .25 + i * .3, 3), "e": round(T + .25 + i * .3 + .28, 3)})
    return {"text": " ".join(x["w"] for x in w), "words": w}


def abrir(b, video, larg=390, alt=844, mock=None, erros=None):
    ctx = b.new_context(viewport={"width": larg, "height": alt}, has_touch=larg < 700, is_mobile=larg < 700,
                        device_scale_factor=2 if larg < 700 else 1)
    pg = ctx.new_page()
    erros = erros if erros is not None else []
    pg.on("pageerror", lambda e: erros.append(("pageerror", str(e))))
    pg.on("console", lambda m: erros.append((m.type, m.text)) if m.type == "error" else None)
    pg.on("response", lambda r: erros.append(("http", f"{r.status} {r.url}")) if r.status >= 400 else None)
    pg.on("requestfailed", lambda r: erros.append(("falha", r.url)))
    pg.add_init_script(INSTR)
    if mock is not None:
        corpo = json.dumps(mock)
        pg.route("**/api/transcribe*", lambda r: r.fulfill(status=200, content_type="application/json", body=corpo))
    pg.goto(URL); pg.wait_for_timeout(700)
    pg.set_input_files("#fi", os.path.join(MEDIA, video))
    return pg, erros


def ir_editor(pg, espera=4500):
    pg.wait_for_timeout(espera)
    pg.get_by_role("button", name="Editor", exact=True).click(); pg.wait_for_timeout(1200)


def pelo_assistente(pg):
    """Percorre o assistente como o usuário (Continuar → Processar → Rever no editor); aqui o grafo de áudio é criado."""
    pg.wait_for_timeout(4000)
    for _ in range(8):
        pr = pg.locator("button:visible", has_text="Processar").last
        if pr.count() and pr.inner_text().strip() == "Processar" and pr.bounding_box()["y"] > 600:
            pr.click(); pg.wait_for_timeout(9000); continue
        c = pg.get_by_role("button", name="Continuar", exact=True)
        if c.count() and c.first.is_visible():
            c.first.click(); pg.wait_for_timeout(4500); continue
        r = pg.get_by_role("button", name="Rever no editor", exact=False)
        if r.count():
            r.first.click(); pg.wait_for_timeout(2000); return True
        pg.wait_for_timeout(2500)
    return False


def abas(pg, nome):
    pg.get_by_role("button", name=nome, exact=True).click(); pg.wait_for_timeout(700)


def limpar(pg):
    pg.evaluate("(()=>{const m=window.__m;m.draws.length=0;m.seeks.length=0;m.vfc.length=0;m.aud.length=0})()")


def tocar(pg):
    if pg.evaluate("document.getElementById('v').paused"):
        pg.evaluate("document.getElementById('pp').click()")


def pausar(pg):
    if not pg.evaluate("document.getElementById('v').paused"):
        pg.evaluate("document.getElementById('pp').click()")


def ligar_som(pg):
    """O app abre com som desligado; liga pelo mesmo botão que o usuário usa (Silenciar)."""
    if pg.evaluate("document.getElementById('v').muted"):
        try: pg.get_by_text("Silenciar", exact=True).first.click(timeout=3000)
        except Exception: pg.evaluate("document.getElementById('v').muted=false")
        pg.wait_for_timeout(300)
    return not pg.evaluate("document.getElementById('v').muted")


def relevantes(erros):
    """Remove só o ruído de rede externa (sem internet no ambiente de teste); mantém 404 locais e exceções."""
    return [list(e) for e in erros if "googleapis" not in e[1] and "ERR_NAME_NOT_RESOLVED" not in e[1]
            and not (e[0] == "error" and e[1].startswith("Failed to load resource") and "ERR_" in e[1])]


def contador(pg):
    """Texto do contador 'atual / total' em segundos."""
    t = pg.evaluate("""(()=>{const e=[...document.querySelectorAll('*')].find(n=>n.children.length<3&&/^\\s*\\d+:\\d\\d\\s*\\/\\s*\\d+:\\d\\d\\s*$/.test(n.textContent));return e?e.textContent:''})()""")
    try:
        a, b = [x.strip() for x in t.split("/")]
        f = lambda s: int(s.split(":")[0]) * 60 + int(s.split(":")[1])
        return f(a), f(b)
    except Exception:
        return None, None


# ───────────────────────── cenários ─────────────────────────

def cen_cortes(b, assistente=False):
    """Remover silêncios no vídeo A e tocar tudo: intervalos entre quadros e seeks nas emendas."""
    erros = []
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=erros)
    if assistente: pelo_assistente(pg)
    else: ir_editor(pg, 3000)
    antes = contador(pg)
    som = ligar_som(pg)
    abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    resumo = pg.evaluate("(()=>{const e=[...document.querySelectorAll('body *:not(script):not(style)')].find(n=>n.children.length===0&&n.offsetParent&&/trechos? encontrados?/.test(n.textContent));return e?e.textContent.trim():''})()")
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(500)
    depois = contador(pg)
    dur = depois[1] or 10
    pg.evaluate("window.__m.sample=true")
    pg.evaluate("document.getElementById('v').currentTime=0"); pg.wait_for_timeout(600)
    limpar(pg); tocar(pg)
    pg.wait_for_timeout(int((dur + 1.5) * 1000))
    m = pg.evaluate("window.__m")
    nativo = pg.evaluate("(()=>{const a=document.getElementById('v');return {ativo_sem_fonte_webaudio:!window.__m.mes.includes(a),fontes_webaudio_criadas:window.__m.mes.length}})()")
    pausar(pg)
    vfc = [x for x in m["vfc"] if x[2] == "v"] or m["vfc"]
    gaps = [(vfc[i][0] - vfc[i - 1][0]) for i in range(1, len(vfc))]
    seeks = [s for s in m["seeks"] if not s[2] and s[3] == "v"]
    # intervalo entre quadros em torno de cada seek durante a reprodução
    emendas = []
    for s in seeks:
        viz = [g for i, g in enumerate(gaps, 1) if abs(vfc[i][0] - s[0]) < 600]
        if viz: emendas.append(max(viz))
    # áudio: estalos = descontinuidades; aproximado pelas transições on/off fora dos bipes esperados
    ons = [a for a in m["aud"] if a[0] == "on"]
    # quadros VISÍVEIS: instantes em que o canvas passou a mostrar um quadro novo (qualquer <video>)
    dr = m["draws"]
    mud = [d[0] for i, d in enumerate(dr) if i == 0 or abs(d[1] - dr[i - 1][1]) > 1e-4]
    vg = [mud[i] - mud[i - 1] for i in range(1, len(mud))]
    # emendas = saltos de tempo > 0,5 s no vídeo desenhado (independe de haver seek ou revezamento)
    alvos = [2.88, 4.88, 7.88, 10.88, 13.88, 16.88, 19.88, 22.88]  # T-0,12 s (folga de 120 ms antes do bipe)
    saltos = [(i, dr[i][1]) for i in range(1, len(dr)) if abs(dr[i][1] - dr[i - 1][1]) > 0.5
              and min(abs(dr[i][1] - a) for a in alvos) < 0.15]
    t_saltos = [dr[i_][0] for i_, _ in saltos]
    fora = sum(1 for j, g in enumerate(vg, 1) if g > 50 and all(abs(mud[j] - ts) > 400 for ts in t_saltos))
    erro_pos = [round(1000 * abs(t_ - min(alvos, key=lambda a: abs(a - t_))), 1) for _, t_ in saltos]
    vis_emenda = []
    for i_, _t in saltos:
        w = [g for j, g in enumerate(vg, 1) if abs(mud[j] - dr[i_][0]) < 400] if len(mud) > 1 else []
        if w: vis_emenda.append(max(w))
    for s_ in seeks:
        w = [g for i, g in enumerate(vg, 1) if abs(mud[i] - s_[0]) < 500]
        if w: vis_emenda.append(max(w))
    pg.context.close()
    return {
        "resumo_da_tela_de_revisao": resumo, "audio_nativo": nativo, "duracao_antes_s": antes[1], "duracao_depois_s": depois[1],
        "som_ligado": som, "emendas_detectadas": len(saltos), "erro_de_posicao_nas_emendas_ms": erro_pos, "erro_de_posicao_max_ms": max(erro_pos) if erro_pos else None, "cortes_aplicados": len(seeks),
        "seeks_durante_reproducao": len(seeks), "seeks_detalhe_t": [round(x[1],2) for x in seeks][:14],
        "maior_intervalo_entre_quadros_ms": round(max(gaps), 1) if gaps else None,
        "intervalo_mediano_ms": round(statistics.median(gaps), 1) if gaps else None,
        "maior_intervalo_nas_emendas_ms": round(max(emendas), 1) if emendas else None,
        "quadros_acima_de_50ms": sum(1 for g in gaps if g > 50),
        "visivel_maior_intervalo_ms": round(max(vg), 1) if vg else None,
        "visivel_maior_intervalo_nas_emendas_ms": round(max(vis_emenda), 1) if vis_emenda else None,
        "visivel_quadros_acima_de_50ms": sum(1 for g in vg if g > 50),
        "visivel_acima_de_50ms_fora_das_emendas": fora,
        "visivel_acima_de_50ms_nas_emendas": sum(1 for g in vg if g > 50) - fora,
        "bipes_ouvidos": len(ons),
        "bipes_esperados_apos_corte": len(BIPES),
        "erros_console": relevantes(erros)[:8],
    }


def cen_sincronia(b, rodadas=20):
    """Vídeo A: depois de reinícios e seeks aleatórios, mede bipe (áudio) × flash (quadro) × legenda."""
    erros = []
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=erros)
    pelo_assistente(pg)
    som = ligar_som(pg)
    pg.evaluate("window.__m.sample=true;window.__m.strip=true")
    rnd = random.Random(7)
    res = []
    for i in range(rodadas):
        T = rnd.choice(BIPES)
        ini = max(0, T - rnd.choice([0.5, 0.7, 1.0]))
        if i % 4 == 0:
            ini = 0.0 if T == 1 else ini  # "voltar ao início"
        pausar(pg); limpar(pg)
        pg.evaluate(f"document.getElementById('v').currentTime={ini}"); pg.wait_for_timeout(350)
        limpar(pg); tocar(pg)
        pg.wait_for_timeout(int((T - ini + 1.0) * 1000))
        m = pg.evaluate("window.__m"); pausar(pg)
        fl = next((d for d in m["draws"] if d[2] > 200 and d[1] >= T - 0.3), None)
        au = next((a for a in m["aud"] if a[0] == "on" and abs(a[1] - 0) >= 0), None)
        base = None
        if fl and au:
            # tempo do áudio em perf: contextTime → performanceTime + latência de saída
            perf_audio = au[3] + (au[1] - au[2]) * 1000 + (au[4] * 1000)
            res_au = perf_audio - fl[0]
        else:
            res_au = None
        # legenda: faixa 62-72 % da altura; base = quadros pretos ANTES do flash; início esperado = flash + 0,25 s
        cap = None
        if fl:
            pre = [d[3] for d in m["draws"] if d[0] < fl[0] - 50 and d[3] >= 0][-6:]
            pos = [d for d in m["draws"] if d[0] > fl[0] + 210]
            if pre and pos:
                b0 = statistics.mean(pre)
                c = next((d for d in pos if d[3] > b0 + 6), None)
                if c: cap = (c[0] - fl[0]) / 1000 - 0.25
        res.append({"bipe_s": T, "inicio_s": ini, "audio_menos_quadro_ms": None if res_au is None else round(res_au, 1),
                    "legenda_menos_esperado_ms": None if cap is None else round(cap * 1000, 1)})
    a = [abs(r["audio_menos_quadro_ms"]) for r in res if r["audio_menos_quadro_ms"] is not None]
    c = [abs(r["legenda_menos_esperado_ms"]) for r in res if r["legenda_menos_esperado_ms"] is not None]
    lat = pg.evaluate("(()=>{const a=window.__m.aud.find(x=>x[0]==='on');return a?{saida:a[4],base:a[5]}:null})()")
    pg.context.close()
    return {"som_ligado": som, "rodadas": rodadas, "medidas_audio": len(a), "medidas_legenda": len(c),
            "erro_audio_x_quadro_max_ms": max(a) if a else None,
            "erro_audio_x_quadro_medio_ms": round(statistics.mean(a), 1) if a else None,
            "erro_legenda_x_quadro_max_ms": max(c) if c else None,
            "erro_legenda_x_quadro_medio_ms": round(statistics.mean(c), 1) if c else None,
            "erro_legenda_x_quadro_mediano_ms": round(statistics.median(c), 1) if c else None,
            "legenda_rodadas_fora_de_60ms": sum(1 for x in c if x > 60) + (rodadas - len(c)),
            "latencia_saida_s": lat, "audio_nota": "medido no headless pelo assistente (grafo de áudio ativo); latência de saída é 0 aqui, medir Bluetooth em aparelho real", "detalhe": res,
            "erros_console": relevantes(erros)[:8]}


def cen_legenda_caixa(b):
    """Variação do tamanho da caixa de seleção da legenda durante um bloco (vídeo B, legenda mockada)."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala())
    ir_editor(pg, 5500)
    pg.evaluate("document.getElementById('v').currentTime=1.0"); pg.wait_for_timeout(600)
    box = pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    # toca na região onde a legenda é desenhada (padrão: 70 % da altura)
    alvo = (box[0] + box[2] / 2, box[1] + box[3] * .70)
    pg.mouse.click(*alvo); pg.wait_for_timeout(500)
    tam = []
    for t in [0.6, 1.0, 1.5, 2.0, 2.6, 3.2]:
        pg.evaluate(f"document.getElementById('v').currentTime={t}"); pg.wait_for_timeout(450)
        r = pg.evaluate("(()=>{const e=document.getElementById('sbx');if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
        if r: tam.append({"t": t, "x": round(r[0], 1), "w": round(r[2], 1), "h": round(r[3], 1)})
    pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", "legenda_caixa.png"))
    ws = [x["w"] for x in tam]
    pg.context.close()
    return {"amostras": len(tam), "largura_min_px": min(ws) if ws else None, "largura_max_px": max(ws) if ws else None,
            "variacao_largura_px": round(max(ws) - min(ws), 1) if ws else None, "detalhe": tam}


def cen_layout(b):
    """Quanto da largura/altura a prévia ocupa, com e sem folha aberta; fps do editor."""
    out = {}
    for nome, (l, a) in {"celular_390x844": (390, 844), "desktop_1280x800": (1280, 800)}.items():
        pg, erros = abrir(b, "b_fala_pausas.mp4", larg=l, alt=a, mock=palavras_fala())
        ir_editor(pg, 5500)
        med = lambda: pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),pct_larg:Math.round(100*r.width/innerWidth),pct_alt:Math.round(100*r.height/innerHeight)}})()")
        fechada = med()
        abas(pg, "Legendas")
        aberta = med()
        folha = pg.evaluate("(()=>{const e=[...document.querySelectorAll('.sheet,[class*=sheet],#sh,#shx')].map(x=>x.closest('[class*=sheet],#sh')||x).find(x=>x.offsetHeight>80);return e?Math.round(100*e.getBoundingClientRect().height/innerHeight):null})()")
        pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(400)
        # fps e CPU durante 4 s de reprodução
        pg.evaluate("document.getElementById('v').currentTime=0"); pg.wait_for_timeout(400)
        limpar(pg); r0 = pg.evaluate("window.__m.raf"); t0 = time.time(); tocar(pg); pg.wait_for_timeout(4000)
        r1 = pg.evaluate("window.__m.raf"); nd = pg.evaluate("window.__m.draws.length"); dt = time.time() - t0
        pausar(pg)
        out[nome] = {"previa_fechada": fechada, "previa_com_folha_legendas": aberta, "folha_pct_altura": folha,
                     "fps_raf": round((r1 - r0) / dt, 1), "fps_desenho_canvas": round(nd / dt, 1),
                     "erros_console": relevantes(erros)[:6]}
        pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", f"layout_{l}.png"))
        pg.context.close()
    return out


def cen_arquivos(b):
    """Vídeo C (HEVC/MOV 4K) e D (10+ min, horizontal, mudo): abrir sem erro nem travar a aba."""
    out = {}
    for chave, arq, espera in [("hevc_mov_4k", "c_iphone_4k_hevc.mov", 4000), ("longo_mudo", "d_longo_horizontal_mudo.mp4", 6000)]:
        pg, erros = abrir(b, arq, mock=palavras_fala())
        t0 = time.time()
        msg = ""
        try:
            pg.wait_for_timeout(espera)
            msg = pg.evaluate("(()=>{const t=[...document.querySelectorAll('[role=status],[role=alert],.toast,#tt,#toast')].map(e=>e.textContent.trim()).filter(Boolean);return t.join(' | ')})()")
            pg.get_by_role("button", name="Editor", exact=True).click(timeout=4000); pg.wait_for_timeout(1500)
            miniatura = pg.evaluate("""(()=>{const c=document.getElementById('tl');if(!c)return null;const g=c.getContext('2d');const d=g.getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4*97)s.add((d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5));return s.size})()""")
            dur = contador(pg)[1]
            vivo = pg.evaluate("1+1") == 2
        except Exception as e:
            miniatura, dur, vivo, msg = None, None, False, "EXCECAO: " + str(e)[:120]
        out[chave] = {"abriu_no_editor": dur is not None, "duracao_s": dur, "aba_viva": vivo, "mensagem_na_tela": msg[:160],
                      "cores_distintas_na_timeline": miniatura, "tempo_s": round(time.time() - t0, 1),
                      "erros_console": relevantes(erros)[:6]}
        pg.context.close()
    out["hevc_mov_4k"]["nota"] = "Chromium do Playwright não decodifica HEVC; só vale em iPhone/Safari real."
    return out


def cen_console(b):
    """Erros de console ao carregar a tela inicial e percorrer as etapas."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala())
    ir_editor(pg, 5000)
    for n in ["Legendas", "Texto", "Efeitos", "Mais", "Editar"]:
        try: abas(pg, n)
        except Exception: pass
    pg.context.close()
    return {"erros": [list(e) for e in erros], "erros_exceto_rede_externa": relevantes(erros)}



def cen_revezamento(b, assistente=False):
    """Pausar no meio, retomar, tocar duas vezes: nunca dois vídeos com som e tempo sempre coerente."""
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe())
    if assistente: pelo_assistente(pg)
    else: ir_editor(pg, 3000)
    abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(2500)
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(400)
    est = lambda: pg.evaluate("""(()=>{const vs=[document.getElementById('v'),...window.__m.vids].filter((v,i,a)=>v&&a.indexOf(v)===i);
      return {ativos:vs.filter(v=>!v.paused).length,com_som:vs.filter(v=>!v.paused&&!v.muted).length,t:+document.getElementById('v').currentTime.toFixed(3),pausado:document.getElementById('v').paused}})()""")
    out = {"max_com_som_ao_mesmo_tempo": 0, "violacoes_de_som": 0}
    def amostra(n, passo=250):
        for _ in range(n):
            e = est(); out["max_com_som_ao_mesmo_tempo"] = max(out["max_com_som_ao_mesmo_tempo"], e["com_som"])
            if e["com_som"] > 1: out["violacoes_de_som"] += 1
            pg.wait_for_timeout(passo)
    pg.evaluate("document.getElementById('v').currentTime=0"); pg.wait_for_timeout(400)
    tocar(pg); amostra(14)                       # passa pelo 1º e pelo 2º corte
    pausar(pg); pg.wait_for_timeout(300)
    p1 = est(); pg.wait_for_timeout(600); p2 = est()
    out["pausado_apos_pausar"] = p1["pausado"] and p1["ativos"] == 0
    out["tempo_estavel_pausado"] = abs(p1["t"] - p2["t"]) < 0.01
    tocar(pg); pg.wait_for_timeout(600); r = est()
    out["retomou"] = (not r["pausado"]) and r["t"] > p2["t"]
    amostra(12)
    pausar(pg)
    out["segunda_passada"] = {}
    pg.evaluate("document.getElementById('v').currentTime=0"); pg.wait_for_timeout(400)
    pg.evaluate("window.__m.draws.length=0"); tocar(pg); pg.wait_for_timeout(11000)
    dr = pg.evaluate("window.__m.draws"); pausar(pg)
    saltos = sum(1 for i in range(1, len(dr)) if abs(dr[i][1] - dr[i - 1][1]) > 0.5)
    out["segunda_passada"] = {"emendas_detectadas": saltos, "tempo_final_s": dr[-1][1] if dr else None}
    out["erros_console"] = relevantes(erros)[:6]
    pg.context.close()
    return out


CEN = {"cortes": cen_cortes, "cortes_assistente": lambda b: cen_cortes(b, True), "sincronia": cen_sincronia, "legenda_caixa": cen_legenda_caixa,
       "revezamento": cen_revezamento, "revezamento_assistente": lambda b: cen_revezamento(b, True), "layout": cen_layout, "arquivos": cen_arquivos, "console": cen_console}

# Critérios de aceite: (cenário, caminho) → (operador, valor). Usados em --ci.
def checar(res, lim):
    falhas = []
    for chave, (op, val) in lim.items():
        cen, campo = chave.split(".", 1)
        v = res.get(cen, {})
        for p in campo.split("."):
            v = v.get(p) if isinstance(v, dict) else None
        if v is None: falhas.append(f"{chave}: sem medida"); continue
        if op == "<=" and not v <= val: falhas.append(f"{chave}: {v} > {val}")
        if op == ">=" and not v >= val: falhas.append(f"{chave}: {v} < {val}")
        if op == "==" and not v == val: falhas.append(f"{chave}: {v} != {val}")
    return falhas


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", action="store_true"); ap.add_argument("--ci", action="store_true")
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    os.makedirs(os.path.join(RAIZ, "tests", "saida"), exist_ok=True)
    srv = servidor()
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio=false"])
        for nome, fn in CEN.items():
            if a.only and nome != a.only: continue
            t0 = time.time()
            try: res[nome] = fn(b)
            except Exception as e: res[nome] = {"excecao": str(e)[:300]}
            print(f"[{nome}] {time.time()-t0:.0f}s", flush=True)
        b.close()
    saida = os.path.join(RAIZ, "tests", "linha-de-base.json" if a.base else "saida/ultima.json")
    json.dump(res, open(saida, "w"), ensure_ascii=False, indent=1)
    print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk not in ("detalhe",)} for k, v in res.items()}, ensure_ascii=False, indent=1)[:6000])
    if a.ci:
        lim = json.load(open(os.path.join(RAIZ, "tests", "limites.json")))
        f = checar(res, {k: tuple(v) for k, v in lim.items()})
        if f: print("FALHAS:\n" + "\n".join(f)); sys.exit(1)
        print("OK: todos os limites respeitados")

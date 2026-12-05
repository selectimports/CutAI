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


def abrir(b, video, larg=390, alt=844, mock=None, erros=None, qs="", extra_js=None):
    ctx = b.new_context(viewport={"width": larg, "height": alt}, has_touch=larg < 700, is_mobile=larg < 700,
                        device_scale_factor=2 if larg < 700 else 1)
    pg = ctx.new_page()
    erros = erros if erros is not None else []
    pg.on("pageerror", lambda e: erros.append(("pageerror", str(e))))
    pg.on("console", lambda m: erros.append((m.type, m.text)) if m.type == "error" else None)
    pg.on("response", lambda r: erros.append(("http", f"{r.status} {r.url}")) if r.status >= 400 else None)
    pg.on("requestfailed", lambda r: erros.append(("falha", r.url)))
    pg.add_init_script(INSTR)
    if extra_js: pg.add_init_script(extra_js)
    if mock is not None:
        corpo = json.dumps(mock)
        pg.route("**/api/transcribe*", lambda r: r.fulfill(status=200, content_type="application/json", body=corpo))
    pg.goto(URL + qs); pg.wait_for_timeout(700)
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
    """Caixa de seleção da legenda: seleciona pelo toque (pausado), depois TOCA o vídeo por dentro do bloco e amostra a cada
    quadro (rAF): tamanho da caixa, se piscou, se as alças (círculo visual de 20 px) ficam dentro da prévia, e o seletor."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[])
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(800)
    box = pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    pg.mouse.click(box[0] + box[2] / 2, box[1] + box[3] * .70); pg.wait_for_timeout(600)
    sel = pg.evaluate("(()=>{const e=document.getElementById('sbx');return !!e&&!e.hidden})()")
    pg.evaluate("document.getElementById('v').currentTime=0.6"); pg.wait_for_timeout(500)
    pg.evaluate("""window.__q=[];window.__qs=true;(function f(){if(!window.__qs)return;const e=document.getElementById('sbx'),m=document.getElementById('sbm'),s=document.getElementById('sw').getBoundingClientRect(),v=document.getElementById('v');
      const r=e.getBoundingClientRect(),hs=[...e.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]});
      window.__q.push({t:v.currentTime,hid:e.hidden,fd:e.classList.contains('fd'),x:r.x,y:r.y,w:e.offsetWidth,h:e.offsetHeight,mh:m.hidden,hs,pv:[s.x,s.y,s.right,s.bottom]});requestAnimationFrame(f)})()""")
    pg.evaluate("document.getElementById('pp').click()")
    pg.wait_for_function("document.getElementById('v').currentTime>=1.4", timeout=15000)
    pg.evaluate("window.__qs=false;document.getElementById('v').pause()")
    q = [x for x in pg.evaluate("window.__q") if 0.62 <= x["t"] <= 1.18]
    pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", "legenda_caixa.png"))
    pg.context.close()
    ws = [x["w"] for x in q]; hs_ = [x["h"] for x in q]
    fora = sum(1 for x in q for (cx, cy) in x["hs"] if cx - 10 < x["pv"][0] or cx + 10 > x["pv"][2] or cy - 10 < x["pv"][1] or cy + 10 > x["pv"][3])
    return {"selecionou_pelo_toque": sel, "amostras": len(q), "variacao_largura_px": round(max(ws) - min(ws), 1) if ws else None,
            "variacao_altura_px": round(max(hs_) - min(hs_), 1) if hs_ else None, "largura_px": ws[0] if ws else None,
            "quadros_sem_caixa": sum(1 for x in q if x["hid"] or x["fd"]), "quadros_com_seletor_oculto": sum(1 for x in q if x["mh"]),
            "alcas_fora_da_previa": fora, "tempos_sem_caixa": [round(x["t"],2) for x in q if x["hid"] or x["fd"]][:12], "erros_console": relevantes(erros)[:4]}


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
    tocar(pg); amostra(7)                        # passa por alguns cortes e pausa antes do fim do vídeo já cortado (~4 s)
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
    saltos = sum(1 for i in range(1, len(dr)) if abs(dr[i][1] - dr[i - 1][1]) > 0.5 and dr[i - 1][1] >= 1.0)  # ignora o salto de entrada no primeiro trecho (corte do começo)
    out["segunda_passada"] = {"emendas_detectadas": saltos, "tempo_final_s": dr[-1][1] if dr else None}
    out["erros_console"] = relevantes(erros)[:6]
    pg.context.close()
    return out


# Simula a regra de autoplay do Safari/iOS: um <video> só toca com som se foi iniciado por um toque do usuário;
# desmutar um vídeo que está tocando sem essa "bênção" o pausa. modo 1: qualquer elemento pode ser abençoado por um toque;
# modo 2: só o vídeo principal original (simula o desbloqueio do reserva falhando). Não prova o comportamento do aparelho real.
IOS_JS = r"""
(()=>{const P=HTMLMediaElement.prototype.play,md=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'muted');
HTMLMediaElement.prototype.play=function(){const at=window.__bless;
  if(at&&(window.__ios!==2||this.id==='v'&&!this.__nv))this.__bl=1;
  if(window.__ios&&!this.muted&&!this.__bl){window.__ios_neg=(window.__ios_neg||0)+1;return Promise.reject(new DOMException('blocked','NotAllowedError'))}
  return P.call(this)};
Object.defineProperty(HTMLMediaElement.prototype,'muted',{get(){return md.get.call(this)},set(v){
  if(window.__ios&&!v&&!this.__bl&&!this.paused){window.__ios_pau=(window.__ios_pau||0)+1;md.set.call(this,v);this.pause();return}
  md.set.call(this,v)},configurable:true});
window.__ios=1;
})();
"""


def cen_emenda_ios(b, modo=1):
    """Reproduz o assistente com cortes sob a regra de autoplay do iOS simulada e CPU 4x mais lenta. Mede a maior parada
    do vídeo visível (relógio sem avançar) e se a reprodução chegou ao fim. modo 2 força a falha do reserva (testa o guarda)."""
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=[], qs="?teste=1", extra_js=IOS_JS.replace("window.__ios=1;", f"window.__ios={modo};"))
    logs = []
    pg.on("console", lambda m: logs.append(m.text) if "[cutai:emenda]" in m.text else None)
    pelo_assistente(pg); ligar_som(pg); abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(500)
    dur = (contador(pg)[1] or 5)
    cdp = pg.context.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    pg.evaluate("document.getElementById('v').currentTime=0"); pg.wait_for_timeout(800)
    pg.evaluate("""window.__s=[];window.__si=setInterval(()=>{const v=document.getElementById('v');window.__s.push([performance.now(),v.currentTime,v.paused,v.seeking])},25)""")
    pg.evaluate("window.__bless=true;document.getElementById('pp').click();window.__bless=false")  # toque do usuário
    pg.wait_for_timeout(int((dur + 4) * 1000))
    amo = pg.evaluate("clearInterval(window.__si),window.__s")
    neg = pg.evaluate("[window.__ios_neg||0,window.__ios_pau||0]"); trocas = pg.evaluate("window.__xf||0")
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    # maior intervalo com o relógio parado enquanto o app deveria estar tocando (até a última amostra < fim)
    fim = max(x[1] for x in amo) if amo else 0
    par, ult, tp = 0.0, None, None
    for t_, ct, pa, se in amo:
        if ult is None or abs(ct - ult) > .004 or ct >= fim - .3: ult, tp = ct, t_
        par = max(par, t_ - tp)
    pg.context.close()
    return {"modo": modo, "duracao_s": dur, "maior_tempo_ate_o_fim_s": round(fim, 2), "parada_maxima_ms": round(par),
            "chegou_ao_fim": bool(fim >= (dur or 0) - 1.0 and fim > 3), "trocas_com_revezamento": trocas, "play_recusados": neg[0], "pausas_por_desmutar": neg[1],
            "quedas_para_o_caminho_antigo": sum(1 for l in logs if "queda" in l), "motivos": logs[:5]}


def _env10(wav):
    import wave, numpy as np
    w = wave.open(wav); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    h = int(w.getframerate() * .01); n = len(x) // h
    e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1))
    k = np.ones(3) / 3
    return np.convolve(e, k, mode="same")  # suavizado em 30 ms, passo de 10 ms


def _runs(m, h=.01, minimo=0.0):
    r, i = [], 0
    while i < len(m):
        if m[i]:
            j = i
            while j < len(m) and m[j]: j += 1
            if (j - i) * h >= minimo: r.append((i * h, j * h))
            i = j
        else: i += 1
    return r


def cen_cortes_fala(b):
    """Cortes só em silêncio real: usa o vídeo ORIGINAL do usuário (tests/media/original_real.mp4) se existir;
    senão a pseudo-fala (b). Transcrição mockada com tempos IMPRECISOS (adianta o começo e estica o fim),
    como o Whisper faz, para provar que o corte confia no sinal de áudio e não nos tempos da palavra."""
    import subprocess, tempfile, numpy as np, re
    real = os.path.join(MEDIA, "original_real.mp4")
    video = "original_real.mp4" if os.path.exists(real) else "b_fala_pausas.mp4"
    caminho = os.path.join(MEDIA, video)
    wav = os.path.join(tempfile.gettempdir(), "cutai_cf.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", caminho, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    e = _env10(wav); dur_a = len(e) * .01
    p95 = float(np.percentile(e, 95)); fala = e >= p95 * .25
    # palavras: trechos com voz separados por vales de 50 ms; tempos com ruído (semente fixa)
    rnd = random.Random(7); pal = []
    for k, (a, c) in enumerate(_runs(fala)):
        if c - a < .08: continue
        pal.append({"w": f"palavra{k}", "s": round(max(0, a - rnd.uniform(0, .1)), 3), "e": round(c + rnd.uniform(0, .15), 3)})
    mock = {"text": " ".join(x["w"] for x in pal), "words": pal}
    pg, erros = abrir(b, video, mock=mock, erros=[])
    pelo_assistente(pg); abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    n_ach = pg.evaluate("(()=>{const m=document.getElementById('crv');return m?m.querySelectorAll('input[type=checkbox]').length:-1})()")
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    S = json.loads(pg.evaluate("localStorage.getItem('cutai5')") or "{}")
    segs = sorted((x["a"], x["b"]) for x in S.get("segs", []))
    pg.context.close()
    # cortes = complemento dos trechos mantidos
    cortes, p = [], 0.0
    for a, c in segs:
        if a - p > .001: cortes.append((p, a))
        p = c
    if dur_a - p > .001: cortes.append((p, dur_a))
    # (a) borda de corte em energia baixa e a >= 60 ms da fala mais próxima
    idx = lambda t: min(len(e) - 1, max(0, int(round(t / .01))))
    viol_borda, dist_min = 0, []
    fi = np.where(fala)[0] * .01
    for a, c in cortes:
        for bd in (a, c):
            if bd <= .005 or bd >= dur_a - .005: continue
            d = float(np.min(np.abs(fi - bd))) if len(fi) else 9
            dist_min.append(round(d * 1000))
            if e[idx(bd)] >= p95 * .25 or d < .06: viol_borda += 1
    dentro = sum(1 for a, c in cortes if any(len(r) >= 2 for r in [list(g) for g in np.split(np.where(fala[idx(a) : idx(c)])[0], np.where(np.diff(np.where(fala[idx(a) : idx(c)])[0]) != 1)[0] + 1)] if len(r)))
    # (b) nenhum trecho de voz perde mais de 30 ms no começo/fim
    perdas = []
    for a, c in _runs(fala, minimo=.08):
        cob = sum(max(0, min(c, y) - max(a, x)) for x, y in segs)
        perdas.append(round(((c - a) - cob) * 1000))
    # (c) total cortado x silêncio do ffmpeg (descontando o respiro de 100 ms deixado de cada lado)
    sd = subprocess.run(["ffmpeg", "-i", wav, "-af", f"silencedetect=n={round(20*np.log10(max(float(np.percentile(e,10)),1e-5)))+12}dB:d=0.4", "-f", "null", "-"], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", sd)]; fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", sd)]
    ff = 0.0  # só informativo: o silencedetect do ffmpeg usa pico de amostra, não energia, e fragmenta pausas com ruído de fundo
    for i, a in enumerate(ini):
        c = fim[i] if i < len(fim) else dur_a
        ff += max(0, (c - a) - (0 if a < .02 else .1) - (0 if c >= dur_a - .06 else .1))
    esperado = 0.0  # referência independente: pausas >= 0,4 s abaixo do limiar relativo ao percentil 95, menos 100 ms de respiro por lado
    for a, c in _runs(~fala, minimo=.4):
        esperado += max(0, (c - a) - (0 if a < .02 else .1) - (0 if c >= dur_a - .06 else .1))
    cortado = sum(c - a for a, c in cortes)
    return {"video": video, "trechos_na_revisao": n_ach, "cortes_s": [[round(a, 2), round(c, 2)] for a, c in cortes],
            "total_cortado_s": round(cortado, 2), "silencio_esperado_s": round(esperado, 2), "silencedetect_ffmpeg_s": round(ff, 2),
            "cortado_a_mais_que_o_silencio_s": round(max(0, cortado - esperado), 2), "cortado_a_menos_que_o_silencio_s": round(max(0, esperado - cortado), 2),
            "bordas_fora_do_silencio": viol_borda, "cortes_com_fala_dentro": dentro,
            "distancia_da_fala_min_ms": min(dist_min) if dist_min else None,
            "maior_perda_de_voz_ms": max(perdas) if perdas else None, "erros_console": relevantes(erros)[:6]}



def cen_latencia(b):
    """Calibração de latência (Fase 2.3): abre o diálogo, o clarão pisca, salva 300 ms, recarrega e mantém; troca de saída de
    áudio (devicechange) pede novo ajuste. Verifica o encanamento, NÃO a percepção em fone Bluetooth real."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    ir_editor(pg, 3000); abas(pg, "Mais")
    pg.evaluate("document.getElementById('mlt').click()"); pg.wait_for_timeout(600)
    aberto = pg.evaluate("(()=>{const d=document.getElementById('latd');return !!d&&!d.hidden})()")
    pg.evaluate("window.__f=[];window.__fi=setInterval(()=>window.__f.push(getComputedStyle(document.getElementById('latf')).backgroundColor),16)")
    pg.wait_for_timeout(2600)
    cores = pg.evaluate("clearInterval(window.__fi),[...new Set(window.__f)]")
    pg.evaluate("(()=>{const i=document.getElementById('lati');i.value=300;i.dispatchEvent(new Event('input'))})()")
    pg.evaluate("document.querySelector('#latd [data-l=ok]').click()"); pg.wait_for_timeout(300)
    salvo = pg.evaluate("JSON.parse(localStorage.getItem('cutai.lat')||'null')")
    lat_antes = pg.evaluate("window.__cutaiT.lat()")
    pg.evaluate("navigator.mediaDevices.dispatchEvent(new Event('devicechange'))"); pg.wait_for_timeout(300)
    precisa = pg.evaluate("window.__cutaiT.need()")
    lat_trocada = pg.evaluate("window.__cutaiT.lat()")
    pg.reload(); pg.wait_for_timeout(1500)
    lat_depois = pg.evaluate("window.__cutaiT&&window.__cutaiT.lat()")
    pg.context.close()
    return {"dialogo_abriu": aberto, "cores_do_clarao": len(cores), "salvo_ms": salvo and salvo.get("ms"), "latencia_apos_salvar_s": round(lat_antes, 3),
            "pede_novo_ajuste_ao_trocar_saida": precisa, "latencia_apos_troca_s": round(lat_trocada, 3),
            "latencia_apos_recarregar_s": round(lat_depois, 3) if lat_depois is not None else None, "erros_console": relevantes(erros)[:4]}


def cen_tempo_unico(b):
    """Fase 3.1: depois de remover silêncios, régua = contador, clipes contíguos (sem vazios) e a faixa de vídeo sem buracos
    no desenho real do canvas da timeline (mede pixels, não só números)."""
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=[], qs="?teste=1")
    pelo_assistente(pg); abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(500)
    tl = pg.evaluate("window.__cutaiT.tl()")
    cont = pg.evaluate("document.getElementById('tm').textContent")
    ins = pg.evaluate("(()=>{const w=document.getElementById('tl').clientWidth;return w})()")
    maior = 0; amostras = 0
    for t_ in (0.0, 0.8, 1.6, 2.4, 3.2, 3.9):
        pg.evaluate(f"(()=>{{const o=window.__cutaiT.op({t_});const v=document.getElementById('v');v.currentTime=o}})()"); pg.wait_for_timeout(350)
        r = pg.evaluate("""(()=>{const c=document.getElementById('tl'),k=c.getContext('2d'),d=window.devicePixelRatio||1,w=c.width,y=Math.round(62*d);
          const px=k.getImageData(0,y,w,1).data,x0=Math.round(60*d),x1=w-Math.round(60*d);let first=-1,last=-1;
          for(let x=x0;x<x1;x++){if(px[x*4+3]>200){if(first<0)first=x;last=x}}
          let run=0,mx=0;for(let x=first;x<=last&&first>=0;x++){if(px[x*4+3]<20){run++;mx=Math.max(mx,run)}else run=0}
          return [mx/d,first>=0]})()""")
        if r[1]: amostras += 1; maior = max(maior, r[0])
    pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", "tempo_unico.png"))
    pg.context.close()
    vaz = max([abs(tl["clips"][i + 1][0] - tl["clips"][i][1]) for i in range(len(tl["clips"]) - 1)] or [0])
    return {"duracao_editada_s": round(tl["tot"], 2), "fim_da_regua_menos_contador_s": round(abs(tl["epEnd"] - tl["tot"]), 3),
            "contador": cont, "clipes": len(tl["clips"]), "maior_vazio_entre_clipes_s": round(vaz, 3),
            "maior_vazio_no_desenho_px": round(maior, 1), "amostras_com_clipe": amostras, "erros_console": relevantes(erros)[:4]}


def _pix_cores(pg, canvas, y, x0=60, x1=None):
    return pg.evaluate("""([id,y,x0,x1])=>{const c=document.getElementById(id),k=c.getContext('2d'),d=window.devicePixelRatio||1,w=c.width;
      const a=Math.round(x0*d),b=x1?Math.round(x1*d):w-Math.round(10*d),px=k.getImageData(a,Math.round(y*d),b-a,1).data,s=new Set();let am=0;
      for(let i=0;i<px.length;i+=4){if(px[i+3]<200)continue;s.add((px[i]>>4)+','+(px[i+1]>>4)+','+(px[i+2]>>4));if(px[i]>230&&px[i+1]>200&&px[i+2]<130)am++}
      return [s.size,am]}""", [canvas, y, x0, x1])


def cen_blocos_miniaturas(b, falha_miniatura=False):
    """Fase 3.2/3.4: rótulos dos blocos de legenda sem fragmentos (só palavras inteiras), blocos neutros e amarelo só no
    selecionado, miniaturas com imagem (e quadro de reserva quando o seek das miniaturas falha) e marcação dos cortes pendentes."""
    real = os.path.join(MEDIA, "original_real.mp4"); video = "original_real.mp4" if os.path.exists(real) else "b_fala_pausas.mp4"
    mock = palavras_fala()
    js = None
    if falha_miniatura:
        js = """(()=>{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
          Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return d.get.call(this)},set(v){if(this.id!=='v'&&!this.__main&&this.muted&&this.preload==='auto'&&!this.loop&&!this.closest)return;d.set.call(this,v)},configurable:true})})()"""
        js = """(()=>{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
          Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return d.get.call(this)},set(v){if(this.id!=='v'&&!this.parentNode&&!this.loop)return;d.set.call(this,v)},configurable:true})})()"""
    pg, erros = abrir(b, video, mock=mock if video == "b_fala_pausas.mp4" else mock, erros=[], qs="?teste=1", extra_js=js)
    pelo_assistente(pg); pg.wait_for_timeout(1500 if not falha_miniatura else 9500)
    pg.evaluate("window.__lb=[]")
    for t_ in (0.6, 1.5, 2.6, 3.8, 5.0, 6.2):
        pg.evaluate(f"document.getElementById('v').currentTime={t_}"); pg.wait_for_timeout(250)
    lb = pg.evaluate("window.__cutaiT.lb()")
    orfaos = 0
    for cheio, desenhado, _on in lb:
        if not desenhado or desenhado == cheio: continue
        base = desenhado[:-1] if desenhado.endswith("…") else desenhado
        if not (cheio.startswith(base) and (len(cheio) == len(base) or cheio[len(base)] == " ")): orfaos += 1
    nsel = pg.evaluate("document.getElementById('app').className")
    cores_sem, am_sem = _pix_cores(pg, "tk", 32)
    box = pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    pg.evaluate("document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(400)
    pg.mouse.click(box[0] + box[2] / 2, box[1] + box[3] * .70); pg.wait_for_timeout(500)
    _, am_sel = _pix_cores(pg, "tk", 32)
    pg.wait_for_timeout(4000 if not falha_miniatura else 0)
    th = pg.evaluate("window.__cutaiT.th()")
    cores_th, _ = _pix_cores(pg, "tl", 62)
    pg.evaluate("document.getElementById('v').pause()")
    pg.context.close()
    return {"video": video, "rotulos_amostrados": len(lb), "rotulos_com_fragmento": orfaos, "pixels_amarelos_sem_selecao": am_sem,
            "pixels_amarelos_com_selecao": am_sel, "miniaturas": th[0], "miniaturas_por_reserva": th[1],
            "cores_distintas_na_faixa_de_video": cores_th, "erros_console": relevantes(erros)[:4]}


def cen_ferramentas(b):
    """Fase 3.6: cada ferramenta de clipe (dividir, apagar, girar, espelhar, velocidade) mantém o tempo coerente
    (duração, régua = contador, sem vazios) e desfaz com UM único Desfazer; refazer reaplica."""
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=[], qs="?teste=1")
    ir_editor(pg, 3000)
    st = lambda: pg.evaluate("window.__cutaiT.st()")
    clk = lambda sel_: (pg.evaluate("(s)=>{const e=document.querySelector(s);if(e)e.click();return !!e}", sel_), pg.wait_for_timeout(350))[0]
    seek = lambda x: (pg.evaluate(f"document.getElementById('v').currentTime={x}"), pg.wait_for_timeout(300))
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    falhas, res = [], {}
    def coerente(s_):
        soma = sum((g["b"] - g["a"]) / (g.get("sp") or 1) + (g.get("hold") or 0) for g in s_["segs"])
        return abs(soma - s_["tot"]) < .01 and abs(s_["ep"] - s_["tot"]) < .01
    base = st(); res["inicio"] = {"trechos": len(base["segs"]), "duracao_s": round(base["tot"], 2)}
    if not coerente(base): falhas.append("estado inicial incoerente")
    # dividir
    seek(3.0); clk("#tsp"); s1 = st()
    ok = len(s1["segs"]) == 2 and abs(s1["tot"] - base["tot"]) < .02 and coerente(s1)
    clk("#un"); s2 = st(); ok_u = s2["segs"] == base["segs"]
    clk("#re"); s3 = st(); ok_r = len(s3["segs"]) == 2
    res["dividir"] = {"ok": ok, "um_desfazer_restaura": ok_u, "refazer_reaplica": ok_r}
    if not (ok and ok_u and ok_r): falhas.append("dividir")
    # apagar o 2º trecho
    pg.evaluate("window.__cutaiT.sel(1)"); a = st(); clk("#tdl"); s4 = st()
    ok = len(s4["segs"]) == 1 and s4["tot"] < a["tot"] - 1 and coerente(s4)
    clk("#un"); s5 = st(); ok_u = s5["segs"] == a["segs"]
    res["apagar"] = {"ok": ok, "um_desfazer_restaura": ok_u}
    if not (ok and ok_u): falhas.append("apagar")
    # girar, espelhar, velocidade no 1º trecho
    for nome, sels, campo in (("girar", ["#cx6"], "rot"), ("espelhar", ["#cx7"], "mir"), ("velocidade_2x", ['#cps [data-cv="2"]'], "sp")):
        pg.evaluate("window.__cutaiT.sel(0)"); pg.wait_for_timeout(200); antes = st()
        for s_ in sels: clk(s_)
        dep = st(); mudou = dep["segs"][0].get(campo) != antes["segs"][0].get(campo)
        coer = coerente(dep) and (campo != "sp" or dep["tot"] < antes["tot"] - .5)
        clk("#un"); rest = st(); ok_u = rest["segs"] == antes["segs"]
        res[nome] = {"mudou": mudou, "tempo_coerente": coer, "um_desfazer_restaura": ok_u}
        if not (mudou and coer and ok_u): falhas.append(nome)
    pg.context.close()
    res["falhas"] = falhas; res["erros_console"] = relevantes(erros)[:4]
    return res


def cen_coluna_ferramentas(b):
    """Fase 3.5: coluna de ferramentas com botões reais (DOM): nome acessível, alvo >= 44 px, rótulo >= 12 px, amarelo só no estado ativo."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    ir_editor(pg, 3000)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    info = pg.evaluate("""[...document.querySelectorAll('#tcol .tcb,#tcol2 .tcb')].map(b=>{const r=b.getBoundingClientRect(),s=b.querySelector('span'),cs=getComputedStyle(s);
      return {nome:b.getAttribute('aria-label'),rotulo:s.textContent,w:Math.round(r.width),h:Math.round(r.height),fonte:parseFloat(cs.fontSize),visivel:r.width>0&&r.height>0,cor:getComputedStyle(b).color}})""")
    pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", "coluna.png"))
    antes = pg.evaluate("document.querySelector('#tcol [data-k=mute]').getAttribute('aria-pressed')")
    pg.click("#tcol [data-k=mute]"); pg.wait_for_timeout(300)
    depois = pg.evaluate("document.querySelector('#tcol [data-k=mute]').getAttribute('aria-pressed')")
    cor_ativo = pg.evaluate("getComputedStyle(document.querySelector('#tcol [data-k=mute]')).color")
    pg.click("#tcol [data-k=mute]"); pg.wait_for_timeout(300)
    volta = pg.evaluate("document.querySelector('#tcol [data-k=mute]').getAttribute('aria-pressed')")
    pg.keyboard.press("Tab")
    pg.context.close()
    return {"botoes": len(info), "todos_visiveis": all(i["visivel"] for i in info), "menor_largura_px": min([i["w"] for i in info] or [0]),
            "menor_altura_px": min([i["h"] for i in info] or [0]), "menor_fonte_px": min([i["fonte"] for i in info] or [0]),
            "sem_nome_acessivel": sum(1 for i in info if not i["nome"]), "rotulos": [i["rotulo"] for i in info],
            "mudo_alterna": [antes, depois, volta], "cor_inativo": info[0]["cor"] if info else None, "cor_ativo": cor_ativo, "erros_console": relevantes(erros)[:4]}


def cen_legendas_ferramentas(b):
    """Fase 3.6: dividir, juntar, duplicar e apagar legenda; cada um desfaz com UM Desfazer e não mexe nos tempos das outras palavras.
    Também: 50 passos de Desfazer seguidos voltam ao estado certo."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    st = lambda: pg.evaluate("window.__cutaiT.st()")
    clk = lambda sel_: (pg.evaluate("(s)=>{const e=document.querySelector(s);if(e&&!e.disabled)e.click();return !!e}", sel_), pg.wait_for_timeout(350))[0]
    box = pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    def selecionar(tm):
        pg.evaluate(f"document.getElementById('v').currentTime={tm}"); pg.wait_for_timeout(500)
        pg.mouse.click(box[0] + box[2] / 2, box[1] + box[3] * .70); pg.wait_for_timeout(500)
    res, falhas = {}, []
    base = st(); res["inicio"] = {"blocos": base["blocks"], "palavras": base["words"]}
    # dividir (cursor dentro do bloco, depois da 1ª palavra)
    selecionar(0.82); clk("#cc1"); s1 = st()
    if s1["hi"] != base["hi"]: clk("#un")
    s2 = st()
    ok = s1["blocks"] == base["blocks"] + 1 and s1["wsig"] == base["wsig"]; ok_u = s2["blocks"] == base["blocks"] and s2["wsig"] == base["wsig"]
    res["dividir"] = {"ok": ok, "um_desfazer_restaura": ok_u, "blocos": [base["blocks"], s1["blocks"]], "wsig_igual": s1["wsig"] == base["wsig"], "hi": [base["hi"], s1["hi"]]}; (ok and ok_u) or falhas.append("dividir")
    # juntar (bloco selecionado com o seguinte)
    selecionar(0.95); h_ = st()["hi"]; clk("#cc2"); s3 = st()
    if s3["hi"] != h_: clk("#un")
    s4 = st()
    ok = s3["blocks"] == base["blocks"] - 1 and s3["wsig"] == base["wsig"]; ok_u = s4["blocks"] == base["blocks"]
    res["juntar"] = {"ok": ok, "um_desfazer_restaura": ok_u}; (ok and ok_u) or falhas.append("juntar")
    # duplicar (precisa de espaço depois; no vídeo de fala as pausas deixam espaço entre alguns blocos)
    antes = st(); dup_ok = False
    for tm in (3.5, 8.8, 13.9, 0.95):
        selecionar(tm); clk("#cc3"); s5 = st(); dup_ok = s5["words"] > antes["words"]
        if s5["hi"] != antes["hi"]: clk("#un")
        if dup_ok: break
    s6 = st()
    res["duplicar"] = {"ok": dup_ok or "sem_espaco", "um_desfazer_restaura": s6["wsig"] == antes["wsig"] and s6["blocks"] == antes["blocks"]}
    (res["duplicar"]["um_desfazer_restaura"]) or falhas.append("duplicar")
    # apagar legenda
    selecionar(0.95); clk("#cc5"); s7 = st()
    if s7["hi"] != antes["hi"]: clk("#un")
    s8 = st()
    ok = s7["words"] < antes["words"]; ok_u = s8["wsig"] == antes["wsig"]
    res["apagar_legenda"] = {"ok": ok, "um_desfazer_restaura": ok_u}; (ok and ok_u) or falhas.append("apagar_legenda")
    # com "Todas" ativo, dividir/juntar/duplicar ficam desabilitados
    selecionar(0.95); clk("#cc6"); pg.wait_for_timeout(400)
    dis = pg.evaluate("['cc1','cc2','cc3'].map(i=>document.getElementById(i).disabled)")
    res["todas_desabilita"] = dis; all(dis) or falhas.append("todas_desabilita")
    clk("#cc6")
    # 50 passos de desfazer
    pg.evaluate("window.__cutaiT.sel(0)"); pg.wait_for_timeout(200)
    marcos = []
    for i in range(55):
        clk("#cx7"); marcos.append(st()["segs"][0].get("mir"))
    h0 = st()
    for _ in range(50): pg.evaluate("document.getElementById('un').click()")
    pg.wait_for_timeout(500); h1 = st()
    res["desfazer_50"] = {"historico": h0["hl"], "posicao_apos_50": h1["hi"], "voltou_ao_estado_do_passo_5": h1["segs"][0].get("mir") == marcos[4]}
    res["desfazer_50"]["voltou_ao_estado_do_passo_5"] or falhas.append("desfazer_50")
    pg.context.close()
    res["falhas"] = falhas; res["erros_console"] = relevantes(erros)[:4]
    return res


def cen_guias(b):
    """Fase 4.3: arrastar a legenda encaixa no centro até 6 px (e só até 6 px), vibra no encaixe, mostra a guia só durante o arraste
    e a esconde ao soltar. Mede o erro do centro da caixa em relação ao centro da prévia, em pixels."""
    js = "window.__vib=0;navigator.vibrate=function(){window.__vib++;return true}"
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1", extra_js=js)
    pelo_assistente(pg)
    box = pg.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    pg.evaluate("document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(500)
    pg.mouse.click(box[0] + box[2] / 2, box[1] + box[3] * .70); pg.wait_for_timeout(600)
    pg.evaluate("window.__cutaiT.set(50,70,12)"); pg.wait_for_timeout(500)  # fonte menor: a caixa cabe na prévia e pode andar
    cen_prev = box[0] + box[2] / 2
    rd = lambda: pg.evaluate("(()=>{const r=document.getElementById('sbx').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()")
    res = {"casos": []}
    for off in (0, 3, 4, 8, 12):
        # leva a caixa para longe do centro, solta, e então arrasta até a posição-alvo
        pg.evaluate("window.__cutaiT.set(59,70,null)"); pg.wait_for_timeout(300)  # afasta a âncora ~20 px do centro
        c1 = rd(); pg.evaluate("window.__vib=0")
        alvo = cen_prev + off; pg.mouse.move(c1[0], c1[1]); pg.mouse.down()
        pg.mouse.move(c1[0] + (alvo - c1[0]) * .6, c1[1], steps=5); pg.mouse.move(alvo, c1[1], steps=4); pg.wait_for_timeout(150)
        guia_on = pg.evaluate("(()=>{const g=document.getElementById('gd');return !!g&&g.classList.contains('on')&&getComputedStyle(g.querySelector('.gv')).display!=='none'})()")
        c2 = rd(); vib = pg.evaluate("window.__vib")
        pg.mouse.up(); pg.wait_for_timeout(350)
        guia_off = pg.evaluate("(()=>{const g=document.getElementById('gd');return !g||!g.classList.contains('on')})()")
        res["casos"].append({"deslocamento_px": off, "erro_do_centro_px": round(abs(c2[0] - cen_prev), 2), "guia_visivel_no_arraste": guia_on, "vibrou": vib, "guia_some_ao_soltar": guia_off})
    enc = [c for c in res["casos"] if c["deslocamento_px"] <= 4]; nao = [c for c in res["casos"] if c["deslocamento_px"] >= 8]
    res["maior_erro_quando_deve_encaixar_px"] = max(c["erro_do_centro_px"] for c in enc)
    res["menor_erro_quando_nao_deve_encaixar_px"] = min(c["erro_do_centro_px"] for c in nao)
    res["guia_aparece_em_todos_os_encaixes"] = all(c["guia_visivel_no_arraste"] for c in enc)
    res["guia_some_sempre"] = all(c["guia_some_ao_soltar"] for c in res["casos"])
    res["vibra_ao_encaixar"] = all(c["vibrou"] >= 1 for c in enc)
    pg.context.close(); res["erros_console"] = relevantes(erros)[:4]
    return res


def cen_erros_transcricao(b):
    """Fase 4.5: cada falha da transcrição (sem internet, serviço fora, sem chave, áudio grande) mostra uma frase clara em português,
    sem jargão técnico, oferece 'Tentar de novo' e deixa o app utilizável."""
    casos = {"sem_internet": ("abort", None), "servico_fora_500": (500, {"error": "x"}), "sem_chave_401": (401, {"error": "sem_chave"}), "audio_grande_413": (413, {"error": "grande"})}
    esperado = {"sem_internet": "sem conexão", "servico_fora_500": "instável", "sem_chave_401": "indisponível", "audio_grande_413": "grande demais"}
    jargao = ["secret", "GROQ", "Cloudflare", "Workers", "repositório", "api/transcribe", "o serviço respondeu"]
    res = {"casos": {}}
    for nome, (modo, corpo) in casos.items():
        pg, erros = abrir(b, "b_fala_pausas.mp4", erros=[])
        ir_editor(pg, 3000); abas(pg, "Legendas")
        def fabrica(modo, corpo):
            def rota(route, request=None):
                if modo == "abort": return route.abort()
                route.fulfill(status=modo, content_type="application/json", body=json.dumps(corpo))
            return rota
        pg.route("**/api/transcribe*", fabrica(modo, corpo))
        pg.evaluate("document.getElementById('gen').click()"); pg.wait_for_timeout(9000)
        msg = pg.evaluate("document.getElementById('gm').textContent")
        retry = pg.evaluate("(()=>{const e=document.getElementById('gre');return !!e&&!e.hidden})()")
        reabilitado = pg.evaluate("!document.getElementById('gen').disabled")
        res["casos"][nome] = {"mensagem": msg, "tem_tentar_de_novo": retry, "botao_liberado": reabilitado,
                              "mensagem_esperada": esperado[nome] in msg.lower(), "tem_jargao": any(j.lower() in msg.lower() for j in jargao)}
        pg.context.close()
    cs = res["casos"].values()
    res["todas_claras"] = all(c["mensagem_esperada"] for c in cs); res["nenhum_jargao"] = not any(c["tem_jargao"] for c in cs)
    res["todas_com_retry"] = all(c["tem_tentar_de_novo"] and c["botao_liberado"] for c in cs)
    return res


def cen_exportacao(b):
    """Fase 7.1: exporta de verdade (vídeo já cortado), com Wake Lock, e testa ir ao segundo plano no meio (pausa e retoma).
    Confere com ffprobe: duração = a editada, tem áudio e vídeo. Não prova iPhone/Safari."""
    import subprocess, tempfile
    js = "window.__wlq=0;if(navigator.wakeLock){const o=navigator.wakeLock.request.bind(navigator.wakeLock);navigator.wakeLock.request=function(t){window.__wlq++;return o(t).catch(()=>({release(){}}))}}else{navigator.wakeLock={request(){window.__wlq++;return Promise.resolve({release(){}})}}}"
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=[], qs="?teste=1", extra_js=js)
    pelo_assistente(pg); abas(pg, "Editar")
    pg.click("#btr"); pg.wait_for_timeout(3000)
    pg.get_by_role("button", name="Cortar", exact=False).last.click(); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    tot = pg.evaluate("window.__cutaiT.st().tot")
    pg.evaluate("document.getElementById('ex').click()"); pg.wait_for_timeout(600)
    estados = []
    with pg.expect_download(timeout=90000) as dl:
        pg.evaluate("document.getElementById('xgo').click()"); pg.wait_for_timeout(1500)
        estados.append(pg.evaluate("window.__cutaiT.ex()"))
        pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500)
        estados.append(pg.evaluate("window.__cutaiT.ex()")); pg.wait_for_timeout(1500)
        pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500)
        estados.append(pg.evaluate("window.__cutaiT.ex()"))
    arq = os.path.join(tempfile.gettempdir(), "cutai_export" + os.path.splitext(dl.value.suggested_filename)[1]); dl.value.save_as(arq)
    pg.wait_for_timeout(500)
    wl = pg.evaluate("[window.__wlq||0,window.__wl||0,window.__wlr||0]")
    pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", arq], capture_output=True, text=True)
    info = json.loads(pr.stdout or "{}"); dur = float(info.get("format", {}).get("duration", 0) or 0); tipos = [s_["codec_type"] for s_ in info.get("streams", [])]
    pg.context.close()
    return {"duracao_editada_s": round(tot, 2), "duracao_exportada_s": round(dur, 2), "diferenca_s": round(abs(dur - tot), 2), "tem_video": "video" in tipos, "tem_audio": "audio" in tipos,
            "estados_do_gravador": estados, "wake_lock_pedidos": wl[0], "wake_lock_liberado": wl[2] >= 1, "arquivo": os.path.basename(arq), "erros_console": relevantes(erros)[:4]}


def cen_offline(b):
    """Fase 7.4: depois da primeira visita, o app abre sem internet (service worker) com o visual completo e sem erro no console."""
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = ctx.new_page(); erros = []
    pg.on("pageerror", lambda e: erros.append(("pageerror", str(e))))
    pg.goto(URL); pg.wait_for_timeout(1500)
    pronto = pg.evaluate("navigator.serviceWorker?navigator.serviceWorker.ready.then(()=>true).catch(()=>false):false")
    pg.reload(); pg.wait_for_timeout(1500)
    controlado = pg.evaluate("!!navigator.serviceWorker.controller")
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(2500)
    abriu = pg.evaluate("!!document.getElementById('fi')&&document.body.innerText.length>20")
    cor = pg.evaluate("getComputedStyle(document.body).backgroundColor")
    css_ok = pg.evaluate("[...document.styleSheets].some(s=>{try{return s.cssRules.length>50}catch(e){return false}})")
    titulo = pg.title()
    ctx.close()
    return {"service_worker_pronto": pronto, "pagina_controlada": controlado, "abre_offline": abriu, "css_aplicado": css_ok, "fundo": cor, "titulo": titulo, "erros_de_pagina": [e for e in erros if e[0] == "pageerror"]}


CONTRASTE_JS = r"""
(()=>{
 const pr=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return [p[0],p[1],p[2],p.length>3?p[3]:1]};
 const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const over=(fg,bg)=>[fg[0]*fg[3]+bg[0]*(1-fg[3]),fg[1]*fg[3]+bg[1]*(1-fg[3]),fg[2]*fg[3]+bg[2]*(1-fg[3]),1];
 const fundo=el=>{let pilha=[];for(let e=el;e;e=e.parentElement){const c=pr(getComputedStyle(e).backgroundColor);if(c&&c[3]>0){pilha.push(c);if(c[3]>=.99)break}}
   let base=[14,14,16,1];for(let i=pilha.length-1;i>=0;i--)base=over(pilha[i],base);return base};
 const falhas=[],vistos=new Set();let total=0;
 for(const el of document.body.querySelectorAll('*')){
   if(!el.childNodes.length)continue;
   const tem=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);if(!tem)continue;
   if(el.closest(':disabled'))continue;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)continue;
   const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||parseFloat(cs.opacity)<.05)continue;
   let oc=false;for(let e=el;e;e=e.parentElement){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||e.hidden){oc=true;break}}if(oc)continue;
   if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
   const bg=fundo(el),fg0=pr(cs.color);if(!fg0)continue;const fg=over([fg0[0],fg0[1],fg0[2],fg0[3]*(parseFloat(cs.opacity)||1)],bg);
   const L1=lum(fg),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);total++;
   const grande=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&parseInt(cs.fontWeight)>=700);
   if(ratio<(grande?3:4.5)){const k=(el.id||el.className||el.tagName)+'|'+el.textContent.trim().slice(0,24);if(vistos.has(k))continue;vistos.add(k);falhas.push({el:(el.id?'#'+el.id:el.tagName.toLowerCase()+(typeof el.className==='string'&&el.className?'.'+el.className.split(' ')[0]:'')),texto:el.textContent.trim().slice(0,28),razao:Math.round(ratio*100)/100,fonte:cs.fontSize})}
 }
 falhas.sort((a,b)=>a.razao-b.razao);return {total,falhas};
})()
"""


def cen_contraste(b):
    """Fase 5.6: contraste WCAG AA (4,5:1 texto normal, 3:1 grande) medido por script em home, editor, folha Legendas e menu Mais."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[])
    res = {"estados": {}}
    ir_editor(pg, 3000); pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()")
    res["estados"]["editor"] = pg.evaluate(CONTRASTE_JS)
    abas(pg, "Legendas"); pg.wait_for_timeout(600); res["estados"]["folha_legendas"] = pg.evaluate(CONTRASTE_JS)
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(500); abas(pg, "Mais"); pg.wait_for_timeout(600); res["estados"]["menu_mais"] = pg.evaluate(CONTRASTE_JS)
    pg.context.close()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2); p2 = ctx.new_page(); p2.goto(URL); p2.wait_for_timeout(1500)
    res["estados"]["inicio"] = p2.evaluate(CONTRASTE_JS); ctx.close()
    res["total_de_falhas"] = sum(len(v["falhas"]) for v in res["estados"].values())
    res["menor_razao"] = min([f["razao"] for v in res["estados"].values() for f in v["falhas"]] or [21])
    return res


def cen_folhas(b):
    """Fase 5.1/5.2: folha <= 40% da altura, botão de fechar com texto 'Concluir', abas da folha Legendas com sinal de rolagem
    (degradê) e todas alcançáveis rolando."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[])
    ir_editor(pg, 3000); pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); abas(pg, "Legendas"); pg.wait_for_timeout(900)
    r = pg.evaluate("""(()=>{const pn=document.getElementById('pn').getBoundingClientRect(),c=document.getElementById('csub'),x=document.getElementById('shx'),
      bs=[...c.querySelectorAll('button')],ini=c.classList.contains('ini'),mask=getComputedStyle(c).maskImage||getComputedStyle(c).webkitMaskImage;
      const cortadas0=bs.filter(b=>{const q=b.getBoundingClientRect(),w=c.getBoundingClientRect();return q.right>w.right+1}).length;
      c.scrollLeft=c.scrollWidth;return new Promise(res=>setTimeout(()=>{const w=c.getBoundingClientRect();
        res({folha_pct_altura:Math.round(pn.height/innerHeight*100),texto_fechar:x.textContent.trim(),abas:bs.length,rolavel:c.scrollWidth>c.clientWidth+2,degrade_no_inicio:!ini&&mask!=='none',
        abas_fora_antes_de_rolar:cortadas0,abas_cortadas_ao_fim:bs.filter(b=>{const q=b.getBoundingClientRect();return q.right>w.right+1||q.left<w.left-1&&c.scrollLeft===0}).length,degrade_some_no_fim:c.classList.contains('ini')})},400))})()""")
    pg.context.close(); r["erros_console"] = relevantes(erros)[:3]
    return r


def cen_assistente_etapas(b):
    """Fase 6: barra de etapas com nome visível em todas as abas a 390 px, só uma etapa atual (aria-current), nenhum aria-pressed solto;
    tela de Resultado com o vídeo final (duração editada), 'cortou 0' dito com clareza e ações fixas na base."""
    pg, erros = abrir(b, "a_bipe_flash.mp4", mock=palavras_bipe(), erros=[])
    pg.wait_for_timeout(3500)
    pg.get_by_role("button", name="Continuar", exact=True).first.click(); pg.wait_for_timeout(3500)
    pg.evaluate("document.getElementById('wzx1')&&document.getElementById('wzx1').click()"); pg.wait_for_timeout(400)
    pg.locator("button:visible", has_text="Processar").last.click(); pg.wait_for_timeout(12000)
    pg.get_by_role("button", name="Continuar", exact=True).first.click(); pg.wait_for_timeout(4000)
    r = pg.evaluate("""(()=>{const nav=document.getElementById('wzs'),nr=nav.getBoundingClientRect(),bs=[...nav.querySelectorAll('.wzst')];
      const ex=document.getElementById('wzex').getBoundingClientRect(),ed=document.getElementById('wzed').getBoundingClientRect(),vt=document.getElementById('wzv').getBoundingClientRect();
      return {etapas:bs.length,nomes:bs.map(b=>b.querySelector('em').textContent),cortadas:bs.filter(b=>{const q=b.getBoundingClientRect();return q.right>nr.right+1||q.left<nr.left-1||b.querySelector('em').scrollWidth>b.querySelector('em').clientWidth+1}).length,
       com_aria_pressed:bs.filter(b=>b.hasAttribute('aria-pressed')).length,atuais:bs.filter(b=>b.getAttribute('aria-current')==='step').length,
       menor_fonte_px:Math.min(...bs.map(b=>parseFloat(getComputedStyle(b.querySelector('em')).fontSize))),
       texto:document.getElementById('wz').innerText,acoes_acima_do_voltar:ex.bottom<=vt.top+1&&ed.bottom<=vt.top+1,distancia_acoes_ao_voltar_px:Math.round(vt.top-Math.max(ex.bottom,ed.bottom))}})()""")
    pg.screenshot(path=os.path.join(RAIZ, "tests", "saida", "assistente_resultado.png"))
    pg.context.close(); r["erros_console"] = relevantes(erros)[:3]
    r["mostra_duracao_final"] = "FINAL" in r["texto"].upper(); del r["texto"]
    return r


def cen_recuperacao(b):
    """Fase 7.3: se a sessão anterior não fechou direito (aba morta pelo sistema), o início oferece 'Recuperamos seu projeto'."""
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = ctx.new_page(); erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.set_input_files("#fi", os.path.join(MEDIA, "b_fala_pausas.mp4")); pg.wait_for_timeout(3500)
    pg.evaluate("document.getElementById('wzcl')&&document.getElementById('wzcl').click()"); pg.wait_for_timeout(500)
    salvo = pg.evaluate("!!localStorage.getItem('cutai5')")
    pg.evaluate("localStorage.setItem('cutai.sessao','1')")      # a sessão 'morre' sem pagehide
    p2 = ctx.new_page(); p2.on("pageerror", lambda e: erros.append(str(e))); p2.goto(URL); p2.wait_for_timeout(2500)
    r = p2.evaluate("(()=>{const b=document.getElementById('rsm');return {visivel:!!b&&!b.hidden,texto:b?b.textContent.trim():null}})()")
    ctx.close()
    return {"projeto_salvo": salvo, "botao_visivel": r["visivel"], "texto": r["texto"], "diz_recuperamos": "Recuperamos" in (r["texto"] or ""), "erros_de_pagina": erros}


def cen_legenda_cor_dinamica(b):
    """Fase D (regressão): no modo dinâmico, trocar a cor do Texto e do Destaque tem de mudar os pixels da prévia."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(800)
    pg.evaluate("window.__cutaiT.dyn('essi')"); pg.wait_for_timeout(500)
    cont = "(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let ci=0,am=0;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(b>200&&g>200&&r<140)ci++;if(r>230&&g>190&&b<110)am++}return {ciano:ci,amarelo:am}})()"
    antes = pg.evaluate(cont)
    pg.evaluate("window.__cutaiT.col('ac','#35d0ff');window.__cutaiT.col('tc','#7ee8ff')"); pg.wait_for_timeout(500)
    depois = pg.evaluate(cont)
    pg.evaluate("window.__cutaiT.col('ac','#ffe14a');window.__cutaiT.col('tc','#ffffff')"); pg.wait_for_timeout(500)
    volta = pg.evaluate(cont)
    return {"antes": antes, "depois": depois, "volta": volta, "mudou": depois["ciano"] > antes["ciano"] + 200, "amarelo_apos_trocar_de_volta": volta["amarelo"] > 200, "erros": erros}

def cen_app_unico(b):
    """Fase 0 (parcial): do editor, 'Assistente' reabre o assistente; voltar ao editor preserva o estado (hash do JSON)."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.wait_for_timeout(1500)
    est = "JSON.stringify(window.__cutaiT.st())"
    antes = pg.evaluate(est)
    ed_visivel = pg.evaluate("!document.getElementById('wz').hidden")
    diag = pg.evaluate("(()=>{const e=document.getElementById('asb'),r=e.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.x,r.y,r.width,r.height,p&&(p.id||p.className||p.tagName),getComputedStyle(e).display]})()")
    if diag[2] < 10: return {"diag": diag}
    pg.click("#asb", timeout=5000); pg.wait_for_timeout(800)
    wz_aberto = pg.evaluate("!document.getElementById('wz').hidden")
    rota = pg.evaluate("location.hash")
    durante = pg.evaluate(est)
    pg.go_back(); pg.wait_for_timeout(800)
    voltou = pg.evaluate("document.getElementById('wz').hidden")
    depois = pg.evaluate(est)
    return {"assistente_aberto": wz_aberto, "rota": rota, "estado_igual_durante": antes == durante, "voltou_ao_editor": voltou, "estado_igual_depois": antes == depois, "wz_visivel_antes": ed_visivel, "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_rota_projetos(b):
    """Fase 0: #/projetos existe; Voltar do navegador fecha a lista; F5 em #/projetos reabre a lista."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(1000)
    ed = pg.evaluate("location.hash")
    pg.click("#hm"); pg.wait_for_timeout(600)
    r1 = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    pg.go_back(); pg.wait_for_timeout(600)
    r2 = pg.evaluate("[location.hash, document.getElementById('db').hidden]")
    pg.evaluate("history.pushState(null,'','#/projetos')"); pg.reload(); pg.wait_for_timeout(2500)
    r3 = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    return {"rota_editor": ed, "abre_projetos": r1, "voltar_fecha": r2, "f5_restaura": r3, "ok": r1 == ["#/projetos", True] and r2 == ["#/editor", True] and r3 == ["#/projetos", True]}

def cen_nav_e_reprocessar(b):
    """Fase 0: navegação inferior em Projetos (4 alvos >=44px), chip de etapa e aviso Manter/Reaplicar."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(1000)
    est = "JSON.stringify(window.__cutaiT.st().segs)"
    pg.click("#hm"); pg.wait_for_timeout(500)
    nav = pg.evaluate("[...document.querySelectorAll('#bn button')].map(e=>[e.textContent,Math.round(e.getBoundingClientRect().height),Math.round(e.getBoundingClientRect().width)])")
    visivel = pg.evaluate("(()=>{const r=document.getElementById('bn').getBoundingClientRect();return Math.round(r.bottom)==innerHeight})()")
    pg.click("#bna"); pg.wait_for_timeout(700)
    wz = pg.evaluate("[!document.getElementById('wz').hidden, document.getElementById('db').hidden, location.hash]")
    r = {"nav": nav, "colada_no_rodape": visivel, "assistente_via_nav": wz}
    original = pg.evaluate(est)
    pg.evaluate("window.CutAIWz.abrir(3)"); pg.wait_for_timeout(500)
    pg.evaluate("window.__cutaiT.mut()"); editado = pg.evaluate(est)
    sem_aviso = pg.evaluate("!document.getElementById('rpd').open")
    pg.click("#wzgo"); pg.wait_for_timeout(500)
    r["aviso_aberto"] = pg.evaluate("document.getElementById('rpd').open")
    pg.click("#rpk"); pg.wait_for_timeout(600)
    r["manter"] = {"estado_preservado": pg.evaluate(est) == editado, "voltou_ao_editor": pg.evaluate("document.getElementById('wz').hidden")}
    pg.evaluate("window.CutAIWz.abrir(3)"); pg.wait_for_timeout(500); pg.click("#wzgo"); pg.wait_for_timeout(400); pg.click("#rpr"); pg.wait_for_timeout(1500)
    pg.wait_for_timeout(9000)
    depois = pg.evaluate(est)
    r["reaplicar_refez_cortes"] = depois == original

    r["nav_ok"] = len(nav) == 4 and all(x[1] >= 44 and x[2] >= 44 for x in nav)
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_cores_fonte(b):
    """Dívidas 1/2: auditoria de cada controle de Cores e fonte/Ajustes × modo (dinâmico e clássico): mudou o pixel da prévia?"""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(900)
    pg.evaluate("""(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
      window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
      window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()""")
    mud = {}
    def medir(nome, modo, acao, volta=None):
        pg.evaluate("window.__mark()")
        pg.evaluate(acao); pg.wait_for_timeout(450)
        n = pg.evaluate("window.__cmp()")
        if volta: pg.evaluate(volta); pg.wait_for_timeout(300)
        mud[f"{nome}|{modo}"] = n
    TEMPOS = (0.35, 0.95, 1.6, 2.4, 3.2, 4.1)
    def medir_max(nome, modo, acao, volta=None, tempos=TEMPOS):
        mx = 0
        for tt in tempos:
            pg.evaluate(f"document.getElementById('v').currentTime={tt}"); pg.wait_for_timeout(420)
            medir("_t", modo, acao, volta); mx = max(mx, mud.pop("_t|" + modo))
        mud[f"{nome}|{modo}"] = mx
        pg.evaluate("document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(420)
    for modo in ("dinamico", "classico"):
        pg.evaluate(f"window.__cutaiT.mode({'true' if modo=='dinamico' else 'false'})"); pg.wait_for_timeout(500)
        if modo == "dinamico": oculto_dyn = pg.evaluate("(()=>{const e=document.querySelector('[data-k=per]');return !!(e&&e.closest('.r')&&e.closest('.r').hidden)})()")
        pg.evaluate("window.__cutaiT.dyn && 0")
        medir("ruido", modo, "0")
        mx = 0
        for tt in (0.35, 0.95, 1.6, 2.4):
            pg.evaluate(f"document.getElementById('v').currentTime={tt}"); pg.wait_for_timeout(450)
            medir("tc_t", modo, "[...document.querySelectorAll('[data-c=tc]')].filter(b=>b.dataset.v.toLowerCase()!=='#ffffff')[1].click()", "window.__cutaiT.col('tc','#ffffff')")
            mx = max(mx, mud.pop("tc_t|" + modo))
        mud["tc_swatch|" + modo] = mx
        pg.evaluate("document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(450)
        medir("ac_swatch", modo, "[...document.querySelectorAll('[data-c=ac]')].filter(b=>!['#ffe14a','#ffd84d'].includes(b.dataset.v.toLowerCase()))[0].click()", "window.__cutaiT.col('ac','#ffe14a')")
        if modo == "dinamico":
            pg.evaluate("window.__cutaiT.col('ac','#00ffff')"); pg.wait_for_timeout(300)
            medir("ac_igual_ao_padrao", modo, "window.__cutaiT.col('ac','#ffd84d')", "0")
        for k in ("font",):
            js = f"""(()=>{{const e=document.querySelector('[data-k={k}]');if(!e)return;e.dataset.old=e.value;const fam=('{k}'==='font')?'DejaVu Serif':'DejaVu Sans Mono';e.add(new Option(fam,fam));e.value=fam;e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"""
            volta = f"""(()=>{{const e=document.querySelector('[data-k={k}]');e.value=e.dataset.old;e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"""
            medir(k, modo, js, volta)
            pg.wait_for_timeout(600)
        for k in ("ls", "lhm", "sw", "sh", "cy", "cx", "per", "size", "so", "op", "gl"):
            alvo = "mx" if k in ("sw", "lhm") else "(+e.value>(mx+mn)/2)?mn:mx"
            js = f"""(()=>{{const e=document.querySelector('[data-k={k}]');if(!e)return;e.dataset.old=e.value;const mx=+e.max,mn=+e.min;e.value={alvo};e.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"""
            volta = f"""(()=>{{const e=document.querySelector('[data-k={k}]');if(e){{e.value=e.dataset.old;e.dispatchEvent(new Event('input',{{bubbles:true}}))}}}})()"""
            (medir_max if k == "lhm" else medir)(k, modo, js, volta)
        if modo == "dinamico":
            pg.evaluate("window.__cutaiT.dyn('glws')"); pg.wait_for_timeout(500)
            js2 = "(()=>{const e=document.querySelector('[data-k=f2]');e.dataset.old=e.value;e.add(new Option('DejaVu Sans Mono','DejaVu Sans Mono'));e.value='DejaVu Sans Mono';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()"
            pg.evaluate("document.getElementById('v').currentTime=1.6"); pg.wait_for_timeout(500)
            medir_max("f2_estilo_serifado", modo, "window.__cutaiT.col('f2','DejaVu Sans Mono')", "window.__cutaiT.col('f2','Playfair Display')", tuple(0.3*i for i in range(1, 17)))
            pg.evaluate("window.__cutaiT.dyn('essi')"); pg.evaluate("document.getElementById('v').currentTime=0.95"); pg.wait_for_timeout(500)
        js = "(()=>{const e=document.querySelector('[data-k=up]');if(!e)return;e.checked=!e.checked;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()"
        medir("up", modo, js, js)
        if modo == "classico":
            pg.evaluate("window.__cutaiT.sty('accent')"); pg.wait_for_timeout(400)
            js2 = "(()=>{const e=document.querySelector('[data-k=f2]');e.dataset.old=e.value;e.add(new Option('DejaVu Sans Mono','DejaVu Sans Mono'));e.value='DejaVu Sans Mono';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()"
            medir_max("f2_estilo_accent", modo, "window.__cutaiT.col('f2','DejaVu Sans Mono')", "window.__cutaiT.col('f2','Playfair Display')", tuple(0.3*i for i in range(1, 17)))
    oculto = oculto_dyn
    sem_efeito = sorted(k for k, v in mud.items() if k.split("|")[0] != "ruido" and v < 40 and not (k == "per|dinamico" and oculto))
    return {"mudou_px": mud, "sem_efeito": sem_efeito, "n_sem_efeito": len(sem_efeito), "per_oculto_no_dinamico": oculto, "ruido_zero": mud.get("ruido|dinamico") == 0 and mud.get("ruido|classico") == 0,
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_aviso_legenda(b):
    """Dívidas 3 e 5: editar o TEXTO da legenda também dispara Manter/Reaplicar; #chg removido e 'Trocar vídeo' abre o seletor."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(800)
    pg.evaluate("window.CutAIWz.abrir(3)"); pg.wait_for_timeout(500)
    antes = pg.evaluate("document.getElementById('rpd').open")
    pg.evaluate("window.__cutaiT.mutTx()")
    pg.click("#wzgo"); pg.wait_for_timeout(500)
    aviso = pg.evaluate("document.getElementById('rpd').open")
    pg.click("#rpk"); pg.wait_for_timeout(400)
    chg = pg.evaluate("document.getElementById('chg') === null")
    n = pg.evaluate("(()=>{let n=0;const f=document.getElementById('fi');f.addEventListener('click',e=>{n++;e.preventDefault()},true);document.getElementById('mtr').click();return n})()")
    return {"aviso_antes_de_editar": antes, "aviso_apos_editar_texto": aviso, "chg_removido": chg, "trocar_video_abre_seletor": n == 1,
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

CEN = {"aviso_legenda": cen_aviso_legenda, "cores_fonte": cen_cores_fonte, "nav_e_reprocessar": cen_nav_e_reprocessar, "rota_projetos": cen_rota_projetos, "app_unico": cen_app_unico, "legenda_cor_dinamica": cen_legenda_cor_dinamica, "cortes": cen_cortes, "cortes_assistente": lambda b: cen_cortes(b, True), "sincronia": cen_sincronia, "latencia": cen_latencia, "tempo_unico": cen_tempo_unico, "blocos_miniaturas": cen_blocos_miniaturas, "ferramentas": cen_ferramentas, "coluna_ferramentas": cen_coluna_ferramentas, "legendas_ferramentas": cen_legendas_ferramentas, "guias": cen_guias, "erros_transcricao": cen_erros_transcricao, "exportacao": cen_exportacao, "offline": cen_offline, "contraste": cen_contraste, "folhas": cen_folhas, "assistente_etapas": cen_assistente_etapas, "recuperacao": cen_recuperacao, "miniaturas_reserva": lambda b: cen_blocos_miniaturas(b, True), "legenda_caixa": cen_legenda_caixa,
       "revezamento": cen_revezamento, "revezamento_assistente": lambda b: cen_revezamento(b, True), "layout": cen_layout, "arquivos": cen_arquivos, "console": cen_console, "cortes_fala": cen_cortes_fala, "emenda_ios": lambda b: cen_emenda_ios(b, 1), "emenda_ios_sem_desbloqueio": lambda b: cen_emenda_ios(b, 2)}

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

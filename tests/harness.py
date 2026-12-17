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
    class H(http.server.SimpleHTTPRequestHandler):
        def do_GET(self):
            if self.path.startswith("/api/sync/"):
                self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers()
                self.wfile.write(b'{"projetos": [], "nuvem": false}'); return
            return super().do_GET()
        def do_PUT(self):
            if self.path.startswith("/api/sync/"):
                self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers()
                self.wfile.write(b'{"ok": false, "nuvem": false}'); return
            return super().do_PUT()
        def do_DELETE(self):
            if self.path.startswith("/api/sync/"):
                self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers()
                self.wfile.write(b'{"ok": false, "nuvem": false}'); return
            return super().do_DELETE()
    h = functools.partial(H, directory=RAIZ)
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
    pg.on("requestfailed", lambda r: None if "ERR_ABORTED" in str(r.failure) else erros.append(("falha", r.url, str(r.failure))))  # ERR_ABORTED = o navegador cancelou um pedido de mídia em andamento (troca de fonte/seek): normal, não é erro do app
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
    # O app vai direto ao editor após o upload; o assistente só abre por "Início".
    # Se ele estiver visível, avança para a etapa do editor.
    if pg.evaluate("(()=>{const w=document.getElementById('wz');return !!w&&!w.hidden})()"):
        pg.locator("#wz button[data-st=e]").click(); pg.wait_for_timeout(1200)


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
    if nome == "Mais":
        pg.evaluate("window.CutAIEd.open('pj')"); pg.wait_for_timeout(700); return
    # A folha (✓) e a sub-barra (‹) cobrem a navegação: fecha o que estiver aberto antes de trocar de aba.
    pg.evaluate("""(()=>{const x=document.getElementById('shx');if(x&&x.offsetParent)x.click();
      const v=document.querySelector('#f14sub.on .voltar');if(v)v.click()})()""")
    pg.wait_for_timeout(350)
    pg.locator("#nv button", has_text=nome).first.click(); pg.wait_for_timeout(700)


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
            if pg.evaluate("(()=>{const w=document.getElementById('wz');return !!w&&!w.hidden})()"):
                pg.locator("#wz button[data-st=e]").click(timeout=4000); pg.wait_for_timeout(1500)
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
    # dividir (cursor dentro do bloco, depois da 1ª palavra). 1.3 fica no
    # meio do grupo 1 ("gente, hoje eu"); 0.82 era a borda exata do grupo 0
    # (1 palavra) e, com o toque a pausar, Dividir recusava o corte na borda.
    selecionar(1.3); clk("#cc1"); s1 = st()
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
    # com "Todas" ativo, dividir/juntar/duplicar ficam atenuados (aria-disabled) mas clicáveis: explicam a regra e voltam a "Este trecho"
    selecionar(0.95); clk("#cc6"); pg.wait_for_timeout(400)
    dis = pg.evaluate("['cc1','cc2','cc3'].map(i=>[document.getElementById(i).getAttribute('aria-disabled')==='true',document.getElementById(i).disabled])")
    res["todas_desabilita"] = dis; all(a and not d for a, d in dis) or falhas.append("todas_desabilita")
    pg.evaluate("document.getElementById('cc1').click()"); pg.wait_for_timeout(300)
    res["todas_explica"] = pg.evaluate("document.getElementById('toast').textContent"); ("Este trecho" in res["todas_explica"]) or falhas.append("todas_explica")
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
    # v3: #sbx nao existe mais como ferramenta visivel (N18) — a posicao da
    # legenda vem de eff() (ancora % de W0/H0) mapeada para a tela via #c.
    rd = lambda: pg.evaluate("(()=>{const c=document.getElementById('c').getBoundingClientRect(),e=window.__cutaiT.eff();return [c.x+c.width*e.x/100,c.y+c.height*e.y/100,0,0]})()")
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
    nome_pre = pg.evaluate("document.getElementById('xnm').value"); pg.fill("#xnm", "meu teste")
    estados = []
    with pg.expect_download(timeout=90000) as dl:
        pg.evaluate("document.getElementById('xgo').click()"); pg.wait_for_timeout(1500)
        estados.append(pg.evaluate("window.__cutaiT.ex()"))
        pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500)
        estados.append(pg.evaluate("window.__cutaiT.ex()")); pg.wait_for_timeout(1500)
        pg.evaluate("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500)
        estados.append(pg.evaluate("window.__cutaiT.ex()"))
        pg.wait_for_function("document.getElementById('xok').open", timeout=80000)
        folha = pg.evaluate("({src:!!document.getElementById('xvp').src,info:document.getElementById('xin').textContent,compartilhar_oculto:document.getElementById('xsh').hidden})")
        pg.click("#xsv")
    arq = os.path.join(tempfile.gettempdir(), "cutai_export" + os.path.splitext(dl.value.suggested_filename)[1]); dl.value.save_as(arq)
    pg.wait_for_timeout(500)
    wl = pg.evaluate("[window.__wlq||0,window.__wl||0,window.__wlr||0]")
    pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", arq], capture_output=True, text=True)
    info = json.loads(pr.stdout or "{}"); dur = float(info.get("format", {}).get("duration", 0) or 0); tipos = [s_["codec_type"] for s_ in info.get("streams", [])]
    pg.context.close()
    extra_ui = {"nome_preenchido": bool(nome_pre), "nome_no_arquivo": dl.value.suggested_filename.startswith("meu teste"), "folha_sucesso": bool(folha["src"]) and "MB" in folha["info"]}
    return {"ui_exportacao": extra_ui, "ui_exportacao_ok": all(extra_ui.values()), "duracao_editada_s": round(tot, 2), "duracao_exportada_s": round(dur, 2), "diferenca_s": round(abs(dur - tot), 2), "tem_video": "video" in tipos, "tem_audio": "audio" in tipos,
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
        res({folha_pct_altura:Math.round(pn.height/innerHeight*100),texto_fechar:(x.getAttribute('aria-label')||x.textContent).trim().split(' ')[0],abas:bs.length,rolavel:c.scrollWidth>c.clientWidth+2,degrade_no_inicio:!ini&&mask!=='none',
        abas_fora_antes_de_rolar:cortadas0,abas_cortadas_ao_fim:bs.filter(b=>{const q=b.getBoundingClientRect();return q.right>w.right+1||q.left<w.left-1&&c.scrollLeft===0}).length,degrade_some_no_fim:c.classList.contains('ini')})},400))})()""")
    # v3: com 3 abas a sub-barra nao rola (rolavel=false); o degrade so faz
    # sentido quando ha rolagem. degrade_ok = sem rolagem OU degrade presente.
    r["degrade_ok"] = (not r["rolavel"]) or r["degrade_no_inicio"]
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
    """Fase 0 — aceite (a)–(f): varinha/passo a passo, projetos salvos, Novo projeto, Voltar/F5, tokens iguais, capturas."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(5000)
    est = "JSON.stringify(window.__cutaiT.st())"
    vis = "(s)=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getBoundingClientRect().height>0}"
    r = {}
    # (a) do editor: varinha -> passo a passo -> Resultado; voltar ao editor preserva o estado
    antes = pg.evaluate(est); r["editor_visivel"] = not pg.evaluate("document.getElementById('wz').hidden") is False
    pg.click("#asb"); pg.wait_for_timeout(400)
    r["passo_a_passo_aberto"] = pg.evaluate("document.getElementById('edst').open")
    r["passos_listados"] = pg.evaluate("document.querySelectorAll('#edl .edp').length")
    pg.click("#edl [data-p='4']"); pg.wait_for_timeout(700)
    r["a_assistente_abre_resultado"] = pg.evaluate("[!document.getElementById('wz').hidden, location.hash]") == [True, "#/assistente/pronto"]
    r["a_estado_igual_no_assistente"] = pg.evaluate(est) == antes
    pg.go_back(); pg.wait_for_timeout(600)
    r["a_voltou_ao_editor"] = pg.evaluate("document.getElementById('wz').hidden") and pg.evaluate("location.hash").startswith("#/editor")
    r["a_estado_igual_depois"] = pg.evaluate(est) == antes
    # (b) projeto salvo: Continuar no assistente e Abrir no editor
    pg.click("#hm"); pg.wait_for_timeout(300); r["x_pede_confirmacao"] = pg.evaluate("document.getElementById('xcd').open")
    pg.click("#xcn"); pg.wait_for_timeout(200); r["x_continuar_nao_sai"] = pg.evaluate("document.getElementById('db').hidden")
    pg.click("#hm"); pg.click("#xcs"); pg.wait_for_timeout(900)
    r["b_cartoes"] = pg.evaluate("document.querySelectorAll('#dl .dc').length")
    pg.click("#dl .dc [data-a=w]"); pg.wait_for_timeout(6000)
    r["b_continuar_no_assistente"] = pg.evaluate("[!document.getElementById('wz').hidden, location.hash]") == [True, "#/assistente/pronto"]
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(600)
    pg.click("#dl .dc [data-a=o]"); pg.wait_for_timeout(6000)
    r["b_abrir_no_editor"] = pg.evaluate("document.getElementById('wz').hidden") and pg.evaluate("location.hash").startswith("#/editor")
    # (c) Novo projeto abre o assistente
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(500); pg.click("#dn"); pg.wait_for_timeout(700)
    r["c_novo_projeto_abre_assistente"] = pg.evaluate("[!document.getElementById('wz').hidden, location.hash, document.getElementById('wzt').textContent]") == [True, "#/assistente/importar", "Escolha o vídeo"]
    # (d) Voltar/Avançar/F5 por rotas (editor com abas -> projetos)
    pg.evaluate("document.getElementById('bne').click()"); pg.wait_for_timeout(500)
    pg.evaluate("window.CutAIEd.set('cu')"); pg.wait_for_timeout(300); pg.evaluate("window.CutAIEd.set('cp')"); pg.wait_for_timeout(300)
    r["d_rota_aba"] = pg.evaluate("location.hash")
    pg.go_back(); pg.wait_for_timeout(400)
    r["d_voltar_aba"] = pg.evaluate("[location.hash, window.CutAIEd.tab()]")
    pg.go_forward(); pg.wait_for_timeout(400); r["d_avancar_aba"] = pg.evaluate("[location.hash, window.CutAIEd.tab()]")
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(400); r["d_projetos"] = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    pg.go_back(); pg.wait_for_timeout(400); r["d_voltar_de_projetos"] = pg.evaluate("[location.hash, document.getElementById('db').hidden]")
    pg.go_forward(); pg.wait_for_timeout(400); pg.reload(); pg.wait_for_timeout(3000)
    r["d_f5_projetos"] = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    r["d_ok"] = (r["d_rota_aba"] == "#/editor/cp" and r["d_voltar_aba"] == ["#/editor/cu", "cu"] and r["d_avancar_aba"] == ["#/editor/cp", "cp"]
                 and r["d_projetos"] == ["#/projetos", True] and r["d_voltar_de_projetos"] == ["#/editor/cp", True] and r["d_f5_projetos"] == ["#/projetos", True])
    # (e) tokens/alturas iguais nas 3 telas (assistente, editor, projetos)
    medir = """()=>{const r=s=>{const e=document.querySelector(s);const b=e&&e.getBoundingClientRect();return b?[Math.round(b.height),Math.round(innerHeight-b.bottom)]:null};
      const cs=getComputedStyle(document.documentElement);return {nav:r('#bn'),fonte:getComputedStyle(document.body).fontFamily,
      tok:['--dk-bg','--dk-sf','--dk-s2','--dk-bd','--dk-tx','--dk-mu','--dk-ac','--dk-on'].map(k=>cs.getPropertyValue(k).trim()).join('|'),
      raio_nav:getComputedStyle(document.getElementById('bn')).borderRadius,
      topo:{ed:r('#h'),as:r('#wz .wzside'),pj:r('#db .dh')}}}"""
    pg.goto(pg.url.split("#")[0] + "?teste=1#/projetos"); pg.wait_for_timeout(2500)
    tel = {}
    tel["projetos"] = pg.evaluate(medir)
    pg.evaluate("window.CutAIWz&&0"); pg.click("#bni"); pg.wait_for_timeout(700); tel["assistente"] = pg.evaluate(medir)
    r["e_telas"] = tel
    navs = {json.dumps(v["nav"]) for v in tel.values()}; toks = {v["tok"] for v in tel.values()}; fontes = {v["fonte"] for v in tel.values()}
    r["e_nav_identica"] = len(navs) == 1; r["e_tokens_identicos"] = len(toks) == 1; r["e_fonte_unica"] = len(fontes) == 1
    r["e_topo_56"] = pg.evaluate("document.querySelector('#wz .wzside').getBoundingClientRect().height") == 56
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(500); r["e_topo_projetos_56"] = pg.evaluate("document.querySelector('#db .dh').getBoundingClientRect().height") == 56
    r["e_topo_editor_56"] = pg.evaluate("document.getElementById('h').getBoundingClientRect().height") == 56
    # (f) capturas lado a lado
    r["f_capturas"] = []
    for nome, alvo in (("assistente", "#bni"), ("projetos", "#bnp")):
        pg.click(alvo); pg.wait_for_timeout(600); caminho = os.path.join(RAIZ, "tests", "saida", f"app_unico_{nome}.png"); pg.screenshot(path=caminho); r["f_capturas"].append(caminho)
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_rota_projetos(b):
    """Fase 0: #/projetos existe; Voltar do navegador fecha a lista; F5 em #/projetos reabre a lista."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(1000)
    ed = pg.evaluate("location.hash")
    pg.click("#hm"); pg.wait_for_timeout(300); pg.click("#xcs"); pg.wait_for_timeout(600)
    r1 = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    pg.go_back(); pg.wait_for_timeout(600)
    r2 = pg.evaluate("[location.hash, document.getElementById('db').hidden]")
    pg.evaluate("history.pushState(null,'','#/projetos')"); pg.reload(); pg.wait_for_timeout(2500)
    r3 = pg.evaluate("[location.hash, !document.getElementById('db').hidden]")
    return {"rota_editor": ed, "abre_projetos": r1, "voltar_fecha": r2, "f5_restaura": r3, "ok": r1 == ["#/projetos", True] and r2[0].startswith("#/editor") and r2[1] and r3 == ["#/projetos", True]}

def cen_nav_e_reprocessar(b):
    """Fase 0: navegação inferior em Projetos (4 alvos >=44px), chip de etapa e aviso Manter/Reaplicar."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(1000)
    est = "JSON.stringify(window.__cutaiT.st().segs)"
    pg.click("#hm"); pg.wait_for_timeout(300); pg.click("#xcs"); pg.wait_for_timeout(500)
    nav = pg.evaluate("[...document.querySelectorAll('#bn button')].map(e=>[e.textContent,Math.round(e.getBoundingClientRect().height),Math.round(e.getBoundingClientRect().width)])")
    visivel = pg.evaluate("(()=>{const r=document.getElementById('bn').getBoundingClientRect();return Math.round(r.bottom)==innerHeight})()")
    pg.click("#bni"); pg.wait_for_timeout(700)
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

def cen_transicoes(b):
    """Fase 0: transição de 200 ms ao abrir Projetos/assistente; com movimento reduzido some; fundo sempre escuro (sem piscar branco)."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pg.wait_for_timeout(2500)
    anim = "(s)=>{const c=getComputedStyle(document.querySelector(s));return [c.animationName,c.animationDuration]}"
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(100)
    normal = pg.evaluate(anim, "#db")
    fundo = pg.evaluate("(()=>{const c=getComputedStyle(document.getElementById('db')).backgroundColor.match(/\\d+/g).map(Number);return c.slice(0,3)})()")
    pg.click("#bni"); pg.wait_for_timeout(100); wz = pg.evaluate(anim, "#wz")
    pg.emulate_media(reduced_motion="reduce"); pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(100)
    reduzido = pg.evaluate(anim, "#db")
    return {"normal_db": normal, "normal_wz": wz, "reduzido_db": reduzido, "fundo_db": fundo,
            "anima_200ms": normal == ["cutai-in", "0.2s"] and wz == ["cutai-in", "0.2s"],
            "reduzido_some": float(reduzido[1].replace("s", "")) <= 0.001, "fundo_escuro": max(fundo) < 40,
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_consistencia_visual(b):
    """Fase A: em todas as telas, nenhum fundo claro e cores (fundo/texto/borda) dentro do conjunto de tokens; mede e lista desvios."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    js = """()=>{
      const rgb=s=>{const m=(s||'').match(/[\\d.]+/g);return m?m.map(Number):null};
      const probe=document.createElement('i');document.body.appendChild(probe);
      const tok=new Set();const add=v=>{probe.style.color='';probe.style.color=v;const c=getComputedStyle(probe).color;if(c)tok.add(c)};
      for(const root of [document.documentElement,document.getElementById('wz')]){const cs=getComputedStyle(root);
        for(const k of [...cs]) if(k.startsWith('--')){const v=cs.getPropertyValue(k).trim();if(/^(#|rgb|hsl)/i.test(v))add(v)}}
      for(const v of ['#000','#fff','rgba(0,0,0,0)']) add(v);probe.remove();
      const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
      const claros=[],fora={};let n=0;
      document.querySelectorAll('body *').forEach(e=>{
        if(!(e.offsetWidth&&e.offsetHeight)||/^(CANVAS|VIDEO|IMG|SVG|PATH|USE|OPTION|SCRIPT|STYLE)$/i.test(e.tagName)||e.closest('svg,[data-c],.sd,.th,.sw,.cores,.thumb,#sd .sw'))return;
        const c=getComputedStyle(e);n++;
        const bg=rgb(c.backgroundColor);
        if(bg&&(bg[3]===undefined||bg[3]>.5)&&lum(bg)>.5&&!(bg[0]===255&&bg[1]===225)&&!e.matches('.acc,.on,[aria-pressed=true],[aria-current],.y,.wzbtn.y,#wz .ok i,#wz .wzok')) claros.push((e.id||e.className||e.tagName)+':'+c.backgroundColor);
        for(const [p,v] of [['bg',c.backgroundColor],['cor',c.color],['borda',parseFloat(c.borderTopWidth)>0?c.borderTopColor:null]]){
          if(!v)continue;const a=rgb(v);if(a&&a[3]===0)continue;
          if(!tok.has(v)){const k=p+' '+v;fora[k]=(fora[k]||0)+1}}
      });
      return {elementos:n,claros:claros.slice(0,12),n_claros:claros.length,fora_top:Object.entries(fora).sort((a,b)=>b[1]-a[1]).slice(0,12),n_fora:Object.values(fora).reduce((a,b)=>a+b,0),tokens:tok.size}}"""
    est = {}
    pg.wait_for_timeout(3500); pg.evaluate("(()=>{const t=document.getElementById('toast');t.textContent='Aviso de teste';t.style.display='block'})()"); est["assistente_importar"] = pg.evaluate(js)
    pg.evaluate("document.getElementById('toast').style.display=''"); pelo_assistente(pg); pg.wait_for_timeout(1500); est["editor"] = pg.evaluate(js)
    for nome in ("Legendas", "Efeitos", "Mais"):
        abas(pg, nome); pg.wait_for_timeout(500); est["folha_" + nome.lower()] = pg.evaluate(js)
        pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(400)
    pg.evaluate("document.getElementById('bnp').click()"); pg.wait_for_timeout(600); est["projetos"] = pg.evaluate(js)
    pg.evaluate("document.getElementById('bne').click()"); pg.wait_for_timeout(500)
    pg.evaluate("document.getElementById('ex').click()"); pg.wait_for_timeout(900); est["exportar"] = pg.evaluate(js)
    pg.evaluate("window.CutAIWz.abrir(3)"); pg.wait_for_timeout(600); est["assistente_processar"] = pg.evaluate(js)
    return {"estados": est, "total_claros": sum(v["n_claros"] for v in est.values()), "total_fora_dos_tokens": sum(v["n_fora"] for v in est.values()),
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_alinhamento(b):
    """Fase B: cabeçalho, transporte e barra de contexto na mesma grade; rosto livre; prévia >= 50% com folha; em 360x780 e 390x844."""
    out = {}
    medir = """()=>{const R=s=>{const e=document.querySelector(s);if(!e||!e.offsetWidth)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2,r:b.right}};
      const vis=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&e.offsetHeight&&!e.hidden);
      const cen=(l)=>l.map(e=>{const b=e.getBoundingClientRect();return b.y+b.height/2});
      const hd=vis('#h>button,#h>#pj'), tr=vis('#ct #tl0,#ct #pp,#ct #fs button'), nv=vis('#nv button'), cx=vis('#ctx button,#ctc button');
      const spread=a=>a.length?Math.max(...a)-Math.min(...a):0;
      const bn=nv.map(e=>e.getBoundingClientRect());const ic=nv.map(e=>{const s=e.querySelector('svg');return s?s.getBoundingClientRect().y+s.getBoundingClientRect().height/2:0});
      const c=document.getElementById('c').getBoundingClientRect();const pts=[];for(const fx of [.3,.4,.5,.6,.7])for(const fy of [.3,.4,.5,.6,.7])pts.push([c.x+c.width*fx,c.y+c.height*fy]);
      const sujos=pts.filter(([x,y])=>{const e=document.elementFromPoint(x,y);return !(e&&(e.id==='c'||e.id==='sw'||e.id==='st'||e.tagName==='CANVAS'||e.closest('#sw')&&!e.closest('#sbm')&&e.tagName!=='BUTTON'))}).length;
      const hdr=R('#h'),ct=R('#ct');const lm=(e)=>e?e.x:null;
      return {w:innerWidth,header_h:hdr&&hdr.h,header_centros_dif:spread(cen(hd)),header_margem_esq:R('#hm').x,header_margem_dir:innerWidth-R('#ex').r,
        transporte_centros_dif:spread(cen(tr)),transporte_margem_esq:R('#ct #tl0')?R('#ct #tl0').x:null,transporte_margem_dir:R('#ct #fs button:last-of-type')?innerWidth-R('#ct #fs button:last-of-type').r:null,
        nav_itens:nv.length,ctx_itens:cx.length,ctx_largura_dif:spread(cx.map(e=>e.getBoundingClientRect().width)),ctx_altura_dif:spread(cx.map(e=>e.getBoundingClientRect().height)),nav_largura_dif:spread(bn.map(r=>r.width)),nav_altura_dif:spread(bn.map(r=>r.height)),nav_icones_dif:spread(ic),
        previa_pct_larg:Math.round(c.width/innerWidth*100),pontos_sujos:sujos}}"""
    for larg, alt in ((390, 844), (360, 780)):
        pg, erros = abrir(b, "b_fala_pausas.mp4", larg=larg, alt=alt, mock=palavras_fala(), erros=[], qs="?teste=1")
        pelo_assistente(pg); pg.wait_for_timeout(1500)
        r = {"fechada": pg.evaluate(medir)}
        pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(900)
        r["selecionado"] = pg.evaluate(medir)
        pg.evaluate("[...document.querySelectorAll('#ctm,#cxm')].find(b=>b.offsetWidth).click()"); pg.wait_for_timeout(400)
        r["mais_acoes"] = pg.evaluate("[document.getElementById('cxd').open, document.querySelectorAll('#cxl .edp').length]")
        pg.evaluate("document.getElementById('cxd').close()")
        r["sbm"] = pg.evaluate("(()=>{const e=document.getElementById('sbm');if(!e||e.hidden)return null;const b=e.getBoundingClientRect();return {h:Math.round(b.height),w:Math.round(b.width)}})()")
        pg.evaluate("window.__cutaiT.sel(-1)"); pg.wait_for_timeout(500)
        abas(pg, "Legendas"); pg.wait_for_timeout(900)
        r["com_folha"] = pg.evaluate(medir)
        out[f"{larg}x{alt}"] = r
    ok = lambda r: (r["fechada"]["header_h"] == 56 and r["fechada"]["header_centros_dif"] <= 1 and abs(r["fechada"]["header_margem_esq"] - r["fechada"]["header_margem_dir"]) <= 1
                    and r["fechada"]["transporte_centros_dif"] <= 1 and r["fechada"]["nav_itens"] <= 5 and r["fechada"]["nav_largura_dif"] <= 1 and r["fechada"]["nav_altura_dif"] <= 1
                    and r["fechada"]["nav_icones_dif"] <= 1 and r["fechada"]["pontos_sujos"] == 0 and r["selecionado"]["pontos_sujos"] == 0 and 0 < r["selecionado"]["ctx_itens"] <= 5 and r["selecionado"]["ctx_largura_dif"] <= 1 and r["selecionado"]["ctx_altura_dif"] <= 1 and r["com_folha"]["previa_pct_larg"] >= 50 and r["sbm"] is None)  # v3: #sbm escondido por desenho (N18) — sem pilula sobre o video
    out["mais_acoes_ok"] = all(out[k]["mais_acoes"][0] and out[k]["mais_acoes"][1] >= 2 for k in ("390x844", "360x780")); out["grade_ok_390"] = ok(out["390x844"]); out["grade_ok_360"] = ok(out["360x780"])
    return out

def cen_timeline_pro(b):
    """Fase C: miniaturas reais (sem faixa preta), rótulos fora dos clipes, bolha de tempo, zoom por pinça, sem botões −/+, régua com quadros, alças de 44 px, 60 fps com CPU 4x."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=3"); pg.wait_for_timeout(1200)
    geo = pg.evaluate("window.__cutaiT.tlGeo()")
    stats = pg.evaluate("""(g)=>{const c=document.getElementById('tl'),r=c.width/c.clientWidth,x=c.getContext('2d');
      const d=x.getImageData(Math.round((g.GW+4)*r),Math.round(g.VY*r),Math.round((c.clientWidth-g.GW-90)*r),Math.round(g.VH*r)).data;
      const cores=new Set();let pretos=0,n=0;for(let i=0;i<d.length;i+=4){n++;cores.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));if(d[i]<24&&d[i+1]<24&&d[i+2]<24)pretos++}
      const p=x.getImageData(Math.round(c.clientWidth/2*r),Math.round(12*r),1,1).data;
      return {cores:cores.size,pretos:pretos/n,bolha:[p[0],p[1],p[2]]}}""", geo)
    r = {"cores_trilha_video": stats["cores"], "fracao_preta": round(stats["pretos"], 3), "bolha_amarela": stats["bolha"][0] > 230 and stats["bolha"][1] > 190 and stats["bolha"][2] < 120}
    r["rotulos_fora_dos_clipes"] = all(bt["x1"] <= geo["GW"] + 1 for bt in geo["botoes"] if bt["k"] not in ("zi", "zo", "add"))
    r["sem_botoes_zoom"] = not ({bt["k"] for bt in geo["botoes"]} & {"zi", "zo"})
    # alças de legenda: 21 px da borda ainda pegam a alça (alvo de 44 px)
    pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(700)
    g = pg.evaluate("window.__cutaiT.tlGeo()")
    pg.evaluate(f"document.getElementById('v').currentTime={g['cap']['s0'] + 0.1 if 'cap' in g else 0.5}"); pg.wait_for_timeout(800)
    g = pg.evaluate("window.__cutaiT.tlGeo()")
    if "cap" in g:
        antes = json.loads(pg.evaluate("window.__cutaiT.w3()").split("|")[0])
        x0 = g["cap"]["x0"] + 21; y = g["cap"]["y"]
        pg.mouse.move(x0, y); pg.mouse.down(); pg.mouse.move(x0 + 25, y, steps=6); pg.mouse.move(x0 + 40, y, steps=6); pg.mouse.up(); pg.wait_for_timeout(500)
        depois = json.loads(pg.evaluate("window.__cutaiT.w3()").split("|")[0])
        r["alca_44px"] = {"inicio_antes": antes[0]["s"], "inicio_depois": depois[0]["s"], "fim_igual": abs(antes[2]["e"] - depois[2]["e"]) < 0.01, "ok": abs(depois[0]["s"] - antes[0]["s"]) > 0.02 and abs(antes[2]["e"] - depois[2]["e"]) < 0.01}
    else:
        r["alca_44px"] = {"ok": False, "motivo": "sem legenda selecionada"}
    # sem botões −/+: o único "+" da timeline é o de adicionar clipe
    r["unico_mais"] = {bt["k"] for bt in geo["botoes"]} <= {"add"}  # no fim da trilha ele aparece; fora da tela, nenhum outro "+" pode existir
    # pinça (dois ponteiros)
    pinca = pg.evaluate("""()=>{const t=document.getElementById('tl'),b=t.getBoundingClientRect(),y=b.top+60;const ev=(n,id,x)=>t.dispatchEvent(new PointerEvent(n,{pointerId:id,clientX:x,clientY:y,bubbles:true,isPrimary:id===1,pointerType:'touch'}));
      const a=window.__cutaiT.pxs();ev('pointerdown',1,b.left+120);ev('pointerdown',2,b.left+200);ev('pointermove',2,b.left+300);ev('pointermove',2,b.left+340);const c=window.__cutaiT.pxs();ev('pointerup',1,b.left+120);ev('pointerup',2,b.left+340);return [a,c]}""")
    r["zoom_pinca"] = {"antes": pinca[0], "depois": pinca[1], "ok": pinca[1] > pinca[0] * 1.3}
    # régua com quadros em zoom alto (teclado; na tela é pinça)
    for _ in range(4): pg.keyboard.press("+"); pg.wait_for_timeout(120)
    pg.wait_for_timeout(300)
    r["pxs_alto"] = pg.evaluate("window.__cutaiT.pxs()")
    quadros = pg.evaluate("""()=>{const c=document.getElementById('tl'),r=c.width/c.clientWidth,x=c.getContext('2d'),d=x.getImageData(Math.round(60*r),Math.round(21*r),Math.round((c.clientWidth-160)*r),Math.round(10*r)).data;let n=0;for(let i=0;i<d.length;i+=4){if(Math.abs(d[i]-102)<14&&Math.abs(d[i+1]-102)<14&&Math.abs(d[i+2]-95)<14)n++}return n}""")
    r["marcas_de_quadro"] = quadros; r["regua_quadros_ok"] = quadros >= 10
    # magnetismo: dentro de 6 px gruda; além disso não
    r["magnetismo"] = {"a5px": round(pg.evaluate("window.__cutaiT.snapPx(5)"), 2), "a10px": round(pg.evaluate("window.__cutaiT.snapPx(10)"), 2)}
    r["magnetismo_ok"] = r["magnetismo"]["a5px"] < 0.5 and r["magnetismo"]["a10px"] > 6
    # texto do clipe de legenda: nada de reticências
    r["sem_reticencias"] = pg.evaluate("(window.__lb||[]).every(x=>!String(x[1]).includes('…'))")
    # nenhum "+" solto nas trilhas de legenda/texto (função fica nos submenus)
    pg.evaluate("window.__cutaiT.cs(-1)"); pg.wait_for_timeout(500)
    phs = pg.evaluate("window.__cutaiT.ph()")
    r["sem_mais_nas_trilhas"] = {"botoes": phs, "ok": phs == []}
    pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(300)
    # 60 fps com CPU 4x
    cdp = pg.context.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    fps = pg.evaluate("new Promise(res=>{let n=0;const t0=performance.now();(function f(){n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else res(n/2)})()})")
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    r["fps_cpu4x"] = round(fps, 1)
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e) and "setPointerCapture" not in str(e)]
    return r

def cen_legenda_matriz(b):
    """Fase D3: cada controle de formatação POR PALAVRA × modo (dinâmico/clássico) muda o pixel da prévia; reset volta ao original."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()"); pg.wait_for_timeout(500)
    pg.evaluate("""(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
      window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
      window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()""")
    acoes = {
      "negrito": "document.querySelector('#wed [data-a=b1]').click()",
      "negrito_normal": "document.querySelector('#wed [data-a=b0]').click()",
      "itálico": "document.querySelector('#wed [data-a=i1]').click()",
      "itálico_reto": "document.querySelector('#wed [data-a=i0]').click()",
      "sublinhado": "document.querySelector('#wed [data-a=ul]').click()",
      "MAIÚSCULAS": "document.querySelector('#wed [data-a=u1]').click()",
      "minúsculas": "document.querySelector('#wed [data-a=u2]').click()",
      "fonte": "(()=>{const e=document.getElementById('wfn');e.add(new Option('DejaVu Serif','DejaVu Serif'));e.value='DejaVu Serif';e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))})()",
      "cor": "[...document.querySelectorAll('#wed .wsw [data-c]')].filter(b=>b.dataset.c!=='#ffffff')[2].click()",
      "tamanho": "(()=>{const e=document.getElementById('wsz');e.value=220;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()",
    }
    res = {}
    for modo in ("dinamico", "classico"):
        pg.evaluate(f"window.__cutaiT.mode({'true' if modo=='dinamico' else 'false'})"); pg.wait_for_timeout(400)
        for nome, js in acoes.items():
            mx = 0; ok_sel = True
            for tt in (0.6, 0.9, 1.3):
                pg.evaluate(f"document.getElementById('v').currentTime={tt}"); pg.wait_for_timeout(400)
                pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(500)
                # seleciona as 3 primeiras palavras do trecho (formatar o trecho todo evita depender de qual palavra está em destaque)
                pg.evaluate("document.querySelector('#wed [data-a=all]')&&document.querySelector('#wed [data-a=all]').click()"); pg.wait_for_timeout(300)
                pg.evaluate("window.__mark()")
                try:
                    pg.evaluate(js)
                except Exception as e:
                    ok_sel = False; break
                pg.wait_for_timeout(450)
                mx = max(mx, pg.evaluate("window.__cmp()"))
                pg.evaluate("document.querySelector('#wed [data-a=clr]')&&document.querySelector('#wed [data-a=clr]').click()"); pg.wait_for_timeout(250)
            res[f"{nome}|{modo}"] = mx if ok_sel else -1
    # o controle conta como funcional se ALGUMA polaridade muda o pixel (o estilo base pode já estar ligado)
    grupos = {"negrito": ("negrito", "negrito_normal"), "itálico": ("itálico", "itálico_reto"), "MAIÚSCULAS": ("MAIÚSCULAS", "minúsculas")}
    for modo in ("dinamico", "classico"):
        for g, ks in grupos.items():
            res[f"{g}|{modo}"] = max(res.pop(f"{k}|{modo}", 0) for k in ks) if False else max(res.get(f"{k}|{modo}", 0) for k in ks)
    for modo in ("dinamico", "classico"):
        for k in ("negrito_normal", "itálico_reto", "minúsculas"): res.pop(f"{k}|{modo}", None)
    sem_efeito = sorted(k for k, v in res.items() if v < 40)
    return {"mudou_px": res, "sem_efeito": sem_efeito, "n_sem_efeito": len(sem_efeito),
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_legenda_escopo(b):
    """Fase D2: escopos da edição por palavra — Destaques / Principais (papéis) e Todas iguais — mudam a prévia; Redefinir papel volta."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()"); pg.wait_for_timeout(500)
    pg.evaluate("""(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
      window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
      window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()""")
    pg.evaluate("window.__cutaiT.mode(true)"); pg.wait_for_timeout(500)
    cor = "[...document.querySelectorAll('#wed .wsw [data-c]')].filter(b=>b.dataset.c!=='#ffffff')[2].click()"
    r = {}
    for escopo in ("dest", "main"):
        mx = 0
        for tt in (0.6, 0.9, 1.3, 2.0):
            pg.evaluate(f"document.getElementById('v').currentTime={tt}"); pg.wait_for_timeout(400)
            pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(500)
            pg.evaluate(f"document.querySelector('#wed [data-sp={escopo}]').click()"); pg.wait_for_timeout(300)
            pg.evaluate("window.__mark()"); pg.evaluate(cor); pg.wait_for_timeout(450)
            mx = max(mx, pg.evaluate("window.__cmp()"))
            pg.evaluate("document.querySelector('#wed [data-a=clr]').click()"); pg.wait_for_timeout(300)
        r[f"{escopo}_mudou_px"] = mx
    # redefinir volta ao original
    pg.evaluate("window.__mark()")
    pg.evaluate("document.querySelector('#wed [data-sp=dest]').click()"); pg.evaluate(cor); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('#wed [data-a=clr]').click()"); pg.wait_for_timeout(500)
    r["redefinir_volta_px"] = pg.evaluate("window.__cmp()")
    # todas iguais: toast com contagem
    pg.evaluate("document.querySelector('#wed [data-sp=same]').click()"); pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('#wed .wch').click()"); pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('#wed [data-a=b1]').click()"); pg.wait_for_timeout(300)
    r["iguais_toast"] = pg.evaluate("document.getElementById('toast').textContent")
    r["escopos_ok"] = r["dest_mudou_px"] > 40 and r["main_mudou_px"] > 40 and r["redefinir_volta_px"] < 40 and "Aplicado a" in r["iguais_toast"]
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_legenda_barra(b):
    """Fase D2: barra flutuante de uma linha (fora do rosto), seletor de cor (hex, recentes, cores do vídeo) e lista de fontes na própria fonte."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()"); pg.wait_for_timeout(500)
    pg.evaluate("""(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
      window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
      window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()""")
    r = {}
    for modo in ("dinamico", "classico"):
        pg.evaluate(f"window.__cutaiT.mode({'true' if modo=='dinamico' else 'false'})"); pg.wait_for_timeout(400)
        pg.evaluate("document.getElementById('v').currentTime=0.6"); pg.wait_for_timeout(400)  # grupo 0 visivel: ovWf so redesenha o grupo atual
        pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(600)
        if modo == "dinamico":
            g = pg.evaluate("""()=>{const e=document.getElementById('wfb'),c=document.getElementById('c').getBoundingClientRect();if(!e||e.hidden)return null;const b=e.getBoundingClientRect();
               return {h:Math.round(b.height),botoes:e.querySelectorAll('button').length,dentro:b.left>=0&&b.right<=innerWidth,fora_do_rosto:b.bottom<=c.top+c.height*0.3}}""")
            r["barra"] = g
        mud = {}
        for q in ("b", "i", "ul", "u", "zp", "zm"):
            mx = 0
            pg.evaluate("window.__mark()")
            for _ in range(3):
                pg.evaluate(f"document.querySelector('#wfb [data-q={q}]').click()"); pg.wait_for_timeout(400)
                mx = max(mx, pg.evaluate("window.__cmp()"))
            pg.evaluate("document.querySelector('#wfb [data-q=r]').click()"); pg.wait_for_timeout(250)
            mud[q] = mx
        r[f"barra_efeito_{modo}"] = mud
    # cores: hex, recentes, do vídeo
    pg.evaluate("window.__cutaiT.mode(true)"); pg.wait_for_timeout(400)
    pg.evaluate("document.getElementById('v').currentTime=0.6"); pg.wait_for_timeout(400)  # grupo 0 visivel (ver acima)
    pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(500)
    pg.evaluate("window.__mark()")
    pg.evaluate("(()=>{const e=document.getElementById('wch');e.value='#ff0000';e.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(500)
    r["hex_mudou_px"] = pg.evaluate("window.__cmp()")
    r["recentes"] = pg.evaluate("[...document.querySelectorAll('#wrc .c')].map(b=>b.dataset.c)")
    r["cores_do_video"] = pg.evaluate("document.querySelectorAll('#wvc .c').length")
    pg.evaluate("document.querySelector('#wfb [data-q=r]').click()"); pg.wait_for_timeout(300)
    # fontes
    f = pg.evaluate("""()=>{const l=[...document.querySelectorAll('.wfc[data-fc]')].filter(b=>b.dataset.fc);return {n:l.length,propria:l.filter(b=>b.style.fontFamily.replace(/["']/g,'').startsWith(b.dataset.fc)).length}}""")
    pg.evaluate("document.querySelector('.wfc[data-fc=Anton]').click()"); pg.wait_for_timeout(400)
    f["selecionou"] = pg.evaluate("document.getElementById('wfn').value") == "Anton"
    r["fontes"] = f
    ok = lambda m: m is not None and all(v > 40 for v in m.values())
    r["barra_ok"] = bool(r["barra"] and r["barra"]["h"] <= 40 and r["barra"]["botoes"] <= 8 and r["barra"]["dentro"] and r["barra"]["fora_do_rosto"])
    r["barra_efeito_ok"] = ok(r["barra_efeito_dinamico"]) and ok(r["barra_efeito_classico"])
    r["cor_ok"] = r["hex_mudou_px"] > 40 and "#ff0000" in r["recentes"] and r["cores_do_video"] >= 3
    r["fontes_ok"] = f["n"] >= 15 and f["propria"] == f["n"] and f["selecionou"]
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_qualidade(b):
    """Fase E: 3 cartões iguais, Studio Quality/Upscale/Identity Lock mudam nitidez e saturação; Identity Lock limita; Upscale aumenta a resolução exportada."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=3"); pg.wait_for_timeout(900)
    pg.evaluate("window.__cutaiT.cs(-1)"); pg.evaluate("window.CutAIEd.open('qa')"); pg.wait_for_timeout(700)
    r = {}
    cards = pg.evaluate("[...document.querySelectorAll('.qcd')].map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height),Math.round(b.top)]})")
    r["cartoes"] = cards
    r["cartoes_iguais"] = len(cards) == 3 and len({(c[0], c[1]) for c in cards}) == 1 and len({c[2] for c in cards}) == 1
    medir = """()=>{const c=document.getElementById('c'),x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,Math.round(H*.15),W,Math.round(H*.45)).data,w=W,h=Math.round(H*.45);
      const L=new Float32Array(w*h);let sat=0,n=0;for(let i=0;i<w*h;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];L[i]=.299*r+.587*g+.114*b;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);sat+=mx?(mx-mn)/mx:0;n++}
      let s=0,s2=0,m=0;for(let y=1;y<h-1;y++)for(let x2=1;x2<w-1;x2++){const i=y*w+x2,v=4*L[i]-L[i-1]-L[i+1]-L[i-w]-L[i+w];s+=v;s2+=v*v;m++}
      let mean=0;for(let i=0;i<w*h;i++)mean+=L[i];mean/=w*h;let vr=0;for(let i=0;i<w*h;i++)vr+=(L[i]-mean)*(L[i]-mean);
      return {lap:s2/m-(s/m)*(s/m),sat:sat/n,contraste:Math.sqrt(vr/(w*h))}}"""
    def estado(sq, up, idl, qs=100):
        pg.evaluate(f"window.__cutaiT.qset({int(sq)},{int(up)},{int(idl)},{qs})"); pg.wait_for_timeout(700); return pg.evaluate(medir)
    base = estado(0, 0, 1); studio = estado(1, 0, 1); semlock = estado(1, 0, 0); up = estado(0, 1, 1)
    rel = lambda a, k: (a[k] - base[k]) / base[k] * 100 if base[k] else 0
    r["metricas"] = {"base": base, "studio": studio, "studio_sem_lock": semlock, "upscale": up}
    r["ganho_pct"] = {"nitidez_studio": round(rel(studio, "lap"), 1), "sat_studio": round(rel(studio, "sat"), 1), "contraste_studio": round(rel(studio, "contraste"), 1),
                      "sat_sem_lock": round(rel(semlock, "sat"), 1), "contraste_sem_lock": round(rel(semlock, "contraste"), 1), "nitidez_upscale": round(rel(up, "lap"), 1)}
    g = r["ganho_pct"]
    r["studio_funciona"] = g["nitidez_studio"] > 3 or g["sat_studio"] > 1 or g["contraste_studio"] > 1
    r["lock_limita"] = g["sat_studio"] <= g["sat_sem_lock"] and g["contraste_studio"] <= g["contraste_sem_lock"] and g["sat_studio"] <= 12 and g["contraste_studio"] <= 12
    r["upscale_nitidez"] = g["nitidez_upscale"] > 3
    # comparar: segurar mostra o original
    estado(1, 0, 1)
    pg.evaluate("document.getElementById('qcmp').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(600)
    comp = pg.evaluate(medir)
    pg.evaluate("document.getElementById('qcmp').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))"); pg.wait_for_timeout(300)
    r["comparar_igual_ao_original"] = abs(comp["lap"] - base["lap"]) / max(base["lap"], 1) < 0.02 and abs(comp["sat"] - base["sat"]) < 0.01
    # resolução exportada
    pg.evaluate("window.__cutaiT.qset(0,0,1,50)"); sem = pg.evaluate("window.__cutaiT.rk()")
    pg.click("#qa2"); pg.wait_for_timeout(400); com = pg.evaluate("window.__cutaiT.rk()")
    dica = pg.evaluate("document.getElementById('qah').textContent")
    r["resolucao"] = {"sem_upscale": sem, "com_upscale": com, "dica": dica, "ok": com["w"] > sem["w"] and f"{com['w']}\u00d7{com['h']}" in dica}
    r["chip_estado"] = pg.evaluate("document.querySelector('#nv [data-tab=qa]').dataset.state")
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_abas_editor(b):
    """Fase F: todas as abas abrem dentro da tela, sem corte nem estouro horizontal; Efeitos tem valor e redefinir por controle; confirmações são diálogos do app."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(800)
    res = {}
    for aba in ("cu", "cp", "an", "tx", "qa", "pj"):
        pg.evaluate(f"window.CutAIEd.open('{aba}')"); pg.wait_for_timeout(700)
        res[aba] = pg.evaluate("""()=>{const p=document.getElementById('pn'),b=p.getBoundingClientRect();return {dentro:b.top>=0&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1,sem_estouro:p.scrollWidth<=p.clientWidth+1,altura_pct:Math.round(b.height/innerHeight*100)}}""")
        pg.evaluate("document.getElementById('shx')&&document.getElementById('shx').click()"); pg.wait_for_timeout(250)
    pg.evaluate("window.CutAIEd.open('an')"); pg.wait_for_timeout(600)
    efeitos = pg.evaluate("""()=>{const rows=[...document.querySelectorAll('.pa[data-p=an] .r')].filter(r=>r.querySelector('input[data-fx]'));return {controles:rows.length,com_reset:rows.filter(r=>r.querySelector('.rst')).length,com_valor:rows.filter(r=>(r.querySelector('output')||{}).textContent!==''&&r.querySelector('output')).length}}""")
    pg.evaluate("(()=>{const i=document.getElementById('mbr');i.value=30;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('mbr').closest('.r').querySelector('.rst').click()"); pg.wait_for_timeout(300)
    efeitos["reset_funciona"] = pg.evaluate("document.getElementById('mbr').value") in ("0", 0)
    # confirmações próprias
    pg.evaluate("window.CutAIEd.open('cp')"); pg.wait_for_timeout(500)
    pg.evaluate("window.cfm('Teste?','Apagar',()=>{window.__cfm_ok=1})"); pg.wait_for_timeout(300)
    conf = {"abre": pg.evaluate("document.getElementById('cfd').open")}
    pg.click("#cfy"); pg.wait_for_timeout(200); conf["confirma"] = pg.evaluate("window.__cfm_ok") == 1
    conf["sem_confirm_nativo"] = pg.evaluate("document.documentElement.outerHTML.includes('confirm(')") is False
    ok_abas = all(v["dentro"] and v["sem_estouro"] for v in res.values())
    return {"abas": res, "abas_ok": ok_abas, "efeitos": efeitos, "efeitos_ok": efeitos["controles"] >= 6 and efeitos["com_reset"] == efeitos["controles"] and efeitos["reset_funciona"],
            "confirmacoes": conf, "confirmacoes_ok": conf["abre"] and conf["confirma"],
            "erros": [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]}

def cen_legenda_final(b):
    """Fase D (fecho): cartões Principal/Destaque, desfazer granular, render em resolução de exportação, Dividir/Juntar com Todas e interruptores com ✓/—."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()"); pg.wait_for_timeout(500)
    pg.evaluate("""(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
      window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
      window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()""")
    pg.evaluate("window.__cutaiT.mode(true)"); pg.wait_for_timeout(400)
    r = {}
    def ir(t):
        pg.evaluate(f"document.getElementById('v').currentTime={t}"); pg.wait_for_timeout(450)
    # (a) cartões Principal / Destaque
    cart = {}
    for rk in ("m", "d"):
        mx = 0
        for tt in (0.6, 1.3, 2.0):
            ir(tt); pg.evaluate("window.__mark()")
            for _ in range(3):
                pg.evaluate(f"document.querySelector('.rlc[data-rl={rk}] [data-rk=b]').click()"); pg.wait_for_timeout(300)
                mx = max(mx, pg.evaluate("window.__cmp()"))
            pg.evaluate(f"document.querySelector('.rlc[data-rl={rk}] [data-rk=r]').click()"); pg.wait_for_timeout(250)
        cart[rk + "_negrito_px"] = mx
    ir(0.9); pg.evaluate("window.__mark()")
    pg.evaluate("(()=>{const i=document.querySelector('.rlc[data-rl=d] input[data-rk=c]');i.value='#ff2a2a';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(450)
    cart["d_cor_px"] = pg.evaluate("window.__cmp()")
    # (c) a mesma cor, agora em resolução de exportação
    pg.evaluate("window.__cutaiT.qset(0,1,1,50)"); pg.wait_for_timeout(300)
    dim = pg.evaluate("window.__cutaiT.big(1)"); pg.wait_for_timeout(500)
    pg.evaluate("window.__mark()")
    pg.evaluate("document.querySelector('.rlc[data-rl=d] [data-rk=r]').click()"); pg.wait_for_timeout(500)
    r["export_res"] = {"canvas": dim, "cor_do_papel_px": pg.evaluate("window.__cmp()")}
    pg.evaluate("window.__cutaiT.big(0)"); pg.evaluate("window.__cutaiT.qset(0,0,1,50)"); pg.wait_for_timeout(300)
    r["cartoes"] = cart
    # (b) desfazer granular
    ir(0.9); pg.evaluate("window.__cutaiT.cs(0)"); pg.wait_for_timeout(500)
    pg.evaluate("window.__mark()")
    pg.evaluate("document.querySelector('#wfb [data-q=zp]').click()"); pg.wait_for_timeout(450)
    aplicou = pg.evaluate("window.__cmp()")
    pg.evaluate("window.__cutaiT.undo()"); pg.wait_for_timeout(500)
    r["desfazer"] = {"aplicou_px": aplicou, "apos_desfazer_px": pg.evaluate("window.__cmp()")}
    # papel também desfaz
    pg.evaluate("window.__mark()")
    pg.evaluate("document.querySelector('.rlc[data-rl=d] [data-rk=zp]').click()"); pg.wait_for_timeout(400)
    ap2 = pg.evaluate("window.__cmp()"); pg.evaluate("window.__cutaiT.undo()"); pg.wait_for_timeout(500)
    r["desfazer"]["papel_aplicou_px"] = ap2; r["desfazer"]["papel_apos_desfazer_px"] = pg.evaluate("window.__cmp()")
    # (d) Dividir com "Todas"
    pg.evaluate("document.querySelector('#sbm [data-sc=a]').click()"); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('cc1').click()"); pg.wait_for_timeout(400)
    r["dividir_todas"] = {"toast": pg.evaluate("document.getElementById('toast').textContent"), "escopo_trecho": pg.evaluate("document.querySelector('#sbm [data-sc=c]').getAttribute('aria-pressed')")}
    # (e) interruptores
    r["interruptores"] = pg.evaluate("""()=>{const i=document.querySelector('input.sw');if(!i)return null;const off=getComputedStyle(i);const a=[off.backgroundPosition,off.backgroundImage.length>20];i.checked=!i.checked;const on=getComputedStyle(i);return {pos_a:a[0],pos_b:on.backgroundPosition,tem_icone:a[1]&&on.backgroundImage.length>20}}""")
    ok = lambda v: v is not None and v > 40
    r["papeis_ok"] = ok(cart["m_negrito_px"]) and ok(cart["d_negrito_px"]) and ok(cart["d_cor_px"])
    r["export_res_ok"] = r["export_res"]["canvas"][0] >= 1080 and ok(r["export_res"]["cor_do_papel_px"])
    r["desfazer_ok"] = ok(aplicou) and r["desfazer"]["apos_desfazer_px"] < 150 and ok(ap2) and r["desfazer"]["papel_apos_desfazer_px"] < 150
    r["dividir_ok"] = "Este trecho" in r["dividir_todas"]["toast"] and r["dividir_todas"]["escopo_trecho"] == "true"
    r["interruptores_ok"] = bool(r["interruptores"]) and r["interruptores"]["pos_a"] != r["interruptores"]["pos_b"] and r["interruptores"]["tem_icone"]
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

def cen_acessibilidade(b):
    """Fase G: nomes acessíveis em todos os botões/campos, diálogos rotulados, linha do tempo por teclado, Esc fecha a folha."""
    pg, erros = abrir(b, "b_fala_pausas.mp4", mock=palavras_fala(), erros=[], qs="?teste=1")
    pelo_assistente(pg); pg.wait_for_timeout(1000)
    auditoria = """()=>{const nome=e=>(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title||(e.textContent||'').trim()||(e.querySelector('img[alt]')||{}).alt||'');
      const sem=[...document.querySelectorAll('button,[role=button],a[href]')].filter(e=>!nome(e)).map(e=>e.id||e.className||e.tagName);
      const campos=[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e=>!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title||(e.labels&&e.labels.length)||e.closest('label')||(e.closest('.r')&&e.closest('.r').querySelector('label,span')))).map(e=>e.id||e.name||e.type);
      const dlg=[...document.querySelectorAll('dialog,[role=dialog]')].filter(e=>!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby'))&&!e.querySelector('h3,b')).map(e=>e.id||e.tagName);
      return {botoes_sem_nome:sem,campos_sem_rotulo:campos,dialogos_sem_nome:dlg}}"""
    aud = pg.evaluate(auditoria)
    # linha do tempo por teclado
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=3"); pg.wait_for_timeout(500)
    pg.focus("#tl"); t0 = pg.evaluate("document.getElementById('v').currentTime")
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(200); t1 = pg.evaluate("document.getElementById('v').currentTime")
    pg.keyboard.press("Shift+ArrowRight"); pg.wait_for_timeout(200); t2 = pg.evaluate("document.getElementById('v').currentTime")
    pg.keyboard.press("Home"); pg.wait_for_timeout(200); t3 = pg.evaluate("document.getElementById('v').currentTime")
    papel = pg.evaluate("[document.getElementById('tl').getAttribute('role'),document.getElementById('tl').getAttribute('aria-label')]")
    # Esc fecha a folha
    pg.evaluate("window.CutAIEd.open('cp')"); pg.wait_for_timeout(500)
    abre = pg.evaluate("document.getElementById('app').classList.contains('open')")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
    fecha = not pg.evaluate("document.getElementById('app').classList.contains('open')")
    # Esc fecha diálogo nativo
    pg.evaluate("window.cfm('Teste?','Ok',()=>{})"); pg.wait_for_timeout(200)
    dlg_abre = pg.evaluate("document.getElementById('cfd').open"); pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    dlg_fecha = not pg.evaluate("document.getElementById('cfd').open")
    r = {"auditoria": aud, "auditoria_ok": not aud["botoes_sem_nome"] and not aud["campos_sem_rotulo"] and not aud["dialogos_sem_nome"],
         "teclado": {"papel": papel, "um_quadro": round(t1 - t0, 3), "um_segundo": round(t2 - t1, 2), "home_volta": t3 < 1.0}, "esc_folha": abre and fecha, "esc_dialogo": dlg_abre and dlg_fecha}
    r["teclado_ok"] = papel == ["slider", "Linha do tempo"] and abs((t1 - t0) - 1/30) < 0.01 and abs((t2 - t1) - 1) < 0.05 and t3 < 1.0
    r["erros"] = [e for e in erros if "fonts" not in str(e) and "blob" not in str(e) and "ERR_NAME" not in str(e)]
    return r

CEN = {  # v3: cores_fonte, legenda_final e legenda_caixa aposentados
         # (#sbx/#sbm removidos por desenho — N18; cobertura em video_N18/video_N17)
         # v3: cores_fonte e legenda_final aposentados — testavam controles removidos
         # (swatches [data-c], sliders [data-k], cartões .rlc, pílula #sbm, mode());
         # cobertura em tests/v3_tests.py: cor_aplica, fonte_aplica, editar_legenda.
         "acessibilidade": cen_acessibilidade, "abas_editor": cen_abas_editor, "qualidade": cen_qualidade, "legenda_barra": cen_legenda_barra, "legenda_escopo": cen_legenda_escopo, "legenda_matriz": cen_legenda_matriz, "timeline_pro": cen_timeline_pro, "alinhamento": cen_alinhamento, "consistencia_visual": cen_consistencia_visual, "transicoes": cen_transicoes, "aviso_legenda": cen_aviso_legenda, "nav_e_reprocessar": cen_nav_e_reprocessar, "rota_projetos": cen_rota_projetos, "app_unico": cen_app_unico, "legenda_cor_dinamica": cen_legenda_cor_dinamica, "cortes": cen_cortes, "cortes_assistente": lambda b: cen_cortes(b, True), "sincronia": cen_sincronia, "latencia": cen_latencia, "tempo_unico": cen_tempo_unico, "blocos_miniaturas": cen_blocos_miniaturas, "ferramentas": cen_ferramentas, "coluna_ferramentas": cen_coluna_ferramentas, "legendas_ferramentas": cen_legendas_ferramentas, "guias": cen_guias, "erros_transcricao": cen_erros_transcricao, "exportacao": cen_exportacao, "offline": cen_offline, "contraste": cen_contraste, "folhas": cen_folhas, "assistente_etapas": cen_assistente_etapas, "recuperacao": cen_recuperacao, "miniaturas_reserva": lambda b: cen_blocos_miniaturas(b, True),        "revezamento": cen_revezamento, "revezamento_assistente": lambda b: cen_revezamento(b, True), "layout": cen_layout, "arquivos": cen_arquivos, "console": cen_console, "cortes_fala": cen_cortes_fala, "emenda_ios": lambda b: cen_emenda_ios(b, 1), "emenda_ios_sem_desbloqueio": lambda b: cen_emenda_ios(b, 2)}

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

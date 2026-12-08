#!/usr/bin/env python3
"""CutAI Fase 11 — testes das correções do editor (vídeo do usuário, 2:53, iPhone real).
Uso:
  python3 tests/f11_tests.py [--only nome] [--list]
  Saída: tests/saida/f11.json
Reutiliza o harness (abrir/pelo_assistente/palavras_fala) e editor() de f10_tests.
Cada cenário devolve um dict com as medidas; os limites vivem em limites.json
(chaves "f11.*"). Os cenários antigos (v3_tests.py, f10_tests.py) continuam
a ser a referência de regressão.
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness as H
from f10_tests import editor

RAIZ = H.RAIZ
SAIDA = os.path.join(RAIZ, "tests", "saida", "f11.json")
_srv = [None]
_orig_servidor = H.servidor
def _servidor_cache():
    if _srv[0] is None:
        _srv[0] = _orig_servidor()
    return _srv[0]
H.servidor = _servidor_cache

JS_PAINEL = """(tab)=>{const pa=document.querySelector('.pa[data-p="'+tab+'"]');
  const r=pa?pa.getBoundingClientRect():null;
  return {on:pa?pa.classList.contains('on'):false, paH:r?Math.round(r.height):null,
    txt:(pa?pa.innerText:'').replace(/\\s+/g,' ').slice(0,120)}}"""

def centro_legenda(pg):
    return pg.evaluate("""()=>{const c=document.getElementById('c').getBoundingClientRect();
      const bb=window.__cutaiBB(); if(!bb) return null;
      return {x:c.left+bb.cx*c.width/540, y:c.top+bb.cy*c.height/960}}""")

def cen_abas_nao_vazias(b):
    """(2) Nenhuma aba abre vazia: Efeitos, Texto, Legendas, Cortes, Qualidade e
    Recursos de IA têm altura > 0 e texto visível em 390x844."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(400)
    out = {"assistente_ok": ok}
    for tab in ["an", "tx", "cp", "cu", "qa", "pj"]:
        pg.evaluate(f"window.CutAIEd.open('{tab}')")
        pg.wait_for_timeout(450)
        out[tab] = pg.evaluate(JS_PAINEL, tab)
    out["erros"] = H.relevantes(erros)
    return out

def cen_destaque_visivel(b):
    """(1) Cor de Destaque sempre visível: #corhero fora de <details>, altura >= 40,
    12 bolinhas; 'Cor personalizada…' e 'Degradê…' visíveis; Papel e busca de fonte
    visíveis; a folha não tem rolagem horizontal (as 12 bolinhas quebravam a folha)."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(400)
    pg.evaluate("window.CutAIEd.open('cp')")
    pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#csub [data-u=\"e\"]').click()")
    pg.wait_for_timeout(400)
    out = pg.evaluate("""()=>{const h=id=>{const e=document.getElementById(id); if(!e) return null;
        const r=e.getBoundingClientRect(); return {h:Math.round(r.height), w:Math.round(r.width),
        vis:r.height>0 && r.width>0, dentroDetails:!!e.closest('details')}};
      const pn=document.getElementById('pn');
      return {corHero:h('corhero'), corBase:h('corbase'), corHeroBtns:document.querySelectorAll('#corhero button').length,
        corBaseBtns:document.querySelectorAll('#corbase button').length,
        corCustom:h('corcustom'), corGrad:h('corgrad'), papel:h('papel'), qfon:h('qfon'),
        fontRows:document.querySelectorAll('#fontlist .wfc').length,
        pnSemRolagemH:pn.scrollWidth<=pn.clientWidth+1, pnSW:pn.scrollWidth, pnCW:pn.clientWidth,
        csub:[...document.querySelectorAll('#csub button')].map(x=>{const r=x.getBoundingClientRect();
          return {t:x.textContent.trim(), top:Math.round(r.top), h:Math.round(r.height)}})}}""")
    out["erros"] = H.relevantes(erros)
    return out

def cen_grade_sem_sobreposicao(b):
    """(3) Grade de estilos: cartões sem sobreposição, nomes sem corte, miniatura do
    Minimal Bold com tinta legível (antes: 'Pz' minúsculo — amostra no início da
    animação 'letters' + B sem normalizar)."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(400)
    pg.evaluate("window.CutAIEd.open('cp')")
    pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#csub [data-u=\"s\"]').click()")
    pg.wait_for_timeout(600)
    out = pg.evaluate("""()=>{const bs=[...document.querySelectorAll('#gal [data-p]')];
      const rs=bs.map(x=>{const r=x.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}});
      let sobre=0; for(let i=0;i<rs.length;i++) for(let j=i+1;j<rs.length;j++){
        const a=rs[i],c=rs[j];
        if(a.x<c.x+c.w-1&&c.x<a.x+a.w-1&&a.y<c.y+c.h-1&&c.y<a.y+a.h-1) sobre++;}
      const nomesCortados=bs.filter(x=>{const s=x.querySelector('small'); return s&&s.scrollWidth>s.clientWidth+1}).length;
      const mb=document.querySelector('#gal [data-p="minimal-bold"] canvas');
      let ink=0; if(mb){const g=mb.getContext('2d'); const d=g.getImageData(0,0,mb.width,mb.height).data;
        for(let i=0;i<d.length;i+=4){ if(d[i]>40||d[i+1]>40||d[i+2]>40) ink++; }}
      return {cartoes:bs.length, sobreposicoes:sobre, nomesCortados,
        minimalBoldTinta:ink, alturas:new Set(rs.map(r=>Math.round(r.h))).size}}""")
    out["erros"] = H.relevantes(erros)
    return out

def cen_pausa_fundo(b):
    """(6) Sair do app pausa tudo: visibilitychange com hidden=true pausa o vídeo e
    limpa o mediaSession (antes: o handler só agia durante a exportação)."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=0.5")
    pg.evaluate("document.getElementById('v').play()")
    pg.wait_for_timeout(500)
    out = {"tocando_antes": pg.evaluate("!document.getElementById('v').paused")}
    pg.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'))}""")
    pg.wait_for_timeout(400)
    out.update(pg.evaluate("()=>({pausado:document.getElementById('v').paused,"
      " mediaSessionLimpo:!navigator.mediaSession || navigator.mediaSession.metadata===null})"))
    pg.evaluate("()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true})}")
    out["erros"] = H.relevantes(erros)
    return out

def cen_selecao_previa(b):
    """(11) Manipulação direta na prévia: tocar seleciona (borda + alças + folha
    Editar legenda sincronizada), arrastar move, alça de canto e pinça de 2 dedos
    redimensionam (refletindo no slider), tocar fora desseleciona, Excluir apaga."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(500)
    c0 = centro_legenda(pg)
    pg.touchscreen.tap(c0["x"], c0["y"])
    pg.wait_for_timeout(600)
    out = {"toque": pg.evaluate("""()=>({selC:window.__cutai.st().selC,
      sbxVisivel:!document.getElementById('sbx').hidden,
      folha:document.getElementById('pn').dataset.t,
      subEditarLegenda:document.querySelector('#csub [data-u="e"]').getAttribute('aria-pressed')})""")}
    c1 = centro_legenda(pg)
    eff0 = pg.evaluate("window.__cutaiT.eff()")
    pg.mouse.move(c1["x"], c1["y"]); pg.mouse.down()
    pg.mouse.move(c1["x"]+40, c1["y"]-30, steps=10); pg.mouse.up()
    pg.wait_for_timeout(400)
    eff1 = pg.evaluate("window.__cutaiT.eff()")
    out["arrastar"] = {"x_antes": eff0["x"], "x_depois": eff1["x"],
      "y_antes": eff0["y"], "y_depois": eff1["y"], "selC": pg.evaluate("window.__cutai.st().selC")}
    sbx = pg.evaluate("""()=>{const r=document.querySelector('#sbx .ss').getBoundingClientRect();
      return {x:r.left+r.width/2, y:r.top+r.height/2}}""")
    size0 = pg.evaluate("window.__cutaiT.eff().size")
    pg.mouse.move(sbx["x"], sbx["y"]); pg.mouse.down()
    pg.mouse.move(sbx["x"]+30, sbx["y"]+30, steps=8); pg.mouse.up()
    pg.wait_for_timeout(400)
    out["alca"] = {"size_antes": size0, "size_depois": pg.evaluate("window.__cutaiT.eff().size"),
      "edsize": pg.evaluate("document.getElementById('edsize').value")}
    c2 = centro_legenda(pg)
    cdp = pg.context.new_cdp_session(pg)
    size_p0 = pg.evaluate("window.__cutaiT.eff().size")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
      {"x": c2["x"]-25, "y": c2["y"], "id": 1}, {"x": c2["x"]+25, "y": c2["y"], "id": 2}]})
    pg.wait_for_timeout(150)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [
      {"x": c2["x"]-60, "y": c2["y"], "id": 1}, {"x": c2["x"]+60, "y": c2["y"], "id": 2}]})
    pg.wait_for_timeout(150)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    pg.wait_for_timeout(700)  # Fase 12: o app ignora toque fora até 500 ms após a pinça (Fase 11: fim da pinça não é toque fora); 400 ms caía dentro da guarda
    out["pinca"] = {"size_antes": size_p0, "size_depois": pg.evaluate("window.__cutaiT.eff().size"),
      "selC": pg.evaluate("window.__cutai.st().selC")}
    g = pg.evaluate("()=>{const c=document.getElementById('c').getBoundingClientRect();"
      "return {x:c.left+20,y:c.top+100}}")  # Fase 12: o ponto antigo (centro, topo+30) caía no botão A- da barra #wfb, que sobrepõe o topo da prévia; o tap fora tem que ser em área vazia do canvas
    pg.touchscreen.tap(g["x"], g["y"])
    pg.wait_for_timeout(400)
    out["deselecionar"] = pg.evaluate("()=>({selC:window.__cutai.st().selC,"
      " sbxOculta:document.getElementById('sbx').hidden})")
    c3 = centro_legenda(pg)
    pg.touchscreen.tap(c3["x"], c3["y"])
    pg.wait_for_timeout(500)
    n0 = pg.evaluate("window.__cutaiT.n()")
    pg.evaluate("document.querySelector('#sbx .sx').click()")
    pg.wait_for_timeout(400)
    out["excluir"] = {"clips_antes": n0, "clips_depois": pg.evaluate("window.__cutaiT.n()")}
    out["erros"] = H.relevantes(erros)
    return out

def cen_sem_perda_reload(b):
    """(7) Recarregar no meio da edição não perde o projeto: botão de retomada
    aparece, vídeo + palavras + override por trecho voltam intactos."""
    pg, erros, ok = editor(b)
    pg.evaluate("window.__cutaiT.cs(0)")
    pg.evaluate("()=>{const s=document.getElementById('edsize'); s.value=12;"
      " s.dispatchEvent(new Event('input',{bubbles:true}));"
      " s.dispatchEvent(new Event('change',{bubbles:true}));}")
    pg.wait_for_timeout(800)
    eff_antes = pg.evaluate("window.__cutaiT.eff()")
    pg.reload(wait_until="load")
    pg.wait_for_timeout(2000)
    rsm = pg.evaluate("()=>{const e=document.getElementById('rsm');"
      " return e?{visivel:!e.hidden, txt:e.textContent.trim()}:null}")
    pg.evaluate("document.getElementById('rsm').click()")
    pg.wait_for_timeout(4000)
    depois = pg.evaluate("""()=>{window.__cutaiT.cs(0);
      return {temVideo:!!document.getElementById('v').src,
      nPalavras:window.__cutaiT.st().n, eff:window.__cutaiT.eff()}}""")
    out = {"rsm": rsm, "size_antes": eff_antes["size"],
      "temVideo": depois["temVideo"], "nPalavras": depois["nPalavras"],
      "size_depois": depois["eff"]["size"], "erros": H.relevantes(erros)}
    return out

def cen_qualidade_real(b):
    """(9) Qualidade diz a saída real em cada combinação; 'Segure para ver o
    original' desliga o filtro enquanto segura e volta ao soltar."""
    pg, erros, ok = editor(b)
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(400)
    hints = {}
    for sq, up, idl in [(0, 0, 1), (1, 0, 1), (0, 1, 1), (1, 1, 0)]:
        pg.evaluate(f"window.__cutaiT.qset({sq},{up},{idl},50)")
        pg.wait_for_timeout(200)
        hints[f"sq{sq}_up{up}"] = pg.evaluate("document.getElementById('qah').textContent")
    qcmp = pg.evaluate("""async ()=>{const C=document.getElementById('c'), g=C.getContext('2d');
      function ms(){const d=g.getImageData(0,0,C.width,C.height).data; let s=0,n=0;
        for(let i=0;i<d.length;i+=64){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]); s+=(mx-mn); n++;}
        return s/n;}
      window.__cutaiT.qset(1,0,1,50); await new Promise(r=>setTimeout(r,300));
      const a=ms(); const btn=document.getElementById('qcmp');
      btn.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
      await new Promise(r=>setTimeout(r,300)); const h=ms();
      btn.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
      await new Promise(r=>setTimeout(r,300)); const c=ms();
      return {comFiltro:+a.toFixed(1), segurando:+h.toFixed(1), depois:+c.toFixed(1)}}""")
    out = {"hints": hints, "qcmp": qcmp, "erros": H.relevantes(erros)}
    return out

def cen_motor_linhas(b):
    """(3b) Linhas da legenda com respiro: no Fernando Luz, grupo de 2 linhas tem
    vão entre glifos >= 0.18*B (antes: padrão 0.12*B deixava as linhas coladas).
    Presets com gb explícito não mudam."""
    pg, erros, ok = editor(b)
    out = pg.evaluate("""()=>{const P=CutAILeg.presetById('fernando-luz');
      const c=document.createElement('canvas').getContext('2d');
      const grp=[{w:'entrar',s:0,e:.5},{w:'em',s:.5,e:.8},{w:'contato',s:.8,e:1.4}];
      const L=Legendas._layout(c,P,grp,540,960,{cx:270,cy:600,B:64});
      const ls=L.lines; if(ls.length<2) return {linhas:ls.length};
      const vao=(ls[1].yc-ls[0].yc)-(ls[0].cap+ls[1].cap)/2;
      return {linhas:ls.length, vaoPx:+vao.toFixed(1), vaoEmB:+(vao/64).toFixed(3)}}""")
    out["erros"] = H.relevantes(erros)
    return out

def cen_cortes_sem_corte(b):
    """(8) Folha Editar/Cortes sem texto cortado: nenhum .r, botão ou rótulo com
    scrollWidth maior que clientWidth."""
    pg, erros, ok = editor(b)
    pg.evaluate("window.CutAIEd.open('cu')")
    pg.wait_for_timeout(500)
    out = pg.evaluate("""()=>{const bad=[];
      document.querySelectorAll('.pa[data-p="cu"] .r, .pa[data-p="cu"] button, .pa[data-p="cu"] label').forEach(el=>{
        if(el.scrollWidth > el.clientWidth+1 && el.clientWidth>0)
          bad.push({t:el.textContent.trim().slice(0,40), sw:el.scrollWidth, cw:el.clientWidth})});
      return {cortados:bad}}""")
    out["erros"] = H.relevantes(erros)
    return out

def cen_fps_folha(b):
    """(5) Reprodução com a folha aberta não trava: fps medido por rAF durante 3 s
    com a folha Legendas aberta (headless: referência, o número do iPhone vale mais)."""
    pg, erros, ok = editor(b)
    for _p in list(pg.context.pages):
        if _p is not pg:
            try: _p.close()
            except Exception: pass
    pg.evaluate("document.getElementById('v').currentTime=0.5")
    pg.evaluate("document.getElementById('v').play()")
    pg.wait_for_timeout(300)
    fps_fechada = pg.evaluate("""()=>new Promise(res=>{let n=0;const t0=performance.now();
      function f(){n++; if(performance.now()-t0<3000) requestAnimationFrame(f);
        else res(n/((performance.now()-t0)/1000));} requestAnimationFrame(f);})""")
    pg.evaluate("window.CutAIEd.open('cp')")
    pg.wait_for_timeout(300)
    fps_folha = pg.evaluate("""()=>new Promise(res=>{let n=0;const t0=performance.now();
      function f(){n++; if(performance.now()-t0<3000) requestAnimationFrame(f);
        else res(n/((performance.now()-t0)/1000));} requestAnimationFrame(f);})""")
    pg.evaluate("document.getElementById('v').pause()")
    out = {"fps_fechada": round(fps_fechada, 1), "fps_folha_cp": round(fps_folha, 1),
      "erros": H.relevantes(erros)}
    return out

def cen_larguras(b):
    """(10) Varredura 360–430 px: abas Efeitos/Texto abrem com conteúdo e a folha
    não tem rolagem horizontal em 360x844 nem 430x844."""
    out = {}
    for larg in (360, 430):
        pg, erros = H.abrir(b, "b_fala_pausas.mp4", larg=larg, alt=844,
                            mock=H.palavras_fala(), erros=[], qs="?teste=1")
        ok = H.pelo_assistente(pg)
        pg.evaluate("document.getElementById('v').currentTime=1.0")
        pg.wait_for_timeout(400)
        res = {"assistente_ok": ok}
        for tab in ["an", "tx"]:
            pg.evaluate(f"window.CutAIEd.open('{tab}')")
            pg.wait_for_timeout(450)
            res[tab] = pg.evaluate(JS_PAINEL, tab)
        res["pnSemRolagemH"] = pg.evaluate(
            "()=>{const pn=document.getElementById('pn');"
            " return pn.scrollWidth<=pn.clientWidth+1}")
        res["erros"] = H.relevantes(erros)
        out[f"{larg}x844"] = res
        pg.context.close()
    return out

CENARIOS = [
    ("abas_nao_vazias", cen_abas_nao_vazias),
    ("destaque_visivel", cen_destaque_visivel),
    ("grade_sem_sobreposicao", cen_grade_sem_sobreposicao),
    ("pausa_fundo", cen_pausa_fundo),
    ("selecao_previa", cen_selecao_previa),
    ("sem_perda_reload", cen_sem_perda_reload),
    ("qualidade_real", cen_qualidade_real),
    ("motor_linhas", cen_motor_linhas),
    ("cortes_sem_corte", cen_cortes_sem_corte),
    ("fps_folha", cen_fps_folha),
    ("larguras_360_430", cen_larguras),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default=None)
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()
    if args.list:
        print("\n".join(n for n, _ in CENARIOS))
        return
    from playwright.sync_api import sync_playwright
    limites = {}
    try:
        limites = json.load(open(os.path.join(RAIZ, "tests", "limites.json")))
    except Exception:
        pass
    out = {}
    srv = H.servidor()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                    "--mute-audio=false"])
        for nome, fn in CENARIOS:
            if args.only and nome != args.only:
                continue
            print("== f11:", nome, flush=True)
            try:
                out[nome] = fn(b)
            except Exception as e:
                out[nome] = {"erro": str(e)[:400]}
        b.close()
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    try:
        prev = json.load(open(SAIDA)) if os.path.exists(SAIDA) else {}
    except Exception:
        prev = {}
    prev.update(out)
    with open(SAIDA, "w") as f:
        json.dump(prev, f, indent=2, ensure_ascii=False)
    print(json.dumps(out, indent=2, ensure_ascii=False))
    lim11 = {k[4:]: v for k, v in limites.items() if k.startswith("f11.")}
    falhas = H.checar(out, lim11)
    print("FALHAS F11:", *falhas, sep="\n  - ") if falhas else print("F11: sem falhas nos limites")

if __name__ == "__main__":
    main()

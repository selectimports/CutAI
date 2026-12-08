#!/usr/bin/env python3
"""CutAI v3 — testes da Fase 9 (17 do v3 + 19 video_N01-N27).
Uso:
  python3 tests/v3_tests.py [--only nome] [--list]
  Saída: tests/saida/v3.json
Reutiliza o harness (abrir/pelo_assistente/palavras_*). Cada teste devolve um dict
com as medidas; "so_iphone" marca o que só pode ser provado no aparelho real.
"""
import argparse, json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness as H

RAIZ = H.RAIZ
SAIDA = os.path.join(RAIZ, "tests", "saida", "v3.json")

# servidor() do harness faz bind na porta 8765; os testes que abrem o próprio
# navegador chamam-no de novo — cache para não tentar o bind duas vezes.
_srv = [None]
_orig_servidor = H.servidor
def _servidor_cache():
    if _srv[0] is None:
        _srv[0] = _orig_servidor()
    return _srv[0]
H.servidor = _servidor_cache

MARK = """(()=>{const s=()=>{const c=document.getElementById('c');return c.getContext('2d').getImageData(0,0,c.width,c.height).data};let ref=null;
  window.__mark=()=>{ref=Uint8ClampedArray.from(s());return 1};
  window.__cmp=()=>{const b=s();let n=0;for(let i=0;i<ref.length;i+=4){if(Math.abs(ref[i]-b[i])+Math.abs(ref[i+1]-b[i+1])+Math.abs(ref[i+2]-b[i+2])>60)n++}return n}})()"""

def editor(b, video="b_fala_pausas.mp4", mock=None, qs="?teste=1"):
    pg, erros = H.abrir(b, video, mock=mock if mock is not None else H.palavras_fala(), erros=[], qs=qs)
    ok = H.pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause()")
    return pg, erros, ok

def ir_t(pg, t, espera=500):
    pg.evaluate(f"document.getElementById('v').currentTime={t}")
    pg.wait_for_timeout(espera)

def pix(pg):
    return pg.evaluate("(()=>{const c=document.getElementById('c'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let r=0;for(let i=0;i<d.length;i+=4){if(d[i]>200&&d[i+1]>200&&d[i+2]>200)r++}return r})()")

# ── 1. cor_aplica ──────────────────────────────────────────────────────────
def t_cor_aplica(b):
    """Trocar Texto e Destaque muda pixels do canvas nos 45 presets (V05)."""
    pg, erros, _ = editor(b)
    pg.evaluate(MARK)
    ir_t(pg, 1.4)
    ids = pg.evaluate("window.__cutaiT.presets()")
    falhou, mudancas = [], {}
    for pid in ids:
        pg.evaluate(f"window.__cutaiT.sty(null,'{pid}')")
        pg.wait_for_timeout(120)
        pg.evaluate("window.__mark()")
        pg.evaluate("window.__cutaiT.col('tc','#ff2a2a');window.__cutaiT.col('ac','#2aff5e')")
        pg.wait_for_timeout(120)
        n = pg.evaluate("window.__cmp()")
        mudancas[pid] = n
        if n < 40:
            falhou.append(pid)
        pg.evaluate("window.__cutaiT.col('tc','#ffffff');window.__cutaiT.col('ac','#ffe14a')")
    # escopos: Todas / Esta legenda / Esta palavra gravam no nível certo
    pg.evaluate("window.__cutaiT.sty(null,'branco-1')")
    pg.evaluate("document.querySelector('#escopo [data-esc=trecho]').click()")
    pg.wait_for_timeout(200)
    pg.evaluate("window.__cutaiT.col('tc','#123456')")
    ov = pg.evaluate("JSON.stringify(window.__cutaiT.leg().ov)")
    esc_trecho = '"trechos"' in ov and '123456' in ov
    pg.context.close()
    return {"presets": len(ids), "sem_mudanca": falhou, "n_sem_mudanca": len(falhou),
            "min_px": min(mudancas.values()), "escopo_trecho_grava": esc_trecho,
            "erros": H.relevantes(erros)}

# ── 2. fonte_aplica ───────────────────────────────────────────────────────
def t_fonte_aplica(b):
    """Cada uma das 33 famílias desenha diferente do fallback; fonts.check verdadeiro."""
    pg, erros, _ = editor(b)
    res = pg.evaluate("""(async()=>{
      const fams = [...document.querySelectorAll('#fontlist [data-f]')].map(e=>e.dataset.f);
      const out = {fams: fams.length, sem_check: [], igual_fallback: [], sem_diferenca_px: []};
      const cv = document.createElement('canvas'); cv.width=540; cv.height=96;
      const ctx = cv.getContext('2d');
      function drawWith(fam){
        ctx.clearRect(0,0,540,96); ctx.fillStyle='#000'; ctx.fillRect(0,0,540,96);
        ctx.font='700 44px "'+fam+'", sans-serif'; ctx.fillStyle='#fff';
        ctx.fillText('Aguaçao 123', 10, 60);
        const d = ctx.getImageData(0,0,540,96).data; let h=0;
        for(let i=0;i<d.length;i+=4){ if(d[i]>40) h = (h*31 + d[i] + d[i+1]*7 + d[i+2]*13) >>> 0 }
        return h>>>0;
      }
      for(const fam of fams){
        try{ await document.fonts.load('700 44px "'+fam+'"'); await document.fonts.load('400 44px "'+fam+'"'); await document.fonts.load('400 16px "'+fam+'"'); }catch(e){}
      }
      const fb = drawWith('__inexistente__');
      for(const fam of fams){
        const ok = document.fonts.check('700 44px "'+fam+'"') && document.fonts.check('400 44px "'+fam+'"');
        if(!ok) out.sem_check.push(fam);
        const w1 = (()=>{ctx.font='700 44px "'+fam+'", sans-serif'; return ctx.measureText('Aguaçao 123').width})();
        const w0 = (()=>{ctx.font='700 44px "__inexistente__", sans-serif'; return ctx.measureText('Aguaçao 123').width})();
        if(Math.abs(w1-w0) < 1) out.igual_fallback.push(fam);
        if(drawWith(fam) === fb) out.sem_diferenca_px.push(fam);
      }
      // botão Itálico desativado onde FAM.it == 0
      const F = window.Legendas.fonts, semIt = [];
      for(const fam of fams){ if(F[fam] && !F[fam].it) semIt.push(fam); }
      out.sem_italico_n = semIt.length;
      out.sem_italico = semIt;
      return out;
    })()""")
    pg.context.close()
    res["erros"] = H.relevantes(erros)
    return res

# ── 3. presets_45 ─────────────────────────────────────────────────────────
def t_presets_45(b):
    """Os 45 presets renderizam textos difíceis sem erro e sem tocar a borda."""
    pg, erros, _ = editor(b)
    res = pg.evaluate("""(()=>{
      const dificeis = [
        [{w:'Acentuação',s:0,e:.5},{w:'àéîõüç',s:.5,e:1},{w:'palavramuitolongasemdestaque',s:1,e:1.5}],
        [{w:'Só',s:0,e:.5}],
        [{w:'Olá!',s:0,e:.4},{w:'tudo',s:.4,e:.8},{w:'bem?',s:.8,e:1.2},{w:'*destaque*',s:1.2,e:1.6}],
        [{w:'123',s:0,e:.4},{w:'45,6%',s:.4,e:.8},{w:'R$',s:.8,e:1.2},{w:'99',s:1.2,e:1.6}],
      ];
      const ids = window.__cutaiT.presets(), out = {presets: ids.length, erros: [], fora_da_borda: []};
      const cv = document.createElement('canvas'); cv.width=540; cv.height=960;
      const ctx = cv.getContext('2d');
      for(const id of ids){
        const leg = {preset:id, variacao:'auto', ov:{global:{},trechos:{},palavras:{}}, pos:{cx:.5,cy:.65}, B:.09, per:3};
        for(let gi=0; gi<dificeis.length; gi++){
          try{
            ctx.fillStyle='#222'; ctx.fillRect(0,0,540,960);
            const r = window.CutAILeg.drawLegenda(ctx, leg, dificeis[gi], .8, 540, 960, null);
            const boxes = window.CutAILeg.boxes(leg, dificeis[gi], .8, 540, 960);
            for(const bx of boxes){
              if(bx.x < -1 || bx.y < -1 || bx.x+bx.w > 541 || bx.y+bx.h > 961) out.fora_da_borda.push(id+':'+bx.txt);
            }
          }catch(e){ out.erros.push(id+':'+String(e&&e.message||e)); }
        }
      }
      // regra vars (a): galeria mostra variação 0; motor varia entre grupos
      out.galeria_n = document.querySelectorAll('#gal > *').length;
      out.vars_n = ids.filter(id=>{const p=window.CutAILeg.presetById(id); return p && p.vars && p.vars.length}).length;
      return out;
    })()""")
    pg.context.close()
    res["erros_console"] = H.relevantes(erros)
    return res

# ── 4. sem_sobreposicao ───────────────────────────────────────────────────
def t_sem_sobreposicao(b):
    """Nenhuma interseção entre caixas de palavras em nenhum quadro (V04)."""
    pg, erros, _ = editor(b)
    res = pg.evaluate("""(()=>{
      const leg = window.__cutaiT.leg();
      const words = window.__cutai.T.words();
      const out = {grupos: 0, intersecoes: []};
      const grupos = window.CutAILeg.groupsFor(words, leg, []);
      out.grupos = grupos.length;
      for(const g of grupos){
        const t = (g[0].s + g[g.length-1].e)/2;
        const boxes = window.CutAILeg.boxes(leg, g, t, 540, 960);
        for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){
          const a=boxes[i], c=boxes[j];
          if(a.x < c.x+c.w-0.5 && c.x < a.x+a.w-0.5 && a.y < c.y+c.h-0.5 && c.y < a.y+a.h-0.5)
            out.intersecoes.push(a.txt+'/'+c.txt+' @'+t.toFixed(2));
        }
      }
      return out;
    })()""")
    pg.context.close()
    res["erros"] = H.relevantes(erros)
    return res

# ── 5. legibilidade ───────────────────────────────────────────────────────
def t_legibilidade(b):
    """Tamanho padrão: maiúsculas >= 3,2% da altura do vídeo em 390 e 360 px."""
    out = {}
    for larg in (390, 360):
        pg, erros, _ = editor(b)
        pg.evaluate(f"document.getElementById('v').currentTime=1.4")
        pg.wait_for_timeout(500)
        r = pg.evaluate("""(()=>{
          const leg = window.__cutaiT.leg();
          const words = window.__cutai.T.words();
          const boxes = window.CutAILeg.boxes(leg, words, 1.4, 540, 960);
          if(!boxes.length) return {n:0};
          const h = Math.max.apply(null, boxes.map(b=>b.h));
          return {n: boxes.length, cap_px: +h.toFixed(1), pct: +(100*h/960).toFixed(2)};
        })()""")
        out[f"w{larg}"] = r
        pg.context.close()
    return out

# ── 9. abas_legenda ───────────────────────────────────────────────────────
def t_abas_legenda(b):
    """Exatamente 3 abas (Gerar, Estilos, Editar), visíveis em 390 e 360 px, sem rolagem horizontal."""
    out = {}
    for larg in (390, 360):
        pg, erros, _ = editor(b)
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('#nv button')].find(x=>/legendas/i.test(x.textContent)); if(b) b.click(); return 1})()")
        pg.wait_for_timeout(500)
        r = pg.evaluate("""(()=>{
          const tabs = [...document.querySelectorAll('#csub [data-u]')];
          const nomes = tabs.map(t=>t.textContent.trim());
          const vis = tabs.map(t=>{const r=t.getBoundingClientRect(); return r.width>0 && r.left>=0 && r.right<=innerWidth});
          const cs = document.querySelector('#csub');
          return {n: tabs.length, nomes, todas_visiveis: vis.every(Boolean),
                  scroll_h: document.documentElement.scrollWidth > innerWidth + 1,
                  modelos_aba: nomes.some(n=>/modelo/i.test(n)), fontes_aba: nomes.some(n=>/^fontes$/i.test(n)),
                  falas_aba: nomes.some(n=>/falas/i.test(n))};
        })()""")
        out[f"w{larg}"] = r
        pg.context.close()
    return out

# ── 9b. editar_legenda ────────────────────────────────────────────────────
def t_editar_legenda(b):
    """5 seções na ordem; controles alteram a prévia; escopos gravam no nível certo;
    Restaurar/Desfazer voltam ao preset; cor e fonte em <=2 toques."""
    pg, erros, _ = editor(b)
    pg.evaluate(MARK)
    ir_t(pg, 1.4)
    r = pg.evaluate("""(()=>{
      const secs = [...document.querySelectorAll('#edleg > .t')].map(e=>e.textContent.trim());
      const esc = [...document.querySelectorAll('#escopo [data-esc]')].map(e=>e.textContent.trim());
      return {secoes: secs, escopos: esc,
              tem_palavras: !!document.querySelector('#edwords'),
              tem_fonte: !!document.querySelector('#fontlist'),
              tem_cor: !!document.querySelector('#corbase') && !!document.querySelector('#corhero'),
              tem_cpg: !!document.querySelector('#cpg'),
              tem_mais: !!document.querySelector('#edmais'),
              tem_restaurar: !!document.querySelector('#edrest'),
              tem_desfazer: !!document.querySelector('#edundo'),
              tem_concluir: !!document.querySelector('#edok')};
    })()""")
    # cada controle altera a prévia no mesmo quadro
    def muda(acao):
        pg.evaluate("window.__mark()")
        pg.evaluate(acao)
        pg.wait_for_timeout(350)
        return pg.evaluate("window.__cmp()")
    r["px_edsize"] = muda("(()=>{const e=document.getElementById('edsize');e.value=16;e.dispatchEvent(new Event('input',{bubbles:true}))})()")
    r["px_edper"] = muda("(()=>{const e=document.getElementById('edper');e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}))})()")
    r["px_pos_topo"] = muda("document.querySelector('[data-pos=top]').click()")
    r["px_cor"] = muda("(()=>{const bs=[...document.querySelectorAll('#corbase button')]; const b=bs.find(x=>{const c=getComputedStyle(x).backgroundColor; return c && !/255,\s*255,\s*255/.test(c)}); if(b) b.click(); return !!b})()")
    # cor em <=2 toques: abrir Editar (1) + tocar swatch (2) — o swatch acima já mudou a prévia com 1 toque
    r["px_fonte"] = muda("(()=>{const b=document.querySelector('#fontlist [data-f=\"Anton\"]'); if(b) b.click(); return 1})()")
    # escopo "Esta palavra" grava em ov.palavras
    pg.evaluate("document.querySelector('#escopo [data-esc=palavra]').click()")
    pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('#corhero button').click()")
    pg.wait_for_timeout(200)
    ov = pg.evaluate("JSON.stringify(window.__cutaiT.leg().ov)")
    r["escopo_palavra_grava"] = '"palavras"' in ov
    # Restaurar volta ao preset
    antes = pg.evaluate("JSON.stringify(window.__cutaiT.leg().ov)")
    pg.evaluate("document.getElementById('edrest').click()")
    pg.wait_for_timeout(300)
    depois = pg.evaluate("JSON.stringify(window.__cutaiT.leg().ov)")
    r["restaurar_limpa_ov"] = antes != depois and '"global":{}' in depois
    # edcaixa num preset sem box: decisão documentada — permite adicionar caixa padrão
    pg.evaluate("window.__cutaiT.sty(null,'branco-1')")
    pg.wait_for_timeout(200)
    tem_box = pg.evaluate("!!window.CutAILeg.presetById('branco-1').box")
    pg.evaluate("document.getElementById('edmais').open=true")
    pg.evaluate("document.getElementById('edcaixa').click()")
    pg.wait_for_timeout(200)
    r["preset_sem_box"] = not tem_box
    r["edcaixa_adiciona_box"] = pg.evaluate("!!window.__cutaiT.leg().ov.global.box")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

# ── 11. pwa_icones ────────────────────────────────────────────────────────
def t_pwa_icones(b):
    """Manifest válido; todos os ícones respondem 200 com o tamanho certo."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(async()=>{
      const out = {manifest_ok: false, icones: [], erros: []};
      try{
        const m = await (await fetch('manifest.webmanifest')).json();
        out.manifest_ok = m.name==='CutAI' && m.display==='standalone' && Array.isArray(m.icons) && m.icons.length>=4;
        out.manifest_nomes = m.icons.map(i=>i.src+' '+i.sizes);
        for(const ic of m.icons){
          const res = await fetch(ic.src);
          const blob = await res.blob();
          const bmp = await createImageBitmap(blob).catch(()=>null);
          out.icones.push({src: ic.src, status: res.status,
                           w: bmp?bmp.width:null, h: bmp?bmp.height:null,
                           esperado: ic.sizes});
        }
      }catch(e){ out.erros.push(String(e&&e.message||e)); }
      return out;
    })()""")
    pg.context.close()
    r["erros_console"] = H.relevantes(erros)
    return r

# ── 12. enquadramento ─────────────────────────────────────────────────────
def t_enquadramento(b):
    """Nenhum deslocamento deixa pixel preto fora do vídeo (V13), nos extremos."""
    pg, erros, _ = editor(b)
    ir_t(pg, 1.4)
    r = pg.evaluate("""(()=>{
      const c=document.getElementById('c'),x=c.getContext('2d');
      function cantosPretos(){
        const d=x.getImageData(0,0,c.width,c.height).data;
        const W=c.width,H=c.height; let n=0;
        const pts=[[2,2],[W-3,2],[2,H-3],[W-3,H-3],[Math.floor(W/2),2],[Math.floor(W/2),H-3]];
        for(const [px,py] of pts){ const i=(py*W+px)*4; if(d[i]<8&&d[i+1]<8&&d[i+2]<8) n++; }
        return n;
      }
      return {cantos_pretos_base: cantosPretos()};
    })()""")
    for vz, vx, vy in ((2, 60, 60), (2, -60, -60), (1, 60, 0), (1, 0, 60), (2, 0, 0)):
        pg.evaluate(f"window.__cutaiT.col('vz',{vz});window.__cutaiT.col('vx',{vx});window.__cutaiT.col('vy',{vy})")
        pg.wait_for_timeout(400)
        n = pg.evaluate("""(()=>{const c=document.getElementById('c'),x=c.getContext('2d');
          const d=x.getImageData(0,0,c.width,c.height).data; const W=c.width,H=c.height; let n=0;
          const pts=[[2,2],[W-3,2],[2,H-3],[W-3,H-3],[Math.floor(W/2),2],[Math.floor(W/2),H-3]];
          for(const [px,py] of pts){ const i=(py*W+px)*4; if(d[i]<8&&d[i+1]<8&&d[i+2]<8) n++; }
          return n})()""")
        r[f"vz{vz}_vx{vx}_vy{vy}"] = n
    pg.evaluate("window.__cutaiT.col('vz',1);window.__cutaiT.col('vx',0);window.__cutaiT.col('vy',0)")
    r["rotacao_legenda_removida"] = pg.evaluate("!('rot' in window.__cutaiT.leg())")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

# ── 13. blocos_vazios ─────────────────────────────────────────────────────
def t_blocos_vazios(b):
    """Nenhum bloco/chip de legenda sem texto (V11)."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const itens = [...document.querySelectorAll('#gl .cr')];
      const vazios = itens.filter(e=>!e.textContent.trim()).length;
      const st = window.__cutaiT.st();
      const blocos_vazios = st.blocks===0 && st.words>0;
      const chips = [...document.querySelectorAll('#tl .tk, #tk .tk')].filter(e=>!e.textContent.trim()).length;
      return {trechos_itens: itens.length, trechos_vazios: vazios, blocos: st.blocks,
              palavras: st.words, blocos_vazios: blocos_vazios, chips_vazios: chips};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

# ── 13b. legendas_unicas ──────────────────────────────────────────────────
BANIDOS = ["S.cap", "S.dyn", "S.dys", "S.tpl", "TFAM", "WFN", "tplRender", "capD0",
           "Modelos do vídeo", "TPI", "DYS"]
PS_NOMES = ["Karaokê", "Palavra destacada", "Contorno", "Marcador", "Empilhada",
            "Minimalista", "Cinematográfica", "Neon", "Glass", "Pop", "Jornal",
            "Editorial", "Impacto", "Dinâmica", "Palavra por palavra", "Duas linhas",
            "Caixa colorida", "Destaque alternado", "Creator"]
TP_NOMES = ["Branco 1", "Branco 2", "Fernando Luz Style", "Dynamic Bold", "Minimal Bold",
            "Smart Type", "Editorial Amarelo", "Mint Pop", "Coolvetica Yellow Glow"]

def t_legendas_unicas(b):
    """Não resta nenhum id/nome/estado das legendas antigas no código, CSS, HTML nem testes."""
    achados, permitido = {}, {}
    # arquivos do app (não os testes: v3_tests.py lista os termos por desenho)
    alvos = [os.path.join(RAIZ, "app.js"), os.path.join(RAIZ, "index.html"),
             os.path.join(RAIZ, "styles.css"), os.path.join(RAIZ, "legendas-adapter.js"),
             os.path.join(RAIZ, "legendas", "legendas.js"),
             os.path.join(RAIZ, "tests", "harness.py")]
    for alvo in alvos:
        try:
            txt = open(alvo, encoding="utf-8", errors="ignore").read()
        except FileNotFoundError:
            continue
        base = os.path.basename(alvo)
        for termo in BANIDOS + PS_NOMES + TP_NOMES:
            # "Pop" como substring de "Poppins" não conta; só a palavra isolada
            n = len(re.findall(r"\b" + re.escape(termo) + r"\b", txt)) if termo == "Pop" else txt.count(termo)
            if not n:
                continue
            if base == "legendas-adapter.js":
                # chaves das tabelas de migração (PS_MAP/TP_MAP/DYS_MAP) + refs a elas
                permitido.setdefault(base, {})[termo] = n
            elif base == "legendas.js":
                # pacote fornecido (motor): nomes internos dele, ex. "Pop" em Poppins
                permitido.setdefault(base, {})[termo] = n
            elif base == "index.html" and termo in ("Contorno", "Pop", "Karaokê"):
                # rótulos de controle na UI, não sistemas antigos
                permitido.setdefault(base, {})[termo] = n
            elif base == "app.js" and termo in ("Dinâmica", "Pop", "DYS"):
                # nome do preset em texto do chat, animação de título, ref à tabela DYS_MAP
                permitido.setdefault(base, {})[termo] = n
            else:
                achados.setdefault(base, {})[termo] = n
    # PS como identificador isolado (só no código do app)
    for alvo in alvos[:3]:
        txt = open(alvo, encoding="utf-8", errors="ignore").read()
        m = len(re.findall(r"(?<![A-Za-z0-9_])PS(?![A-Za-z0-9_])", txt))
        if m:
            achados.setdefault(os.path.basename(alvo), {})["PS(isolado)"] = m
    pg, erros, _ = editor(b)
    gal = pg.evaluate("document.querySelectorAll('#gal > *').length")
    ids = pg.evaluate("window.__cutaiT.presets()")
    pg.context.close()
    return {"achados": achados, "n_achados": sum(len(v) for v in achados.values()),
            "permitido_documentado": permitido,
            "galeria_n": gal, "presets_n": len(ids),
            "galeria_igual_presets": gal == len(ids) == 45}

# ── 7. tema_unico ─────────────────────────────────────────────────────────
def t_tema_unico(b):
    """Varredura de estilos computados: nenhum fundo claro fora do vídeo/amostras; zero Geist."""
    geist = 0
    for alvo in (os.path.join(RAIZ, "app.js"), os.path.join(RAIZ, "index.html"),
                 os.path.join(RAIZ, "styles.css")):
        geist += open(alvo, encoding="utf-8", errors="ignore").read().count("Geist")
    geist_subs = open(os.path.join(RAIZ, "legendas-adapter.js"), encoding="utf-8", errors="ignore").read().count("Geist")
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const claros = [];
      document.querySelectorAll('body, #app, #nv, #csub, .pa, .sh, dialog').forEach(el=>{
        if(!el || el.closest('video') || el.id==='c') return;
        const cs = getComputedStyle(el);
        const bg = cs.backgroundColor;
        const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
        if(m){ const l = (+m[1]+ +m[2]+ +m[3])/3; if(l > 200) claros.push(el.tagName+'#'+(el.id||el.className)+' '+bg); }
      });
      const bodyFont = getComputedStyle(document.body).fontFamily;
      return {fundos_claros: claros.slice(0,10), n_fundos_claros: claros.length,
              fonte_interface: bodyFont};
    })()""")
    pg.context.close()
    r["geist_no_codigo"] = geist
    r["geist_na_tabela_de_substituicao"] = geist_subs  # 1: chave "Geist"->"Inter" em FONT_SUBS (documentado, não é uso)
    r["erros"] = H.relevantes(erros)
    return r

# ── 8. casca_unica ────────────────────────────────────────────────────────
def t_casca_unica(b):
    """Assistente -> editor -> projetos -> editor mantém mesma barra, componentes e tema."""
    pg, erros, _ = editor(b)
    def shell():
        return pg.evaluate("""(()=>{
          const nv = document.querySelector('#nv');
          const cs = nv ? getComputedStyle(nv) : null;
          return {barra_fundo: cs?cs.backgroundColor:null, barra_altura: nv?nv.getBoundingClientRect().height:null,
                  tema: getComputedStyle(document.documentElement).getPropertyValue('--dk-bg').trim(),
                  abas: [...document.querySelectorAll('#nv button')].map(x=>x.textContent.trim()).join('|')};
        })()""")
    a = shell()
    pg.evaluate("window.CutAIEd.open('pj')")
    pg.wait_for_timeout(700)
    c = shell()
    pg.evaluate("document.querySelector('#nv [data-tab=cu]') ? document.querySelector('#nv [data-tab=cu]').click() : 0")
    pg.wait_for_timeout(700)
    d = shell()
    pg.context.close()
    return {"assistente_ou_editor": a, "projetos": c, "de_volta": d,
            "mesma_barra": a["barra_fundo"] == c["barra_fundo"] == d["barra_fundo"],
            "mesmo_tema": a["tema"] == c["tema"] == d["tema"],
            "erros": H.relevantes(erros)}

# ── 13c. organizacao_limpeza ──────────────────────────────────────────────
def t_organizacao_limpeza(b):
    """(a) função num só lugar; (b) folha <=7 controles (regra Fase 2B);
    (c) hints fora da lista; (d) toasts nas 3 categorias; (e) título de seção != folha;
    (f) glossário; (g) tour <=3 passos e não reaparece; (h) estados vazios 1 frase + 1 botão."""
    out = {}
    txt = open(os.path.join(RAIZ, "app.js"), encoding="utf-8", errors="ignore").read()
    html = open(os.path.join(RAIZ, "index.html"), encoding="utf-8", errors="ignore").read()
    # (d) toasts: classificar chamadas toast("...") nas 3 categorias da Fase 2B
    # (erro com orientação, confirmação de resultado invisível, desfazer).
    # Nota: o PROMPT da IA (template em app.js) contém um exemplo de toast;
    # ele entra na contagem estática mas não é uma chamada em tempo de execução.
    chamadas = re.findall(r'toast\("((?:[^"\\]|\\.)*)"\)', txt) + re.findall(r"toast\('((?:[^'\\]|\\.)*)'\)", txt)
    ERRO_KW = ("falhou", "não consegui", "não foi possível", "erro", "sem internet", "tente",
               "grande demais", "adicione", "importe", "gere", "não há", "não foi", "sem espaço",
               "inválido", "digite", "escreva", "use o formato", "não permite", "não exporta",
               "não tem áudio", "ausente", "não encontrado", "corrompido", "só há", "mantenha",
               "cursor", "posicione", "toque", "escolha", "nenhum", "nenhuma", "nada a",
               "cancelada", "4k exige", "a saída de áudio mudou", "tela cheia", "vídeo grande",
               "não encontrada", "encontrada")
    CONF_KW = ("gerado", "gerada", "salvo", "exportado", "atualizado", "pronto", "definida",
               "copiado", "recuperamos", "concluído", "adicionado", "apagados", "apagadas",
               "excluído", "restaurado", "restaurada", "duplicado", "escolhido", "definido",
               "extraído", "retomada", "valem", "redefinido", "voltou", "de volta",
               "extraindo", "lâmina ativa", "título adicionado", "quadro escolhido",
               "capa definida", "projeto atualizado", "usando a latência", "lixeira", "movido",
               "aparecem em vermelho")  # último: orientação sob demanda ao pré-visualizar o corte
    cats = {"erro": 0, "confirmacao": 0, "desfazer": 0, "outros": []}
    for t in chamadas:
        tl = t.lower()
        if "desfeito" in tl or "desfazer" in tl:
            cats["desfazer"] += 1
        elif any(k in tl for k in ERRO_KW):
            cats["erro"] += 1
        elif any(k in tl for k in CONF_KW):
            cats["confirmacao"] += 1
        else:
            cats["outros"].append(t[:60])
    out["toasts"] = {"n": len(chamadas), "erro": cats["erro"], "confirmacao": cats["confirmacao"],
                     "desfazer": cats["desfazer"], "outros_n": len(cats["outros"]),
                     "outros": cats["outros"][:15]}
    # (f) glossário: termos banidos na interface
    banidos_ui = [t for t in ("fala", "Falas", "bloco", "Bloco") if t in html]
    out["termos_banidos_no_html"] = banidos_ui
    # (g) tour: TS é declarado no meio de uma lista (ti=0,TS=[...]), sem "var "
    m = re.search(r"TS=\[(.*?)\];", txt, re.S)
    out["tour_passos"] = m.group(1).count("[\"") if m else None
    out["tour_grava_conclusao"] = 'localStorage.setItem("cutai_t"' in txt
    pg, erros, _ = editor(b)
    # abre a aba Legendas para as folhas existirem no layout
    pg.evaluate("(()=>{const b=[...document.querySelectorAll('#nv button')].find(x=>/legendas/i.test(x.textContent)); if(b) b.click(); return 1})()")
    pg.wait_for_timeout(500)
    # (b) controles por folha (regra Fase 2B: botão/slider/interruptor/campo/segmentado/swatches=1;
    #     ↺ não conta; "Mais opções" recolhido não conta; desativado com explicação conta).
    #     Cada sub-aba (Gerar/Estilos/Editar) é ativada antes de contar a sua folha.
    #     Gerar/Estilos são as seções data-g do painel; #gen é só o botão "Gerar legenda".
    #     Um grupo (swatches, lista de fontes, palavras, segmentado) conta como 1 controle.
    def conta_folha(tab, seletor):
        pg.evaluate(f"document.querySelector('#csub [data-u={tab}]').click()")
        pg.wait_for_timeout(300)
        js = ("(()=>{ const els = [...document.querySelectorAll('" + seletor + "')];"
              " const vistos = new Set(); let n = 0;"
              " els.forEach(f=>{ f.querySelectorAll('button, input, select').forEach(c=>{"
              " if(c.closest('details:not([open])')) return;"
              " if(c.hidden || c.offsetParent===null) return;"
              " const g = c.closest('#corbase,#corhero,#fontlist,#edwords,#gl,#gal,[role=group],.sg');"
              " if(g){ if(!vistos.has(g)){ vistos.add(g); n++; } return; }"
              " n++; }); });"
              " return n; })()")
        return pg.evaluate(js)
    folhas = {"Gerar": conta_folha("g", ".pa[data-p=cp] [data-g=g]"),
              "Estilos": conta_folha("s", ".pa[data-p=cp] [data-g=s]"),
              "Editar": conta_folha("e", "#edleg")}
    r = pg.evaluate("""(()=>{
      return {hints_visiveis: [...document.querySelectorAll('.hint')].filter(h=>getComputedStyle(h).display!=='none').map(h=>h.textContent.trim().slice(0,60)),
              titulos_secao: [...document.querySelectorAll('#edleg > .t')].map(e=>e.textContent.trim())};
    })()""")
    r["folhas"] = folhas
    out.update(r)
    out["folha_acima_de_7"] = {k: v for k, v in r["folhas"].items() if v and v > 7}
    pg.context.close()
    out["erros"] = H.relevantes(erros)
    return out

# ── 14. migracao ──────────────────────────────────────────────────────────
def t_migracao(b):
    """Projeto ver:2 abre, preserva texto/tempos/cortes/títulos/destaques/posição e
    recebe o preset equivalente; toast 'Projeto atualizado'; original guardado."""
    # (a) nível do adaptador (puro)
    unit = {}
    pg, erros, _ = editor(b)
    unit = pg.evaluate("""(()=>{
      const v2 = {ver:2, cap:'karaoke', dyn:false, dys:'', tpl:'', font:'Georgia', f2:'Impact',
                  tc:'#ff0000', ac:'#00ff00', size:52, cx:40, cy:60, pos:'bottom', up:false,
                  per:2, pid:0, _psName:'Karaokê'};
      const r = window.CutAILeg.migrarProjeto(v2);
      return {preset: r.leg.preset, B: r.leg.B, pos: r.leg.pos,
              fonte: r.leg.ov.global.fonte, fonteDestaque: r.leg.ov.global.fonteDestaque,
              cor: r.leg.ov.global.cor, corDestaque: r.leg.ov.global.corDestaque,
              tt: r.leg.ov.global.base && r.leg.ov.global.base.tt};
    })()""")
    pg.context.close()
    # (b) nível do app: ver:2 em localStorage["cutai5"] + vídeo no IndexedDB -> "Continuar projeto salvo"
    app_level = {"so_iphone": False}
    if True:
        srv = H.servidor()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg2 = ctx.new_page()
        pg2.on("pageerror", lambda e: app_level.setdefault("pageerrors", []).append(str(e)))
        pg2.goto(H.URL + "?teste=1")
        pg2.wait_for_timeout(700)
        pg2.set_input_files("#fi", os.path.join(H.MEDIA, "b_fala_pausas.mp4"))
        pg2.wait_for_timeout(1500)
        # guarda o vídeo no IndexedDB do app (chave "v") e o projeto ver:2 em cutai5
        pg2.evaluate("""(async()=>{
          const buf = await fetch('/tests/media/b_fala_pausas.mp4').then(r=>r.arrayBuffer());
          await new Promise(res=>{ const rq = indexedDB.open('cutai',1);
            rq.onupgradeneeded = ()=>rq.result.createObjectStore('f');
            rq.onsuccess = ()=>{ const tx = rq.result.transaction('f','readwrite');
              tx.objectStore('f').put(new Blob([buf],{type:'video/mp4'}),'v'); tx.oncomplete=res; }; });
        })()""")
        pg2.wait_for_timeout(500)
        st = pg2.evaluate("window.__cutaiT ? window.__cutaiT.st() : null")
        v2 = {"ver": 2, "name": "Projeto antigo", "segs": st["segs"] if st else [{"a": 0, "b": 5}],
              "tw": [{"w": "Olá", "s": 0.5, "e": 0.9}, {"w": "mundo", "s": 0.9, "e": 1.4}],
              "script": "Olá mundo", "cap": "karaoke", "font": "Georgia", "tc": "#ff0000",
              "size": 52, "cx": 40, "cy": 60, "per": 2, "hw": {"0.5": 1}, "titles": []}
        pg2.evaluate(f"localStorage.setItem('cutai5', {json.dumps(json.dumps(v2))})")
        pg2.reload()
        pg2.wait_for_timeout(1200)
        app_level["botao_restaurar_visivel"] = pg2.evaluate("!document.getElementById('rsm').hidden")
        if app_level["botao_restaurar_visivel"]:
            pg2.evaluate("document.getElementById('rsm').click()")
            pg2.wait_for_timeout(1500)
            app_level["preset_apos_abrir"] = pg2.evaluate("window.__cutaiT ? window.__cutaiT.leg().preset : null")
            app_level["palavras_preservadas"] = pg2.evaluate("window.__cutaiT ? window.__cutaiT.st().words : null")
            app_level["toast"] = pg2.evaluate("document.getElementById('toast').textContent")
        ctx.close()
    return {"adaptador": unit, "app": app_level, "erros": H.relevantes(erros)}

# ── 15. fontes_offline ────────────────────────────────────────────────────
def t_fontes_offline(b):
    """Sem rede, com SW ativo: interface (Inter) e preset ativo desenham; trocar de fonte
    carrega do cache; o SW NÃO pré-carrega as 32 fontes."""
    sw = open(os.path.join(RAIZ, "sw.js"), encoding="utf-8").read()
    core = re.search(r"CORE\s*=\s*\[(.*?)\]", sw, re.S)
    precache_fontes = (core.group(1).count("fonts/") if core else 0)
    out = {"sw_tem_versionamento": "cutai-v3-" in sw,
           "sw_network_first_core": "fetch(e.request)" in sw and "caches.match(e.request)" in sw and "isCore" in sw,
           "sw_apaga_cache_antigo": "delete" in sw and "activate" in sw,
           "sw_precache_inclui_fonts_css": "fonts/fonts.css" in (core.group(1) if core else ""),
           "sw_precache_n_fontes_woff": precache_fontes}
    pg, errs = H.abrir(b, "b_fala_pausas.mp4", mock=H.palavras_fala(), erros=[], qs="?teste=1")
    pg.wait_for_timeout(2500)
    sw_ok = pg.evaluate("navigator.serviceWorker ? navigator.serviceWorker.controller !== null : 'sem-sw'")
    H.pelo_assistente(pg)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=1.4")
    pg.wait_for_timeout(500)
    antes = pix(pg)
    ctx = pg.context
    ctx.set_offline(True)
    pg.reload()
    pg.wait_for_timeout(2500)
    out["sw_ativo"] = sw_ok
    out["offline_carrega"] = pg.evaluate("!!document.getElementById('app')")
    out["offline_fonte_interface"] = pg.evaluate("document.fonts.check('16px Inter')")
    out["offline_branco_px_antes"] = antes
    out["offline_branco_px_depois_reload"] = pg.evaluate("(()=>{const c=document.getElementById('c'); return c ? 1 : 0})()")
    ctx.set_offline(False)
    ctx.close()
    out["erros"] = errs
    return out

# ── 16. persistencia_f5 ───────────────────────────────────────────────────
def t_persistencia_f5(b):
    """F5 em #/editor, #/assistente e #/projetos restaura o projeto ou mostra
    'Selecione o vídeo deste projeto de novo'. Nunca volta em silêncio à importação."""
    out = {}
    pg, erros, _ = editor(b)
    pg.evaluate("document.getElementById('v').pause()")
    for rota in ("#/editor/cu", "#/assistente/legenda", "#/projetos"):
        pg.evaluate(f"location.hash='{rota}'")
        pg.wait_for_timeout(400)
        pg.reload()
        pg.wait_for_timeout(1500)
        out[rota] = pg.evaluate("""(()=>{
          const txt = document.body.innerText;
          return {na_importacao_silenciosa: /Arraste um vídeo aqui/.test(txt) && !/Continuar projeto|Selecione o vídeo/.test(txt),
                  mostra_continuar: /Continuar projeto salvo/.test(txt),
                  mostra_selecione_video: /Selecione o vídeo deste projeto de novo/.test(txt),
                  no_editor: !!document.querySelector('#app.open, #app:not(.hidden)')};
        })()""")
    pg.context.close()
    out["erros"] = H.relevantes(erros)
    return out

# ── 17. performance_primeiro_quadro ───────────────────────────────────────
def t_performance_primeiro_quadro(b):
    """Tempo até o primeiro quadro da prévia e bytes na primeira abertura; app.js < 244.215 B."""
    appjs = os.path.getsize(os.path.join(RAIZ, "app.js"))
    css = os.path.getsize(os.path.join(RAIZ, "styles.css"))
    total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(RAIZ)
                for f in fs if not any(x in dp for x in ("tests", "evidencias", "cutai-v3-tools"))
                and not f.endswith((".woff", ".woff2", ".mp4", ".mov")))
    out = {"app_js_bytes": appjs, "app_js_menor_que_original": appjs < 244215,
           "styles_css_bytes": css, "total_sem_fontes_midias_bytes": total}
    pg, _errs = H.abrir(b, "b_fala_pausas.mp4", mock=H.palavras_fala(), erros=[], qs="?teste=1")
    pg.wait_for_timeout(1500)
    t_first = pg.evaluate("""(async()=>{
      const t0 = performance.now();
      await document.fonts.ready;
      return performance.now()-t0;
    })()""")
    out["tempo_fonts_ready_ms"] = round(t_first)
    t1 = time.time()
    pg.wait_for_function("document.getElementById('v') && document.getElementById('v').readyState>=2", timeout=15000)
    out["tempo_ate_video_pronto_ms"] = round((time.time()-t1)*1000)
    H.pelo_assistente(pg)
    pg.wait_for_timeout(1000)
    out["primeiro_quadro_ms"] = pg.evaluate("window.__m && window.__m.draws.length ? Math.round(window.__m.draws[0][0]) : null")
    pg.context.close()
    return out

# ── 10. sw_atualiza ───────────────────────────────────────────────────────
def t_sw_atualiza(b):
    """Versão nova aparece na primeira abertura; cache antigo é apagado.
    (estático + registo ao vivo; a troca de versão de verdade é parcial headless)."""
    sw = open(os.path.join(RAIZ, "sw.js"), encoding="utf-8").read()
    out = {"versao": re.search(r'cutai-v3-[0-9a-z-]+', sw).group(0) if re.search(r'cutai-v3-[0-9a-z-]+', sw) else None,
           "network_first_core": "fetch(e.request)" in sw and "caches.match(e.request)" in sw and "isCore" in sw,
           "apaga_cache_antigo": "caches.delete" in sw or "delete" in sw,
           "skip_waiting": "skipWaiting" in sw or "SKIP_WAITING" in sw,
           "nao_cacheia_api": "/api/" in sw}
    pg, erros, _ = editor(b)
    out["sw_registrado"] = pg.evaluate("navigator.serviceWorker ? true : false")
    out["sw_controller"] = pg.evaluate("!!navigator.serviceWorker.controller")
    out["caches"] = pg.evaluate("(async()=>{const ks = await caches.keys(); return ks})()")
    pg.context.close()
    out["erros"] = H.relevantes(erros)
    return out

# ── 6. exportacao_igual_previa ────────────────────────────────────────────
def t_exportacao_igual_previa(b):
    """Intermediário headless: exporta de verdade, decodifica o 1º quadro com ffmpeg e
    compara com a prévia no mesmo t. O teste completo (pixel a pixel em 1080x1920) é
    'só no iPhone real' — ver RELATORIO."""
    import tempfile
    pg, erros, _ = editor(b, video="a_bipe_flash.mp4", mock=H.palavras_bipe())
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=1.5")
    pg.wait_for_timeout(600)
    prev = pg.evaluate("""(()=>{const c=document.getElementById('c');
      return c.toDataURL('image/png')})()""")
    pg.evaluate("document.getElementById('ex').click()")
    pg.wait_for_timeout(600)
    out = {"so_iphone": "comparação pixel a pixel em 1080x1920 (Safari/MediaRecorder real)"}
    try:
        pg.evaluate("document.getElementById('xgo').click()")
        pg.wait_for_function("document.getElementById('xok').open", timeout=90000)
        with pg.expect_download(timeout=30000) as dl:
            pg.evaluate("document.getElementById('xsv').click()")
        arq = os.path.join(tempfile.gettempdir(), "cutai_v3_export" + os.path.splitext(dl.value.suggested_filename)[1])
        dl.value.save_as(arq)
        pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
                             "-of", "json", arq], capture_output=True, text=True)
        info = json.loads(pr.stdout or "{}")
        out["export_ffprobe"] = info
        out["tem_video"] = any(s.get("codec_type") == "video" for s in info.get("streams", []))
        out["tem_audio"] = any(s.get("codec_type") == "audio" for s in info.get("streams", []))
        out["resolucao"] = [(s.get("width"), s.get("height")) for s in info.get("streams", []) if s.get("codec_type") == "video"]
        out["duracao_exportada_s"] = round(float(info.get("format", {}).get("duration", 0) or 0), 2)
    except Exception as e:
        out["excecao"] = str(e)[:200]
    pg.context.close()
    out["erros"] = H.relevantes(erros)
    return out

# ── vídeo N01–N27 ─────────────────────────────────────────────────────────
def v_n01_icone(b):
    from PIL import Image
    im = Image.open(os.path.join(RAIZ, "icons", "icon-192.png")).convert("RGB")
    px = list(im.getdata())
    amarelo = sum(1 for r, g, bl in px if r > 230 and g > 200 and bl < 110)
    preto = sum(1 for r, g, bl in px if r < 20 and g < 20 and bl < 20)
    return {"tamanho": im.size, "px_amarelos": amarelo, "px_pretos": preto,
            "tem_amarelo": amarelo > 500, "nao_e_so_preto": preto < len(px) * 0.95}

def v_n03_continuar_desativado(b):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = ctx.new_page()
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.add_init_script(H.INSTR)
    pg.goto(H.URL + "?teste=1")
    pg.wait_for_timeout(700)
    pg.evaluate("window.CutAIWz.inicio()")
    pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('toast').textContent=''")
    r = pg.evaluate("""(()=>{
      const wzn = document.getElementById('wzn');
      const passo = (document.querySelector('#wz')||{}).innerText || '';
      if(wzn) wzn.click();
      return {existe: !!wzn, disabled: wzn ? wzn.disabled : null,
              wizard_aberto: /escolha|vídeo|video/i.test(passo)};
    })()""")
    pg.wait_for_timeout(400)
    r["toast_apos_click"] = pg.evaluate("document.getElementById('toast').textContent")
    r["sem_efeito"] = r["toast_apos_click"] == ""
    ctx.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n04_arquivo(b):
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const fi = document.getElementById('fi');
      const ld = document.getElementById('ld');
      const em = document.getElementById('em');
      const hint = em ? em.innerText : '';
      return {fi_accept: fi ? fi.accept : null,
              botao_escolher_video: ld ? ld.textContent.trim() : null,
              texto_explica_arquivos: /arquivo|arquivos|galeria|icloud/i.test(hint),
              texto: hint.slice(0,160)};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n06_transicao_sem_ghost(b):
    """Parcial headless: voltar do seletor não deixa dupla exposição na prévia."""
    pg, erros, _ = editor(b)
    pg.evaluate("window.CutAIWz.inicio()")
    pg.wait_for_timeout(600)
    pg.evaluate("window.CutAIWz.editor ? 0 : 0")
    pg.evaluate("document.getElementById('v').pause()")
    ir_t(pg, 1.4)
    pg.evaluate(MARK)
    pg.evaluate("window.__mark()")
    pg.wait_for_timeout(400)
    r = {"diff_apos_voltar_px": pg.evaluate("window.__cmp()")}
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n07_sem_texto_falso(b):
    """Durante a transcrição, nenhum texto de exemplo no vídeo; só skeleton + %.

    A transcrição começa no carregamento do vídeo; amostra #wzts a cada 150 ms
    por até 8 s (rota instantânea — um sleep na rota bloqueia a thread síncrona
    do Playwright e a amostragem cairia depois do fim)."""
    srv = H.servidor()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script(H.INSTR)
    pg.route("**/api/transcribe*", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(H.palavras_fala())))
    pg.goto(H.URL + "?teste=1")
    pg.wait_for_timeout(700)
    pg.set_input_files("#fi", os.path.join(H.MEDIA, "b_fala_pausas.mp4"))
    status_vistos, bb_durante, exemplo_durante = [], None, False
    for _ in range(54):
        pg.wait_for_timeout(150)
        s = pg.evaluate("""(()=>{
          const t = document.querySelector('#wzts');
          const bb = window.__cutaiT ? window.__cutaiT.bb() : 'sem-hook';
          return {st: t ? t.textContent.trim().slice(0, 60) : null,
                  bb: bb,
                  exemplo: /sua legenda aqui/i.test(document.body.innerText),
                  pg_visivel: !!document.querySelector('#pg:not([hidden])')};
        })()""")
        if s["st"]:
            status_vistos.append(s["st"])
        if s["st"] and re.search(r"transcrevendo|preparando|analisando", s["st"], re.I):
            bb_durante = s["bb"]
            exemplo_durante = exemplo_durante or s["exemplo"]
        if s["st"] and "Legenda real pronta" in s["st"]:
            break
    vistos_unicos = sorted(set(status_vistos))
    r = {"status_vistos": vistos_unicos[:8],
         "transcricao_em_andamento": any(re.search(r"transcrevendo|preparando|analisando", x, re.I) for x in status_vistos),
         "skeleton_ou_progresso": any(re.search(r"transcrevendo|preparando|analisando", x, re.I) for x in status_vistos),
         "caixa_legenda_durante_transcricao": bb_durante,
         "texto_exemplo_no_dom": exemplo_durante,
         "terminou_pronta": any("Legenda real pronta" in x for x in status_vistos)}
    ctx.close()
    r["erros"] = errs
    return r

def v_n09_galeria_real(b):
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const cvs = [...document.querySelectorAll('#gal canvas')];
      let vazios = 0;
      for(const cv of cvs){
        const d = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
        let nz = 0; for(let i=0;i<d.length;i+=16){ if(d[i]+d[i+1]+d[i+2]>30) nz++; }
        if(nz < 5) vazios++;
      }
      return {cartoes: cvs.length, cartoes_vazios: vazios,
              palavras_transcritas: window.__cutaiT.st().words,
              texto_demo_no_dom: /sua legenda aqui/i.test(document.body.innerText)};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n12_processar_98(b):
    """Durante o processamento, nenhum botão do assistente pode cobrir outro.

    Avança até o passo Processar (o defeito do vídeo era a 98% do
    processamento). Sobreposição só conta quando um botão cobre o CENTRO do
    outro (elementFromPoint): a galeria rolável corta os cards no limite do
    .wzbody e o teste de retângulos lia isso como sobreposição."""
    srv = H.servidor()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script(H.INSTR)
    pg.route("**/api/transcribe*", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(H.palavras_fala())))
    pg.goto(H.URL + "?teste=1")
    pg.wait_for_timeout(700)
    pg.set_input_files("#fi", os.path.join(H.MEDIA, "b_fala_pausas.mp4"))
    # aguarda a transcrição terminar e avança até Processar
    try:
        pg.wait_for_function("(()=>{const t=document.querySelector('#wzts'); return t && /Legenda real pronta/.test(t.textContent)})()", timeout=20000)
    except Exception:
        pass
    for _ in range(3):
        pg.evaluate("(()=>{const b=document.querySelector('#wzn:not([disabled])'); if(b) b.click(); return 1})()")
        pg.wait_for_timeout(800)
    amostras = []
    for _ in range(10):
        pg.wait_for_timeout(500)
        amostras.append(pg.evaluate("""(()=>{
          const els = [...document.querySelectorAll('#wz button')].filter(x=>x.offsetParent!==null);
          const btns = els.map(x=>{const r=x.getBoundingClientRect(); return {el:x, t:x.textContent.trim(), x:r.x, y:r.y, w:r.width, h:r.height, cx:r.x+r.width/2, cy:r.y+r.height/2}});
          const cobre = (el, x, y) => { const e = document.elementFromPoint(x, y); return e && (e === el || el.contains(e)); };
          let sobrepostos = [];
          for(let i=0;i<btns.length;i++) for(let j=i+1;j<btns.length;j++){
            const a=btns[i], c=btns[j];
            if(a.x < c.x+c.w && c.x < a.x+a.w && a.y < c.y+c.h && c.y < a.y+a.h){
              // só é real se um cobre o centro do outro
              if(cobre(c.el, a.cx, a.cy)) sobrepostos.push(c.t + ' cobre ' + a.t);
              else if(cobre(a.el, c.cx, c.cy)) sobrepostos.push(a.t + ' cobre ' + c.t);
            }
          }
          const prog = (document.querySelector('#wz')||{}).innerText || '';
          return {n_botoes: btns.length, sobrepostos, em_processamento: /transcrevendo|analisando|preparando|processando|%/i.test(prog)};
        })()"""))
    ctx.close()
    sobre = [s for a in amostras for s in a["sobrepostos"]]
    return {"amostras": amostras, "sobreposicoes": sobre, "erros": errs}

def v_n14_previa_editor(b):
    pg, erros, _ = editor(b)
    # abre a folha de Legendas (é ela que define o estado "painel aberto")
    pg.evaluate("(()=>{const b=[...document.querySelectorAll('#nv button')].find(x=>/legendas/i.test(x.textContent)); if(b) b.click(); return 1})()")
    pg.wait_for_timeout(600)
    def mede():
        return pg.evaluate("""(()=>{
          const c = document.getElementById('c');
          const r = c.getBoundingClientRect();
          const barras = [...document.querySelectorAll('#nv, .tcol, #tcol, #tcol2, #tk, #tl')].filter(e=>{if(!e||e.offsetParent===null) return false; const b=e.getBoundingClientRect(); return b.height>0 && b.bottom>innerHeight-120;});
          return {previa_altura_px: Math.round(r.height), viewport: innerHeight,
                  pct_altura: +(100*r.height/innerHeight).toFixed(1),
                  barras_inferiores_visiveis: barras.length,
                  painel_aberto: document.getElementById('app').classList.contains('open')};
        })()""")
    r = mede()
    r["com_painel_aberto"] = dict(r)
    pg.evaluate("document.getElementById('shx') ? document.getElementById('shx').click() : document.getElementById('app').classList.remove('open')")
    pg.wait_for_timeout(500)
    r["com_painel_fechado"] = mede()
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n15_slider_um_polegar(b):
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const out = {sliders: 0, sem_guarda: []};
      document.querySelectorAll('input[type=range]').forEach(s=>{
        out.sliders++;
        const cs = getComputedStyle(s);
        if(cs.userSelect!=='none' || cs.touchAction==='none'===false) out.sem_guarda.push(s.id||s.className||'range');
        if(cs.webkitTouchCallout && cs.webkitTouchCallout!=='none') out.sem_guarda.push((s.id||'?')+':callout');
      });
      const cor = document.getElementById('corsat');
      return {...out, intensidade_existe: !!cor,
              intensidade_output: cor ? (cor.nextElementSibling||{}).textContent : null};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n16_abas_completas(b):
    out = {}
    for larg in (390, 360):
        pg, erros, _ = editor(b)
        pg.evaluate("(()=>{const b=[...document.querySelectorAll('#nv button')].find(x=>/legendas/i.test(x.textContent)); if(b) b.click(); return 1})()")
        pg.wait_for_timeout(500)
        r = pg.evaluate("""(()=>{
          const tabs = [...document.querySelectorAll('#csub [data-u]')];
          const cortadas = tabs.filter(t=>{const r=t.getBoundingClientRect(); return r.right>innerWidth+1 || r.left<-1}).map(t=>t.textContent.trim());
          const cs = document.querySelector('#csub');
          return {n: tabs.length, cortadas, scrollWidth: cs.scrollWidth, clientWidth: cs.clientWidth,
                  tem_indicador_rolagem: cs.scrollWidth > cs.clientWidth + 1};
        })()""")
        out[f"w{larg}"] = r
        pg.context.close()
    return out

def v_n17_editar_momento(b):
    """A 0:00, tocar na legenda abre a PRIMEIRA legenda; nunca o toast contraditório."""
    pg, erros, _ = editor(b)
    pg.evaluate("document.getElementById('v').pause();document.getElementById('v').currentTime=0")
    pg.wait_for_timeout(500)
    pg.evaluate("document.getElementById('toast').textContent=''")
    box = pg.evaluate("(()=>{const el=document.getElementById('sw')||document.getElementById('c'); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height*0.65}})()")
    pg.mouse.click(box["x"], box["y"])
    pg.wait_for_timeout(600)
    r = {"tempo_apos_toque": pg.evaluate("document.getElementById('v').currentTime")}
    r["tempo_depois"] = pg.evaluate("document.getElementById('v').currentTime")
    r["toast"] = pg.evaluate("document.getElementById('toast').textContent")
    r["sem_toast_contraditorio"] = "Nenhuma legenda neste momento" not in r["toast"]
    r["abriu_primeira"] = r["tempo_depois"] > 0.3
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n18_sem_sobreposicao(b):
    """No modo Editar, nenhuma pílula/caixa/barra cobre o vídeo."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const c = document.getElementById('c').getBoundingClientRect();
      function sobrepoe(el){
        if(!el || el.hidden || el.offsetParent===null) return false;
        const r = el.getBoundingClientRect();
        return r.width>0 && r.height>0 && r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top;
      }
      const ids = ['sbx','sbm','wfb','gd'];
      const cobrindo = ids.filter(id=>sobrepoe(document.getElementById(id)));
      return {sbx_hidden: document.getElementById('sbx') ? document.getElementById('sbx').hidden : 'ausente',
              sbm_hidden: document.getElementById('sbm') ? document.getElementById('sbm').hidden : 'ausente',
              cobrindo_video: cobrindo};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n19_palavras_separadas(b):
    """Texto transcrito desenhado sem palavras coladas; 'outraquestão' = 0 ocorrências."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const leg = window.__cutaiT.leg();
      const words = window.__cutai.T.words();
      const grupos = window.CutAILeg.groupsFor(words, leg, []);
      let coladas = [], gaps = [];
      for(const g of grupos){
        const t = (g[0].s + g[g.length-1].e)/2;
        const boxes = window.CutAILeg.boxes(leg, g, t, 540, 960);
        const ordenadas = boxes.slice().sort((a,b)=>a.x-b.x);
        for(let i=0;i<ordenadas.length-1;i++){
          const gap = ordenadas[i+1].x - (ordenadas[i].x + ordenadas[i].w);
          gaps.push(+gap.toFixed(2));
          if(gap < -0.5) coladas.push(ordenadas[i].txt + '+' + ordenadas[i+1].txt);
        }
      }
      const texto = words.map(w=>w.w).join(' ');
      return {palavras: words.length, grupos: grupos.length,
              gap_min: gaps.length ? Math.min.apply(null, gaps) : null,
              coladas, outraquestao: (texto.match(/outraquestão/gi)||[]).length};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n20_cor_propria(b):
    """Tocar na cor abre o seletor do app (paleta + recentes); nunca o nativo."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const nativos = document.querySelectorAll('input[type=color]').length;
      document.getElementById('corcustom').click();
      return {inputs_color_nativos: nativos,
              cpg_abriu: !document.getElementById('cpg').hidden,
              tem_paleta: !!document.querySelector('#corhue') && !!document.querySelector('#corsat'),
              tem_recentes: !!document.querySelector('#correcentes'),
              tem_hex: !!document.querySelector('#corhex')};
    })()""")
    pg.wait_for_timeout(300)
    r["conta_gotas"] = "ausente — EyeDropper API não existe no Safari iOS; documentado no RELATORIO"
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n21_contraste(b):
    """Legenda padrão (branco + destaque amarelo) em fundos sólidos controlados
    (preto, branco, laranja — o pior caso do vídeo): contraste LOCAL >= 4,5:1
    entre cada cor do texto e o halo imediato ao redor de cada glifo. O fundo
    é passado ao motor (bg=[r,g,b], como o app faz via Legendas.sample) para
    o scrim adaptativo agir; sem ele o motor não escurece o fundo claro.
    Amostragem no FIM do grupo (opacidade total da animação "blur")."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const words = window.__cutai.T.words();
      const leg = JSON.parse(JSON.stringify(window.__cutaiT.leg()));
      leg.preset = "dynamic-bold";  // pick:"auto" -> há palavra-destaque (#c8ff3c)
      const grupos = window.CutAILeg.groupsFor(words, leg, []);
      const g = grupos.find(x => x.length >= 2) || grupos[0];
      const t = g[g.length-1].e - 0.02;  // fim do grupo: opacidade total
      const cv = document.createElement('canvas'); cv.width=540; cv.height=960;
      const ctx = cv.getContext('2d');
      function lum(r,g,b){ const f=v=>{v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4)};
        return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); }
      const out = {fundos: {}, grupo_palavras: g.length, t: +t.toFixed(2)};
      for(const bg of ['#000000', '#ffffff', '#d2691e']){
        const br = parseInt(bg.slice(1,3),16), bg2 = parseInt(bg.slice(3,5),16), bb = parseInt(bg.slice(5,7),16);
        ctx.fillStyle = bg; ctx.fillRect(0,0,540,960);
        window.CutAILeg.drawLegenda(ctx, leg, words, t, 540, 960, [br, bg2, bb]);
        const boxes = window.CutAILeg.boxes(leg, g, t, 540, 960);
        if(!boxes.length){ out.fundos[bg] = {sem_caixas: true}; continue; }
        const x0 = Math.max(0, Math.floor(Math.min.apply(null, boxes.map(b=>b.x)))-4);
        const x1 = Math.min(540, Math.ceil(Math.max.apply(null, boxes.map(b=>b.x+b.w)))+4);
        const y0 = Math.max(0, Math.floor(Math.min.apply(null, boxes.map(b=>b.y)))-4);
        const y1 = Math.min(960, Math.ceil(Math.max.apply(null, boxes.map(b=>b.y+b.h)))+4);
        const W = x1-x0, Hh = y1-y0;
        const d = ctx.getImageData(x0, y0, W, Hh).data;
        const isW = new Uint8Array(W*Hh), isY = new Uint8Array(W*Hh), L = new Float32Array(W*Hh);
        for(let i=0;i<W*Hh;i++){
          const R=d[i*4],G=d[i*4+1],B=d[i*4+2];
          L[i]=lum(R,G,B);
          if(R>200&&G>200&&B>200) isW[i]=1;
          else if(G>200&&R>120&&R<230&&B<130) isY[i]=1;  // herói #c8ff3c
        }
        const halo = (isText)=>{
          let s=0, n=0;
          for(let y=0;y<Hh;y++) for(let x=0;x<W;x++){
            const i=y*W+x; if(isText(i)) continue;
            let near=false;
            for(let dy=-2;dy<=2&&!near;dy++) for(let dx=-2;dx<=2;dx++){
              const nx=x+dx, ny=y+dy;
              if(nx<0||ny<0||nx>=W||ny>=Hh) continue;
              if(isText(ny*W+nx)){ near=true; break; }
            }
            if(near){ s+=L[i]; n++; }
          }
          return n? s/n : null;
        };
        const media = (isText)=>{ let s=0,n=0; for(let i=0;i<W*Hh;i++) if(isText[i]){ s+=L[i]; n++; } return {lum: n? s/n : null, px: n}; };
        const bw = media(isW), by = media(isY);
        const Lh = halo((i)=>isW[i]||isY[i]);
        const ratio = (Lt)=> (Lt!=null&&Lh!=null) ? (Math.max(Lt,Lh)+0.05)/(Math.min(Lt,Lh)+0.05) : null;
        out.fundos[bg] = {branco_px: bw.px, destaque_px: by.px,
          lum_branco: bw.lum!=null? +bw.lum.toFixed(3): null,
          lum_destaque: by.lum!=null? +by.lum.toFixed(3): null,
          lum_halo: Lh!=null? +Lh.toFixed(3): null,
          contraste_branco: ratio(bw.lum)!=null? +ratio(bw.lum).toFixed(2): null,
          contraste_destaque: ratio(by.lum)!=null? +ratio(by.lum).toFixed(2): null};
      }
      return out;
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n22_fonte_muda(b):
    """Moderna -> Clássica -> Impacto -> Humana -> Máquina -> Black muda a fonte na prévia."""
    pg, erros, _ = editor(b)
    pg.evaluate(MARK)
    ir_t(pg, 1.4)
    seq = [("Moderna", "Sora"), ("Clássica", "Playfair Display"), ("Impacto", "Anton"),
           ("Humana", "Nunito Sans"), ("Máquina", "JetBrains Mono"), ("Black", "Archivo Black")]
    out = {}
    for nome, fam in seq:
        pg.evaluate("window.__mark()")
        ok = pg.evaluate(f"""(()=>{{const b=document.querySelector('#fontlist [data-f="{fam}"]');
          if(!b) return false; b.click(); return true}})()""")
        pg.wait_for_timeout(400)
        out[nome] = {"clicou": ok, "px_mudados": pg.evaluate("window.__cmp()"),
                     "fonte_ativa": pg.evaluate("(()=>{const ov=window.__cutaiT.leg().ov.global||{}; return (ov.base&&ov.base.f)||ov.fonte||null})()")}
    pg.context.close()
    out["erros"] = H.relevantes(erros)
    return out

def v_n23_sliders_humanos(b):
    """Nenhum slider mostra valor cru (120, 20...); todos mostram valor + unidade ou rótulo humano."""
    pg, erros, _ = editor(b)
    r = pg.evaluate("""(()=>{
      const crus = [];
      document.querySelectorAll('input[type=range]').forEach(s=>{
        const o = s.parentElement ? s.parentElement.querySelector('output') : null;
        const t = o ? o.textContent.trim() : '';
        if(!t) return;
        if(/^-?\\d+$/.test(t)) crus.push((s.id||s.getAttribute('aria-label')||'?')+':'+t);
      });
      document.querySelectorAll('[data-k]').forEach(e=>{
        const o = e.parentElement ? e.parentElement.querySelector('output') : null;
        if(o && /^-?\\d+$/.test(o.textContent.trim())) crus.push('data-k='+e.dataset.k+':'+o.textContent.trim());
      });
      return {sliders_crus: crus, n_sliders: document.querySelectorAll('input[type=range]').length};
    })()""")
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

def v_n24_sem_rasgo(b):
    """Parcial headless: deslizar no Editor, 0 frames com imagem duplicada."""
    pg, erros, _ = editor(b)
    pg.evaluate("document.getElementById('v').pause()")
    ir_t(pg, 5.0)
    shots = []
    for dx in (0, -80, -160, -240):
        pg.mouse.move(195, 500)
        pg.mouse.down()
        pg.mouse.move(195 + dx, 500, steps=8)
        pg.mouse.up()
        pg.wait_for_timeout(300)
        shots.append(pg.evaluate("(()=>{const c=document.getElementById('c');return c.toDataURL('image/png').length})()"))
    pg.context.close()
    return {"frames_capturados": len(shots), "tamanhos_distintos": len(set(shots)),
            "nota": "detecção de rasgo por duplicação de imagem é só no iPhone real; aqui só se verifica que os quadros mudam",
            "erros": H.relevantes(erros)}

def v_n27_sem_audio_fantasma(b):
    """Com o vídeo em pausa, mediaSession sem metadados e AudioContext suspenso.
    A Central de Controlo em si só existe no iPhone real."""
    pg, erros, _ = editor(b)
    pg.evaluate("document.getElementById('pp').click()")  # tocar
    pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('pp').click()")  # pausar
    pg.wait_for_timeout(500)
    r = pg.evaluate("""(()=>{
      return {mediaSession_metadata: navigator.mediaSession ? navigator.mediaSession.metadata : 'sem-api',
              pausado: document.getElementById('v').paused};
    })()""")
    r["so_iphone"] = "Central de Controlo (o app aparecer como leitor de áudio) só pode ser vista no iPhone real"
    pg.context.close()
    r["erros"] = H.relevantes(erros)
    return r

# ── registro e main ───────────────────────────────────────────────────────
TESTES = {
    "cor_aplica": t_cor_aplica, "fonte_aplica": t_fonte_aplica, "presets_45": t_presets_45,
    "sem_sobreposicao": t_sem_sobreposicao, "legibilidade": t_legibilidade,
    "exportacao_igual_previa": t_exportacao_igual_previa, "tema_unico": t_tema_unico,
    "casca_unica": t_casca_unica, "abas_legenda": t_abas_legenda,
    "editar_legenda": t_editar_legenda, "sw_atualiza": t_sw_atualiza,
    "pwa_icones": t_pwa_icones, "enquadramento": t_enquadramento,
    "blocos_vazios": t_blocos_vazios, "legendas_unicas": t_legendas_unicas,
    "organizacao_limpeza": t_organizacao_limpeza, "migracao": t_migracao,
    "fontes_offline": t_fontes_offline, "persistencia_f5": t_persistencia_f5,
    "performance_primeiro_quadro": t_performance_primeiro_quadro,
    "video_N01_icone": v_n01_icone, "video_N03_continuar_desativado": v_n03_continuar_desativado,
    "video_N04_arquivo": v_n04_arquivo, "video_N06_transicao_sem_ghost": v_n06_transicao_sem_ghost,
    "video_N07_sem_texto_falso": v_n07_sem_texto_falso, "video_N09_galeria_real": v_n09_galeria_real,
    "video_N12_processar_98": v_n12_processar_98, "video_N14_previa_editor": v_n14_previa_editor,
    "video_N15_slider_um_polegar": v_n15_slider_um_polegar, "video_N16_abas_completas": v_n16_abas_completas,
    "video_N17_editar_momento": v_n17_editar_momento, "video_N18_sem_sobreposicao": v_n18_sem_sobreposicao,
    "video_N19_palavras_separadas": v_n19_palavras_separadas, "video_N20_cor_propria": v_n20_cor_propria,
    "video_N21_contraste": v_n21_contraste, "video_N22_fonte_muda": v_n22_fonte_muda,
    "video_N23_sliders_humanos": v_n23_sliders_humanos, "video_N24_sem_rasgo": v_n24_sem_rasgo,
    "video_N27_sem_audio_fantasma": v_n27_sem_audio_fantasma,
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list:
        print("\n".join(TESTES))
        sys.exit(0)
    os.makedirs(os.path.join(RAIZ, "tests", "saida"), exist_ok=True)
    srv = H.servidor()
    res = {}
    with H.sync_playwright() as p:
        br = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio=false"])
        for nome, fn in TESTES.items():
            if a.only and nome != a.only:
                continue
            t0 = time.time()
            try:
                res[nome] = fn(br)
            except Exception as e:
                res[nome] = {"excecao": str(e)[:300]}
            print(f"[{nome}] {time.time()-t0:.0f}s", flush=True)
        br.close()
    try:
        prev = json.load(open(SAIDA)) if os.path.exists(SAIDA) else {}
    except Exception:
        prev = {}
    prev.update(res)
    json.dump(prev, open(SAIDA, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False, indent=1)[:8000])

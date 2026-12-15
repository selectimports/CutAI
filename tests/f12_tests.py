#!/usr/bin/env python3
"""CutAI Fase 12 — testes do layout CapCut + Defeito 13 (sobreposição de grupos).
Uso:
  /tmp/venv-f12/bin/python tests/f12_tests.py [--only nome] [--list] [--raiz DIR]
  Saída: tests/saida/f12.json
Reutiliza o harness (servidor) e o editor() de f10_tests.
Os cenários antigos (v3_tests.py, f10_tests.py, f11_tests.py) continuam a ser
a referência de regressão — rode-os depois e compare com a Fase 11.
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness as H
from f10_tests import editor

RAIZ = H.RAIZ
SAIDA = os.path.join(RAIZ, "tests", "saida", "f12.json")

JS_D13 = r"""()=>{
  const P0 = (id)=>{ const leg={preset:id, ov:{global:{}}, B:.09, pos:{cx:.5,cy:.65}, per:3};
    return CutAILeg.effectivePreset(leg); };
  function words(dur, gap){
    const toks=['pessoal','gente','hoje','eu','vou','mostrar','como','ganhar','tempo','no','video','agora'];
    const ws=[]; let t=0.5;
    toks.forEach((w)=>{ ws.push({w:w, s:+t.toFixed(3), e:+(t+dur).toFixed(3)}); t+=dur+gap; });
    return ws;
  }
  function alphaMass(ctx, W, H){
    const d=ctx.getImageData(0, Math.floor(H*0.35), W, Math.floor(H*0.5)).data;
    let n=0, sum=0; for(let i=3;i<d.length;i+=4){ if(d[i]>10) n++; sum+=d[i]; }
    return {n:n, sum:sum};
  }
  const ca=document.createElement('canvas'); ca.width=270; ca.height=480;
  const cb=document.createElement('canvas'); cb.width=270; cb.height=480;
  const xa=ca.getContext('2d'), xb=cb.getContext('2d');
  const W=270, Hh=480, B=27, o={cx:135, cy:300, B:B};
  const thr=Math.floor(W*Math.floor(Hh*0.5)*0.005);
  function mass(ctx, P, g, t){ ctx.clearRect(0,0,W,Hh);
    try{ Legendas.draw(ctx,P,g,t,W,Hh,o); }catch(e){}
    return alphaMass(ctx,W,Hh); }
  /* Sobreposição mede-se por contagem de pixels (n); o fade de saída mede-se
     pela SOMA de alfa (sum) — a contagem não cai linearmente com o alfa
     global (a 14% de opacidade quase todos os pixels ainda passam de 10). */
  const out={porPreset:{}, ambos_max:0, prev_depois_cut_max:0, prox_antes_inicio_max:0};
  const presets=['dynamic-bold','branco-1','karaoke','caixa-vermelha','minimal-bold'];
  for(const pid of presets){
    const P=P0(pid);
    for(const caso of [{label:'normal',dur:.30},{label:'rapido',dur:.16}]){
      const ws=words(caso.dur,.02), groups=Legendas.group(ws,3);
      let ambos=0, prevDepois=0, proxAntes=0, amostras=0; const fronteiras=[];
      for(let gi=1; gi<groups.length; gi++){
        const cut=groups[gi][0].s, prev=groups[gi-1], cur=groups[gi];
        let bAmbos=0;
        for(let t=cut-0.20; t<=cut+0.2001; t+=1/120){
          const ma=mass(xa,P,prev,t), mb=mass(xb,P,cur,t);
          amostras++;
          if(ma.n>thr && mb.n>thr){ ambos++; bAmbos++; }
          if(t>=cut && ma.n>thr) prevDepois++;
          if(t<cur[0].s && mb.n>thr) proxAntes++;
        }
        fronteiras.push({cut:+cut.toFixed(2), ambos:bAmbos});
      }
      const gm=groups[1], tm=(gm[0].s+gm[gm.length-1].e)/2;
      const meio=mass(xa,P,gm,tm).n>thr;
      const last=groups[groups.length-1];
      const mE=mass(xa,P,last,last[last.length-1].e+0.05).sum;
      /* Amostra tardia em e+0.345 (outA≈0,07, quase no fim do hold de .35):
         a soma de alfa tem de cair para <20% da inicial. Não usar e+0.30
         nem a contagem de pixels: em 'letters' as letras ainda estão a
         aparecer depois do fim da fala, e a contagem não cai linearmente. */
      const mT=mass(xa,P,last,last[last.length-1].e+0.345).sum;
      out.porPreset[pid+'/'+caso.label]={ambos:ambos, prevDepoisCut:prevDepois,
        proxAntesInicio:proxAntes, meioGrupoVisivel:meio, amostras:amostras,
        fronteiras:fronteiras, fadeFinal:{em_e_mais_005:mE, em_e_mais_0345:mT}};
      out.ambos_max=Math.max(out.ambos_max, ambos);
      out.prev_depois_cut_max=Math.max(out.prev_depois_cut_max, prevDepois);
      out.prox_antes_inicio_max=Math.max(out.prox_antes_inicio_max, proxAntes);
    }
  }
  /* Quebra manual: 12 palavras, pausa de 0,10 s entre a palavra 5 e a 6,
     quebra manual no índice 6. A fronteira entre os segmentos não pode
     sobrepor (antes: último grupo do segmento guardava hold .35 s). */
  const wm=[]; let tt=0.5;
  const toks=['um','dois','tres','quatro','cinco','seis','sete','oito','nove','dez','onze','doze'];
  toks.forEach((w,i)=>{ if(i===6) tt+=0.10;
    wm.push({w:w, s:+tt.toFixed(3), e:+(tt+0.28).toFixed(3)}); tt+=0.30; });
  const gq=CutAILeg.groupComQuebras(wm,3,[6]);
  const Pq=P0('branco-1');
  let qAmbos=0, qPrev=0, qProx=0;
  const cutQ=gq[2][0].s;
  for(let t=cutQ-0.20; t<=cutQ+0.2001; t+=1/120){
    const ma=mass(xa,Pq,gq[1],t), mb=mass(xb,Pq,gq[2],t);
    if(ma.n>thr && mb.n>thr) qAmbos++;
    if(t>=cutQ && ma.n>thr) qPrev++;
    if(t<gq[2][0].s && mb.n>thr) qProx++;
  }
  out.quebraManual={cut:+cutQ.toFixed(2), ambos:qAmbos, prevDepoisCut:qPrev, proxAntesInicio:qProx};
  out.ambos_max=Math.max(out.ambos_max, qAmbos);
  out.prev_depois_cut_max=Math.max(out.prev_depois_cut_max, qPrev);
  out.prox_antes_inicio_max=Math.max(out.prox_antes_inicio_max, qProx);
  out.fade_final_ok=Object.values(out.porPreset).every((r)=>r.fadeFinal.em_e_mais_005>0 && r.fadeFinal.em_e_mais_0345 < r.fadeFinal.em_e_mais_005*0.20);
  out.meio_grupo_ok=Object.values(out.porPreset).every((r)=>r.meioGrupoVisivel===true);
  return out;
}"""

def pagina_motor(b):
    """Abre o app sem vídeo (só precisa de Legendas + CutAILeg carregados)."""
    pg = b.new_page(viewport={"width": 390, "height": 844})
    erros = []
    pg.on("console", lambda m: erros.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(H.URL if hasattr(H, "URL") else "http://127.0.0.1:8765/index.html?teste=1")
    pg.wait_for_function("window.Legendas && window.CutAILeg", timeout=15000)
    pg.wait_for_timeout(600)
    return pg, erros

def cen_sem_sobreposicao_grupos(b):
    """(Defeito 13) Transição limpa entre grupos: 0 amostras com os dois grupos
    visíveis ao mesmo tempo, em fala normal e rápida, em 5 presets (incl.
    karaoke v=dim, caixa-vermelha v=group/box, minimal-bold letters) e numa
    quebra manual. Medido por massa de alfa em dois canvases separados,
    passo 1/120 s numa janela de +-0,20 s em cada fronteira.
    Guardas: o grupo aparece no meio (meio_grupo_ok) e o último grupo ainda
    tem fade de saída (fade_final_ok)."""
    pg, erros = pagina_motor(b)
    out = pg.evaluate(JS_D13)
    out["erros"] = H.relevantes(erros)
    pg.context.close()
    return out

JS_ANIM_EFEITOS = r"""()=>{
  const W=270, Hh=480;
  const ca=document.createElement('canvas'); ca.width=W; ca.height=Hh;
  const cb=document.createElement('canvas'); cb.width=W; cb.height=Hh;
  const xa=ca.getContext('2d'), xb=cb.getContext('2d');
  const ws=Legendas.chunk('sua legenda aqui', {});
  const y0=Math.floor(Hh*0.35), hh=Math.floor(Hh*0.5);
  function frame(ctx, leg, t){
    ctx.clearRect(0,0,W,Hh);
    try{ CutAILeg.drawLegenda(ctx, leg, ws, t, W, Hh); }catch(e){ return {erro:String(e)}; }
    return ctx.getImageData(0, y0, W, hh);
  }
  function diffPx(a, b){
    if(!a || !b || a.erro || b.erro) return -1;
    const da=a.data, db=b.data; let n=0;
    for(let i=0;i<da.length;i+=4){
      if(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])+Math.abs(da[i+3]-db[i+3])>12) n++;
    }
    return n;
  }
  function alphaSum(img){
    if(!img || img.erro) return 0;
    const d=img.data; let s=0; for(let i=3;i<d.length;i+=4) s+=d[i]; return s;
  }
  const thr=100; /* banda 270x240; 'none' dá diff 0 e o menor efeito real (sombra) dá ~centenas de px */
  const out={animacoes:{}, efeitos:{}};
  /* --- Animações: cada modo tem de mudar pixels entre t=.30 e t=.50 (a
     palavra 0 está a entrar nesse intervalo) e estar visível em t=.60.
     "none" é o contrário: quadro parado (diff ~0) e visível. --- */
  const baseLeg={preset:'branco-1', ov:{global:{}}, B:.09, pos:{cx:.5,cy:.65}, per:3};
  for(const [id, nome] of (Legendas.anims||[])){
    const leg={preset:'branco-1', ov:{global:{base:{an:id}, hero:{an:id}}}, B:.09, pos:{cx:.5,cy:.65}, per:3};
    const f1=frame(xa, leg, .30), f2=frame(xb, leg, .50), f3=frame(xa, leg, .60);
    out.animacoes[id]={nome:nome, diff_30_50:diffPx(f1,f2), sum_60:alphaSum(f3),
      erro:(f1&&f1.erro)||(f2&&f2.erro)||(f3&&f3.erro)||null};
  }
  /* --- Efeitos: cada efeito tem de mudar pixels vs. sem efeito em t=.65
     (palavra do meio ativa); "none" tem de ser idêntico a sem efeito. --- */
  function efeitoOv(id){
    switch(id){
      case 'none': return {};
      case 'color': return {act:{mode:'color', c:'#ffe14a'}};
      case 'marker': return {act:{mode:'marker', c:'#ffe14a'}};
      case 'underline': return {act:{mode:'underline', c:'#ffe14a'}};
      case 'pill': return {act:{mode:'pill', c:'#ffe14a'}};
      case 'dim': return {act:{mode:'dim', dim:.45}};
      case 'karaoke': return {act:{mode:'karaoke', c:'#ffe14a'}};
      case 'glow': return {base:{gl:{c:'#59e0ff', b:.5}}, hero:{gl:{c:'#59e0ff', b:.5}}};
      case 'stroke': return {base:{s:{w:.06, c:'#111111'}}, hero:{s:{w:.06, c:'#111111'}}};
      case 'shadow': return {base:{sh:{c:'rgba(0,0,0,.6)', b:.3, y:.08}}, hero:{sh:{c:'rgba(0,0,0,.6)', b:.3, y:.08}}};
      case 'fire': return {act:{mode:'fire', c:'#ff9f1c'}};
      case 'neon': return {act:{mode:'neon', c:'#59e0ff'}};
      default: return null;
    }
  }
  const fBase=frame(xa, {preset:'dynamic-bold', ov:{global:{}}, B:.09, pos:{cx:.5,cy:.65}, per:3}, .65);
  for(const [id, nome] of (Legendas.efeitos||[])){
    const ov=efeitoOv(id);
    if(ov===null){ out.efeitos[id]={nome:nome, erro:'sem mapeamento no teste'}; continue; }
    const f=frame(xb, {preset:'dynamic-bold', ov:{global:ov}, B:.09, pos:{cx:.5,cy:.65}, per:3}, .65);
    out.efeitos[id]={nome:nome, diff_vs_sem_efeito:diffPx(fBase,f), sum_65:alphaSum(f),
      erro:(f&&f.erro)||null};
  }
  out.animacoes_ok=Object.entries(out.animacoes).every(([id,r])=>{
    if(r.erro) return false;
    if(id==='none') return r.diff_30_50>=0 && r.diff_30_50<=thr && r.sum_60>thr;
    return r.diff_30_50>thr && r.sum_60>thr;
  });
  out.efeitos_ok=Object.entries(out.efeitos).every(([id,r])=>{
    if(r.erro) return false;
    if(id==='none') return r.diff_vs_sem_efeito===0;
    return r.diff_vs_sem_efeito>thr && r.sum_65>thr;
  });
  out.total_animacoes=Object.keys(out.animacoes).length;
  out.total_efeitos=Object.keys(out.efeitos).length;
  return out;
}"""

def cen_animacoes_efeitos_motor(b):
    """(Adendo B) Cada animação da grade existe no motor e muda pixels ao
    longo do tempo; cada efeito da grade existe e muda pixels vs. sem efeito.
    "none" (animação) é quadro parado e visível; "none" (efeito) é idêntico
    a sem efeito. Medido por diff RGBA em canvas 270x480 via drawLegenda
    (mesmo caminho da prévia e da exportação)."""
    pg, erros = pagina_motor(b)
    out = pg.evaluate(JS_ANIM_EFEITOS)
    out["erros"] = H.relevantes(erros)
    pg.context.close()
    return out

JS_GRADE = r"""()=>{
  const out={cards:[], falta:[], animam:{}, fx_total:0, modelos_total:0};
  const esperadas=["none","rise","fade","blur","pop","fairy","echo","tw","slideup","swap","jump","popup","stars","wave","drop3d","draw","punch","flash","skate","shake","impact"];
  const botoes=[...document.querySelectorAll("#angrid [data-an]")];
  out.cards=botoes.map(b=>b.dataset.an);
  esperadas.forEach(id=>{ if(!out.cards.includes(id)) out.falta.push(id); });
  out.fx_total=document.querySelectorAll("#fxgrid [data-fx]").length;
  out.modelos_total=document.querySelectorAll("#gal [data-p]").length;
  return out;
}"""
# Prévia ao vivo: rola o card para a vista (o motor só renderiza os visíveis),
# tira dois quadros com 700 ms de intervalo e mede a diferença.
JS_GRADE_ANIM = r"""async (id)=>{
  const b=document.querySelector('#angrid [data-an="'+id+'"]');
  if(!b) return {id:id, erro:"sem card"};
  b.scrollIntoView({block:"center"});
  const shot=()=>{ const cv=b.querySelector("canvas"); if(!cv) return null; return cv.getContext("2d").getImageData(0,0,cv.width,cv.height); };
  await new Promise(r=>setTimeout(r,800));
  const a=shot(); if(!a) return {id:id, erro:"sem canvas"};
  await new Promise(r=>setTimeout(r,700));
  const c=shot(); if(!c) return {id:id, erro:"sem canvas"};
  let n=0; for(let i=0;i<a.data.length;i+=4){ if(Math.abs(a.data[i]-c.data[i])+Math.abs(a.data[i+1]-c.data[i+1])+Math.abs(a.data[i+2]-c.data[i+2])+Math.abs(a.data[i+3]-c.data[i+3])>12) n++; }
  return {id:id, diff:n};
}"""

def cen_grade_animacoes(b):
    """(Adendo 3) A grade de Animações mostra as 21 animações do zip, cada uma
    com canvas e prévia AO VIVO do motor (pixels mudam em 600 ms); clicar num
    card aplica a animação (preset efetivo + card selecionado; o seletor
    nativo #edan foi removido no refinamento da Fase 14). Checa também a grade de
    Efeitos (12) e a de Modelos (45)."""
    pg, erros, _ = editor(b)
    pg.click('[data-tab="cp"]')
    # Fase 14: tocar em Legendas abre a barra de submenu (como na referência); entra por "Legendas automáticas"
    pg.click('#f14sub button[data-i="0"]')
    pg.wait_for_timeout(600)
    pg.click('#csub [data-u="a"]')
    pg.wait_for_timeout(1200)
    out = pg.evaluate(JS_GRADE)
    out["animam"] = {}
    for cid in ["fairy", "stars", "tw", "popup", "wave", "none"]:
        r = pg.evaluate(JS_GRADE_ANIM, cid)
        out["animam"][cid] = r
    # Clicar num card aplica a animação de verdade.
    pg.click('#angrid [data-an="fairy"]')
    pg.wait_for_timeout(500)
    out["aplicar"] = pg.evaluate("""()=>{
      const leg = window.__cutaiT.leg();
      const P = CutAILeg.effectivePreset(leg);
      return {an: (P && P.st && P.st.base && P.st.base.an) || null,
              pressed: (document.querySelector('#angrid [data-an="fairy"]')||{}).getAttribute ? document.querySelector('#angrid [data-an="fairy"]').getAttribute("aria-pressed") : null};
    }""")
    out["erros"] = H.relevantes(erros)
    pg.context.close()
    out["grade_ok"] = (not out["falta"] and len(out["cards"]) == 21
        and all((v.get("diff") or 0) > 100 for v in out["animam"].values())
        and out["fx_total"] == 12 and out["modelos_total"] == 45
        and out["aplicar"].get("an") == "fairy" and out["aplicar"].get("pressed") == "true")
    return out

JS_ABA = r"""()=>{
  const secs=[...document.querySelectorAll('.pa[data-p="cp"] [data-g]')].filter(el=>el.offsetParent!==null);
  return {secoes: secs.length, altura: Math.round(secs.reduce((a,el)=>a+el.getBoundingClientRect().height,0))};
}"""
JS_GRADE_COLS = r"""()=>{
  const rs=[...document.querySelectorAll("#gal [data-p]")].slice(0,12).map(b=>{ const r=b.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; });
  let sobre=0; for(let i=0;i<rs.length;i++) for(let j=i+1;j<rs.length;j++){
    const a=rs[i], b=rs[j];
    if (a[0]<b[0]+b[2] && b[0]<a[0]+a[2] && a[1]<b[1]+b[3] && b[1]<a[1]+a[3]) sobre++;
  }
  const cols=[...new Set(rs.map(r=>Math.round(r[0])))].length;
  return {total: document.querySelectorAll("#gal [data-p]").length, colunas: cols, sobreposicoes: sobre};
}"""
JS_CARROSSEL = r"""()=>{
  const bs=[...document.querySelectorAll("#gcar [data-p]")];
  /* Só os cards visíveis na janela contam: o carrossel é horizontal e o motor
     pausa os fora da tela (por desenho). */
  const vis=bs.filter(b=>{ const r=b.getBoundingClientRect();
    return r.right>0 && r.left<innerWidth && r.bottom>0 && r.top<innerHeight; });
  let vivas=0, pintadas=0;
  vis.forEach(b=>{ const cv=b.querySelector("canvas"); if(!cv) return; if(cv.__live) vivas++;
    const d=cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;
    let nz=0; for(let i=0;i<d.length;i+=4){ if(d[i]>40||d[i+1]>40||d[i+2]>40) nz++; }
    if(nz>100) pintadas++; });
  return {total: bs.length, visiveis: vis.length, vivas: vivas, pintadas: pintadas};
}"""
JS_CORES = r"""()=>{
  const out={};
  /* Cores (texto): fileiras antigas, sem data-attr — 12 por papel. */
  out.cor={principal: document.querySelectorAll('#edleg [data-cor]:not([data-attr])[data-role="base"]').length,
           destaque: document.querySelectorAll('#edleg [data-cor]:not([data-attr])[data-role="hero"]').length, plus: 0};
  ["traco","brilho","fundo","sombra"].forEach(a=>{
    out[a]={principal: document.querySelectorAll('#edleg [data-cor][data-attr="'+a+'"][data-role="base"]').length,
            destaque: document.querySelectorAll('#edleg [data-cor][data-attr="'+a+'"][data-role="hero"]').length,
            plus: document.querySelectorAll('#edleg [data-plus][data-attr="'+a+'"]').length};
  });
  return out;
}"""

def cen_folha_legendas(b):
    """(Fase 12) A folha de Legendas: as 7 abas abrem com conteúdo; a grade de
    Modelos tem 4 colunas sem sobreposição; o carrossel Gerar tem 45 modelos
    com prévia ao vivo; Estilos mostra Principal E Destaque em Cores/Traço/
    Brilho/Fundo/Sombra (12 cores + personalizado cada); long-press marca
    favorito; a lista permite seleção múltipla; tocar na legenda seleciona
    na prévia com caixa tracejada."""
    pg, erros, _ = editor(b)
    pg.click('[data-tab="cp"]')
    # Fase 14: tocar em Legendas abre a barra de submenu (como na referência); entra por "Legendas automáticas"
    pg.click('#f14sub button[data-i="0"]')
    pg.wait_for_timeout(600)
    out = {}
    out["abas"] = {}
    for u in ["g", "m", "n", "s", "f", "a", "e"]:
        pg.click(f'#csub [data-u="{u}"]')
        pg.wait_for_timeout(500)
        out["abas"][u] = pg.evaluate(JS_ABA)
    pg.click('#csub [data-u="m"]')
    pg.wait_for_timeout(800)
    out["grade"] = pg.evaluate(JS_GRADE_COLS)
    pg.click('#csub [data-u="g"]')
    # A folha rola sozinha ao trocar de aba (o clique no csub foca o botão e o
    # navegador rola #pn); rolar o carrossel para a vista, como o usuário faria.
    pg.evaluate("document.getElementById('gcar').scrollIntoView({block:'center'})")
    pg.wait_for_timeout(1500)
    out["carrossel"] = pg.evaluate(JS_CARROSSEL)
    pg.click('#csub [data-u="s"]')
    pg.wait_for_timeout(500)
    out["cores"] = pg.evaluate(JS_CORES)
    # Favorito por long-press (600 ms) no primeiro modelo.
    out["fav"] = pg.evaluate("""()=>{
      const b=document.querySelector("#gal [data-p]"); if(!b) return {erro:"sem card"};
      return {id: b.dataset.p};
    }""")
    card = pg.locator("#gal [data-p]").first
    card.dispatch_event("pointerdown")
    pg.wait_for_timeout(750)
    card.dispatch_event("pointerup")
    pg.wait_for_timeout(400)
    out["fav"]["depois"] = pg.evaluate("()=>JSON.parse(localStorage.getItem('cutai.fav12')||'[]')")
    out["fav"]["badge"] = pg.evaluate("""()=>{ return !!document.querySelector("#gal [data-p] i.fav"); }""")
    card.dispatch_event("pointerdown")
    pg.wait_for_timeout(750)
    card.dispatch_event("pointerup")
    pg.wait_for_timeout(300)
    # Seleção múltipla na lista (aba Gerar).
    pg.click('#csub [data-u="g"]')
    pg.wait_for_timeout(600)
    out["lista"] = pg.evaluate("""()=>{
      const rows=document.querySelectorAll("#gl .cr [data-gsel]");
      if(!rows.length) return {linhas: 0};
      rows[0].click();
      const c1=(document.getElementById("gcnt")||{}).textContent||"";
      document.getElementById("gsa").click();
      const c2=(document.getElementById("gcnt")||{}).textContent||"";
      return {linhas: rows.length, depois1: c1, depoisTodos: c2};
    }""")
    # Seleção na prévia: tocar no centro da legenda (mesmo gesto da Fase 11).
    pg.evaluate("document.getElementById('v').currentTime=1.0")
    pg.wait_for_timeout(500)
    c0 = pg.evaluate("""()=>{const c=document.getElementById('c').getBoundingClientRect();
      const bb=window.__cutaiBB(); if(!bb) return null;
      return {x:c.left+bb.cx*c.width/540, y:c.top+bb.cy*c.height/960}}""")
    pg.touchscreen.tap(c0["x"], c0["y"])
    pg.wait_for_timeout(600)
    out["selecao"] = pg.evaluate("""()=>{
      const sbx=document.getElementById("sbx");
      if(!sbx) return {erro:"sem sbx"};
      const cs=getComputedStyle(sbx);
      return {visivel: !sbx.hidden, tracejada: cs.borderStyle.indexOf("dashed")>=0,
              selC: (window.__cutai && window.__cutai.st) ? window.__cutai.st().selC : null,
              temEditar: !!document.getElementById("cc7"), temExtras: !!document.getElementById("cc8")};
    }""")
    # "Mais" abre o diálogo #cxd com as ações extras (Duplicar/Estilo/Editar/Excluir/Extras).
    pg.evaluate("document.getElementById('ctm').click()")
    pg.wait_for_timeout(500)
    out["selecao"]["mais"] = pg.evaluate("""()=>{
      const d=document.getElementById("cxd");
      const txt=d ? d.textContent : "";
      return {aberto: d ? !!d.open : false, editar: txt.indexOf("Editar")>=0,
              extras: txt.indexOf("Extras")>=0, duplicar: txt.indexOf("Duplicar")>=0,
              excluir: txt.indexOf("Excluir")>=0};
    }""")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    out["erros"] = H.relevantes(erros)
    pg.context.close()
    abas_ok = all(v["secoes"] >= 1 and v["altura"] > 100 for v in out["abas"].values())
    cores_ok = (out["cores"]["cor"]["principal"] == 12 and out["cores"]["cor"]["destaque"] == 12
                and all(out["cores"][a]["principal"] == 12 and out["cores"][a]["destaque"] == 12 and out["cores"][a]["plus"] == 2
                        for a in ["traco", "brilho", "fundo", "sombra"]))
    out["folha_ok"] = bool(
        abas_ok
        and out["grade"]["total"] == 45 and out["grade"]["colunas"] == 4 and out["grade"]["sobreposicoes"] == 0
        and out["carrossel"]["total"] == 45 and out["carrossel"]["visiveis"] >= 2 and out["carrossel"]["vivas"] >= 2 and out["carrossel"]["pintadas"] >= 2
        and cores_ok
        and out["fav"].get("id") in (out["fav"].get("depois") or []) and out["fav"].get("badge")
        and out["lista"].get("linhas", 0) > 0 and "1 selecionada" in out["lista"].get("depois1", "")
        and str(out["lista"].get("linhas", 0)) in out["lista"].get("depoisTodos", "")
        and out["selecao"].get("visivel") and out["selecao"].get("tracejada")
        and out["selecao"].get("selC") is not None and out["selecao"].get("selC") >= 0
        and out["selecao"].get("temEditar") and out["selecao"].get("temExtras")
        and (out["selecao"].get("mais") or {}).get("editar")
        and (out["selecao"].get("mais") or {}).get("extras"))
    return out

CENARIOS = [
    ("sem_sobreposicao_grupos", cen_sem_sobreposicao_grupos),
    ("animacoes_efeitos_motor", cen_animacoes_efeitos_motor),
    ("grade_animacoes", cen_grade_animacoes),
    ("folha_legendas", cen_folha_legendas),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default=None)
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--raiz", default=None)
    args = ap.parse_args()
    if args.list:
        print("\n".join(n for n, _ in CENARIOS))
        return
    global RAIZ, SAIDA
    if args.raiz:
        RAIZ = os.path.abspath(args.raiz)
        SAIDA = os.path.join(RAIZ, "tests", "saida", "f12.json")
        H.RAIZ = RAIZ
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
            print("== f12:", nome, flush=True)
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
    lim12 = {k[4:]: v for k, v in limites.items() if k.startswith("f12.")}
    falhas = H.checar(out, lim12)
    print("FALHAS F12:", *falhas, sep="\n  - ") if falhas else print("F12: sem falhas nos limites")

if __name__ == "__main__":
    main()

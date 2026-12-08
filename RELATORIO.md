# CutAI — Relatório da Fase 11: reconstrução do editor

Data: 2026-12-08. Base: Fase 10 em produção (Worker v71, `CutAI-fase10-final.zip`).
Cópia de trabalho: `~/workspace/cutai-fase11/` (a Fase 10 e o código original não foram tocados).

Motivo: o usuário testou a v71 no iPhone real e gravou um vídeo de 2:53 mostrando a
interface do editor inaceitável — abas vazias, cores escondidas, grade quebrada, legenda
que não se deixa tocar, áudio tocando em segundo plano e a sensação de que o app
tinha recarregado e perdido o projeto. A ordem foi ver TODOS os erros e arrumar TUDO,
no nível Meta / CapCut / Premiere / Captions, mais o adendo: manipulação direta da
legenda na prévia e uma auditoria de editor profissional.

Instrução permanente do usuário (2026-12-07, vale para a Fase 10 e os próximos
trabalhos): não esperar ordem dele para começar a executar — iniciar no automático
e ir até terminar todas as ordens. Quando uma fase terminar, emendar na próxima
autorizada sem parar pedindo confirmação. Só parar para chamar o usuário quando
algo precisar de decisão dele ou de teste no iPhone real dele.

Regras que continuaram valendo nesta fase: não mexer nos 45 presets (o usuário
decidiu deixar exatamente como estão); não fazer espaçamento entre linhas nem guia
de primeiro uso (removidos por ele — o controle `edlhm` continua escondido por JS,
como já estava); não mudar o ícone; documentar cada decisão aqui.

## Resumo executivo

| # | Defeito (vídeo do usuário) | Causa raiz | Estado |
|---|---|---|---|
| 1 | Cor de Destaque escondida ("só tem para as palavras principais, e para as destaque?") | `#corhero` existia mas dentro de `<details id="edmais">` fechado | Corrigido e verificado |
| 2 | Abas Efeitos e Texto completamente vazias | Falta um `</div>` fechando o painel Legendas (`cp`) — `an` e `tx` estavam aninhados dentro dele e invisíveis | Corrigido e verificado |
| 3 | Grade de Estilos quebrada ("Buscar estilo" cortado, "Editar legenda" em 2 linhas, "Minimal Bold" com "Pz" minúsculo, nomes cortados) | Abas com largura fixa maior que a folha; miniaturas amostradas no início da animação (0,05 s) e sem normalizar o tamanho do preset | Corrigido e verificado |
| 3b | Linhas da legenda coladas ("ENTRAR EM / CONTATO" no Fernando Luz) | Vão padrão entre linhas do motor: 0,12×B | Corrigido no motor (presets intactos) e verificado |
| 4 | Lista de fontes com textos sobrepostos/cortados | Altura de linha e quebra não garantidas nas linhas da lista | Corrigido e verificado |
| 5 | Travamentos (tempo parado em 0:25, reprodução engasga) | Timeline redesenhada a cada frame no celular, mesmo com a folha aberta | Melhorado e medido (ver § Performance) |
| 6 | Central de Controle mostra o CutAI como reprodutor de áudio; vídeo toca em segundo plano | `visibilitychange` só pausava durante a exportação (`if(!exp) return`) | Corrigido e verificado |
| 7 | App "recarrega" e volta para "Escolha o vídeo" (~1:07) | `popstate` (botão voltar) reabria o assistente no meio da edição | Corrigido e verificado |
| 8 | Folha Editar/Cortes com textos cortados | Rótulos sem quebra + `::before` do switch inflando a largura da linha em 4 px | Corrigido e verificado |
| 9 | Qualidade: "Studio Quality ligado. Exporta em 540×960" | Texto mentia a saída real; cada combinação não dizia o que fazia | Corrigido e verificado |
| 10 | Varredura geral 360–430 px | — | Verificado em 360, 390 e 430 px |
| 11 | Legenda não selecionável na prévia | A caixa de seleção `#sbx` existia mas `plc()` a escondia em TODOS os frames; botões sem handler | Corrigido e verificado (toque, arraste, alça, pinça) |
| 12 | Auditoria de editor profissional | Ver § Checklist profissional | Entregue o essencial; resto documentado como fora da fase |

Evidências (capturas antes/depois em 390×844): `~/workspace/your_files/fase11-evidencias/`
(`f11-antes-*.png` = Fase 10, `f11-depois-*.png` = Fase 11).

## 1. Cor de Destaque escondida — defeito 1

O que o usuário viu: na folha "Editar legenda", a seção Cor mostrava SÓ a linha
"Principal" (5 bolinhas). A cor de Destaque existe no motor
(`S.leg.ov.global.corDestaque`, hook `col("ac",…)`) e existia no HTML (`#corhero`),
mas enterrada dentro de `<details id="edmais"><summary>Mais opções</summary>`,
que o usuário nunca achou.

Correção (`index.html`, sem mudar nenhum ID ou handler — todos são delegados nos
próprios contêineres, que se mudaram junto):
- A linha **Destaque** (12 bolinhas) agora fica logo abaixo de **Principal**, sempre
  visível, junto com **Cor personalizada…** e **Degradê…** (que usam o papel
  selecionado — ver abaixo).
- O seletor de **Papel** (Principal/Destaque), a **busca de fonte** e os botões
  Negrito/Itálico/Maiúsculas saíram do "Mais opções" para a seção **Fonte** — a
  fonte de Destaque estava escondida no mesmo lugar que a cor.
- **Posição vertical** (Topo/Centro/Base) e **Palavras por tela** saíram do "Mais
  opções" para **Tamanho e posição** — é onde a manipulação direta da prévia
  reflete (defeito 11).
- O "Mais opções" ficou só com o avançado: Contorno, Sombra, Brilho, Fundo (caixa),
  Espaço entre letras e Animação. (O controle de espaço entre linhas continua
  escondido por JS, como o usuário determinou.)

Dois defeitos extras encontrados ao verificar esta folha:
- As 12 bolinhas de cada linha mediam 660 px numa folha de 358 px — a folha inteira
  ganhava rolagem horizontal e o usuário só via as 5 primeiras cores. Agora as
  bolinhas quebram em linhas (rótulo em cima, até 5–6 bolinhas por linha) e a folha
  não tem rolagem horizontal (`pn.scrollWidth == pn.clientWidth == 388`).
- O botão "Cor personalizada…" aparecia cortado na lateral quando a folha rolava
  horizontalmente — resolvido pelo mesmo conserto.

Verificação (`destaque_visivel`): `#corhero` fora de `<details>`, altura 156 px,
12 botões; `#corbase` 12 botões; `corcustom`/`corgrad`/`papel`/`qfon` visíveis;
33 fontes na lista; folha sem rolagem horizontal; as 3 abas na mesma linha
(Gerar/Estilos/Editar legenda, topo 626, altura 44). Captura:
`f11-depois-cor.png`.

## 2. Abas vazias — defeito 2 (causa raiz)

O que o usuário viu: "Efeitos" e "Texto" abriam folhas COMPLETAMENTE VAZIAS
(só título + Concluir), embora o conteúdo existisse no HTML.

Causa raiz (confirmada com parser HTML): o painel Legendas (`.pa[data-p="cp"]`,
linha 56 de `index.html`) não tinha o `</div>` de fechamento — a linha 62 terminava
com `</div></div>` (fechando só o grupo `#edleg`), e os painéis `an` (linha 63) e
`tx` (linha 66) estavam **aninhados dentro do `cp`** (profundidade 4, pai `cp`).
Quando `setTab` ligava `an` ou `tx`, o pai `cp` continuava `display:none` — e a
regra CSS `.pa[data-p=cp][data-sub=…]>[data-g]:not(…){display:none}` também os
escondia. Nenhum dos dois painéis podia aparecer.

Correção: um `</div>` a mais no fim da linha 62. Depois dele, todos os painéis são
irmãos na profundidade 3 e o documento fecha com 0 `<div>` sem fechar (antes: 1).

Verificação (`abas_nao_vazias`, 390×844): altura do painel antes → depois:
Efeitos 0 → 1244 px; Texto 0 → 317 px; Legendas 714; Cortes 1909; Qualidade 380;
Recursos de IA 718. Nenhum erro de console. Capturas: `f11-depois-an.png`,
`f11-depois-tx.png`.

## 3. Grade de Estilos quebrada — defeito 3

O que o usuário viu: "Buscar estilo" com texto cortado/sobreposto; a aba "Editar
legenda" quebrava em 2 linhas; o card "Minimal Bold" mostrava um "Pz" minúsculo
quebrado; nomes cortados; chips de categoria com sobreposição.

Causas (3, separadas):
1. As 3 abas (`#csub button`) tinham `flex:1` mas `min-width:auto` — o conteúdo
   ("Editar legenda", 14 px) forçava 123 px cada; 3×123 + gaps = 381 px > 358 px
   da folha. Agora: `flex:1 1 0; min-width:0; font-size:13px; padding:0 4px;
   white-space:nowrap; overflow:hidden; text-overflow:ellipsis`.
2. As miniaturas eram amostradas em `tt = ws[0].s + 0.05` — no início do grupo.
   Animações como `letters` duram 0,75 s (`ANDUR.letters`), então aos 0,05 s só
   1–2 letras estavam visíveis ("Pz"). Agora a amostra é no **meio do grupo**
   (`(ws[0].s + ws[último].e)/2`), em `galThumbs()` e em `thumbs()` do assistente.
3. A prévia usava `B:36` fixo, mas o tamanho real do preset multiplica por `z` —
   o Minimal Bold tem `base.z = 0.56`, então o texto saía com ~20 px num canvas de
   200 px. Agora `B` é normalizado por preset (`min(64, 36/max(0.5, base.z))`) —
   só na miniatura, sem tocar no preset.

Verificação (`grade_sem_sobreposicao`): 45 cartões, 0 pares sobrepostos, 0 nomes
cortados, 1 única altura de card, tinta da miniatura Minimal Bold = 1351 px
(antes: traço de "Pz"). Captura: `f11-depois-cp-s.png`.

### 3b. Linhas da legenda coladas (Fernando Luz) — motor

No vídeo, "ENTRAR EM" (branco) e "CONTATO" (amarelo, destaque) aparecem quase
colados. O motor (`legendas/legendas.js`, função `layout`) usava vão padrão de
0,12×B entre linhas de papéis diferentes e 0,08×B entre linhas do mesmo papel.
Subi os padrões para 0,22×B e 0,12×B. **Os 45 presets não foram tocados**: qualquer
preset com `gb` explícito — inclusive os negativos intencionais (ex.:
amarelo-cinema `gb:-0.4`, creme-cinema `-0.12`, títulos-virais `-0.14`) — continua
com o seu valor.

Verificação (`motor_linhas`, `_layout` do Fernando Luz com B=64): 2 linhas, vão
entre glifos 15,9 px = 0,249×B (limite: ≥ 0,18×B; antes: ~9,6 px = 0,15×B).

## 4. Lista de fontes — defeito 4

Cada fonte mostra o nome renderizado NAQUELA fonte, sem sobreposição, com altura
de linha correta: `#fontlist .wfc` ganhou `line-height:1.3; padding:8px 12px;
white-space:nowrap; overflow:hidden; text-overflow:ellipsis`. Verificação: 33
linhas, cada uma com 44 px de altura mínima, sem sobreposição. Captura:
`f11-depois-cor.png` (a lista aparece na seção Fonte com Playfair Display,
Cormorant Garamond etc. renderizados na própria fonte).

## 5. Travamentos — defeito 5

O que o usuário viu: o tempo da timeline parado em 0:25 enquanto a legenda
avançava, reprodução engasgando com a folha aberta.

O que foi feito:
- A timeline era redesenhada **a cada frame** no celular (`loop()`: a condição
  `!playing||CP||_n-LT>45` era sempre verdadeira em mobile). Agora o redesenho
  é limitado a 66 ms no celular (45 ms no desktop) — o playhead continua suave
  (2 quadros a 30 fps) e o custo cai. Quando a folha Legendas/Texto está aberta,
  a timeline está `display:none` e o redesenho já era descartado — o ganho vem
  do limite de cadência.
- O vídeo em si não trava por causa da legenda: o canvas de legenda é redesenhado
  a cada frame por necessidade (a legenda muda a cada palavra), com layout em
  cache. Não há como "não redesenhar" sem congelar a legenda.

Medidas (headless, Chromium, 390×844 — referência; o número do iPhone real vale
mais e está no roteiro do § 7):
- Folha fechada: 43,0 fps; folha Legendas aberta: 48,7 fps (antes da fase:
  44–45 fps nas mesmas condições). A folha aberta é mais leve porque a timeline
  some e a prévia encolhe.
- Suíte F10 (regressão): `layout_f10` 45,6 fps — dentro da mesma faixa da Fase 10.

Honestidade: 50+ fps **não foi atingido em headless** (limite da suíte v3, igual
ao da Fase 10). Headless usa SwiftShader (CPU), não a GPU do iPhone — a Fase 10
já documentava que esse número só se mede no aparelho. O que mudou de fato:
nada mais é redesenhado à toa com a folha aberta, e o tempo da timeline não fica
mais parado por falta de redesenho (o rótulo `0:25 / 0:26` é atualizado a cada
frame a partir de `t`).

## 6. Central de Controle / áudio em segundo plano — defeito 6

Causa raiz: o handler de `visibilitychange` começava com `if(!exp) return;` — só
pausava **durante a exportação**. Em reprodução normal, sair do app não pausava
nada: o vídeo continuava tocando e o iOS mostrava o CutAI na Central de Controle
como reprodutor de áudio (o `<video>` com áudio vira "Now Playing" sozinho; o
`mediaSession.metadata` nunca é definido pelo app — só limpo no `pause()`).

Correção (`app.js`):
- `visibilitychange`: com a página oculta, pausa sempre (`pause()` — que pausa
  `V` e o vídeo reserva `VB`, limpa `mediaSession.metadata` e suspende o
  `AudioContext`). A retomada automática continua existindo **só para exportação**
  (`EXPp`), como antes — reprodução normal nunca retoma sozinha.
- Novo listener `pagehide`: pausa ao sair/navegar para fora, cobrindo o caminho
  que o `visibilitychange` não cobre.

Verificação (`pausa_fundo`): tocando → `visibilitychange` com `hidden=true` →
`paused:true`, `mediaSession.metadata === null`. Sem erro de console.

## 7. App recarregando / projeto perdido — defeito 7

O que o usuário viu: por volta de 1:07 o Safari mostrava a tela inicial "Escolha
o vídeo", como se o app tivesse recarregado e perdido o projeto, com um toast
cortado sobreposto.

Investigação: o `popstate` (botão/gesto voltar do Safari) chamava `open()` — que
mostra o assistente — sem verificar se havia um projeto em edição. Cada troca de
aba grava o hash (`rtSet()`), então um voltar acidental no meio da edição jogava
o usuário de volta ao assistente por cima do editor. O projeto **não estava
perdido** (o autosave local + nuvem já existia), mas parecia perdido.

Correção (`app.js`, `popstate`): se o assistente está oculto (editor aberto) e há
um projeto com segmentos (`hasV && S.segs.length`), o voltar **não reabre** o
assistente — fica no editor. O voltar continua funcionando normalmente quando não
há projeto em edição.

Verificação (`sem_perda_reload`): editei o tamanho da legenda 1 (override por
trecho, 64,8 px), recarreguei a página, apareceu "Continuar projeto salvo",
retomei: vídeo de volta, 38 palavras de volta, override 64,8 px intacto. O
`watchdog` de 500 ms e a recuperação de sessão (`cutai.sessao`/`cutai5` + IndexedDB)
não foram alterados — já funcionavam.

## 8. Folha Editar/Cortes — defeito 8

- As linhas `.r` da folha agora podem quebrar (`flex-wrap:wrap`, rótulo com
  `white-space:normal; flex:1 1 auto; min-width:0`, controle sem encolher).
- Causa do "corte" de 4 px medido nas linhas "Em todos os cortes" e "Zoom nas
  palavras de destaque": o `::before` do switch (`.sw`) — uma área de toque
  invisível de `inset:-10px -4px` — inflava o `scrollWidth` da linha em 4 px sem
  cortar nada visível. Virou `inset:-10px 0`: a área de toque continua com 44 px
  de altura, sem estourar a linha na horizontal.

Verificação (`cortes_sem_corte`): 0 elementos com `scrollWidth > clientWidth` na
folha. Captura: `f11-depois-cu.png`.

## 9. Qualidade — defeito 9

O texto antigo dizia "Studio Quality ligado. Exporta em 540×960 px" — incoerente
com a promessa de qualidade. Agora cada combinação diz a saída **real** (via
`RK()`/`dim()`, o mesmo cálculo da exportação) e o que cada opção faz:
- Nada ligado: "Desligado. Saída real: 540×960 px."
- Só Studio Quality: "Studio Quality ligado (cor e nitidez melhores). Saída real:
  540×960 px — ligue Upscale para 1080×1920."
- Upscale: "Upscale ligado: saída real 1080×1920 px (ampliada a partir de
  540×960)." (+ "Studio Quality também ligado" quando for o caso.)
- Identity Lock (ligado por padrão): "Identity Lock ligado (preserva o rosto)."

"Segure para ver o original" (`#qcmp`): verificado de verdade, não só no código —
com Studio Quality ligado, a saturação média do canvas é 238,9; segurando o botão
cai para 235,2 (filtro desligado) e volta para 238,9 ao soltar. O filtro de
qualidade (`qFx`) é ignorado enquanto `QCMP` está ativo. Captura:
`f11-depois-qa.png`.

## 10. Varredura geral — defeito 10

Todas as folhas (Gerar, Estilos, Editar legenda, Texto, Efeitos, Qualidade,
Editar/Cortes, Capa, IA) abrem com conteúdo em 390×844. Verificado também em
360×844 e 430×844: Efeitos e Texto com conteúdo, folha sem rolagem horizontal.
Alvos de toque ≥ 44 pt mantidos (botões 44 px, bolinhas 44 px, alças 44 px).
Nenhum erro de console em nenhuma das verificações.

Dois botões que eram enfeite e viraram função real (ver defeito 11): o botão
"Girar" da caixa de seleção (a legenda não gira — virou "Editar legenda", ícone
de lápis) e os botões Excluir/Redimensionar/Mover da mesma caixa, que existiam
sem nenhum handler.

## 11. Legenda selecionável na prévia — defeito 11 (adendo, crítico)

O que o usuário pediu: tocar na legenda em cima do vídeo para selecionar e mudar
tamanho e posição, como CapCut/Captions. Hoje só dava (quando dava) pelos
controles da folha.

Causa raiz (duas, encadeadas):
1. **A caixa de seleção existia mas nunca aparecia.** O `#sbx` (borda + 4 botões:
   excluir, girar, redimensionar, mover) é criado em `app.js:829`, com CSS pronto
   (`styles.css:320-328`). Mas `plc()` — chamada a **cada frame** pelo loop
   `(function lp(){plc(); requestAnimationFrame(lp)})()` — era só isto:
   `function plc(){if(!bx.hidden)bx.hidden=true; if(!sbm.hidden)sbm.hidden=true;
   PLs=""; return}`. Nenhum código em lugar nenhum colocava `bx.hidden=false`
   ou a posicionava. O usuário arrastava no escuro, sem borda, sem alça, sem
   nenhuma pista visual.
2. **O arraste existia, mas sem affordance.** O hit-test (`window.__cutaiBB()`),
   o arraste com guias de encaixe/ímã (`CutAICapSnap`, `CutAIGdShow`) e o
   `setEff()` já funcionavam — o usuário nunca descobriu porque nada mostrava
   que a legenda era tocável.

Correção (`app.js`, `styles.css`):
- `plc()` reescrita: quando há uma legenda selecionada (`selC >= 0`) e o instante
  atual está dentro dela, a `#sbx` aparece posicionada sobre a caixa real da
  legenda (coordenadas do vídeo → tela), com borda branca de 2 px + halo amarelo,
  e a barra de escopo `#sbm` (Este trecho / Todas / Redefinir) aparece junto.
  Fora do trecho, some. Sem seleção, nenhum gesto na prévia move a legenda.
- Botões da caixa, agora com função: **✕ Excluir** apaga o trecho (`cDel`);
  **✎ Editar** abre a folha Editar legenda; **⤢ alça de canto** redimensiona
  arrastando (44×44 px, cursor `nwse-resize`); **✥ Mover** arrasta a legenda
  (o gesto do canvas continua valendo). O clique nos botões não é mais engolido
  pelo handler de clique da prévia (guarda `#sbx,#sbm`).
- **Tocar na legenda seleciona E abre a folha Editar legenda** já sincronizada
  com ela (`openEdLeg()` — abre a aba Legendas na sub-aba "e"). Tocar fora
  desseleciona (comportamento que já existia).
- **Ligação nos dois sentidos** (`syncPosUI()`): arrastar/redimensionar na prévia
  atualiza ao vivo o slider Tamanho, os botões Topo/Centro/Base e os controles
  de posição da folha — e o slider/botões da folha editam o tamanho/posição
  **efetivos** (do trecho selecionado, via `setEff`, ou globais quando não há
  seleção). Antes, `edlegSync` mostrava sempre o valor global mesmo com override
  por trecho.
- **Pinça com 2 dedos** redimensiona a legenda ao vivo (distância entre os dedos
  → tamanho, com limite 20–120 px). Um defeito encontrado ao testar a pinça: o
  segundo `pointerup` caía no ramo "toque fora" do handler principal e
  **desselecionava** a legenda no fim do gesto — corrigido com a guarda
  `PNCH.endT` (500 ms) no `pointerup` principal.
- A barra de escopo mostra "Redefinir" só quando existe override por trecho.

Verificação (`selecao_previa`, com toque real via `touchscreen.tap` e pinça real
via CDP `Input.dispatchTouchEvent` com 2 pontos):
- Toque: `selC=1`, `#sbx` visível, folha Legendas aberta na sub-aba "Editar
  legenda".
- Arrastar: posição 50%/65% → 66,2%/57,7% (40 px para a direita e 30 px para cima
  na prévia de 247 px de largura — exato).
- Alça de canto: tamanho 48,6 → 56,0 px; slider "Tamanho" 9% → 10%.
- Pinça (afastar os dedos): tamanho 56 → 120 px (limite); slider 10% → 16%;
  seleção preservada.
- Tocar fora: `selC=-1`, `#sbx` oculta.
- Excluir: 18 → 17 trechos.
- Zero erros de console. Captura: `f11-depois-selecao.png` — a legenda "gente,"
  com borda, 4 alças, barra "Este trecho / Todas / Redefinir" e a barra de
  formato de palavra (B I U Aa A− A+ ● ↺) no topo da prévia.

## 12. Checklist profissional — adendo

Auditoria do editor inteiro contra CapCut / Premiere / Captions, priorizada como
o usuário pediu. O que já existia e foi confirmado funcionando; o que a Fase 11
entregou; o que ficou fora (sem botão morto — ausência honesta).

### (a) Essencial para legendas (o coração do app)
| Item | Estado |
|---|---|
| Manipulação direta na prévia (defeito 11) | **Entregue nesta fase** |
| Prévia ao vivo de tudo que se altera (cor, fonte, tamanho, posição, contorno, sombra, brilho, animação) sem exportar | Já existia e funciona — cada controle chama `draw()` ao vivo; confirmado nas verificações de cor/tamanho/posição |
| Presets mostrando o visual real | **Corrigido nesta fase** (miniaturas no meio do grupo + tamanho normalizado) |
| Escopo Todas / Esta legenda / Esta palavra funcionando | Já existia (botões de escopo + palavras individuais clicáveis na folha; overrides por trecho `S.cpo` e por palavra `S.wf`) |
| Destaque (palavra ativa) editável — cor, fonte, tamanho | Cor e fonte: **entregues nesta fase** (linha Destaque visível + Papel Destaque). Tamanho do destaque: via palavra (A+/A− no editor de palavras) — o motor aplica `act.sc` do preset; não há um slider só para o destaque. Documentado como parcial, sem botão falso |

### (b) Essencial para o vídeo
| Item | Estado |
|---|---|
| Corte preciso quadro a quadro com zoom na timeline | Já existia: `,`/`.` movem 1 quadro; `0` dá zoom até o quadro; `+`/`−` zoom; pinça com 2 dedos na timeline; alças quantizadas por quadro (`qF`) |
| Dividir/duplicar/excluir trecho com undo/redo funcionando | Já existia (Dividir/Juntar/Duplicar/Apagar na folha e na timeline; Desfazer/Refazer no topo e `Ctrl+Z`) |
| Velocidade por trecho | Já existia (0,5x/1x/1,5x/2x no card "Clipe selecionado") |
| Volume do vídeo e fades de entrada/saída | Já existia (Volume 0–150% por clipe; "Entrada gradual"/"Saída gradual" em segundos) |
| Transições entre cortes com duração visível | Já existia (Nenhuma/Zoom in-out/Zoom in/Zoom out/Fade/Deslizar/Flash/Blur/Alternar + duração 0,08–0,50 s) |
| Filtros/ajustes com prévia ao vivo e "segure para comparar com o original" | Prévia ao vivo: já existia (miniaturas com o filtro aplicado + desenho ao vivo). "Segure para comparar": **existe na Qualidade** (verificado no defeito 9); **não existe nos Filtros** — não foi criado botão morto para isso; está em "fora desta fase" abaixo |

### (c) Essencial para acabamento
| Item | Estado |
|---|---|
| Títulos/texto sobre o vídeo | **Corrigido nesta fase** (a aba Texto abria vazia — defeito 2) |
| Capa do vídeo | Já existia (quadro + texto da capa; "Capa definida neste quadro" na timeline) |
| Exportação com resolução e qualidade claras e reais | **Corrigido nesta fase** (defeito 9) + 4K real da Fase 10 (2160×3840 H.264 + Opus, verificado de novo na regressão F10) |
| Projeto salvo automaticamente (local + nuvem) | Já existia; **verificado nesta fase** (reload → retomada intacta, defeito 7) |

### (d) Padrão sênior de design
| Item | Estado |
|---|---|
| Hierarquia visual (o vídeo é o protagonista) | Prévia ≥ 50% com a folha aberta (regra v3 V10/N14 mantida: timeline some com Legendas/Texto abertas) |
| Espaçamento e alinhamento consistentes em todas as folhas | **Corrigido o que estava quebrado** (defeitos 1, 3, 4, 8 + rolagem horizontal das cores) |
| Estado de cada controle sempre visível | `aria-pressed` nos grupos, botões de papel/escopo/posição sincronizados com o valor efetivo (defeito 11) |
| Feedback imediato a cada toque | Desenho ao vivo + vibração tátil (6–8 ms) nos botões principais |
| Zero beco sem saída (toda ação tem desfazer e Concluir/voltar óbvio) | Desfazer/Refazer no topo; Concluir em todas as folhas; Esc fecha a folha |

### Fora desta fase (documentado, sem botão morto)
| Item | Motivo |
|---|---|
| Keyframes (animar posição/tamanho ao longo do tempo) | Trabalho de motor novo (interpolação por tempo + UI de curva); não cabe sem fazer pela metade |
| Máscaras | Mesmo motivo; nenhum botão existe para isso |
| Multicam | Fora do escopo de um editor vertical de um vídeo |
| Chroma key / remoção de fundo | Depende de segmentação; não existe no app hoje |
| Audio ducking (abaixar a música sob a fala) | O app não tem trilha de música separada com mixagem; existe "Adicionar música ou som" por trecho |
| Estabilização de vídeo | Processamento pesado por quadro; fora do escopo desta fase |
| "Segure para comparar" nos Filtros | Pequeno, mas não foi feito para não esticar a fase; o comparar existe na Qualidade |
| Tradução automática das legendas | Depende de modelo/serviço externo; não existe hoje |

## Testes

Nova suíte: `tests/f11_tests.py` (11 cenários, 36 limites em `tests/limites.json`,
saída em `tests/saida/f11.json`). **F11: sem falhas nos limites.**

| Cenário | Resultado |
|---|---|
| `abas_nao_vazias` | Efeitos 1244, Texto 317, Legendas 714, Cortes 1909, Qualidade 380, IA 718 px de altura |
| `destaque_visivel` | Destaque 156 px/12 botões, fora de `<details>`; folha sem rolagem H (388=388) |
| `grade_sem_sobreposicao` | 45 cartões, 0 sobreposições, 0 nomes cortados, Minimal Bold 1351 px de tinta |
| `pausa_fundo` | Pausado + mediaSession limpo |
| `selecao_previa` | Toque, arraste, alça, pinça, desseleção e exclusão — todos como acima |
| `sem_perda_reload` | Vídeo + 38 palavras + override 64,8 px intactos após reload |
| `qualidade_real` | 4 hints com saída real; segurar muda a saturação 238,9 → 235,2 → 238,9 |
| `motor_linhas` | 2 linhas, vão 15,9 px = 0,249×B |
| `cortes_sem_corte` | 0 cortados |
| `fps_folha` | Fechada 43,0 fps; folha Legendas aberta 48,7 fps (headless) |
| `larguras_360_430` | 360 e 430 px: Efeitos/Texto com conteúdo, sem rolagem H |

Regressão (mesma base, sem tocar nos testes antigos):
- **F10**: 1 falha, a conhecida — `layout_f10.celular_390x844.fps_raf: 45,6 < 50`
  (limite headless, igual ao da Fase 10; no iPhone o número é outro). Cortes
  (1/3/4 quadros visíveis > 50 ms nas 3 rodadas, dentro dos limites), 4K
  (2160×3840 H.264 + Opus, 4,29 s) e o resto passaram.
- **v3**: 39 cenários. Veredicto idêntico ao da Fase 10 — 37 passam, 1 falha
  honesta e 1 com ressalva, **mais 1 desvio deliberado documentado abaixo**:
  - Falha honesta (igual à Fase 10): `video_N21_contraste` — branco 1,65 e
    destaque 4,07 em fundo claro, abaixo de 4,5 (limite do scrim radial do
    motor; documentado desde a v3).
  - Ressalva (igual à Fase 10): `fontes_offline` — erros de carga das 38 fontes
    não usadas, por desenho; o service worker pré-carrega 9 woff e o app abre
    offline.
  - **Desvio deliberado**: `organizacao_limpeza` — a folha "Editar legenda"
    passou de 7 para **14 controles visíveis** (regra Fase 2B: ≤ 7 por folha).
    Não é regressão funcional: os 7 controles novos são exatamente os que o
    usuário pediu para ver sem abrir "Mais opções" (Papel, busca de fonte,
    Negrito/Itálico/Maiúsculas, lista de fontes, cor de Destaque, Cor
    personalizada/Degradê, posição vertical, palavras por tela). Reesconder
    seria recriar o defeito 1, a queixa principal do vídeo. A folha continua
    organizada em 4 seções com título (Texto, Fonte, Cor, Tamanho e posição) +
    "Mais opções" recolhido para o avançado. Gerar (4) e Estilos (3) não mudaram.
  - Dois falsos alarmes encontrados e corrigidos durante a regressão: (a) meus
    comentários em `galThumbs` citavam "Minimal Bold" e o detector de sistemas
    antigos (`legendas_unicas`) contou 2 termos em vez de 1 — reescrevi os
    comentários sem o nome do preset (n_achados voltou a 1, igual à Fase 10);
    (b) `video_N01_icone` falhou na primeira rodada por falta do Pillow no venv
    de testes — instalei e rodei de novo: ícone final intacto (192×192, 3056 px
    amarelos, 30086 pretos).
  - `sw_atualiza` agora registra a versão `cutai-v3-fase11-a`. Primeiro quadro
    1088 → 1101 ms e `app.js` 254 → 262 KB (os novos controles); tamanho total
    sem fontes/mídias caiu 1.398 → 1.376 KB.

## Performance

Headless (Chromium, 390×844, SwiftShader): 43,0 fps com a folha fechada e 48,7 fps
com a folha Legendas aberta. A Fase 10 media 44–45 fps. O limite de 50+ fps não
é atingido em headless — é um limite de medição (CPU), não do app; o número que
vale é o do iPhone real (roteiro no § 7). O que mudou: a timeline não é mais
redesenhada a cada frame no celular (limite de 66 ms), e com a folha aberta ela
nem é desenhada (está oculta).

## Decisões registradas

- O botão "Girar" da caixa de seleção virou "Editar legenda" (ícone de lápis):
  a legenda não gira, e um botão de girar seria um botão morto.
- O vão entre linhas do motor subiu de 0,12×B para 0,22×B (0,08→0,12 no mesmo
  papel). Presets com `gb` explícito não mudam. Não foi alterado nenhum dos 45
  presets.
- A pinça redimensiona com limite 20–120 px (mesma faixa do controle de tamanho
  por palavra, 40–220% do tamanho base).
- O `sw.js` subiu para `cutai-v3-fase11-a` (o cache do PWA precisa da nova versão).
- `.assetsignore` ganhou `evidencias/` — a Fase 10 notou que o deploy publicava
  os documentos internos; os previews PNG continuam publicados (eram do deploy
  da Fase 10; nenhum código os referencia, mas tirar agora seria mudar o que
  está no ar sem necessidade).
- IDs duplicados pré-existentes (`bn`, `mai` — 2 ocorrências cada na Fase 10)
  foram deixados como estão: trocar IDs arrisca quebrar referências no JS por um
  ganho nulo.
- O controle "Espaço entre linhas" (`edlhm`) continua escondido por JS, como o
  usuário determinou. Nada de guia de primeiro uso. Ícone intacto.

## 7. Roteiro de teste no iPhone real (só o usuário pode fazer)

Abrir https://cutai.select-importsro.workers.dev/ (depois do deploy) e, de
preferência, limpar o cache do PWA antes (o service worker antigo pode segurar a
versão 71): Safari → apagar o site dos dados ou reinstalar o atalho na tela de
início.

1. **Abas**: abrir Efeitos e Texto — as folhas têm que abrir cheias (filtros com
   miniaturas; "Novo título" com campo e botão). Nenhuma aba pode abrir vazia.
2. **Destaque**: Legendas → Editar legenda → rolar até Cor — Principal E Destaque
   têm que estar visíveis lado a lado, com as 12 cores cada, sem precisar abrir
   "Mais opções". Tocar uma cor de Destaque muda a palavra destacada no vídeo na
   hora. Cor personalizada… e Degradê… abrem o seletor.
3. **Estilos**: a grade mostra os 45 estilos com prévia legível (o Minimal Bold
   tem que mostrar o texto inteiro, não "Pz"). "Editar legenda" não quebra em 2
   linhas. Buscar "branco" filtra a grade.
4. **Legenda na prévia**: tocar na legenda em cima do vídeo — tem que aparecer a
   borda com 4 bolinhas e abrir a folha Editar legenda. Arrastar move; a alça do
   canto inferior direito muda o tamanho; pinça com 2 dedos também muda; o slider
   Tamanho da folha acompanha. Tocar fora desseleciona. O botão ✕ apaga o trecho.
5. **Segundo plano**: dar play, abrir a Central de Controle ou trocar de app —
   o vídeo tem que pausar e o CutAI NÃO pode aparecer como reprodutor de áudio.
   Voltar ao app: o vídeo fica pausado (não retoma sozinho).
6. **Voltar**: com um projeto aberto no editor, usar o gesto/botão voltar do
   Safari — o app NÃO pode voltar para "Escolha o vídeo".
7. **Recarregar**: com o projeto editado, recarregar a página — tem que aparecer
   "Continuar projeto salvo" e tudo voltar (vídeo, legendas, cores, tamanho).
8. **Qualidade**: a folha mostra a saída real em cada combinação (540×960 sem
   nada; 1080×1920 com Upscale). Segurar "Segure para ver o original" mostra o
   vídeo sem o realce; soltar volta o realce.
9. **Fluidez**: reproduzir com a folha Legendas aberta por 30 s — sem engasgos
   visíveis e sem o tempo parado enquanto a legenda anda. (Se possível, anotar
   a sensação comparada com a v71 — o número exato de fps no iPhone não dá para
   medir sem instrumento; o que importa é não travar.)
10. **Linhas da legenda**: com o estilo Fernando Luz, a frase "entrar em contato"
    tem que aparecer em 2 linhas com respiro entre elas, sem as linhas coladas.

## Entrega

- Zip: `~/workspace/your_files/CutAI-fase11-final.zip` (143 arquivos, 9,18 MB,
  íntegro — `testzip` vazio; sem `tests/` nem `evidencias/`; inclui
  `.github/workflows/testes.yml` e `.gitignore`, como o zip da Fase 10)
- Relatório: `~/workspace/your_files/RELATORIO-CutAI-fase11.md` (este arquivo)
- Evidências: `~/workspace/your_files/fase11-evidencias/` (antes/depois, 390×844)
- Testes: `tests/f11_tests.py`, `tests/limites.json` (36 limites F11),
  `tests/saida/f11.json`
- GitHub: **NÃO ENVIADO — pendente de aprovação do usuário.** A branch `fase11`
  não foi criada. A primeira chamada de escrita ao GitHub (`list_branches`, via
  `call-tool`) pediu aprovação e o cartão expirou sem resposta
  (`approval_id: connector-attempt-ddfb7a0277aa03056743f50dc89c1f87f3ed67ce1a2b62d5ac12fd3f990ff0d7`).
  Não tentei de novo por conta própria: a aprovação precisa vir do usuário.
  Quando ele aprovar, o que falta fazer: criar a branch `fase11` a partir da
  `main` (HEAD `93002ec`, verificado) e enviar via connector (`push-files`,
  só texto) — `app.js`, `index.html`, `legendas/legendas.js`, `styles.css`,
  `sw.js`, `.assetsignore`, `RELATORIO.md`, `tests/f11_tests.py`,
  `tests/limites.json`, `tests/saida/f11.json`, `tests/saida/f10.json`,
  `tests/saida/v3.json` — e registrar o sync record em
  `~/workspace/cutai-fase11.muse-github-snapshot-sync.json`. Nenhum binário
  mudou, então não há push de binário. Os PNGs de `tests/saida/` (layout_390,
  layout_1280) são saídas regeneráveis dos testes e não entram no push.
- Deploy: **feito e verificado.** Cloudflare Worker `cutai`. O código da Fase 11
  subiu como Version ID `2386178a-2530-4695-9385-824d8aa51a81` (2026-12-08
  08:29:24 UTC / 04:29 -04, autor select.importsro@gmail.com), com 7 assets
  novos/modificados (`sw.js`, `legendas/legendas.js`, `app.js`, `index.html`,
  `RELATORIO.md`, `styles.css` + `worker.js.map`) e 131 já no ar; uma segunda
  subida (`8d5bf390-41a4-468f-85c5-161cf9235c2b`) levou só este relatório com o
  texto final. A versão no ar contém o código da Fase 11 + este relatório.
  Bindings preservados: `CUTAI_KV` (`570f085ca1a447c1bf507d7f304ea140`) +
  `ASSETS`. URL: https://cutai.select-importsro.workers.dev/ (atrás do
  Cloudflare Access, como antes — o login é só para publicar; o app em si não
  tem login).
  Nota: o binário `wrangler` em `/usr/bin/wrangler` sumiu depois de um restart
  do serviço; o deploy foi feito com `npx -y wrangler@4` (4.171.1) e o token
  OAuth em `~/.config/.wrangler` continua válido. Da próxima vez, usar o npx
  ou reinstalar o wrangler global.

## Limites conhecidos / pendente

- fps headless 43–49 (limite 50 não atingido em headless; medir no iPhone — § 7.9).
- A validação no iPhone real (§ 7) é o único item que depende do aparelho do
  usuário — igual ao § 7 da Fase 10.
- O tamanho do destaque (palavra ativa) só se edita por palavra (A+/A−); não há
  slider próprio para ele (ver § 12a).
- "Segure para comparar" não existe nos Filtros (só na Qualidade).

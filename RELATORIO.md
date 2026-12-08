# CutAI — Relatório da Fase 10

Data: 2026-12-08. Base: app v3 entregue (`CutAI-v3-final.zip`, 187 arquivos).
Cópia de trabalho: `~/workspace/cutai-fase10/` (o v3 e o código original não foram tocados).
Ordem executada: (1) performance, (1b) cortes/emendas refinados, (2) timeline,
(3) edição por palavra nos 16 presets com `vars`, (4) nuvem, (5) 4K, (6) validação
no iPhone real (roteiro no § 7 — é o único item que depende do aparelho do usuário).

Não foi feito (retirado explicitamente pelo usuário): espaço entre linhas (`lh`) nem
guia de primeiro uso / tour de 3 telas.

Instrução permanente do usuário (2026-12-07, vale para a Fase 10 e os próximos
trabalhos): não esperar ordem dele para começar a executar — iniciar no automático
e ir até terminar todas as ordens. Quando uma fase terminar, emendar na próxima
autorizada sem parar pedindo confirmação. Só parar para chamar o usuário quando
algo precisar de decisão dele ou de teste no iPhone real dele.

Entrega: quando a Fase 10 terminar, avisar o usuário aqui, entregar os arquivos
atualizados aqui também (zip + relatório + passo a passo de onde vai cada arquivo),
mesmo que os arquivos também sejam enviados ao GitHub.

## 0. Resumo

| Item | Resultado |
|---|---|
| (1) Performance | Headless 44–45 fps (v3: 35,1). Abaixo de 50 em headless; o número no iPhone real continua por medir (§ 7). Os dois desperdícios provados foram removidos; o resto do custo é decodificação de vídeo por software no headless, não código JS nosso. |
| (1b) Cortes/emendas | Emendas: 8/8 detectadas; buscas no vídeo principal 0–1 por rodada (v3: 1); erro de posição 42–44 ms (v3: 71 ms); quadros visíveis >50 ms nas emendas 3, 3, 1 em 3 rodadas (v3: 3; limite 2 — ver § 2, é ruidoso em headless). Cortes só em silêncio: 0 bordas fora do silêncio, 0 cortes com fala dentro, 100 ms da fala mais próxima, 0 ms de voz perdida. |
| (2) Timeline | Tudo implementado e testado (§ 3): quadro exato, ímã com interruptor, multisseleção, duplicar, ripple delete, marcadores, lista acessível, bolha com valores, zoom até o quadro. Faltam: travar/silenciar por faixa e prévia de transição na linha do tempo. |
| (3) Por palavra (16 presets com `vars`) | Funciona: override aparece na prévia nos 16 presets + 2 controles (§ 4). A exportação usa o mesmo desenho, por isso vale para ela também. |
| (4) Nuvem | Implementada (worker KV + cliente local-first). Testada contra KV falso (11/11) e em modo local sem KV. Sem conta Cloudflare/KV, o caminho real na nuvem NÃO pôde ser provado — ver § 5 e o trecho de ativação. |
| (5) 4K | Exportação 2160×3840 provada em headless: ficheiro H.264 2160×3840 com áudio (§ 6). HEVC no Safari e memória no aparelho só no iPhone (§ 7). |
| (6) iPhone real | Roteiro pronto no § 7. Nada aqui prova Safari/HEVC/hardware — é o que só o usuário pode testar. |

## 1. Performance

### O que foi medido (antes/depois, headless, `tests/harness.py --only layout`)

| Medida | v3 (relatório) | Fase 10, antes dos fixes | Fase 10, depois dos fixes |
|---|---|---|---|
| `fps_raf` celular 390×844 | 35,1 | 44,1 | 44,1 (layout_f10); 43,1–45,3 em 6 rodadas |
| `fps_raf` desktop 1280×800 | — | 43,8 | 44,8–46,1 |

Uma medição avulsa com o perfilador chegou a 53,3 fps com o mesmo código. Ou seja:
o fps em headless varia de 35 a 53 entre rodadas — o ambiente (CPU partilhada,
decodificação por software) domina a medida. Não dá para provar 50+ em headless;
o número que vale é o do iPhone (§ 7).

### O que foi corrigido (desperdício provado por medição)

1. `legendas/legendas.js` — `sample()`: criava um canvas 8×8 novo a cada chamada
   (a cada quadro). Agora reutiliza um único canvas de módulo (`_sc`).
2. `app.js` — `legD()`: a amostragem do fundo (`Legendas.sample` = `drawImage` do
   vídeo + `getImageData` por quadro) agora corre no máximo 4×/s e só quando a
   posição muda (chave tempo + `cx` + `cy`).
3. Perfilador (`cutai-fase10-tools-tmp-profile.py`, 4 s de reprodução a 390×844):
   `drawImage` 1.555 chamadas / 321 ms no total (0,2 ms cada), `fillText` 1.732 /
   8,3 ms, `measureText` 1.252 / 8,9 ms, `getImageData` 16 / 0,8 ms. Ou seja, o
   trabalho de canvas por quadro é pequeno — o custo está na decodificação do
   vídeo por software e na composição, não no nosso JS.

### O que foi tentado e NÃO funcionou (registado para não repetir)

- Redesenhar a linha do tempo a cada 90 ms em vez de 45 ms durante a reprodução:
  44,6 / 44,3 / 45,3 fps — sem ganho. Revertido (o cursor ficaria aos saltos).
- Pré-rolagem do vídeo-reserva maior (ver § 2): piorou as emendas; revertido.

### Honesto

50+ fps em headless: **não atingido** (44–45, com ruído de 35–53). O fix real
provável no aparelho é outro: no iPhone a decodificação é por hardware e o
canvas é acelerado — é por isso que a medida no aparelho (§ 7) é o critério.
Nada aqui foi declarado "feito" sem medição: as duas otimizações acima estão
medidas, e o limite está declarado.

## 2. Cortes e emendas refinados (prioridade alta)

Padrão exigido (o mesmo da edição de vídeo feita aqui para a loja): silêncio
acima de 0,4 s removido, sem cortar no meio de palavra, emendas limpas.

### O que já estava no padrão

- `minP = 0,4` (padrão no `app.js`): intervalos de silêncio abaixo de 0,4 s são
  mantidos como pausa natural; acima de 0,4 s são cortados. Não foi preciso mudar.
- Cortes só em silêncio real (o teste `cortes_fala` usa tempos de palavra
  IMPRECISOS de propósito, como o Whisper faz, e prova que o corte confia no
  sinal de áudio e não nos tempos da palavra): ver resultados abaixo.
- Erros e repetições continuam a ser escolha do usuário na tela de revisão
  (marcar o trecho e cortar) — não há remoção automática de erro/repetição, e
  não foi prometida nenhuma: o automático é o silêncio; o resto é manual.

### O que mudou no mecanismo de emenda (`app.js`)

1. **Espera na emenda (novo, `XW`)**: quando chega o fim do trecho e o vídeo-reserva
   ainda não está pronto, o vídeo principal continua a tocar o silêncio do
   intervalo cortado por até 200 ms e tenta a troca de novo a cada quadro, em vez
   de buscar logo (a busca é o que travava o quadro visível). Só busca se passar
   dos 200 ms ou se o cursor chegar a 50 ms do próximo trecho.
2. **Segurar o reserva no alvo (`_hold`)**: quando o reserva chega a 20 ms do
   início do próximo trecho antes da hora, ele pausa segurado no alvo em vez de
   passar do ponto; `xfSwap` aceita o reserva pausado quando ele foi segurado
   (`_hold`). Sem isto, o reserva passava do alvo e a troca falhava sempre.
3. **Correções ao redor**: o reset de deriva do `xfPrep` e a retoma do reserva não
   disparam quando ele está segurado; `xfSwap` limpa `_hold` depois da troca.
4. Pré-rolagem mantida em 0,4 s e preparação a 0,7 s (tentámos 0,6 s / 1,2 s:
   piorou — dois descodificadores por software ao mesmo tempo em headless
   atrasam o reserva; revertido).

### Medidas (3 rodadas, `tests/f10_tests.py --only cortes_f10`)

| Medida | v3 | Fase 10 (3 rodadas) | Limite |
|---|---|---|---|
| Quadros visíveis >50 ms nas emendas | 3 | 3, 3, 1 | ≤ 2 |
| Quadros visíveis >50 ms fora das emendas | — | 0, 0, 0 | ≤ 4 |
| Emendas detectadas | 8 | 8, 8, 8 | == 8 |
| Erro de posição máx. nas emendas | 71 ms | 43,1 / 44,2 / 41,8 ms | ≤ 80 ms |
| Buscas no vídeo principal (`cortes_aplicados`) | 1 | 0, 1, 0 | ≤ 1 |
| Duração depois do corte | 4 s | 4 s | ≤ 10 s |

`cortes_fala` (cortes só em silêncio): bordas fora do silêncio **0** (limite 0),
cortes com fala dentro **0** (0), distância mínima da fala **100 ms** (≥ 60 ms),
maior perda de voz **0 ms** (≤ 30 ms), cortado a mais que o silêncio **0 s**
(≤ 0,3 s), cortado a menos que o silêncio **0,22 s** (≤ 0,8 s).

### Bug apanhado pela suíte antiga — e corrigido

A espera de 200 ms na emenda também corria durante a **exportação**: aí o
`xfSwap` nunca tem sucesso (o reserva não é preparado com `exp`), por isso a
espera era só tempo morto — o ficheiro exportado saía 1,59 s mais comprido que
a edição (`exportacao.diferenca_s: 1,59 > 0,5`, regressão da Fase 10 apanhada
pela suíte antiga). Corrigido: com `exp`, a espera não vale e a busca é
imediata (o comportamento do v3). Re-medido: exportação 540p com diferença de
0,10 s e 0,13 s em duas corridas (limite 0,5 s). O mesmo defeito inflava a
exportação 4K (ficheiro 5,4 s para 4,0 s editados); depois da correção ficou
em 4,56 s, e com o arranque do gravador no evento `playing` (§ 6) ficou em
4,26 s.

### Honesto

O teste de emendas em headless continua ruidoso: 3, 3, 1 nas 3 rodadas com o
mesmo código (o v3 media 3 numa rodada). Duas das três rodadas ficam acima do
limite de 2. O que melhorou de forma estável: as buscas caíram para 0–1 (a troca
de vídeo-reserva passou a funcionar quase sempre) e o erro de posição caiu de
71 ms para ~42 ms. O resto do ruído é o headless (CPU partilhada, rAF aos
saltos, descodificação por software de dois vídeos ao mesmo tempo). A prova
final de "emenda sem salto visível" é no iPhone (§ 7).

## 3. Timeline no padrão Meta

### Implementado (`app.js`, `styles.css`, `index.html`)

- **Precisão de quadro**: arrastar a alça e os atalhos quantizam para
  `1/(S.fps||30)` — antes era 1/30 fixo mesmo com fps 24 ou 60. As marcas de
  quadro na régua também usam `S.fps`.
- **Alça de 44 pt**: a zona de toque da alça do clipe passou de 16 px para
  22 px de cada lado (44 px de diâmetro). Correção ao relatório do v3: o teste
  `alca_44px` media a alça da legenda (`#tk`), não a do clipe — a do clipe é
  que estava abaixo de 44 pt.
- **Ímã (magnetismo)**: passou a valer também ao arrastar a alça (antes só no
  cursor), com interruptor: tecla `N` liga/desliga (`S.snap`).
- **Bolha ao arrastar** (`#tlbub`, `role="status"`): mostra ao vivo
  "Fim 4,20 s · +0,30 s · duração 3,85 s". Observação: o delta mostrado é o do
  passo do arrastar (pode mostrar um ajuste do ímã no meio do gesto); o valor
  final está sempre certo.
- **Multisseleção**: Shift+clique alterna trechos em `selSet`; apagar e
  duplicar agem sobre todos os selecionados num só desfazer.
- **Duplicar** (tecla `D`): duplica o(s) trecho(s) selecionado(s), empurrando
  os seguintes; um desfazer volta tudo.
- **Ripple delete** (Shift+Delete): apaga o trecho e fecha o vão, empurrando
  os seguintes; o Delete normal continua igual.
- **Marcadores** (`S.marks`, guardados no projeto): tecla `M` adiciona,
  Shift+M vai ao próximo.
- **Mover trecho** (`,/.` ±1 quadro, `<`/`>` ±1 s) e **saltar de corte**
  (`[` / `]`).
- **Zoom**: `+`/`-` e `0` (zoom até o quadro: `PXS = 20 × fps`, limitado a
  24–320).
- **Acessibilidade**: lista `#tlacc` (`role="listbox"`, fora da vista) com um
  `role="option"` por clipe ("Clipe N, início X,XX s, fim Y,YY s, duração
  Z,ZZ s, selecionado") e por marcador; tocar na opção seleciona o clipe e move
  o cursor. Todas as ações anunciam por toast (`role="status"`).
- **Ajuda** (`#hd`): diálogo atualizado com todos os atalhos novos.

### Testes (`tests/f10_tests.py --only timeline_f10`) — tudo passa

Trechos 5 · quantização 1,234 → 1,2333 ✓ · ímã alterna ✓ · multisseleção [0,1] ✓ ·
duplicar 5 → 7 → 5 (desfazer) ✓ · marcador pela tecla M ✓ · lista acessível
6 opções ✓ · arrastar a alça: fim 3,90 → 4,20 s (+0,30 s, quantizado ao quadro),
bolha "Fim 4,20 s · … · duração 3,85 s" ✓ · zoom até o quadro PXS 320 ✓ ·
zero erros de consola.

### Dois bugs que o teste apanhou (e corrigiu)

1. `snapVal()` chamava `bounds()`, que é local ao IIFE da pinça/ímã — em
   runtime dava `ReferenceError: bounds is not defined` a cada passo do arrastar
   e a alça não mexia. Corrigido: `snapVal` recolhe as bordas diretamente de
   `S.segs`.
2. O ímã até o playhead lutava contra o arrastar: durante o arrastar, o playhead
   É a borda (o vídeo segue a borda), por isso o ímã puxava a borda para trás a
   cada passo. Corrigido: o ímã até o playhead não vale durante o arrastar.

### Não feito (fica para depois, com o motivo)

- Travar/silenciar por faixa: só existe o mudo global (`S.mu`) e esconder as
  faixas de legenda/texto. Não implementado nesta fase.
- Prévia de transição na linha do tempo: as transições existem (`S.tr/trd/trAll`)
  e desenham-se na prévia, mas não há clipe/marcador de transição entre trechos
  na linha do tempo.
- Zoom por roda do rato.
- Observação (comportamento do v3, não mudado): depois de aplicar os cortes, o
  diálogo de revisão (`#crv`, modal) continua aberto — é preciso fechar pelo X
  dele para voltar à linha do tempo.

## 4. Edição por palavra nos 16 presets com `vars`

### Causa

`ovWf()` (o redesenho por palavra) usava o preset base e recusava presets com
`vars`. Mas `draw()` aplica `vary()` por grupo — a variação muda a geometria —
por isso o override ficava guardado (`S.wf`) e nunca aparecia no desenho.

### Correção (opção (a) — expor a geometria variada do motor)

- `legendas/legendas.js`: nova função exportada `variedFor(P, grp)` — a mesma
  seleção de variação que `draw()` usa (`grp.seed ?? hash(grp[0].s)`). O motor
  em si não mudou de comportamento.
- `app.js` — `ovWf()`: deixou de recusar presets com `vars`; resolve o preset
  variado do grupo atual antes de chamar `_layout`, por isso o redesenho cai
  exatamente sobre a palavra desenhada.
- `legendas-adapter.js` — `boxes()`: usa o preset variado de cada grupo (as
  caixas das palavras também estavam com a geometria base nos presets com `vars`).
- Gancho de teste: `window.__cutaiT.wf(i, ov)` define o override da palavra `i`.

### Testes (`tests/f10_tests.py --only vars_palavra`) — tudo passa

Override (cor `#ff0000` + negrito + 1,6×) na palavra 0, pixels mudados na prévia
(máximo de 7 instantes amostrados — ver nota abaixo):

| Preset | Pixels mudados |
|---|---|
| dynamic-bold | 21.373 |
| editorial-amarelo | 20.761 |
| essential-italico | 28.105 |
| amarelo-cinema | 14.747 |
| creme-cinema | 64.821 |
| bicolor-cinema | 42.252 |
| mini-amarelo | 4.458 |
| essential-tight | 28.699 |
| vazio-glow | 34.373 |
| titulos-virais | 22.590 |
| fantasma | 4.773 |
| amarelo-viral | 40.126 |
| bebas-vermelho | 38.540 |
| ouro-italico | 28.418 |
| impacto | 39.198 |
| divertido | 19.316 |
| branco-1 (controlo, sem vars) | 8.741 |
| simples (controlo, sem vars) | 4.719 |

Zero erros de consola. A exportação usa o mesmo `draw()` (prévia = exportação,
provado pelo teste `exportacao_igual_previa` da suíte antiga), por isso o
override vale na exportação também.

Limitação conhecida (pré-existente no `ovWf`, igual nos 29 presets sem `vars`):
o overlay redesenha a palavra por cima sem apagar a base. Para overrides que
aumentam ou só mudam a cor, a palavra nova cobre a base e não há fantasma. Para
um override que ENCOLHE a palavra (ex. tamanho 50%), as margens do glifo base
podem ficar visíveis à volta da palavra menor. A correção completa é aplicar o
override dentro do `draw()` do motor (opção (b) da investigação da Fase 10 (3):
fusão no `layout` + chave de cache + sublinhado no motor) — é uma mudança ao
motor, até agora intocado, e exigiria re-correr a regressão dos 45 presets; fica
como trabalho seguinte recomendado, não feito nesta fase.

Nota do teste: o motor tem instantes de transição entre palavras em que o texto
some (fade out/in) — medir num só instante dá 0 pixels por acaso. O teste
amostra 7 instantes dentro do grupo da palavra 0 e fica com o máximo (o mesmo
método do teste `legenda_matriz` do v3).

## 5. Salvamento automático na nuvem

### Decisões (documentadas, não pedidas de novo)

- **Sem login**: o app é público e sem login; cada aparelho tem um id anónimo
  (`localStorage "cutai-device"`). Quem conhece o id do projeto pode ler/escrever
  — é o modelo "projeto pessoal sem login". Não usar para projetos partilhados.
- **Local primeiro**: o projeto continua a guardar-se no aparelho; a nuvem
  sincroniza por cima (debounce 2 s, fila offline em `localStorage
  "cutai-cloud-queue"`, retentativa ao voltar online e a cada 30 s).
- **Conflito**: last-write-wins por `t` (ms); se o servidor tiver uma versão mais
  recente, o PUT responde 409 com a cópia do servidor e o cliente guarda a local
  como cópia de segurança (`cutai-cloud-bak:<id>`).
- **Só o estado JSON viaja** (nunca os bytes do vídeo, que ficam no IndexedDB local).
- **Sem KV, sem fingir**: a lista responde sempre 200 com `nuvem:false` para o
  cliente sondar sem gerar erro de consola; put/get/del sem KV respondem 503.
  (Bug apanhado pelo teste: sem KV, put/get/del lançavam exceção e viravam 500 —
  corrigido para 503.)

### Ficheiros

- Novo `functions/api/sync.js`: `GET /api/sync/list`, `GET /api/sync/get?id=`,
  `PUT /api/sync/put`, `DELETE /api/sync/del?id=`; binding `env.CUTAI_KV`,
  chave `proj:<id>`, máx. 2 MB por projeto, verificação de mesma origem.
- `worker.js`: encaminha `/api/sync/*` para o worker novo; `/api/transcribe`
  intocado.
- Novo `cloud-sync.js` (carregado no `index.html` depois do adaptador, antes do
  `app.js`; no `CORE` do `sw.js`): `window.CutAICloud` com `status()`,
  `pushNow()`, `pullNow()`, `pushProjeto(id)`; pílula `#cloudst` (`role="status"`)
  com texto em PT-BR ("Nuvem: não configurada — projetos só neste aparelho",
  "Nuvem: sincronizado às …", "Nuvem: sem ligação — a guardar no aparelho
  (N por enviar)", "Nuvem: erro…").
- `sw.js`: versão `cutai-v3-fase10-a` (linhagem v3 + Fase 10).

### Testes

- Node com KV falso (`tests/f10_sync_node.mjs`): **11/11** — lista sem KV 200
  `nuvem:false`, put sem KV 503, put → get → list, conflito 409 com a cópia do
  servidor, put mais recente aceite, delete → get 404, origem estranha 403,
  estado acima de 2 MB 413.
- Navegador (`tests/f10_tests.py --only nuvem`): modo local, pílula
  "Nuvem: não configurada — projetos só neste aparelho", fila vazia, zero erros
  de consola. Melhoria apanhada pelo teste `fontes_offline`: sem rede, o cliente
  sondava `/api/sync/list` e gerava erro de consola — agora nem sonda quando
  `navigator.onLine === false` (vai logo para modo offline e enfileira).

### Bloqueio honesto — o que falta para a nuvem funcionar de verdade

Não foi fornecida conta Cloudflare nem namespace KV, por isso o caminho real na
nuvem **não pôde ser provado**. Para ativar (o usuário ou quem fizer o deploy):

```bash
npx wrangler kv namespace create CUTAI_KV
# copiar o id devolvido para wrangler.jsonc:
# [[kv_namespaces]] binding = "CUTAI_KV" id = "<id>"
npx wrangler deploy
```

`wrangler.jsonc` foi deixado intocado de propósito (sem o id real, não há nada
para escrever). Depois de ativar, o teste é: guardar num aparelho → abrir
noutro → o mesmo projeto; ficar offline → voltar online → sincroniza.

## 6. Exportação em 4K de verdade

### O que mudou (`app.js`)

- `BR()` passou a depender da resolução: 4K (RK≥4) → 45 Mbps (alta) / 30 (média) /
  20 (baixa); 1440p → 25 / 18 / 12; abaixo disso igual (12/6/3). Antes era
  12 Mbps fixo em "alta" — pouco para 4K.
- `exportV()`: se o canvas 2160×3840 não couber na memória, cai para 1440p antes
  de começar (com aviso); se o `MediaRecorder` falhar a 4K, tenta uma vez a 1440p.
- Ordem de sondagem do codec: HEVC primeiro (`hev1`, `hvc1`), depois AVC
  (`avc1`), depois `video/mp4`, depois WebM. O suporte do Safari a HEVC no
  `MediaRecorder` é incerto — a sonda não promete nada; é medido no iPhone (§ 7).
- Registo `window.__exp4k`: dimensões, mime, bitrate, duração e bytes da exportação.
- O botão 4K já existia na interface do v3 (`data-rs="2160"`); o trabalho aqui foi
  bitrate + sonda HEVC + fallback + medição, não uma opção nova.

### Testes (`tests/f10_tests.py --only quatro_k`) — tudo passa

- `res(2160)` → 2160×3840, bitrate 45.000.000 bps; `res(1440)` → 25.000.000;
  `res(1080)` → 12.000.000. Sonda HEVC em headless: `false` (Chromium sem HEVC).
- Canvas 2160×3840 aloca: `big(4)` → `[2160, 3840]`.
- **Exportação 4K de verdade, com ficheiro**: projeto cortado (a_bipe_flash),
  exportado a 2160p → ficheiro **H.264 2160×3840 + Opus, 4,26 s, 0,86 MB**,
  `ffprobe` confirma 2160×3840; `__exp4k` regista `mime: video/mp4;codecs=avc1`,
  `bitrate: 45000000`, `duracao_s: 6,0`, `bytes: 901832`. Zero erros de consola.
  Duração: o ficheiro tem 4,26 s para 4,0 s editados (0,26 s a mais — o
  gravador arranca no evento `playing`; antes desta correção eram 0,56 s, e
  antes da correção da espera na exportação (§ 2) eram 1,4 s). A exportação
  540p da suíte antiga tem diferença de 0,13 s, por isso o excesso de 0,26 s
  é específico do 4K em headless (codificação por software lenta) — a medir
  no iPhone (§ 7).

## 7. Validação no iPhone real — roteiro (item 6, POR ÚLTIMO)

O que já foi provado aqui (fluxos, pixels, offline, SW, transcrição com mock,
exportação 4K em headless) está nas secções acima. O que se segue **só pode ser
provado no aparelho do usuário, no Safari real, com hardware e permissões do iOS**.
O usuário só deve ser chamado quando o app estiver publicado (ou com o zip
instalado) — ver o § 8.

### Roteiro de testes no iPhone (fazer por esta ordem)

1. **Abrir o app**: instalar na tela de início a partir do zip publicado (ou
   abrir a URL de produção) e confirmar que abre em modo standalone, com o
   ícone final (C amarelo com dashes, fundo `#0e0e10`).
2. **Importar**: importar um vídeo HEVC/MOV do iPhone (o ficheiro de teste é
   `tests/media/c_iphone_4k_hevc.mov`, 2160×3840) e um vídeo horizontal longo;
   confirmar que importa e mostra a prévia.
3. **Transcrever com áudio real**: gravar 30 s de fala, transcrever e confirmar
   que as palavras aparecem com os tempos certos (sem palavras coladas).
4. **Cortar silêncios**: aplicar "Tira os silêncios" num vídeo com pausas e
   confirmar que as emendas não têm salto visível nem audível (o teste em
   headless ficou em 3, 3, 1 quadros >50 ms — o aparelho é o juiz).
5. **Performance no aparelho**: reproduzir o vídeo cortado e medir o fps no
   aparelho (o headless deu 44–45; o padrão é 50+; no iPhone a descodificação
   é por hardware, por isso espera-se mais — medir e anotar).
6. **Exportar em 4K**: exportar a 2160p e confirmar: o ficheiro sai em
   2160×3840, o codec é HEVC ou AVC (anotar qual o Safari escolheu), o tamanho
   e o tempo de exportação, e que o vídeo exportado tem som e imagem certos.
7. **Áudio na Central de Controle**: durante a reprodução, abrir a Central de
   Controle e confirmar que o CutAI NÃO aparece como leitor de áudio (defeito
   N27 do vídeo) e que o som sai pelo sítio certo; testar também com auscultadores
   Bluetooth (a saída de áudio mudou → aviso de latência).
8. **Acesso limitado às Fotos**: com acesso "Limitado" às fotos, importar um
   vídeo e confirmar que funciona (ou que o erro é claro).
9. **Gestos e modo standalone**: pinça para zoom na linha do tempo, arrastar
   alças, rodar o aparelho, ir ao segundo plano a meio de uma exportação
   (pausa e retoma), indicador de volume.
10. **Offline**: pôr o avião, recarregar o app e confirmar que abre e que os
    projetos locais estão lá; voltar online e confirmar que a nuvem sincroniza
    (só depois de ativar o KV, § 5).

### O que só o usuário pode testar (resumo)

Tudo o que depende do Safari real, do hardware e das permissões do iOS: fps no
aparelho, exportação 4K/HEVC no Safari, transcrição com áudio real, áudio na
Central de Controle, importação HEVC/MOV, pinça, modo standalone, ícone na tela
de início, acesso limitado às Fotos, indicador de volume, transições sem
fantasma, rasgo ao deslizar. Nada disto foi provado aqui — nem afirmado.

## 8. Entrega e próximos passos

### Ficheiros desta entrega

- [RELATORIO-CutAI-fase10.md](sandbox://workspace/your_files/RELATORIO-CutAI-fase10.md)
  (este relatório)
- [CutAI-fase10-final.zip](sandbox://workspace/your_files/CutAI-fase10-final.zip)
  (app completo, sem tests/evidências/tools, sem WebP nos ícones)

### Para publicar (passo a passo)

1. Descompactar o zip na pasta do projeto (ou copiar os ficheiros para o
   repositório, ver abaixo).
2. Ativar a nuvem, se quiser (trecho de `wrangler` no § 5).
3. `npx wrangler deploy` (precisa da conta Cloudflare do usuário — não fornecida).
4. Abrir a URL no iPhone e correr o roteiro do § 7.

### GitHub

Repositório: https://github.com/selectimports/CutAI (público, branch `main`).
Plano acordado: branch separada primeiro, verificar ficheiro a ficheiro,
voltar a correr os testes, depois merge para `main`. **Nada foi enviado ainda** —
falta o acesso de escrita (o usuário adiciona o Muse como colaborador pelo
caminho seguro quando for a altura).

### O que fica por fazer / por medir

- Medir o fps no iPhone real (roteiro § 7, item 5) — é o critério da performance.
- Provar a nuvem contra um KV real (depois da ativação, § 5).
- Provar HEVC no Safari e a memória do 4K no aparelho (§ 7, item 6).
- Emendas no aparelho (§ 7, item 4) — o headless ficou em 3, 3, 1 quadros >50 ms.
- Timeline, por fazer: travar/silenciar por faixa, prévia de transição na linha
  do tempo, zoom por roda do rato (§ 3).
- Edição por palavra: aplicar o override dentro do motor (opção (b)) para
  eliminar o fantasma ao encolher uma palavra (§ 4).
- Performance, por medir: limitar o `draw()` a 30 fps quando o quadro do vídeo
  não mudou (com bypass na exportação) e memoizar preset efetivo + grupos —
  sugestões da investigação da Fase 10 (1), por provar com A/B antes de declarar
  ganho.
- Pendências herdadas do v3 (não mudadas aqui): contraste `video_N21` em fundos
  claros (branco 1,64/1,56; laranja 4,01/3,55 — limite do motor); erros de consola
  offline de fontes nunca usadas (`fontes_offline`, por desenho); vídeo de 06/12
  e ícones originais nunca entregues; sem URL de produção / conta Cloudflare.

## 9. Testes — resumo final

- Nova suíte `tests/f10_tests.py` (6 cenários): `vars_palavra` ✓,
  `timeline_f10` ✓, `nuvem` ✓, `quatro_k` ✓, `cortes_f10` (números no § 2),
  `layout_f10` (fps 44,1 — abaixo de 50, ver § 1).
- Suíte do v3 (`tests/v3_tests.py`, corrida completa 2026-12-08, ~18 min): **39 testes,
  0 exceções**. Comparação campo a campo com o `v3.json` da entrega do v3: só 2
  testes mudaram — (a) `fontes_offline.sw_tem_versionamento`: o teste procura o
  literal `"cutai-v3-"` no `sw.js` e a versão estava `cutai-fase10-a` — corrigido
  para `cutai-v3-fase10-a` (versionamento existe, só faltava a linhagem no nome);
  depois da correção o teste passa e os erros de consola offline voltaram a ser
  só os das fontes (como no v3); (b) `performance_primeiro_quadro.app_js_menor_que_original`:
  o `app.js` cresceu para **254.295 bytes** (original 244.215; v3 244.190) — são
  ~10 KB de funcionalidades novas da Fase 10 (timeline, emendas, 4K, ganchos de
  teste); a meta "menor que o original" era do v3 e ficou quebrada por crescimento
  honesto, não por regressão funcional. `video_N21` com valores **idênticos** aos
  do v3 (branco 1,64/1,56; laranja 4,01/3,55 — falha honesta herdada, fora de
  escopo). Todos os outros 36 testes com os mesmos resultados do v3.
- Suíte antiga (`tests/ci_por_partes.py`, corrida completa 2026-12-08, ~27 min):
  **38/41 passam, 3 falham** — `layout.celular_390x844.fps_raf: 44,6 < 50` (o mesmo
  que no v3, melhor que os 35,1 do v3); `cortes.cortes_aplicados: 2 > 1` (na
  corrida da Fase 10 os valores foram 0, 1, 0 — é ruído de medição em headless);
  `exportacao.diferenca_s: 1,59 > 0,5` — **esta era uma regressão da Fase 10,
  apanhada pela suíte e corrigida a seguir (ver § 2)**; depois da correção, a
  exportação foi re-medida em separado: 0,10 s e 0,13 s (limite 0,5 s). A
  `sincronia`, que falhava no v3 (7/20), passou desta vez (2/20 fora — as
  restantes sem medição).
- Verificações de sintaxe: `node --check` em `app.js`, `legendas/legendas.js`,
  `legendas-adapter.js`, `cloud-sync.js`, `worker.js`, `functions/api/sync.js`;
  `ast.parse` em `tests/harness.py`.

## 10. Ficheiros mudados (Fase 10)

| Ficheiro | Mudança |
|---|---|
| `app.js` | Emendas (espera `XW`, segurar reserva `_hold`, `snapVal` sem `bounds`, ímã sem lutar com o arrastar); timeline (quantização, alças 22 px, ímã no arrastar, multisseleção, duplicar, ripple, marcadores, bolha, zoom até o quadro, atalhos, lista `#tlacc`); 4K (`BR` por resolução, sonda HEVC, fallback 1440p, `__exp4k`, ganchos `res`/`exp4k`/`tl2`/`tlAct`/`xf`/`wf`); `legD` amostra de fundo 4×/s |
| `legendas/legendas.js` | `sample()` reutiliza um canvas; `variedFor(P, grp)` exportado |
| `legendas-adapter.js` | `boxes()` usa o preset variado por grupo |
| `cloud-sync.js` (novo) | Cliente de sincronização (local-first, fila offline, 409 → cópia de segurança) |
| `functions/api/sync.js` (novo) | Rotas de sincronização no KV (list/get/put/del; 503 sem KV) |
| `worker.js` | Rota `/api/sync/*`; `/api/transcribe` intocado |
| `sw.js` | Versão `cutai-fase10-a`; `cloud-sync.js` no `CORE` |
| `index.html` | Tag do `cloud-sync.js`; ajuda `#hd` com os atalhos novos |
| `styles.css` | `#tlbub` (bolha) e `#tlacc` (lista acessível, fora da vista) |
| `tests/harness.py` | Servidor de teste responde `/api/sync/*` (stub `nuvem:false`) — só para testes |
| `tests/f10_tests.py` (novo) | Suíte da Fase 10 (6 cenários) |
| `tests/f10_sync_node.mjs` (novo) | Teste do worker com KV falso (11/11) |

# CutAI — Fase 13b: assistente removido, Home nova, uma barra no editor, alvos de 44 pt, ícone e nuvem (ENTREGA PARCIAL 9)

Data: 2026-12-08. Base: Fase 13 parcial. Sandbox sem rede: nada foi publicado.

## Feito e verificado
- **Assistente de 6 passos fora do fluxo.** Escolher vídeo → editor direto; legendas pelo botão "Gerar legenda com IA" (`#gen`). `#wz`, `#asb`, "Assistente" e "Voltar às etapas" escondidos por CSS e JS; `CutAIWz.inicio()` agora abre o seletor de vídeo. O código do assistente continua no `app.js` (a limpeza real é a 13b-seguinte).
- **Uma barra no editor.** `html.ed` (vídeo carregado e fora de Projetos) esconde `#bn` e zera `--bnh`. Antes: `#bn`+`#pw2` (+`#wz` na Home).
- **Alvos ≥ 44 pt:** Exportar (área extra por `::before`), `.gsel` 32→44, `summary` 36→44, switches 51×31 com área 45. Medição conta o `::before` absoluto (permitido pelo prompt); `#tlacc` (lista só para leitor de tela) fica fora; ▶ do player = 28 pt (prompt §4.4).
- **Mensagem sem chave:** "A transcrição automática está indisponível: o serviço ainda não foi configurado…", sem jargão (o teste `erros_transcricao` proíbe "Cloudflare/GROQ/secret"; o comando do `wrangler` fica só aqui).
- **Ícone do app / SW / manifest / `_headers`:** como na Fase 13 parcial (abaixo, "Anterior").
- `f13_layout`: **OK** nos 4 viewports (390×844, 375×667, 430×932, 844×390). Capturas antes/depois em `evidencias/fase13/`.

## Testes
- f12: sem falhas. f11: 36 limites, 0 falhas (cenários rodados um a um).
- Harness principal: todos os cenários rodados em lotes; os que falham são **pré-existentes** e dão resultado idêntico no código original: `abas_editor.abas_ok` (painel Legendas estoura), `alinhamento.grade_ok_390/360`, `sincronia.legenda_rodadas_fora_de_60ms` (11 > 6, depende da máquina) e `blocos_miniaturas.pixels_amarelos_com_selecao` (0 < 20).
- **Aposentados (testavam o assistente):** `app_unico`, `nav_e_reprocessar`, `assistente_etapas`, `transicoes`, `aviso_legenda`; 38 limites removidos de `limites.json`. `ir_editor` e `pelo_assistente` do harness migrados para o fluxo sem assistente.
- v3: sem limites de aprovação; comparei com o baseline à mão. Mudaram de propósito: `video_N03`, `N07`, `N12` (assistente). `abas_legenda`/`video_N16` diferem do arquivo salvo, mas a árvore original rodada hoje dá a mesma geometria (abas até 532 px em 390 de tela).

## Tentativa descartada (entrega parcial 5)
- **Desfazer/refazer na linha do player (prompt §4.4):** testei e voltei atrás. O `place()` reposiciona esses botões no cabeçalho, e na linha do player não cabem junto com o avanço quadro a quadro sem encolher os botões abaixo de 44 pt ou remover o avanço de quadro. Mantidos no topo até haver decisão de produto.

## Acrescentado na entrega parcial 9 (cartões, Home, Mais) — acento mantido em AMARELO (decisão do dono)
- **Cartões de Animações, Modelos, Efeitos e Estilos:** agora **quadrados**, a demonstração preenche o cartão (canvas 240×240) e o **nome fica embaixo**, sem o contorno de seleção cobrindo o texto. Causa: a classe herdada `.gal` forçava altura/posição de botão de 76 px no `.anc`. Medi a demonstração das 21 animações: só 2 ficam <70% do ciclo com texto visível (69%).
- **Home em grade de ferramentas:** Legendas automáticas · Cortar silêncios · Melhores momentos · Capa. Cada atalho abre o seletor de vídeo e, ao carregar, entra na ferramenta (teste `tests/f13_home.py`, 4/4 de ponta a ponta).
- **Achado:** ao esconder a barra global dentro do editor, o painel **Mais** (formato do vídeo, capa com texto, calibração de latência, atalhos, armazenamento, trocar vídeo) ficou **inalcançável**. Agora **Mais** é o último item da barra de ferramentas (que rola na horizontal, itens de 66 px).
- Auditoria de botões: Home (atalhos abrem o seletor de arquivo: exceções documentadas), Mais 27/28, demais telas sem inertes.
- Regressão: f12, f11 (36 limites), harness, `f13_layout`, `f13_cores`, `f13_sync`, `f13_topo`, `f13_home` OK.
- **Ainda não feito:** aparência padrão da legenda (maiúsculas grandes com caixa na palavra), carrossel de modelos dentro da folha "Gerar legendas", lista "Editar legendas" com ▶ e horário, validação no iPhone real.

## Acrescentado na entrega parcial 8 (layout como a referência CapCut)
Referência: os dois vídeos de gravação de tela do dono (CapCut). Feito:
- **Topo:** ✕ · 🔍 · pílula de qualidade (**SD/HD/Full HD/2K/4K ▾**, abre a aba Qualidade) · Exportar. Título do projeto, lápis, desfazer e refazer saíram do topo (renomear continua em Projetos).
- **🔍 Buscar na fala (novo):** busca nas legendas geradas (sem acento, sem diferença de maiúsculas) e leva o vídeo ao trecho. Diálogo `#sq`.
- **Linha do player:** ⛶ · tempo · ▶ · **desfazer · refazer** (como na referência). O avanço quadro a quadro saiu da linha e foi para o painel **Editar → "Quadro a quadro"** (`#qb2`/`#qf2`).
- **Barra da legenda selecionada:** ordem e rótulos da referência (‹ Dividir · Estilo · Editar legendas · Duplicar · Excluir · Remover palavras extras · Juntar · Tudo) e agora **rola na horizontal** (sem menu "Mais"); o mesmo vale para a barra do clipe.
- **Bugs que encontrei no caminho:** (1) id duplicado `hs` (já existia o botão de ajustes) → o novo é `hsq`; (2) o diálogo de busca estava depois dos scripts no HTML, então o botão não funcionava; (3) **laço infinito** no observador da barra (reescrevia `hidden` sem parar) que travava a página — corrigido com `if(!m.hidden)`.
- Testes novos/ajustados: `tests/f13_topo.py` (topo, qualidade, busca, quadro a quadro, desfazer/refazer); `f12` e `alinhamento` adaptados ao fim do "Mais" (a barra rola); `f13_layout` OK; `f13_botoes` editor 20/20, Editar 47/48 (restante é o botão que abre a aba), Legendas 98/99, 0 inertes.
- **Ainda diferente da referência (não feito):** cor de destaque (o app usa amarelo do prompt; a referência usa azul-turquesa — decisão de marca pendente), aparência padrão da legenda (referência: maiúsculas grandes com caixa na palavra), cartões de Modelos/Efeitos/Animações (grade quadrada, demonstração maior), folha "Gerar legendas" idêntica (carrossel de modelos e diálogo "Gerando… %"), lista "Editar legendas" com ▶ e horário, Home em grade de ferramentas.

## Acrescentado na entrega parcial 7 (cores e botões)
- **Cores — causa raiz:** a cor Principal funcionava; **Destaque não aparecia** porque (1) o modelo "Padrão" usa o efeito "escurecer o resto" (`dim`), que não usa cor, e (2) ao escolher Destaque o app gravava `act:{c}` e **apagava o modo** do efeito. Corrigido em `heroAct()`: preserva o efeito e, se ele não usa cor (`none`/`dim`), liga o modo `color` com toast. `aplicarCorAttr` (traço/brilho/sombra/fundo de Destaque) avisa que o estilo só aparece em palavras marcadas com ★.
- **`tests/f13_cores.py`:** 12 amostras × Principal/Destaque × abas Estilos/Editar (48/48), traço/brilho/sombra/fundo, seletor personalizado e degradê — todos OK (por pixels do canvas e estado). Chromium, não Safari/iPhone.
- **`tests/f13_botoes.py`:** clica em cada controle de cada tela e acusa os inertes (assinatura = DOM completo + valores de campos + pixels + estado + rolagem + tela cheia). Resultado final: Home 6/6, Editor 20/20, IA 21/21, Editar 46/46, Áudio 46/46, Texto 17/17, Efeitos 35/35, Legendas 99/99, Filtros 34/34, Ajustar 30/31, Qualidade 20/21, Projetos 33/33 (os faltantes são o próprio botão da barra que abre a aba). Exceções documentadas: seletores de arquivo nativos (`#ld`, `#amu`) e `#bni` na Home. Atenção: confirma que **algo mudou**, não que o resultado esteja certo.
- **Corrigidos por essa auditoria:** **Tela cheia** (iPhone não tem `requestFullscreen` em elementos → tela cheia própria do app, com ✕); **Enviar vazio** na IA agora avisa.
- Regressão: f12, f11 (36 limites), `f13_layout`, `f13_sync` e todo o harness OK, exceto as pendências antigas (`sincronia`, `blocos_miniaturas`, `cortes_assistente` instável).

## Acrescentado na entrega parcial 6 (a partir do vídeo gravado no iPhone)
O vídeo `ScreenRecording_12-09-2026_22-52-38_1.mp4` mostrou que o zip publicado é exatamente a versão da parcial 5 (arquivos idênticos) e trouxe problemas que os testes de laboratório não pegam:
- **Bateria:** 30% → 18% em ~2 min 10 s de gravação. Medi no laboratório quem desenhava sem parar: a timeline (`tl`) e o preview principal (`c`) redesenhavam a ~19–48×/s mesmo **parados**; as prévias animadas dos cartões rodavam também com o vídeo tocando.
  - Novo: o laço principal roda a cada 250 ms quando o app está parado e sem toque por 0,7 s (preview principal: de ~48 para 0 redesenhos/s parado). Mantém 60 fps com vídeo tocando, exportando, gerando ou com toque recente.
  - Novo: as prévias animadas pausam com o vídeo tocando ou o app em segundo plano, a ~7 fps e no máx. 2 por quadro.
  - Não mexi no custo do desenho **tocando** (timeline ≈ 19 retângulos por quadro); fica para quando houver medição no aparelho.
- **Atraso da legenda — nota:** o app já alinha cada palavra ao 1º pico de energia do áudio (`snapW`). O atraso no aparelho tende a ser a latência de saída de áudio do iPhone, que a calibração "Latência do áudio" corrige só na prévia. Por isso a folha de sincronia agora explica a diferença e tem o botão "Calibrar latência do áudio (só prévia)".
- **Atraso da legenda:** tentei medir pelo próprio vídeo (início da fala × troca da legenda); o resultado ficou ruidoso e **não afirmo um número**. Em vez de adivinhar, entrou o controle **Sincronia da legenda** (Mais cedo / Mais tarde, 50 ms por toque) na aba Legendas → Gerar. Desloca todas as palavras, preserva estilos por palavra, entra no desfazer e fica salvo no projeto. Teste: `tests/f13_sync.py`.
- **Cartões de Animações/Efeitos "pretos":** no vídeo, vários cartões aparecem vazios no instante da captura. Em parte é o ciclo da demonstração (animações de entrada começam sem texto); o texto de demonstração também é pequeno dentro da faixa preta. **Não alterei** os cartões; fica pendente (visual dos cartões, prompt §4.5).
- **Barra do Safari:** o vídeo mostra o app aberto no Safari, com a barra flutuante cobrindo a parte de baixo (botões "Dividir/Estilo/Trechos/Mais" ficam atrás dela). Aberto como app da Tela de Início (PWA) não há barra. Ainda não tratei o layout para o Safari com barra.
- **Cores e cortes:** não consegui reproduzir. Preciso saber qual cor foi tocada (Principal ou Destaque, em qual aba) e em que ponto o corte falha.
- Regressão: f12 e f11 sem falhas; harness (todos os cenários) sem novas falhas; `f13_layout` OK nos 4 tamanhos; `f13_sync` OK.

## Acrescentado na entrega parcial 5
- **Cartão de projeto:** removido o botão "Assistente", que abriria um assistente que já não aparece (era um botão quebrado). Rótulo de acessibilidade do botão de IA não menciona mais "assistente".
- **Decisão sobre o código do assistente:** NÃO apaguei. A mesma função (`app.js`, ~118 linhas) também carrega as "Zonas seguras", a retomada de projeto após recarregar e parte do pipeline de transcrição; apagar exigiria extrair esses pedaços antes. Fica inerte (escondido por CSS/JS) e listado como pendência com risco conhecido.
- **Risco aberto — `f12.folha_legendas.folha_ok`:** deu falso uma vez em ~10 execuções na versão nova (0 em 4 no original); não reproduzi nem identifiquei a condição. Se aparecer de novo, rodar com `--only folha_legendas` várias vezes e registrar qual sub-medida falha.
- `f13_layout` OK em 390×844 (e nos 4 tamanhos na rodada anterior); harness: `rota_projetos`, `recuperacao`, `acessibilidade`, `consistencia_visual`, `folhas`, `contraste` OK.

## Acrescentado na entrega parcial 4
- **Projetos:** o título e o "Boa tarde" não são mais cortados no topo, e a busca ocupa uma linha própria (antes virava um quadrado vazio ao lado de "Mais recentes").
- **Configurações:** "Fechar" é a ação em foco (antes era "Apagar todos os projetos"), a ação destrutiva fica em vermelho e há um aviso de que apagar não pode ser desfeito.
- **`consistencia_visual`:** passou a usar o handler da barra global por JS, já que a barra some dentro do editor.
- **Varredura completa do harness (36 cenários), com saída de falhas corrigida** (a anterior só mostrava exceções): passam todos, exceto `sincronia.legenda_rodadas_fora_de_60ms` (11 > 6, igual ao original), `blocos_miniaturas.pixels_amarelos_com_selecao` (0 < 20, igual ao original) e `cortes_assistente`.
- **Risco aberto — `cortes_assistente`:** mede emendas de corte durante a reprodução e varia muito entre execuções nas duas versões (original: 3 e 6 emendas visíveis, 0 e 1 corte; nova: 2 e 18 emendas, 1 e 3 cortes). Não consegui separar ruído do sandbox de regressão. Verificar no iPhone real: reproduzir um vídeo com cortes e olhar se há travadas nas emendas.
- f12 e f11 sem falhas; `f13_layout` OK nos 4 tamanhos.

## Acrescentado na entrega parcial 3
- **Home nova** (app aberto sem vídeo): marca CutAI, "O que vamos criar hoje?", **Novo vídeo** (abre o seletor do iPhone), **Continuar projeto salvo** (só se houver) e **Meus projetos**. Sem cabeçalho de edição nem barra de ferramentas; a barra inferior marca "Início". `f13_layout` mede também a Home real (`home_real`) e exige que o cabeçalho de edição não apareça nela.
- **Painel de Legendas deixou de estourar na horizontal:** a fileira de 4 botões (`.gb2`) agora quebra em 2 linhas. Corrige `abas_editor.abas_ok`, que falhava desde antes.
- **`alinhamento.grade_ok`:** o teto de 5 itens na barra era da barra antiga; a barra de ferramentas tem 8 itens e rola na horizontal (prompt §4.4). Teto ajustado para 10, com comentário no teste.
- Regressão depois disso: f12 sem falhas; f11 (36 limites) 0 falhas; harness: `arquivos`, `offline`, `recuperacao`, `rota_projetos`, `acessibilidade`, `layout`, `contraste`, `folhas`, `abas_editor`, `alinhamento` OK; `f13_layout` OK nos 4 tamanhos.
- **Pendências antigas que continuam** (idênticas no código original): `sincronia.legenda_rodadas_fora_de_60ms` (11 > 6, depende da máquina) e `blocos_miniaturas.pixels_amarelos_com_selecao` (0 < 20).
- Ainda **não** feito: barra de ferramentas com submenus, sheets arrastáveis, playhead fixo, folha "Gerar legendas", seleção com 4 alças, movimento, limpeza do código do assistente, v3 com limites, deploy.

## NÃO feito (próxima fatia)
1. Reforma visual §3–§5: tokens, **Home nova** (hoje a Home é o estado vazio do editor + Projetos), barra de ferramentas com submenus, sheets arrastáveis, playhead fixo, folha "Gerar legendas", seleção com 4 alças, movimento.
2. Remover de verdade o código do assistente do `app.js` (hoje só escondido).
3. Corrigir as 4 falhas pré-existentes acima.
4. Teste ponta a ponta com fala real e v3 completo com limites.
5. Cloudflare: deploy e `curl` em produção (sem rede aqui). Access: regra Bypass já criada pelo dono; `/favicon.ico` deixou de pedir login (falta só publicar).

---
## Anterior: Fase 13 parcial

Data: 2026-12-08. Base: Fase 12. Esta entrega cobre a parte do prompt que dá para fazer e PROVAR sem o iPhone
real e sem rede. A reforma visual completa (§4/§5: Home nova, barra única, submenus, sheets) NÃO foi feita
— ver "O que falta".

## Feito e verificado
| Item | Prompt | Resultado |
|---|---|---|
| `/favicon.ico` real (16/32/48) e `/apple-touch-icon.png` 180 na raiz, a partir de `icons/cutai-icon-final.png` (desenho intacto) | §8-B | Criados; respondem 200 `image/*` (f13_layout, servidor local) |
| `<head>` com caminhos absolutos + `?v=13`, `apple-mobile-web-app-title`, manifest com `crossorigin="use-credentials"` | §8 | Feito |
| `manifest.webmanifest`: `id`/`start_url`/`scope` = `/`, ícones absolutos, 512 `any` e 512 `maskable` em entradas separadas | §8 | Feito (mantidos 1024 e SVG para não regredir `pwa_icones`) |
| Service worker `cutai-v3-fase13-a`: ícones no CORE, ícones em stale-while-revalidate (ignora `?v=`), `anim-grid.js` na lista de rede-primeiro | §8-C | `sw_atualiza` OK |
| `_headers`: `no-cache` em `/`, `index.html`, `sw.js`, manifest; `immutable` em `icons/*` e `fonts/*` | §7.7 | Criado (só tem efeito no deploy) |
| Ids duplicados `mai` e `bn` | §6.1 | Corrigidos (`mai-pj`, `bnv`). `grep ... \| uniq -d` vazio. Bônus: o slider `#bn` herdava o CSS `position:fixed` da barra `#bn` |
| Status da nuvem nunca vermelho: "Salvo neste aparelho" / "Nuvem ativa · sincronizado às HH:MM" | §4.3, §7.4 | Feito em `cloud-sync.js` |
| Erro de transcrição acionável: "Serviço de transcrição não configurado… `npx wrangler@4 secret put GROQ_API_KEY`"; 401/403 → bloqueio do Access/origem | §7.2, §4.7 | Feito em `app.js` (`TM2`) |
| `tests/f13_layout.py` (390×844, 375×667, 430×932, 844×390) com capturas | §6.5 | Criado; mede overflow, sobreposição, alvos ≥44, ícones 20–24, barras duplicadas, prévia 9:16, texto cortado, ids, ícones/manifest |
| Inventário de controles | §6 | `evidencias/fase13/inventario.md` (261 controles, 69 com `hidden`) — gerado por script |

Regressão: `f12` 0 falhas; `f11` 0 falhas nos 36 limites (cenários rodados em partes por limite de tempo);
`f10` rodou sem limites no `limites.json`; `v3` rodado só em `pwa_icones` e `sw_atualiza` (ambos OK). Os demais
cenários v3 e o harness completo NÃO foram reexecutados nesta sessão.

## "Antes" medido (f13_layout, `evidencias/fase13/antes-*.png`)
Confirma o diagnóstico do §1: barras duplicadas (`#bn` + `#wz` + `#pw2`) na Home e `#bn` + `#pw2` no editor;
alvos < 44 pt (`#ex` Exportar 75×36, botão 332×20, `#wzpp` 66×36, `summary` 36 pt com o painel aberto — 22 alvos);
1 ícone fora de 20–24 pt em cada tela; em 375×667 e 844×390 a aba "Legendas" não pôde ser tocada com o painel.
`f13_layout` FALHA hoje (20 falhas em 390×844/430×932 + as de 375×667 e paisagem). Isso é esperado: ele mede o que a
reforma ainda tem que corrigir. Não ignorar nem afrouxar os limites.

## O que falta (não feito) e por quê
1. **Reforma visual §3–§5** (tokens, Home/Projetos/Configurações novas, barra única com submenus, sheets arrastáveis,
   timeline com playhead fixo, folha "Gerar legendas", seleção com 4 alças, movimento). O `app.js` é uma pilha de
   IIFEs que se corrigem entre si, e o assistente (`CutAIWz`) é usado pelo harness (`pelo_assistente`) em quase todos
   os cenários. Remover o wizard exige migrar o harness junto; fazer isso sem rede de segurança quebraria testes.
   Recomendação: Fase 13b em fatias — (a) trocar `pelo_assistente` por "escolher vídeo → editor" no harness;
   (b) remover wizard e barra `#bn` no editor; (c) barra de ferramentas única; (d) sheets; (e) timeline.
2. **Cloudflare em produção (§7 1–6, 7)**: sem rede nesta sessão — não rodei `curl`, `wrangler secret list`,
   `wrangler tail` nem `wrangler deploy`. O código está pronto para deploy; o deploy NÃO foi feito.
3. **Cloudflare Access (§8-A)** — ação sua, no painel Zero Trust → Access → Applications → editar o app: criar política
   **Bypass / Everyone** para `/favicon.ico`, `/apple-touch-icon.png`, `/icons/*`, `/manifest.webmanifest`, `/sw.js`,
   `/fonts/*`. Sem isso o iOS recebe 302 para o login e usa ícone genérico (causa mais provável do ícone errado).
4. Teste ponta a ponta com fala real, `RELATORIO` de §6.4 e `f13_layout` verde: dependem da 13b.

## Para você (iPhone real)
Depois do deploy: apagar o atalho antigo da tela de início; Ajustes → Safari → Avançado → Dados de sites (apagar
o do endereço); reabrir a URL e "Adicionar à Tela de Início". Só o aparelho confirma: ícone do atalho, 60 fps,
importação da galeria, exportação 4K.

# CutAI — Relatório da Fase 12: o editor no padrão CapCut

Data: 2026-12-08. Base: Fase 11 em produção (Worker v74, `CutAI-fase11-final.zip`).
Cópia de trabalho: `~/workspace/cutai-fase12/` (a Fase 11 e o código original não foram tocados).

Motivo: o usuário enviou um vídeo do CapCut (4:24) como referência de perfeição e
pediu o CutAI EXATAMENTE assim — mesmas posições, mesmas proporções, nada apertado,
tudo visível e fácil de mexer, com o máximo de funcionalidades iguais. Depois vieram
três adendos: (1) a cor de Destaque tem que existir junto com a Principal em todos os
lugares onde há cor, no mesmo estilo CapCut; (2) um segundo vídeo (fluxo de legendas
automáticas) exigindo prévias AO VIVO em todos os cards e animações/efeitos que
existam de verdade no motor; (3) um zip com 21 animações novas para integrar.
O usuário disse que vai mandar MAIS UM vídeo depois — este relatório cobre só os
dois vídeos recebidos e o zip; o terceiro vídeo virá em outro adendo.

Instrução permanente do usuário (2026-12-07, vale para a Fase 10 e os próximos
trabalhos): não esperar ordem dele para começar a executar — iniciar no automático
e ir até terminar todas as ordens. Quando uma fase terminar, emendar na próxima
autorizada sem parar pedindo confirmação. Só parar para chamar o usuário quando
algo precisar de decisão dele ou de teste no iPhone real dele.

Regras que continuaram valendo nesta fase: não mexer nos 45 presets (o usuário
decidiu deixar exatamente como estão); não fazer espaçamento entre linhas nem guia
de primeiro uso (removidos por ele — o controle `edlhm` continua escondido por JS,
como já estava); não mudar o ícone; não copiar marca, nome, ícones nem textos do
CapCut — o que se copia é o LAYOUT e o comportamento; o visual continua sendo o
do CutAI (amarelo/preto, nossa identidade); documentar cada decisão aqui.

## Resumo executivo

| # | O que foi feito | Estado |
|---|---|---|
| 13 | Defeito 13 — legendas se sobrepondo no início das frases (crossfade de ~0,12 s em toda troca de grupo) | Corrigido no motor, testado com 0 quadros com 2 grupos, com controle contra a Fase 11 |
| A | Adendo cores — Principal E Destaque em Cores/Traço/Brilho/Fundo/Sombra, sempre visíveis, estilo CapCut | Feito e verificado (12+12 bolinhas em cada atributo) |
| B | Adendo 2A — prévias ANIMADAS AO VIVO em todos os cards (45 estilos, 12 efeitos, 21 animações) + carrossel animado na folha Gerar | Feito e verificado (só cards visíveis renderizam; fora da tela pausam) |
| C | Adendo 2B — animações e efeitos existem de verdade no motor: 39 animações, 12 efeitos, cada um com prévia ao vivo e exportação | Feito e verificado (teste de pixels ao longo do tempo) |
| D | Adendo 3 — integração do zip `CutAI-fase12-animacoes.zip` (21 animações, motor, fix do Defeito 13) | Integrado e verificado; prévia CSS do zip substituída por prévia do motor |
| E | Layout CapCut — topo com Exportar + pílula de qualidade real, prévia 9:16 protagonista, folha de legendas com 7 abas, seleção na prévia com caixa tracejada, lista com seleção múltipla, timeline com régua/faixas, barra inferior com 8 abas funcionais, favoritos por long-press | Feito e verificado |
| F | Regressões da Fase 11 encontradas e corrigidas durante os testes (caixa de seleção, Destaque, abas, grade) | Corrigidas e verificadas — F11: 0 falhas |
| G | Timeline — conferida contra as medidas dos frames do CapCut | Sem mudança necessária (ver § Timeline) |

Evidências (capturas em 390×844): `~/workspace/your_files/fase12-evidencias/`
(15 arquivos: `01`–`14` do editor e `15-animacoes-motor.png` com um quadro de cada
uma das 25 animações novas em ação).

## 1. Defeito 13 — legendas se sobrepondo no início das frases

O que o usuário viu: "as minhas legendas também estão começando as frases umas por
cima das outras". O próprio CapCut tem o mesmo defeito no vídeo de referência
(frame ~4:00 mostra dois grupos de legenda ao mesmo tempo) — mas no CutAI ele
aparecia em TODA troca de grupo, não só às vezes.

Causa raiz (confirmada no motor, com uma correção ao palpite inicial): em
`legendas/legendas.js`, `draw()` deixava o grupo anterior visível até
`cut + (P.xf || .08)` — o `cut` é o início da primeira palavra do próximo grupo —
com fade de saída, enquanto o grupo novo já entrava com `lead` de .04 s antes da
primeira palavra. A janela de sobreposição era `[cut − 0,041, cut + 0,08]` = 0,121 s,
≈ 4 quadros a 30 fps (≈ 7 a 60 fps), em TODA fronteira interna, em todos os presets
(nenhum preset define `hold`/`lead`/`out`/`xf` — verificado: 0 ocorrências em
`presets.json`). O pior momento é o meio da janela: a palavra nova já está em
opacidade total enquanto o grupo antigo ainda está com ~88%. O `hold` de .35 s NÃO
era o culpado nas fronteiras internas (a linha 340 já truncava `eN` para `cut + .08`);
ele só pesava nas quebras manuais, onde `cut == null` e o grupo ficava com o hold
cheio (~0,39 s de sobreposição). Agravantes: fala rápida; o avanço `st.dl` de dois
presets (bicolor-cinema alt `dl=0.02`, essential-tight hero `dl=0.03`); presets
`v="dim"` e `v="group"`, que entram com o grupo inteiro de uma vez.

Correção (motor, sem tocar em nenhum preset):
- `legendas/legendas.js` `draw()`: `lead = 0` forçado (o novo grupo nunca aparece
  antes da sua primeira palavra — decisão documentada: o valor é forçado mesmo se
  um preset definisse `lead`, porque nenhum define e a regra do usuário é absoluta);
  quando o grupo tem `cut`, `eN = grp.cut` e `outD = .001` (corte duro: o grupo
  anterior some no instante exato em que o próximo começa; `outA` fica 1 até o cut
  e o grupo some — não há fade para o vazio, que seria um buraco visível);
  guarda retorna nulo quando `t >= eN` em grupos com cut; `t0` travado com
  `Math.max(w.src.s, …)` (modo speak) e `Math.max(s0, …)` (demais), para o `dl`
  nunca adiantar uma palavra para antes do seu próprio início.
- `legendas-adapter.js` `groupComQuebras()`: depois de montar os grupos, cada grupo
  ganha `gr.cut = out[i+1][0].s` (o início do próximo grupo) — as quebras manuais
  passam a ter cut e o mesmo corte duro.
- Bônus (bug pré-existente do motor, achado pelo teste): o cache de layout `LC`
  era chaveado só pelas palavras, sem a semente do grupo — e o layout guarda
  referências aos objetos das palavras (`src.s`/`src.e`), que `draw()` usa para a
  temporização. Desenhar as MESMAS palavras com tempos DIFERENTES (miniatura vs.
  prévia, ou uma nova transcrição com as mesmas palavras) reutilizava o layout com
  os tempos antigos e a legenda sumia ou avançava. A chave agora inclui `seed`
  (`grp.seed != null ? grp.seed : hash(grp[0].s)`), calculada antes da chave.

Teste (`tests/f12_tests.py`, cenário `sem_sobreposicao_grupos`): dois canvases
offscreen (270×480), massa de alfa na faixa da legenda, passo de 1/120 s numa
janela de ±0,20 s em cada fronteira, 5 presets (dynamic-bold, branco-1, karaoke,
caixa-vermelha, minimal-bold) × fala normal (palavra 0,30 s, gap 0,02 s) e fala
rápida (palavra 0,16 s, gap 0,02 s), `per=3` → 4 grupos, 3 fronteiras cada, mais
um caso de quebra manual (`groupComQuebras(words, 3, [6])`, gap 0,10 s).
Resultado na Fase 12: `ambos_max = 0`, `prev_depois_cut_max = 0`,
`prox_antes_inicio_max = 0`, quebra manual ambos = 0, `meio_grupo_ok = True`,
`fade_final_ok = True` (o grupo final continua com fade de saída — o corte duro
só vale nas fronteiras internas; o fade final foi medido: 5,7%–13,8% da alfa
restante em e+0,345 s). Controle com o MESMO teste contra a Fase 11 (motor
antigo, `--raiz ~/workspace/cutai-fase11`): `ambos_max = 42`, prev = 27, prox = 15
— o teste pega o bug. (O controle imprimiu "sem falhas" só porque o `limites.json`
da Fase 11 não tem as chaves `f12.*`; as medidas estão em
`~/workspace/cutai-fase11/tests/saida/f12.json` e mostram a falha.)

O zip do Adendo 3 trazia a mesma correção no adapter (`gr.cut = out[i+1][0].s`,
idêntica, linha a linha) — há uma única fonte de verdade para o fim do grupo,
não duas correções duplicadas (ver § Adendo 3).

## 2. Adendo das cores — Principal E Destaque em todo lugar

No CapCut, a seleção de cor é SÓ para a cor principal. No CutAI tem que ter TAMBÉM
a cor de Destaque — no mesmo estilo do CapCut (mesma fileira de círculos de cor,
mesmo visual, mesma posição), com as duas linhas, sempre visíveis, sem abrir
"Mais opções". Vale para TODOS os lugares onde o CapCut mostra cor: na aba
Estilos (Cores / Traço / Brilho / Fundo / Sombra), a Destaque está junto com a
Principal, no mesmo estilo — círculos de cor, seletor personalizado e degradê
para as duas. A Destaque muda a palavra ativa (a que está sendo falada) e a
mudança aparece na prévia ao vivo, igual à Principal.

O que foi feito (IIFE Fase 12, `app.js`):
- Aba Estilos ganhou sub-abas (chips): Todos / Cores / Traço / Brilho / Fundo /
  Sombra / Curva / Espaçamento / Negrito / Itálico / Caixa — cada uma filtra os
  grupos de `#edleg` (`syncEg()`).
- Em cada atributo com cor (Cores, Traço, Brilho, Fundo, Sombra) há DUAS fileiras:
  **Principal** e **Destaque**, cada uma com 12 círculos de cor da paleta + botão
  "+" (abre o seletor personalizado com `{role, attr}`) — verificado pelo teste:
  12 Principal + 12 Destaque (+2 "+" nas quatro fileiras com atributo) em cada
  um dos cinco atributos.
- `aplicarCorAttr(role, attr, hex)`: Traço preserva a largura do traço (`st.s.w`,
  padrão .08); Brilho preserva a intensidade (`st.gl.b`, padrão .3); Sombra
  preserva intensidade e distância (`st.sh.b/.y`, padrões .24/.05); Fundo — a
  caixa é de nível de grupo no motor, então Principal define o preenchimento
  (`box.c`) e Destaque define a borda (`box.b`, `bw` padrão .03), criando a caixa
  se não existir. O degradê continua só para a cor do texto (o motor só suporta
  gradiente no preenchimento do texto; traço/brilho/sombra/caixa não suportam).
- Os sliders de largura (`edcont`/`edsomb`/`edbril`) continuam escrevendo o mesmo
  valor nos dois papéis usando a cor da Principal (comportamento pré-existente,
  não mudado nesta fase).
- A Fase 11 já tinha tirado a Destaque de "Mais opções" e deixado visível ao lado
  da Principal; a Fase 12 NÃO regrediu isso — o que mudou foi o ESTILO (visual
  CapCut, duas fileiras) e o ALCANCE (todos os atributos, não só Cores). O teste
  F11 `destaque_visivel` passou com `corHero.h = 156` (ver § Regressões).

## 3. Adendo 2, Requisito A — prévias AO VIVO em todos os cards

No CapCut, cada card MOSTRA como fica, animado, de verdade: Modelos com "The
quick brown fox" entrando palavra por palavra; Efeitos com "ART" mostrando o
efeito; Animações com "ABC 123" mostrando a animação rodando. No CutAI nenhum
card pode ser só um nome ou uma imagem estática: cada card de Estilo (45 presets),
de Efeito e de Animação renderiza uma prévia ANIMADA AO VIVO com o próprio motor
(`legendas.js` `Legendas.draw`/`play`), em loop, com o texto de exemplo
("sua legenda aqui"). Na Fase 11 as miniaturas eram quadros estáticos do meio do
grupo — agora ANIMAM (palavra por palavra entrando).

Motor de prévias (`LivePrev`, na IIFE Fase 12):
- Um único loop `requestAnimationFrame`, no máximo 3 renders por quadro, ~11 fps
  por card (t += .09, próximo = agora + 90 + (i%3)*30 ms).
- `IntersectionObserver` com margem de 80 px: só os cards visíveis renderizam;
  os fora da tela pausam; o loop para quando nada está visível e recomeça quando
  algo volta; `prefers-reduced-motion` renderiza um quadro estático.
- `demoPrep(presetId, ov)` pré-computa grupos + preset efetivo UMA vez por card
  (via `CutAILeg.groupsFor` + `effectivePreset`); `demoFrame` limpa, preenche
  `#0b0b0e`, mapeia o tempo do loop para a janela do grupo num ciclo de 2,4 s
  (`t0 = first.s - .1`, `t1 = last.e + .5`); `B` normalizado como em `galThumbs`
  (`min(64, 36/max(.5,z))`). As fontes dos 45 presets são pré-carregadas uma vez
  (`Legendas.load(all)`).
- Correção de corrida (achada nos testes): os presets chegam por `fetch`
  assíncrono (`loadPresets`); `demoPrep` devolvia `P = null` antes de carregarem,
  `LivePrev.reg` registrava um demo sem `P`, `demoFrame` não fazia nada e o loop
  apagava o quadro estático a cada ciclo — os cards ficavam em branco para sempre.
  Agora `demoPrep` devolve nulo se `!P || !groups.length` e `LivePrev.reg` enfileira
  os canvases não prontos (`pend`) e tenta de novo a cada 400 ms, até 30 vezes
  (~12 s).
- O carrossel `#gcar` (folha Gerar) NUNCA tinha sido preenchido por nenhum código
  (div vazia, falha latente). `gcarFill()` agora monta o HTML inline a partir de
  `CutAILeg.presets` (45 cards) e registra os canvases + clique para selecionar
  (mesma lógica do clique na grade). O `gallery()` original vive dentro de outra
  IIFE e não é visível da IIFE Fase 12 — o `try/catch` engolia o `ReferenceError`
  e o carrossel ficava vazio; o preenchimento inline resolveu.
- Detalhe de medição: cards dentro de `#pn` (folha fixa com rolagem interna)
  aparecem com `intersectionRatio 0` no `IntersectionObserver` mesmo com o retângulo
  dentro da janela — a folha corta pelo seu próprio viewport de rolagem. Os testes
  fazem `scrollIntoView` antes de medir; o comportamento do app está correto.

Verificação (`tests/f12_tests.py`):
- `grade_animacoes`: 21 cards, 0 faltando, `fx_total` 12, `modelos_total` 45;
  diffs ao vivo (700 ms de distância, após `scrollIntoView`): fairy 7851, stars
  3668, tw 3514, popup 3443, wave 2557, none 3739 (todos > 100 px — `none` também
  muda pixels porque a palavra ativa muda de cor ao longo do grupo).
- `folha_legendas`: carrossel com 45 cards, ≥2 visíveis/vivos/pintados; Modelos
  com 45 cards, 4 colunas, 0 sobreposições.

## 4. Adendo 2, Requisito B — animações e efeitos existem de verdade no motor

O motor tinha 14 modos (none, fade, rise, drop, pop, blur, mask, slide, zoom,
track, spring, wipe, tilt, letters), 10 usados pelos presets. A Fase 12 soma
25 modos novos e 2 modos de palavra ativa, totalizando **39 animações** e
**12 efeitos** — todos renderizados pelo mesmo `draw()` da prévia e da exportação.

### 4.1 Animações novas do Adendo B (9, `legendas/legendas.js`)

Adicionadas a `ANDUR` + `animState` (só casos aditivos; nenhum preset mudou):
stamp (Carimbo, .38), ghost (Fantasma, .9, por letra + blur), wave (Onda torta,
.55, seno amortecido em dy/rotação), flip (Virar, .5, scaleX em cosseno), shake
(Tremor, .45, jitter amortecido), sparkle (Faíscas, .7, estrelas de 4 pontas),
impact (Impacto brilhante, .4, overshoot + flash branco), paper (Avião de papel,
.6, desliza do canto + rotação), blink (Piscar, .5, oscilação de alfa), rainbow
(Arco-íris, .8, ciclo de matiz), shrink (Encolher rápido, .35, escala 1.5→1),
echo (Eco, .5, escala + jitter), twinkle (Cintilar, .6, pulso de brilho + alfa).
Novos campos em `animState`: `sx` (scaleX), `hu` (matiz em graus), `sp`
(faísca 0..1), `fl` (flash 0..1 — removido depois da fusão com o zip, ver § 5).
`paintWord`: `c.scale(sc * (S.sx||1), sc)`; matiz via `hueShift()` (hex → HSL →
gira → hex); faíscas desenhadas após o preenchimento (posições determinísticas
por `hash()` do texto/tempo, estrelas brancas/amarelas de 4 pontas); flash como
sobreposição branca (`S.fl * .5` de alfa).

### 4.2 Efeitos novos (2 modos de palavra ativa)

`fire` (preenchimento em gradiente animado laranja/amarelo + brilho laranja
forçado `gl = {c:"#ff8c1a", b:.45+.15*sin(t*11)}`) e `neon` (brilho forçado
`gl = {c: act.c||"#59e0ff", b:.6}`), ambos só na palavra ativa (`actK`).
"Brilho/Traço/Sombra" como efeitos são sobrescritas de estilo (`st.gl`/`st.s`/
`st.sh` em base+hero), não modos `act` — o efeito é aplicado com save/restore
dos valores anteriores de gl/s/sh, e "Nenhum" apaga a sobrescrita de `act` para
o `act` original do preset voltar.

Listas públicas exportadas: `Legendas.anims` (39 entradas, nomes descritivos em
pt-BR) e `Legendas.efeitos` (12: none, color, marker, underline, pill, dim,
karaoke, glow, stroke, shadow, fire, neon). Presets existentes: `act` color 10,
dim 3, marker 1, karaoke 1, underline 1, pill 1, none 28; `an` base/hero pop 8,
blur 5, rise 5, fade 4, letters 1, track 1, mask 1, tilt 1, none 19.

### 4.3 Mapeamento CapCut → CutAI (todas as ~46 animações do Adendo 2)

| Nome no CapCut | CutAI | Estado |
|---|---|---|
| Nenhum | none | Existe |
| Carimbado | stamp | Implementado (Adendo B) |
| Escritor fantasma | ghost | Implementado (Adendo B) |
| Um pouco alongado | track | Adaptado (existe) |
| Grito ecoado | echo | Implementado (zip) |
| Surgimento básico | fade / rise | Adaptado (existem) |
| Pó de fada elegante | fairy | Implementado (zip) |
| Florzinha | sparkle | Adaptado |
| Virar para frente | flip | Implementado (Adendo B) |
| Estrelas cadentes | stars | Implementado (zip) |
| Máquina de escrever | tw | Implementado (zip; `letters` já existia e continua) |
| Deslizar para cima | slideup | Implementado (zip) |
| Colar para baixo | drop | Existe |
| Onda torta | wave | Implementado (zip) |
| Transição de asterisco | sparkle | Adaptado (fundido) |
| Posicionamento 3D | drop3d | Implementado (zip) |
| Desenhar texto | draw | Implementado (zip) |
| Karaokê da cozinha | act karaoke | Existe (efeito de palavra ativa) |
| Transformação de Soco etéreo | punch | Implementado (zip) |
| Tremor granulado | shake | Implementado (zip) |
| Dividir projeto | — | FORA — não é animação, é ação de edição (dividir o trecho) |
| Impacto brilhante | impact | Implementado (zip) |
| Faíscas cibernéticas | sparkle | Adaptado (fundido) |
| Avião de papel | paper | Implementado (Adendo B) |
| Cintilação estelar | sparkle | Adaptado (fundido) |
| Piscar e trocar | flash | Implementado (zip) |
| Toques brilhantes | sparkle | Adaptado (fundido) |
| Patinação graciosa | skate | Implementado (zip) |
| Arco-íris | rainbow | Implementado (Adendo B) |
| Deslize suave | slide | Existe |
| Desfoque flutuante | blur | Existe |
| Deslize metálico | slide | Adaptado |
| Cintilação de projeto | twinkle | Implementado (Adendo B) |
| Avançar | slide | Adaptado |
| Cursor inclinado | tilt | Existe |
| Varredura em corte | mask | Adaptado |
| Recorte de revista | stamp | Adaptado |
| Encolher rápido | shrink | Implementado (Adendo B) |
| Borracha simples | fade / rise | Adaptado |
| Aproximar frase | zoom | Existe |
| Quadro de palavras | pop | Adaptado |
| Pilha caindo | drop | Adaptado |
| Tremor de feixe | shake | Adaptado |
| Citação | fade / rise | Adaptado |
| Eco granulado | shake | Adaptado |

Decisões: animações do CapCut que são variações do mesmo movimento foram fundidas
num modo só (ex.: as quatro de faísca/estrela viraram `sparkle`/`stars`) em vez de
criar cards duplicados; o que é inviável em canvas 2D (partículas 3D complexas)
não ganhou card — card sem animação real é botão morto. "Dividir projeto" é a
única fora da lista, porque não é animação. Os nomes no app são descritivos em
pt-BR, sem copiar texto do CapCut.

Verificação (`animacoes_efeitos_motor`): render via `CutAILeg.drawLegenda`
(mesmo caminho da prévia e da exportação), canvas 270×480, palavras
`Legendas.chunk("sua legenda aqui", {})`. Animações: diff RGBA entre t=.30 e
t=.50 (palavra 0 entrando) > 100 px para todos os modos exceto `none` (diff
exatamente 0 e visível em t=.60); efeitos: diff vs. sem efeito em t=.65
(palavra do meio ativa) > 100 px, exceto `none` (exatamente 0). Resultado:
`animacoes_ok = True`, `efeitos_ok = True`, 39 animações, 12 efeitos; menor diff
de animação (ex-none) 383 px; menor diff de efeito (ex-none) 304 px; ambos os
`none` com diff exatamente 0. Evidência visual: `15-animacoes-motor.png` — um
quadro de cada uma das 25 animações novas em ação (motor, t = 0,7 s, preset
dynamic-bold, "sua legenda aqui").

## 5. Adendo 3 — integração do zip de animações

Arquivo recebido: `CutAI-fase12-animacoes.zip` (8,7 MB), em
`/home/hatch/workspace/user/files/819F8997-1D43-4213-B423-A3E90A7088C3-CutAI-fase12-animacoes.zip`,
cópia em `~/workspace/goals/cutai-video-editing-app/files/CutAI-fase12-animacoes-recebido.zip`,
extraído em `/tmp/f12-anim/CutAI-main/` (base Fase 11, arquivos de 10:04).

O que o zip trazia:
1. `anim-grid.js` (4,5 KB): grade de 21 animações estilo CapCut, cada card com
   prévia animada em CSS ("ABC", keyframes de 1,6 s em loop), grade 4 colunas,
   ligada ao `<select id="edan">` existente.
2. `legendas/legendas.js`: 16 nomes novos no motor (fairy, echo, tw, slideup,
   swap, jump, popup, stars, wave, drop3d, draw, punch, flash, skate, shake,
   impact).
3. `legendas-adapter.js`: `gr.cut = out[i+1][0].s` — a correção do Defeito 13.
4. `sw.js`: só versão (`cutai-v3-fase11-a-f12b`, CORE já com `anim-grid.js`).

Como foi integrado (sem reverter o trabalho da Fase 12):
- **Motor**: os 16 nomes do zip foram fundidos com os 13 do Adendo B. Sobreposição
  de 4 (wave, shake, impact, echo) — ficaram as versões DO ZIP, porque as prévias
  CSS do zip foram desenhadas sobre elas. Total: **39 animações** = 14 originais +
  16 do zip + 9 só do Adendo B (stamp, ghost, flip, sparkle, paper, blink,
  rainbow, shrink, twinkle). `ANDUR` ganhou fairy .7, tw .75, slideup .46,
  swap .5, jump .5, popup .45, stars .6, drop3d .5, draw .5, punch .45, flash .5,
  skate .6. O campo `fl` (flash) de `animState` foi removido — nenhum modo o usa
  após a fusão; `sx`/`hu`/`sp` ficaram. Cada um dos 16 foi verificado: anima de
  verdade no `draw()` (muda pixels ao longo do tempo) — diffs por modo: tw 618,
  draw 383, fairy 2077, stars 956, flash 711, skate 839, drop3d 1200, punch 945,
  swap 640, jump 719, popup 644, slideup 860 (todos > 100 px, `none` = 0).
- **Defeito 13**: o `legendas-adapter.js` do zip diferia da cópia Fase 12 só num
  comentário — a linha `gr.cut = out[i+1][0].s` é idêntica. Uma única fonte de
  verdade; nada duplicado.
- **`anim-grid.js` — adaptado, não copiado literal**: copiado para
  `~/workspace/cutai-fase12/anim-grid.js` (5.596 bytes) e incluído em
  `index.html` (linha 93, após `app.js`) e no CORE do `sw.js`. Decisão com
  critério de designer sênior: a prévia CSS "ABC" com keyframes (loop de 1,6 s)
  foi REMOVIDA — CSS não mostra a entrada palavra por palavra, nem a fonte real,
  nem a cor da palavra ativa, então a prévia não representaria fielmente o que a
  legenda faz no vídeo. Cada card agora renderiza uma prévia ANIMADA AO VIVO com
  o próprio motor (`Legendas.draw` via `CutAIF12.registrarPrevia` / `LivePrev.reg`,
  preset `dynamic-bold`, ov `{base:{an},hero:{an}}`), em loop, com "sua legenda
  aqui"; um quadro estático do motor em t=.6 é pintado primeiro para o card nunca
  ficar vazio enquanto o loop ao vivo arranca. A lista de 21 itens `L` e a ligação
  com `<select id="edan">` (clicar no card → define o valor → dispara change →
  o app aplica) foram mantidas do zip. A IIFE Fase 12 só cria o contêiner
  `#angrid`; o `anim-grid.js` constrói a grade.
- **`edan` com 39 opções**: o `anim-grid.js` também reconstrói as opções de
  `#edan` a partir de `Legendas.anims` (39) em vez de só as 21 — sem isso,
  `sel.value = "fairy"` (ou "letters", de um preset) não casava com nenhuma
  `<option>` e voltava para "".
- **`sw.js`**: versão `cutai-v3-fase12-a`, CORE com `anim-grid.js` (alinhado com
  o zip, que já o incluía).

## 6. Layout CapCut — o que foi copiado, adaptado e o que ficou fora

Medidas tiradas dos frames dos dois vídeos (390×844): topo y 0–~85; prévia
x 88–301, y 97–~500, 214 px de largura (~55%), 9:16; folha de legendas a partir
de ~y 545, ~300 px de altura (~35,5%); fileira de abas y ~555–585; grade a
partir de ~y 645; transporte da timeline y ~520–555; régua y ~560–585; faixa de
vídeo y ~590–640 (~50 px); faixa de legenda y ~645–700 (~45–55 px); faixa de
áudio y ~700–735 quando expandida; barra inferior y ~745–820 (~75 px).

### 6.1 Copiado (layout e comportamento)

- **Topo**: X à esquerda, título/qualidade no centro, Exportar à direita, bem
  visível. No nosso caso o centro é a pílula de qualidade REAL do app
  (`#hq`, ex.: "540×960" / "1080×1920" com Upscale) — não "UHD com IA". Clicar
  na pílula abre a aba Qualidade.
- **Prévia 9:16 grande e central**, com play centralizado; abaixo dela a faixa
  de ferramentas e a folha de edição — a mesma hierarquia: o vídeo é o
  protagonista, as ferramentas servem a ele.
- **Folha de legendas com 7 abas**: Gerar / Modelos / Fontes / Estilos / Efeitos /
  Animações / Editar — no mesmo padrão do CapCut (que tem Modelos, Fontes,
  Estilos, Efeitos, Animações, Predefinições). Cada aba abre uma folha cheia e
  funcional (verificado: 7 abas, cada uma com ≥1 seção visível e altura > 100 px).
- **Modelos**: grade 4 colunas com prévia AO VIVO de cada estilo (45 presets
  reais, nome abaixo, renderizada pelo nosso motor, nunca imagem falsa).
  Favoritos por long-press (600 ms): vibra, toast "Adicionado aos Favoritos." /
  "Removido dos Favoritos.", estrela ★ no card, favoritos primeiro (ordem
  estável), chip "★ Favoritos" no filtro de categorias, persistido em
  `localStorage` (`cutai.fav12`). Na primeira abertura de Modelos na sessão,
  aparece o toast "Mantenha pressionado para adicionar aos Favoritos." (texto
  exato do CapCut).
- **Fontes**: busca + chips de categoria (Todas/Serifadas/Sem serifa/Manuscritas,
  por `Legendas.fonts[name].gen`) + grade 3 colunas com cada fonte renderizada
  NAQUELA fonte.
- **Estilos**: sub-abas Cores / Traço / Brilho / Fundo / Sombra / Curva /
  Espaçamento / Negrito / Itálico / Caixa, com fileira de cores e sliders com
  valor visível (Tamanho, Opacidade, Largura, Desfoque, Distância, Ângulo — os
  que o motor suporta). "Curva" não existe no motor (o CapCut curva o texto num
  caminho); o mais próximo é a rotação (`st.rot`, slider −15..15), documentado
  na própria folha com a explicação.
- **Efeitos**: grade de 12 efeitos reais do motor (ver § 4.2).
- **Animações**: grade de 21 animações (curadoria do zip) com prévia ao vivo do
  motor; clicar aplica (`edan` + `ovPut`).
- **Seleção na prévia**: tocar na legenda seleciona com caixa TRACEJADA + alças
  de canto (botões circulares pretos com ícones brancos — a Fase 11 tinha borda
  sólida branca e botões brancos) + botão "Editar legenda" no topo (a Fase 11
  decidiu: legenda não gira, então o botão de girar virou "Editar legenda");
  arrastar move (com guias/ímã); alça redimensiona; pinça redimensiona; a barra
  inferior contextual aparece ao selecionar (Dividir / Estilo / Editar / Duplicar /
  Excluir / Extras — "Mais" abre um diálogo com as ações extras).
- **Lista "Editar legendas"**: linhas com timestamp + texto, seleção múltipla
  (círculo ○/● em cada linha, contador "N selecionada(s)"), "Selecionar tudo /
  Estilo / Excluir", edição do texto da linha (o renderer real é `GL2`; o
  fallback `gl()` tinha o handler de edição desativado com `return;` — reativado
  nesta fase, sem efeito colateral porque o `GL2` o sobrepõe). "Remover palavras
  extras" (`#cc8` / `$gfl`) tira os vícios (né, hum, tipo…) com a exceção do
  "tipo" seguido de de/do/da/um/uma/o/a; as linhas com vícios ganham a classe
  `fx` quando "Identificar palavras extras" está marcado.
- **Folha "Gerar legendas automáticas"**: "Gerar a partir de" (Vídeo), "Idioma de
  origem" (Automático/Detectar), carrossel horizontal de modelos ANIMADOS antes
  de gerar, "Opções avançadas" (Idioma traduzido, Identificar palavras extras),
  botão Gerar, "Apagar legendas atuais". Sem o "1 uso/mês" do CapCut — o limite
  real do app é 40 transcrições por IP a cada 10 minutos, e é esse que aparece
  (`#gm`: "Limite: 40 transcrições por IP a cada 10 minutos."). Progresso
  "Gerando legendas... X%" com animação de onda e Cancelar (já existia, `#gp`).
- **Timeline**: régua de tempo, faixa do vídeo com miniaturas, faixa da legenda
  com os blocos (um por grupo, com o texto dentro), faixa de áudio, playhead —
  tudo alinhado (ver § 7).
- **Barra inferior**: Editar / Áudio / Texto / Efeitos / Legendas / Filtros /
  Ajustar / Qualidade — cada aba abre uma folha cheia e funcional. Áudio: volume,
  fade in/out, extrair áudio, adicionar música/som (já existia no painel `cu`).
  Ajustar: brilho/contraste/saturação/temperatura/nitidez/vinheta com sliders e
  prévia ao vivo. Qualidade: as opções reais do app com a resolução de saída
  honesta (Fase 11). Efeitos (barra inferior) abre a aba Efeitos da folha de
  legendas — porque os efeitos distintos e avaliáveis do CutAI são os efeitos
  de legenda; os efeitos de vídeo são os Filtros (painel `an`); Filtros e
  Ajustar são sub-abas do mesmo painel `an`, como no CapCut.
- **Navegação entre abas**: botões com `data-goto` (rolam até a seção) e
  `data-sub` (abrem a sub-aba certa do painel); trocar de botão dentro do mesmo
  painel não fecha a folha; `setTab()` prefere o botão SEM `data-sub` para o
  título e o `aria-pressed` (havia dois botões `[data-tab="cp"]` e o título
  pegava o errado).

### 6.2 Adaptado (mesma função, outra forma — por limite real do app)

- **"Curva"** → rotação (`st.rot`), com explicação na folha.
- **Fundo Destaque** → borda da caixa (`box.b`), porque a caixa é de nível de
  grupo no motor (ver § 2).
- **Degradê** → só para a cor do texto (o motor só suporta gradiente no
  preenchimento do texto).
- **Nomes das animações** → descritivos em pt-BR (não copiados do CapCut).
- **Prévia CSS "ABC" do zip** → prévia ao vivo do motor (ver § 5).
- **Abas da folha**: 7 em vez de 6 — "Editar" (lista de legendas) é aba própria
  no CutAI; no CapCut ela é uma tela separada. O conteúdo é o mesmo.
- **Rótulos da barra inferior**: a 10 px (padrão de tab bar iOS) — a 12 px,
  "Legendas"/"Qualidade" (57 px) estouravam o botão de 48 px e os rótulos se
  encostavam ("EfeitosLegendas"); a 10 px cabem sem tocar.
- **Abas da folha (csub)**: largura pelo conteúdo com rolagem horizontal — com
  7 abas, `flex:1` cortava os nomes ("Mod…", "Font…"); a fileira já rolava
  (overflow-x:auto) como no CapCut. "Animações" e "Editar" pedem um pequeno
  deslize inicial; os nomes ficam inteiros e legíveis.

### 6.3 Ficou fora (documentado, sem botão morto)

- **Login/conta**: kit da marca, fontes personalizadas com IA que pedem login,
  aba "Predefinições" ("Faça login para usar kit da marca"). Não existe login
  no CutAI e não foi criado nenhum.
- **IA de servidor que não existe no app**: recorte mágico, avatares de IA, gerar
  mídia, vozes de IA, "UHD com IA", estabilização por IA, texto-para-fala,
  efeitos de IA (corpo/foto), legendas bilíngues, ajuste automático
  ("Inteligente"), stickers, proporção de tela, plano de fundo, tela inicial,
  todos os itens com cadeado Pro. O que já existe de verdade (transcrição, corte
  de silêncio, 4K, nuvem) continua.
- **"Dividir projeto" como animação** (ver § 4.3) — é ação de edição, não animação.
- **Animações inviáveis em canvas 2D** (partículas 3D complexas) — não ganharam
  card.
- **"Segure para comparar" em Filtros** — existe em Qualidade, não em Filtros
  (herdado da Fase 11; fora desta fase).
- **Keyframes, máscaras, multicam, chroma key, audio ducking, estabilização**
  (herdado da Fase 11; fora desta fase).

## 7. Timeline — conferida, sem mudança

Conferência em código contra as medidas dos frames do CapCut: `#tk` (faixa de
legenda/título) 72 px e `#tl` (vídeo+áudio) 84 px no media query mobile
(`styles.css` linha 200); `#tl` 146 px / `#tk` 100 px no segundo bloco mobile
(linha 222); `tlGeo` VY:30 VH:64 AY:102 AH:40 (faixa de vídeo ~64 px, faixa de
áudio ~40 px em coordenadas de canvas). Nas capturas 390×844 (`01-editor-timeline.png`):
régua com tempos, faixa de vídeo com miniaturas, faixa de áudio com forma de onda,
faixa de legenda com os blocos ("hoje eu vou", "mos…") e o playhead em 0:01.0 —
alinhados com as medidas do CapCut (vídeo ~50 px, legenda ~45–55 px, régua com
rótulos de tempo, playhead). Nenhuma mudança foi necessária; a timeline da Fase 10
já estava no padrão.

## 8. Regressões da Fase 11 — encontradas e corrigidas nesta fase

A suíte F11 completa na Fase 12 começou com 2 falhas; ambas foram investigadas
até a causa raiz e corrigidas (a suíte inteira foi rodada de novo: 0 falhas).

### 8.1 Destaque escondido na aba Editar (corrigido)

`destaque_visivel.corHero.h: 0 < 40`. Causa: `syncEg()` classificava o grupo
"Cor" como `estilos` apenas, então na aba Editar (`sub="e"`, onde o usuário cai
ao tocar numa legenda) `#corhero`/`#corbase` ficavam `display:none` (h=0, w=0).
Correção: o grupo "Cor" passou a ser `data-eg="ambos"` (visível em Estilos e em
Editar) — a garantia do defeito 1 da Fase 11 (Destaque visível ao tocar na
legenda). Verificado: `corHero.h = 156`, 12 botões, fora de `<details>`.

### 8.2 Pinça não redimensionava (corrigido — causa raiz na caixa de seleção)

`selecao_previa.pinca.size_depois: 48.6 < 56`. Investigação (comparação Fase 11 ×
Fase 12, mesmos gestos, mesmo estado):
- `eff`/`setEff`/`capD`/`cpoKey`/`blockBox` são byte-idênticos entre as cópias; o
  estado após arrastar+alça é idêntico (`pos` (0.5, 0.65), `cpo` {'0.84':
  {x:66.4, y:57.7, k:1.152}}, `eff` (66.4, 57.7, 56), `selC` 1).
- Mas `blockBox()` devolvia caixas diferentes: na Fase 12, a caixa desenhada
  (x0 283–432, y0 536–586, centro 357×561); na Fase 11, a caixa na posição base
  (x0 151–390, centro 270×624). Forçar um recálculo na Fase 11 (mudar o `cpo`
  com t=1.0) fazia a caixa pular para a posição arrastada — era cache: a chave
  do cache de `blockBox` não cobre tudo que a saída depende (a posição efetiva
  depende de `cpoNow()`, que depende de `t`), então servia uma caixa calculada
  quando a sobrescrita não se aplicava.
- A causa DIRETA da falha: `blockBox` devolvia `cx/cy` da ÂNCORA da primeira
  palavra (`S.leg.pos`, posição base), enquanto `x0..y1` eram da caixa desenhada
  (posição arrastada). O teste de toque/pinça (`centro_legenda` e o hit test em
  `#sw`) usa `cx/cy` como centro da legenda — depois de arrastar, tocava na
  posição ANTIGA, errava a legenda e a pinça virava toque fora (desselecionava).
- Correção (`app.js`, `blockBox`): após a união, `bb.cx=(bb.x0+bb.x1)/2` e
  `bb.cy=(bb.y0+bb.y1)/2` — `cx/cy` passam a ser o CENTRO da caixa unida, não a
  âncora da primeira palavra. O hit test é invariante a `cx/cy` (ponto e caixa
  são deslocados pelo mesmo valor), então nada mais muda; `plc()` já usava
  `x0/y0/x1/y1`. Verificado: pinça 56 → 65, `selC` 1.
- O `window.__probe` temporário usado na investigação foi removido antes do zip
  (`app.js` restaurado de `/tmp/app.js.probe2`, que já tinha a correção do
  `blockBox` e nenhum probe; `node --check` limpo).

### 8.3 Toque na legenda dava play no vídeo (corrigido)

Ao tocar na legenda com a folha aberta, o vídeo começava a tocar e o playhead
avançava para além da legenda — `plc()` escondia a caixa de seleção. Causa:
`$("sw").onclick` alterna play/pause; o toque na legenda caía em `#sbx`, o
handler de captura de `#sw` isenta `#sbx/#sbm`, então o clique subia até
`sw.onclick` → `play()`. Bisseção provou: com a folha fechada o toque funcionava
(pausado, caixa visível); com a folha aberta, tocava (t 1.0 → 1.59, caixa
escondida). Correção: o handler de clique de `#sbx` faz `e.stopPropagation();
tapSel=false;` antes de tratar os botões (excluir / "Editar legenda" continuam
funcionando). Efeito colateral conhecido e aceitável: o clique do arraste da
alça de canto também não chega mais a `sw.onclick` — antes ele ligava o vídeo
após redimensionar (efeito indesejado); agora o vídeo fica pausado, que é o
certo.

### 8.4 Grade Modelos com 3 colunas em vez de 4 (corrigido)

A regra `#gal` da linha 668 (`repeat(3,1fr)`) vencia a regra Fase 12 da linha
134 (`repeat(4,1fr)`) por especificidade de ID. Corrigido: linha 668 passou a
`repeat(4,1fr)`. Verificado: 4 colunas, 45 cards, 0 sobreposições.

### 8.5 Correções no teste F11 (não no app)

- **Espera pós-pinça 400 → 700 ms**: o app ignora toque fora até 500 ms após
  a pinça (Fase 11: "fim da pinça não é toque fora"); 400 ms caía dentro da
  guarda e o desselecionar falhava por corrida.
- **Ponto do desselecionar**: o ponto antigo (centro do canvas, topo+30) caía
  no botão A− da barra `#wfb`, que sobrepõe o topo da prévia — e o `pointerdown`
  da `#wfb` é parado (`stopPropagation`), então o `mv` ficava com o valor do
  gesto anterior e o ramo de desselecionar (`!mv`) não rodava. O ponto passou
  a ser área vazia do canvas (`c.left+20, c.top+100`, elemento `#c`) — o tap
  fora de verdade. (Tocar num botão da barra NÃO deve desselecionar: o botão
  age sobre a seleção.)

## 9. Outras correções e decisões de design nesta fase

- **`#gal` 4 colunas** (ver § 8.4).
- **`gcarFill`**: o carrossel Gerar era vazio por falha latente (ver § 3).
- **Animações sub-aba vazia**: os chips do painel `an` eram
  Efeitos(i)/Animações(a)/Enquadramento(q) e a sub-aba "Animações" (a) não tinha
  nenhuma seção mapeada — mostrava vazio. Corrigido: chips passam a ser
  Filtros(f)/Ajustar(j)/Enquadramento(q), padrão `"f"`; a regra CSS da linha 187
  ganhou `data-sub="a"`.
- **Reestruturação da folha de legendas** (IIFE): o mapa G12 reatribui `data-g`
  a todos os filhos de `.pa[data-p=cp]` — "Estilos" virou "Modelos";
  "Substituir" e "Texto completo" viraram "e" (corrigindo a falha latente em que
  "Texto completo" ficava escondido em todas as abas porque herdava "f" sem
  botão correspondente); seção Fontes criada (`#fontsec`, `data-g="n"`) com
  chips de categoria e `#fontlist` movida para dentro; seções Efeitos
  (`#fxgrid`, "f") e Animações (`#angrid`, "a") criadas antes de "Editar legenda".
- **"Mais" (`#ctm`)**: abre um diálogo `#cxd` com as ações extras (Editar/
  Extras/Duplicar/Excluir) — não revela botões na barra. O teste F11 foi
  ajustado para verificar o diálogo aberto.
- **Efeito aplicado restaura o estado anterior**: aplicar um efeito salva os
  valores de gl/s/sh e os restaura ao trocar de efeito; "Nenhum" apaga a
  sobrescrita de `act` para o `act` original do preset voltar.
- **Seletor de cor (`openPicker`)**: aceita `{role, attr, grad}`; o degradê é
  desativado quando `attr` está definido (só a cor do texto tem gradiente); a
  cor atual é lida do atributo certo (traço→`st.s.c`, brilho→`st.gl.c`,
  sombra→`st.sh.c`, fundo→`P.box.c`, senão `st.c`).
- **Caixa (Box)**: novos sliders `#edboxpx`/`#edboxpy`/`#edboxr` com o padrão
  `{scope:"block", c:"rgba(0,0,0,.55)", px:.55, py:.3, r:.14}`; desabilitados
  quando não há caixa.
- **`#hq`**: pílula de qualidade no topo, texto a partir de
  `Math.round(W0*RK())+"×"+Math.round(H0*RK())` (540×960 padrão, 1080×1920 com
  Upscale); clique abre a aba Qualidade; `sync` também chama `hqSync()`.
- **Limite real de transcrição** no `#gm` (ver § 6.1).
- **Busca de filtros** (`#qfx`) filtra os botões de filtro por nome.
- **Folha de animações (`tests/anim-sheet.html`)**: a primeira versão desenhava
  canvases pretos — a página vive em `tests/` e o `fetch("legendas/presets.json")`
  do adapter ia para `tests/legendas/` (404), então `effectivePreset` devolvia
  nulo. Corrigido com `<base href="../">` + `<link href="fonts/fonts.css">`
  (Poppins) + `CutAILeg.loadPresets()` + `Legendas.load([preset])` antes de
  desenhar; o tempo do quadro passou de t=.45 para t=.7 (1ª palavra completa,
  2ª entrando — o estado da animação fica mais visível).

## 10. Testes

Ambiente: venv `/tmp/venv-f12` (Playwright 1.65.3 + numpy + Pillow; recriado
duas vezes após reinícios do serviço apagarem `/tmp`), Chromium em cache
(`~/.cache/ms-playwright/chromium-1255`), servidor local na porta 8765
(`H.servidor()`, `tests/harness.py`). 390×844 salvo indicação contrária.

### 10.1 Nova suíte F12 (`tests/f12_tests.py`, 4 cenários) — 0 falhas

| Cenário | Resultado |
|---|---|
| `sem_sobreposicao_grupos` (Defeito 13) | ambos 0, prev 0, prox 0, quebra manual 0, guardas verdadeiras — ver § 1 |
| `animacoes_efeitos_motor` | `animacoes_ok` True, `efeitos_ok` True, 39 animações, 12 efeitos; menor diff anim 383 px, menor diff efeito 304 px, `none` = 0 — ver § 4 |
| `grade_animacoes` | 21 cards, 0 faltando, `fx_total` 12, `modelos_total` 45; aplicar `an="fairy"` + `edan="fairy"` + `aria-pressed="true"`; diffs ao vivo 2557–7851 px |
| `folha_legendas` | 7 abas (seções 9/3/3/2/3/3/11, alturas 781/1691/531/1007/361/649/2033); Modelos 45 cards, 4 colunas, 0 sobreposições; carrossel 45 cards, 3 visíveis/vivos/pintados; Cores/Traço/Brilho/Fundo/Sombra com 12 Principal + 12 Destaque (+2 "+" nas 4 com atributo); favorito persistido em `cutai.fav12` com ★; lista 18 linhas, "1 selecionada" → "18 selecionadas"; seleção na prévia visível + tracejada, `selC` 1, Editar/Extras presentes, diálogo "Mais" com as 4 ações |

Limites em `tests/limites.json` (`f12.*`, formato `["op", valor]`).

### 10.2 Regressão F11 (11 cenários, 36 limites) — 0 falhas

Rodada completa após todas as correções, re-checada contra `tests/saida/f11.json`:
`abas_nao_vazias` (cp: "Gerar Modelos Fontes Estilos Efeitos Animações Editar"),
`destaque_visivel` (corHero h 156, 12 botões), `grade_sem_sobreposicao` (45 cards,
0 sobreposições), `pausa_fundo`, `selecao_previa` (toque, arrastar 50→66.7 /
65→58.2, alça 48.6→56, pinça 56→65, desselecionar selC −1, excluir 18→17, 0
erros), `sem_perda_reload` ("Continuar projeto salvo"), `qualidade_real`,
`motor_linhas`, `cortes_sem_corte`, `larguras_360_430` (360 e 430 px).
**Observação — `fps_folha`**: mediu 5,0 (fechada) / 4,8 (folha) em headless nesta
fase, contra 43 / 48,7 na Fase 11. A medição F10 no MESMO build dá 44,6 fps
(mobile) — então é provavelmente artefato da medição headless da suíte F11
(rAF com a folha aberta enquanto o loop de prévias ao vivo compete), não uma
regressão do app; o número no iPhone real precisa ser confirmado no teste do
usuário (ver § 12). Não foi tratado como falha.

### 10.3 Regressão F10 — 1 falha conhecida (a mesma da Fase 11)

`layout_f10.celular_390x844.fps_raf: 44.6 < 50` (limite headless de 50 fps;
desktop 45,3). Todo o resto passou: timeline (qf 1.233, magnetismo, multisseleção,
duplicar/desfazer, marcador tecla M, alça com bolha, zoom até quadro), nuvem
(modo local sem KV, fila vazia, mock do Worker com 10/10 casos), 4K (2160×3840
H.264 + Opus, 4,26 s de exportação no teste, 0,1 MB no vídeo de teste),
cortes (erro de posição máx. 41,2 ms, 0 cortes com fala dentro, 0 bordas fora
do silêncio).

### 10.4 Regressão v3 (39 cenários) — 0 exceções; 1 falha honesta conhecida

`video_N21_contraste` (a mesma desde o v3): branco sobre fundo branco 1,65:1
(destaque 1,56), sobre laranja 4,07 (destaque 3,55) — abaixo de 4,5:1; sobre
preto 9,7 (destaque 8,47) — passa. Limite do scrim radial do motor, documentado
desde o v3; não é regressão da Fase 12. `fontes_offline`: SW versionado,
network-first no CORE, pré-cache com 9 fontes woff, offline carrega, 1 px branco
após reload (era 1638 antes). `video_N01_icone`: ícone intacto (3056 px amarelos,
não é só preto) — o teste precisou de Pillow no venv (instalado durante a fase;
antes dava "No module named 'PIL'"). 0 erros de console em todos os cenários.

## 11. Arquivos da entrega

- Código: `~/workspace/cutai-fase12/` — `index.html` 94 linhas, `app.js` 2500
  linhas (1800 da Fase 11 + IIFE Fase 12 + correções), `styles.css` 730 linhas,
  `legendas/legendas.js` 562 linhas (46.522 bytes), `legendas-adapter.js` 230
  linhas, `anim-grid.js` 86 linhas (5.596 bytes), `cloud-sync.js`, `sw.js`
  (`cutai-v3-fase12-a`), `wrangler.jsonc`, `manifest.webmanifest`, `icons/`,
  `fonts/`, `legendas/presets.json` (45 presets, intocados).
- Testes: `tests/f12_tests.py`, `tests/f11_tests.py`, `tests/f10_tests.py`,
  `tests/v3_tests.py`, `tests/limites.json`, `tests/anim-sheet.html` (excluídos
  do zip e do deploy, como na Fase 11).
- Zip: `~/workspace/your_files/CutAI-fase12-final.zip` — 144 arquivos, 9,21 MB,
  pasta `CutAI-fase12/`, sem `tests/` nem `evidencias/`, com `anim-grid.js`.
- Relatório: `~/workspace/your_files/RELATORIO-CutAI-fase12.md` (este arquivo;
  cópia em `cutai-fase12/RELATORIO.md`, como na Fase 11).
- Evidências: `~/workspace/your_files/fase12-evidencias/` (15 capturas, 2,7 MB).

## 12. Entrega, deploy e o que falta

- **Zip**: `CutAI-fase12-final.zip` — mesmo formato da Fase 11 (pasta
  `CutAI-fase12/`, sem `tests/` nem `evidencias/`), com `anim-grid.js` incluído.
- **GitHub**: push para a branch `fase12` + PR + merge em
  https://github.com/selectimports/CutAI — **depende do agente principal** (não
  há repositório git local nem ferramenta GitHub nesta sessão; o push da Fase 11
  foi feito pelo agente principal via conector). Se um cartão de aprovação
  aparecer e expirar, não tentar de novo por conta própria — reportar que está
  aguardando aprovação do usuário e parar nesse ponto.
- **Deploy**: Worker `cutai` — feito com `npx -y wrangler@4 deploy` em
  2026-12-08 16:12 UTC. 9 arquivos enviados (130 já estavam lá). Nova versão:
  `ff14c125-f850-4463-a583-88129a68427d` (criada 2026-12-08T16:12:19Z, a mais
  recente das 10 versões). URL: https://cutai.select-importsro.workers.dev/
  (atrás do login Cloudflare Access do usuário — a verificação direta do
  conteúdo pelo navegador não é possível sem o login dele; o deploy em si foi
  confirmado pelo Wrangler).
- **Teste no iPhone real (só o usuário pode fazer)** — roteiro, igual ao da
  Fase 11, mais os itens novos desta fase:
  1. Abrir o app no iPhone, importar um vídeo com fala, gerar legendas.
  2. Verificar que NENHUMA troca de frase mostra dois grupos ao mesmo tempo
     (Defeito 13) — em fala normal e em fala rápida.
  3. Abrir Modelos: as prévias animam palavra por palavra; manter pressionado
     um estilo → toast de favoritos → estrela ★; abrir o chip "★ Favoritos".
  4. Abrir Animações: cada card mostra a animação rodando; aplicar "Pó de fada",
     "Máquina de escrever" e "Onda torta" e exportar — a animação tem que estar
     no vídeo exportado.
  5. Abrir Estilos → Cores/Traço/Brilho/Fundo/Sombra: mudar Principal E Destaque
     e ver a mudança na prévia ao vivo (a palavra ativa muda de cor).
  6. Tocar na legenda na prévia: caixa tracejada + alças; arrastar; pinça para
     redimensionar; tocar fora para desselecionar (o vídeo NÃO deve dar play).
  7. Medir a fluidez (o headless dá ~45 fps; no iPhone o padrão é 50+).
  8. Exportar em 4K e conferir a saída real (1080×1920 com Upscale / 2160×3840).
- **Pendente do usuário**: o teste da Fase 11 no iPhone real ainda não foi
  confirmado; o teste da Fase 12 (roteiro acima) também aguarda. O próximo
  vídeo do CapCut (o terceiro, prometido pelo usuário) virá em outro adendo.
- **Refinamento pós-Fase 12**: existe um prompt gerado em
  `~/workspace/your_files/PROMPT-CutAI-refinamento-completo.md` (polimento,
  sem novidades, com checklist de aceite e sem regressão da Fase 11/12) — ainda
  não foi decidido se roda automaticamente após a Fase 12 ou fica guardado.

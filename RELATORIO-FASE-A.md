# CutAI — Fase A (parcial): tema único escuro

## O que mudou
- `styles.css`: removido o tema claro (`:root[data-theme=light]` e a regra que forçava o palco `#st` para escuro). Tudo usa os tokens `--dk-*` do assistente.
- `index.html`: removidos o botão de tema (`#th`) e o item "Tema" do menu Mais (`#mth`).
- `app.js`: removidos `th()`, a leitura/gravação de `cutai-tema` e os dois handlers.
- `tests/harness.py`: servidor de teste com `allow_reuse_address` (a porta 8765 ficava presa).

## Medido (Chromium headless, 390×844)
| Cenário | Resultado |
|---|---|
| `contraste` (editor, folha Legendas, menu Mais, início) | 0 falhas, menor razão 21 |
| `folhas` | folha a 40% da altura, 6 abas, 0 cortadas ao fim |
| `layout` | prévia 57% (fechada) / 46% (com folha), 60,1 fps |
| `console` | só erros de rede do sandbox (Google Fonts sem internet, blobs de teste) |
| `assistente_etapas`, `offline` | NÃO concluí: estouraram meu limite de tempo |

## Não feito ainda
Fase 0 (casca única, rotas, projetos ligados ao assistente), cenário `consistencia_visual`, os 19 `!important` restantes e as Fases B–G (incluindo a cor da legenda no modo dinâmico). A suíte completa de 26 cenários não foi rodada de uma vez.

## Onde colocar no GitHub
Raiz: `index.html`, `styles.css`, `app.js` (sobem juntos). `tests/harness.py` em `tests/`. `sw.js` não mudou.

## Adendo — bug da cor da legenda dinâmica (Fase D, parte mínima)
- Causa: `dynS()` em `app.js` desenhava o destaque com a cor fixa do estilo (`P.bc`) e as palavras normais em `#fff`, ignorando `S.ac` e `S.tc`.
- Conserto: texto principal usa `S.tc`; destaque usa `S.ac` quando o usuário mudou da cor padrão (`#ffd84d`), senão mantém a cor do estilo (visual padrão preservado).
- Teste novo `legenda_cor_dinamica` (+ ganchos `col`/`dyn` no modo `?teste=1`): trocar para ciano aumentou os pixels ciano de 81 822 para 92 958 (+11 136); voltar ao padrão restaurou 81 750. A contagem inclui o fundo do vídeo de teste; vale a diferença.
- Limitação: se o usuário escolher exatamente `#ffd84d`, o destaque segue a cor do estilo. A fonte (`S.font`) ainda é ignorada no modo dinâmico — não tratado.

## Adendo 2 — Fase 0 (parcial): editor ↔ assistente ↔ projetos
Feito:
- Botão **varinha (`#asb`)** no cabeçalho do editor reabre o assistente na etapa Resultado (ou na última disponível). `window.CutAIWz` expõe `abrir(etapa)` e `pronto()`.
- Cada cartão de projeto ganhou **"Assistente"** (`data-a="w"`): abre o projeto e vai para o assistente.
- Cenário novo `app_unico`: assistente abre (rota `#/pronto`), JSON do estado idêntico antes e durante, botão Voltar do navegador retorna ao editor, estado idêntico depois, 0 erros próprios de console.
- Regressão: `contraste` 0 falhas; `folhas` 40% e 0 abas cortadas.
Não feito da Fase 0: navegação inferior de 4 destinos, stepper no editor, aviso "Manter minhas edições / Reaplicar", confirmação no ✕, chip de etapa e "Novo projeto" fixo em Projetos, rotas `#/projetos` e `#/editor/aba`, transições, tokens idênticos medidos (aceite e/f). `#chg` segue oculto no CSS (usado só via menu Mais). Por conta do orçamento por rodada, as Fases A (restante), B a G ficam para as próximas rodadas.

## Adendo 3 — Fase 0: rota `#/projetos`
- Abrir a lista de Projetos (✕ do editor) agora grava `#/projetos`; Voltar do navegador fecha a lista e volta ao editor (`#/editor`); recarregar (F5) em `#/projetos` reabre a lista.
- Correções necessárias: `open()` do assistente não esconde a lista quando a rota é `#/projetos`; `rtSet()` não troca o hash enquanto a lista está visível.
- Cenário novo `rota_projetos` passou nos 3 passos. Regressão: `app_unico`, `contraste` (0 falhas), `layout` (60 fps), `recuperacao` (0 erros de página).
- Ainda pendente na Fase 0: navegação inferior de 4 destinos, stepper no editor, aviso "Manter minhas edições / Reaplicar", chip de etapa nos cartões, `#/editor/aba`, transições, comparação de tokens entre telas.

## Adendo 4 — Fase 0: navegação inferior, chip de etapa, Manter/Reaplicar
- **Navegação inferior** na tela de Projetos: Projetos · Assistente · Editor · Mais (4 alvos de 98×56 px, colada ao rodapé). Assistente/Editor avisam "Importe um vídeo primeiro." sem vídeo; Mais abre Configurações/armazenamento.
- **Chip de etapa** nos cartões: Importado / Transcrito / Cortado (derivado do estado salvo).
- **Aviso ao reprocessar**: se os cortes foram editados depois do processamento, "Processar de novo" abre "Manter minhas edições" (volta ao editor, estado intacto) ou "Reaplicar do zero" (reinicia os cortes e reprocessa). Detecção só compara os cortes (`S.segs`); edições de legenda não disparam o aviso.
- Cenário `nav_e_reprocessar` passou (nav, rodapé, assistente via nav, aviso, manter, reaplicar). `contraste` 0 falhas, `folhas` 40%/0 cortadas, `layout` 60 fps.
- Varredura de 10 cenários (assistente_etapas, offline, cortes, sincronia, ferramentas, guias, exportacao, arquivos, recuperacao, app_unico): nenhum acusou exceção, mas a checagem foi só por ausência de falha no filtro, não leitura de cada métrica.
- Ainda pendente na Fase 0: stepper no editor, ✕ com confirmação, `#/editor/aba`, transições, comparação de tokens. A navegação inferior existe só na tela de Projetos (no editor/assistente já há barra de ferramentas e rodapé próprios).

## Adendo 5 — As 6 dívidas resolvidas
1. **Fonte no modo dinâmico**: `dynS()` usa `S.font`, `S.f2` (estilos serifados) e `S.up`. Prova: `cores_fonte`.
2. **Flags explícitas** (`tcSet/acSet/fontSet/f2Set/lsSet/swSet/shSet/lhmSet`, com fallback para projetos antigos) no lugar da heurística `#ffd84d`. Prova: `ac_igual_ao_padrao` muda a legenda.
3. **Aviso Manter/Reaplicar** passa a considerar cortes **e** texto da legenda (`sig()` = `S.segs`, `S.cpo`, `S.tw`). Prova: `aviso_legenda`.
4. **`!important`: 19 → 4**, todos em `prefers-reduced-motion` (mantidos de propósito). Prova: comparação de estilos computados em 8 estados (390 e 1100 px × assistente, editor, folha, projetos): 0 diferenças reais.
5. **`#chg` removido**; "Trocar vídeo" (menu Mais) abre o seletor direto. Prova: `aviso_legenda`.
6. **Suíte completa por partes**: `tests/ci_por_partes.py` (um processo por cenário). Resultado: **OK, 117 limites em 33 cenários**.

**Auditoria `cores_fonte`** (cada controle × modo dinâmico/clássico, por diferença de pixels): 0 controles sem efeito. Consertados no dinâmico: cor do texto, opacidade (`op`, via sobrescrita temporária de `globalAlpha`), espaçamento (`ls`), contorno (`sw`), sombra (`sh`), entrelinha (`lhm`). "Palavras por tela" (`per`) não se aplica ao dinâmico e fica oculto nesse modo. Teste de fonte usa DejaVu (as fontes do app não vêm no zip e o sandbox não tem rede) — confirmar fontes reais no aparelho.

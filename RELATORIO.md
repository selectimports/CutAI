# CutAI — relatório da continuação

Medido no harness (Chromium headless, 390×844, CPU única). **Nada disto foi confirmado em iPhone ou fone Bluetooth reais.**

## O que mudou e as medidas (antes → depois)
| Fase | Mudança | Medida |
|---|---|---|
| 2.2 corte de fala | cortes decididos pelo sinal de áudio, 100 ms de respiro, mínimo 0,40 s | 6 cortes/3,26 s com 2 comendo fala → 4 cortes/2,17 s, 0 com fala dentro; borda mais próxima da fala 6 ms → 100 ms |
| 2.1 travada | guarda das emendas + queda para o caminho antigo + desbloqueio do reserva no toque | regra iOS simulada: parava em 2,95 s → chega ao fim, parada máx. 45 ms |
| 2.3 latência | leitura automática + calibração manual (bipe + clarão) por aparelho | só o encanamento foi testado |
| 3.1 um só tempo | régua/contador/clipes/forma de onda no tempo editado, cortes fechados | régua−contador 21 s → 0 s; vazios 2,55 s → 0 s |
| 3.2/3.3/3.4 | miniaturas com reserva, cortes pendentes em vermelho, rótulos sem fragmentos, blocos neutros | 0 fragmentos em 136 rótulos; 0 px amarelos sem seleção |
| 3.5 | coluna de ferramentas em botões reais | 5 botões, ≥ 44 px, rótulo 12 px |
| 3.6 | dividir/apagar/girar/espelhar/velocidade e legenda dividir/juntar/apagar | 1 Desfazer restaura; 50 passos de Desfazer ok |
| 4.1–4.3 | caixa fixa no bloco, tocar pausa, guias com encaixe de 6 px, vibração, giro em 45°, rótulo de % | encaixa a ≤ 1,4 px até 4 px; não encaixa a 8 px |
| 4.5 | erros de transcrição em português claro + Tentar de novo | 4 falhas simuladas, 0 jargão |
| 5.1/5.2 | folha em 40% da altura, "Concluir", degradê nas abas | folha 40%; 0 abas cortadas ao fim |
| 5.4/5.6 | ícone de renomear; contraste AA medido | 0 falhas em 4 telas (texto desabilitado isento) |
| 6.2 | barra de etapas: 6 nomes visíveis, sem `aria-pressed` solto (bug de `data-s`) | 0 abas cortadas, 1 etapa atual |
| 7.1 | Wake Lock + pausa/retoma ao ir para segundo plano; exportação real conferida | 3,91 s exportados × 4,0 s editados, áudio e vídeo |
| 7.3 | "Recuperamos seu projeto" após sessão que não fechou | ok |
| 5.3/5.5 | menu "Mais" com descrição por seção e Capa recolhida; rótulos de 12 px; filtros já usavam quadro real do vídeo | menu de 1035 → 630 px de altura; miniaturas de filtro com 78–110 cores (P&B 15) |
| 7.6 (parcial) | CSS e JS separados em `styles.css` e `app.js`; `index.html` de 315 KB → 36 KB | 26 cenários passam após a separação |
| 7.4 | `fonts/fonts.css` (acaba o 404), `tools/baixar-fontes.mjs`, `sw.js` offline | abre offline com CSS completo |

## O que não deu para resolver
- **5.1 prévia ≥ 70% da largura**: impossível com vídeo 9:16 em 390×844 (exigiria 273×485 px; com a folha a 40% sobram ~333 px de altura). Ficou em 57% (folha fechada) e 46% (folha aberta).
- **3.3** sensibilidade por trecho dos silêncios: só existe o slider de pausa mínima.
- **4.4** legenda centralizada/legível: medida só no estilo padrão (erro de centro ≤ 0,9 px); não reproduzi a "primeira palavra colada à esquerda" nos outros estilos.
- **4.5** correção dos erros de transcrição: só as mensagens de falha foram tratadas.
- **5.3** sem ícones por seção (só título + descrição + Capa recolhida).
- **6.1**: a tela de Resultado já mostra o vídeo final e os números; só fixei as ações na base (o vídeo de teste é preto, então não comparei imagem).
- **7.2** teste em iPhone/Android e pinça com 2 dedos; **7.5** desempenho (60 fps); **7.6** só a separação em dois arquivos foi feita; faltam módulos (player, timeline, legendas, exportação, assistente), os 26 `!important` e o CSS/JS morto.
- **7.4** `fonts/` ainda sem os woff2: rode `node tools/baixar-fontes.mjs --aplicar` com internet (não testei o script, sem rede aqui).
- Exportação "igual à prévia" (posição/tamanho) e sem quadros duplicados: só conferi duração, áudio e vídeo.

## Só dá para confirmar em aparelho real
Emendas sem travar no iPhone; latência com fone Bluetooth; miniaturas em vídeo HEVC do iPhone; exportação no Safari/Android; toque e pinça.

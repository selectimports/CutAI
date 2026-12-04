# Testes do CutAI

Rodar localmente: `bash tests/media/gerar.sh && pip install -r tests/requirements.txt && python -m playwright install chromium && python3 tests/harness.py --ci`

- `harness.py`: mede cortes, sincronia legenda×quadro, layout, fps, arquivos grandes e console (Chromium headless, 390 px e 1280 px).
- `limites.json`: limites que bloqueiam o CI. Apertar a cada fase.
- `linha-de-base.json`: valores do app original, antes de qualquer fase.

## Estado por fase
- Fase 1 (testes e linha de base): feita. Linha de base do app original em `linha-de-base.json`.
- Fase 2.1 (cortes sem travada): **quase**. No corte, o vídeo reserva (já tocando, com velocidade ajustada em malha fechada para chegar exatamente em `n.a`) vira o principal (`xfSwap`), sem seek no vídeo visível. Folga de 120 ms nas bordas e trecho mínimo de 250 ms aplicados. Medido (headless, 1 núcleo): quadros visíveis acima de 50 ms nas emendas de 8/8 (máx. 70,8 ms) para 0–1/8 (máx. 48–61 ms); 0 recuos ao caminho antigo em 4 rodadas; 9/9 bipes ouvidos pelo assistente; reserva chega ≤59 ms adiantado (dentro da folga). O áudio ainda vem do `<video>`: o motor com AudioBuffer/relógio mestre NÃO foi feito, então "nenhum quadro acima de 50 ms" ainda não é garantido.
- Fase 2.2 (sincronia): **tratada pelo caminho nativo, sem calibração do usuário**. O grafo WebAudio (que atrasava o som ~90 ms no headless) agora é descartado (`freshVideo()`) ao fim do processamento do assistente, ao fechar o assistente e ao fim da exportação, quando não há música. O editor passa a tocar com áudio nativo do `<video>`, sincronizado pelo navegador. O salto antigo (`JC`) não cria mais o grafo. Verificado: o vídeo ativo não tem fonte WebAudio (`audio_nativo`), exatamente um vídeo com som, pausa/retomada/segunda passada OK pelos dois caminhos. NÃO verificável aqui: o sincronismo nativo em si (o headless não expõe) e o caso com música/fade (o grafo volta e o atraso pode voltar). Legenda × quadro: mediana −34 ms.
- Fase 2.3 (Bluetooth): não feita.
- Fases 3 a 7: não iniciadas.

## Só em aparelho real
HEVC/MOV no iPhone, Bluetooth, MediaRecorder no Safari, pinça, memória e 4K.

## Cenários novos (fase de continuação)
- `cortes_fala`: cortes só em silêncio real. Usa `tests/media/original_real.mp4` se existir (vídeo do usuário, não versionado); senão `b_fala_pausas.mp4`. A transcrição é simulada a partir do áudio, com tempos imprecisos de propósito. Referência de silêncio própria (percentil 95), porque o `silencedetect` do ffmpeg usa pico de amostra.
- `emenda_ios` / `emenda_ios_sem_desbloqueio`: simulam a regra de autoplay do iOS (play/desmutar sem toque do usuário é recusado) com CPU 4x mais lenta. Simulação, não prova o aparelho real.
- `legenda_caixa`: seleção pelo toque e tamanho/posição da caixa durante a reprodução.
- Modo de teste: abrir com `?teste=1` registra `[cutai:emenda]` no console e expõe `window.__cutaiT`.
- `latencia`: calibração manual de latência (Fase 2.3) — só o encanamento; a percepção em Bluetooth real se confirma no aparelho.
- `tempo_unico`: régua = contador e clipes contíguos depois de remover silêncios (mede também os pixels do canvas da timeline).
- `blocos_miniaturas` / `miniaturas_reserva`: rótulos dos blocos de legenda só com palavras inteiras, blocos neutros (amarelo só no selecionado), miniaturas com imagem e quadro de reserva quando o seek das miniaturas falha.
- `ferramentas`: dividir, apagar, girar, espelhar e velocidade mantêm o tempo coerente e desfazem com um único Desfazer.
- `guias`, `erros_transcricao`, `exportacao` (exporta de verdade e confere com ffprobe), `offline` (service worker), `contraste` (WCAG AA por script), `folhas`, `assistente_etapas`, `recuperacao`, `coluna_ferramentas`, `legendas_ferramentas`.

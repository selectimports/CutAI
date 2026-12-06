# Testes do CutAI

Rodar localmente: `bash tests/media/gerar.sh && pip install -r tests/requirements.txt && python -m playwright install chromium && python3 tests/harness.py --ci`

- `harness.py`: mede cortes, sincronia legenda×quadro, layout, fps, arquivos grandes e console (Chromium headless, 390 px e 1280 px).
- `limites.json`: limites que bloqueiam o CI. Apertar a cada fase.
- `linha-de-base.json`: valores do app original, antes de qualquer fase.

## Como rodar tudo (recomendado)
`python3 tests/ci_por_partes.py` — um processo por cenário (cabe em shells com limite de tempo), junta os resultados e aplica `limites.json`. Saída: `tests/saida/ci_por_partes.json`.
Um cenário: `python3 tests/harness.py --only <nome>` (resultado em `tests/saida/ultima.json`). Cuidado: não rode dois ao mesmo tempo (porta 8765).

## Cenários da reforma (app único, legendas, timeline, qualidade, acessibilidade)
`app_unico` (a–f), `rota_projetos`, `nav_e_reprocessar`, `transicoes`, `consistencia_visual`, `alinhamento`, `timeline_pro`, `cores_fonte`, `legenda_cor_dinamica`, `legenda_matriz`, `legenda_escopo`, `legenda_barra`, `legenda_final`, `qualidade`, `abas_editor`, `acessibilidade`, `aviso_legenda`.
Ganchos de teste (`?teste=1` → `window.__cutaiT`): `mode`, `dyn`, `col`, `cs`, `sel`, `qset`, `rk`, `big`, `undo`, `pxs`, `tlGeo`, `snapPx`, `ph`, `mut`, `mutTx`.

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

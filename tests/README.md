# Testes do CutAI

Rodar localmente: `bash tests/media/gerar.sh && pip install -r tests/requirements.txt && python -m playwright install chromium && python3 tests/harness.py --ci`

- `harness.py`: mede cortes, sincronia legenda×quadro, layout, fps, arquivos grandes e console (Chromium headless, 390 px e 1280 px).
- `limites.json`: limites que bloqueiam o CI. Apertar a cada fase.
- `linha-de-base.json`: valores do app original, antes de qualquer fase.

## Estado por fase
- Fase 1 (testes e linha de base): feita. Lacunas: áudio×quadro não medido no headless; caixa da legenda tem 1 amostra.
- Fase 2 (cortes e sincronia): NÃO concluída. Linha de base: 8 de 8 cortes com quadro visível acima de 50 ms (máx. 70,8 ms). Aquecer o vídeo reserva 120 ms antes do corte não melhorou (74,3 ms), então foi revertido. Exige o motor novo (AudioContext + dois vídeos).
- Fases 3 a 7: não iniciadas.

## Só em aparelho real
HEVC/MOV no iPhone, Bluetooth, MediaRecorder no Safari, pinça, memória e 4K.

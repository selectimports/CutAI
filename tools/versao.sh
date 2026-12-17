#!/usr/bin/env bash
# Atualiza a versão do cache do service worker (sw.js) a cada deploy.
# Uso: bash tools/versao.sh   (rode antes de publicar)
set -euo pipefail
cd "$(dirname "$0")/.."
V="cutai-$(date +%Y%m%d%H%M)"
sed -i -E "s/^var V = \"[^\"]*\";/var V = \"$V\";/" sw.js
grep -n '^var V' sw.js

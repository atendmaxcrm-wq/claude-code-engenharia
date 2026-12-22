#!/bin/bash
# novo.sh <pasta>: começa um filme a partir do exemplo completo (que já roda) para trocar marca, textos, cenas e música
set -e; S="$(cd "$(dirname "$0")" && pwd)"; D="$1"; [ -n "$D" ] || { echo "uso: novo.sh <pasta>"; exit 1; }; [ -e "$D/tempos.js" ] && { echo "$D já tem um filme"; exit 1; }
mkdir -p "$D/assets/fontes" "$D/assets/ui" "$D/musica" "$D/out"; cp -r "$S/motor" "$D/"; cp "$S"/exemplo/* "$D/"; cp "$S"/fontes/* "$D/assets/fontes/"; cd "$D"; . motor/amb.sh; "$PY_SOM" motor/sfx.py
echo "pronto: $D. Próximo passo: pôr a música em musica/ e rodar motor/musica.py"

#!/bin/bash
# Deixa a pasta pronta para rodar: fontes (a skill não carrega binários; o instalar.sh baixa em ~/.video-motion/fonts) e pastas de saída.
cd "$(dirname "$0")"
VM="${VIDEO_MOTION_HOME:-$HOME/.video-motion}"
mkdir -p assets out/rev out/seg
for f in Montserrat.ttf Anton.ttf; do
  [ -s "assets/$f" ] && continue
  [ -s "$VM/fonts/$f" ] || { echo "falta $VM/fonts/$f: rode o instalar.sh da skill"; exit 1; }
  cp "$VM/fonts/$f" "assets/$f"
done
echo "pronto: assets/ com as fontes; confira a carga com python3 teste/erros.py"

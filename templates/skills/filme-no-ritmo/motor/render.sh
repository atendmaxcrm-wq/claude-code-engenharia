#!/bin/bash
# render.sh <16x9|9x16>: render final em trechos de 150 quadros, UM por vez, com teto. Retoma de onde parou. Junta com out/som.wav.
# Pausa sozinho se a carga da máquina passar de 6x os núcleos e volta abaixo de 4x. Parar: touch out/PARAR && systemctl stop filme-render
set -e; cd "$(dirname "$0")/.."; . motor/amb.sh; f=$1; mkdir -p out/tr; rm -f out/PARAR; N=$(nproc); ALTO=${ALTO:-$((N*6))}; BAIXO=$((ALTO*2/3)); export UNIDADE=filme-render
fps=$(grep -o '"fps":[0-9]*' tempos.js | cut -d: -f2); dur=$("$PY_SOM" motor/som.py --duracao); q=$("$PY_SOM" -c "import math;print(math.ceil($dur*$fps/150))")
[ -s musica.js ] && [ -s out/som.wav ] || { echo "rode antes: motor/som.sh"; exit 1; }
carga() { cut -d. -f1 /proc/loadavg; }
for i in $(seq 0 $((q-1))); do o=out/tr/$f-$(printf %03d $i).mp4; [ -s "$o" ] && continue
  while [ "$(carga)" -ge "$ALTO" ]; do [ -e out/PARAR ] && exit 0; sleep 10; done; [ -e out/PARAR ] && exit 0
  motor/cap.sh "$PY_WEB" motor/captura.py trecho "$f" $((i*150)) $((i*150+150)) "$o" & w=$!; g=0
  while kill -0 $w 2>/dev/null; do l=$(carga); if [ $g = 0 ] && [ "$l" -gt "$ALTO" ]; then systemctl freeze $UNIDADE 2>/dev/null && g=1 && echo "$(date +%T) pausado, carga $l"; elif [ $g = 1 ] && [ "$l" -lt "$BAIXO" ]; then systemctl thaw $UNIDADE; g=0; echo "$(date +%T) voltou"; fi; sleep 3; done
  [ -s "$o" ] || { echo "falhou: $o"; exit 1; }; echo "$(date +%T) $((i+1))/$q carga $(carga)"
done
for i in $(seq 0 $((q-1))); do echo "file tr/$f-$(printf %03d $i).mp4"; done > out/l-$f.txt
# os quadros vêm de JPEG (matriz 601); sem converter e etiquetar 709 a cor da marca muda no player
UNIDADE=filme-junta Q=100 motor/cap.sh "$FF" -nostdin -v error -y -f concat -safe 0 -i "$PWD/out/l-$f.txt" -i "$PWD/out/som.wav" -map 0:v -map 1:a -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709" -c:v libx264 -preset fast -crf 17 -threads 2 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -t "$dur" -movflags +faststart "$PWD/out/filme-$f.mp4"
ls -la "out/filme-$f.mp4"

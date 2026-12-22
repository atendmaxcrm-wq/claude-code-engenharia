#!/bin/bash
# previa.sh [16x9|9x16]: filme inteiro pequeno (640x360, 30 qps) com som, em poucos minutos. É o que se mostra para aprovar ritmo e música.
set -e; cd "$(dirname "$0")/.."; . motor/amb.sh; f=${1:-16x9}; mkdir -p out/previa; dur=$("$PY_SOM" motor/som.py --duracao); n=$("$PY_SOM" -c "import math;print(math.ceil($dur*30))"); [ $f = 16x9 ] && K=.33334 || K=.33334
K=$K SUB=3 QPS=30 motor/cap.sh "$PY_WEB" motor/captura.py trecho $f 0 $n out/previa/$f.mp4
"$FF" -nostdin -v error -y -i out/previa/$f.mp4 -i out/som.wav -map 0:v -map 1:a -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709" -c:v libx264 -preset veryfast -crf 19 -threads 2 -c:a aac -b:a 192k -t "$dur" -movflags +faststart out/previa-$f.mp4; ls -la out/previa-$f.mp4

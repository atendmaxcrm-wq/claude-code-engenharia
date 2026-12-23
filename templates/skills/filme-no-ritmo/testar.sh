#!/bin/bash
# testar.sh: prova que a skill funciona NESTA máquina (cerca de 1 minuto): efeitos, música de teste, mapa, mixagem, quadros e um trecho de vídeo
set -e; S="$(cd "$(dirname "$0")" && pwd)"; D="$(mktemp -d)/filme"; "$S/novo.sh" "$D" >/dev/null; cd "$D"; . motor/amb.sh
"$PY_SOM" motor/demo_musica.py; "$PY_SOM" motor/musica.py musica/demo.wav | sed -n 1,2p; motor/som.sh | tail -1; "$PY_SOM" motor/medir.py leitura | tail -1
motor/cap.sh "$PY_WEB" motor/captura.py folha 1 96 8 out/folha-16x9.jpg 6; motor/cap.sh "$PY_WEB" motor/captura.py folha 1 96 8 out/folha-9x16.jpg 9x16 12
K=.33334 SUB=2 QPS=30 motor/cap.sh "$PY_WEB" motor/captura.py trecho 16x9 480 570 out/trecho.mp4
[ -s out/trecho.mp4 ] && [ -s out/folha-9x16.jpg ] && echo "TUDO CERTO. Olhe: $D/out/folha-16x9.jpg e $D/out/folha-9x16.jpg"

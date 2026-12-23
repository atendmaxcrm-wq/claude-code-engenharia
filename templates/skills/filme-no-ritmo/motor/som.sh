#!/bin/bash
# som.sh: monta a trilha (montagem.py), mixa em out/som.wav e escreve musica.js, que a imagem lê
cd "$(dirname "$0")/.."; . motor/amb.sh; mkdir -p out; [ -d assets/fx ] || "$PY_SOM" motor/sfx.py; exec nice -n 15 "$PY_SOM" motor/som.py

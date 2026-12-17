#!/bin/bash
# Render completo do episódio em prioridade mínima (2 processos). Progresso em out/render.log; ~2 min de render por minuto de vídeo.
# Em horário de atendimento, avise antes de rodar. Durante o render, não mexer em tempo de cena nem de som.
cd "$(dirname "$0")"
mkdir -p out/seg && rm -f out/seg/*.mp4
WORKERS=${WORKERS:-2} nice -n 19 ionice -c3 python3 captura.py tudo "${1:-out/episodio.mp4}" > out/render-saida.log 2>&1

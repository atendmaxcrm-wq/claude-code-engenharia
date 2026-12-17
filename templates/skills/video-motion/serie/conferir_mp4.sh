#!/bin/bash
# Confere o ARQUIVO FINAL do episódio: duração, resolução, volume (alvo -14 LUFS) e folhas de quadros tirados do próprio MP4.
#   bash conferir_mp4.sh out/episodio.mp4 [passo-em-segundos=2.8]   -> out/rev/final/f0.jpg, f1.jpg... (6 colunas, 66 quadros por folha)
# Olhar as folhas do começo ao fim: é a última conferência antes de entregar.
set -e
V="$1"; P="${2:-2.8}"; [ -f "$V" ] || { echo "uso: bash conferir_mp4.sh <video.mp4> [passo]"; exit 1; }
D="$(dirname "$V")/rev/final"; mkdir -p "$D"; rm -f "$D"/f*.jpg
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact "$V"
ffmpeg -hide_banner -i "$V" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | tail -1
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
N=$(python3 -c "import math; print(math.ceil(float('$DUR') / float('$P') / 66))"); T=$(python3 -c "print(66 * float('$P'))")
for k in $(seq 0 $((N - 1))); do
  S=$(python3 -c "print($k * $T + 1)")
  nice ffmpeg -hide_banner -loglevel error -y -ss "$S" -t "$T" -i "$V" -vf "fps=1/$P,scale=320:-1,tile=6x11:padding=3:color=white" -frames:v 1 -q:v 3 "$D/f$k.jpg"; echo "$D/f$k.jpg"
done

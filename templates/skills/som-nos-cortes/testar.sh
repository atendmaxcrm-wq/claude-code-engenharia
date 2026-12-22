#!/bin/bash
# testar.sh: vídeo de teste com acontecimentos em tempo conhecido; confere se a skill achou todos e se o som caiu no lugar (cerca de 20 s)
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; export FF; cd "$(mktemp -d)"; "$PY_SOM" - <<'P'
import os, subprocess, numpy as np
from PIL import Image, ImageDraw
W, H, F = 640, 360, 30; r = np.random.default_rng(1)
def cena(c, k): im = Image.new("RGB", (W * 2, H), c); d = ImageDraw.Draw(im); [d.rectangle([x, y, x + 60 + 9 * k, y + 40], fill=tuple(int(v) for v in r.integers(40, 250, 3))) for x, y in r.integers(0, [W * 2 - 90, H - 60], (22, 2))]; return im
A = [cena((18, 24, 60), 1), cena((230, 232, 240), 2), cena((30, 90, 70), 3), cena((250, 250, 252), 4)]; p = subprocess.Popen([os.environ["FF"], "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(F), "-i", "-", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "12", "v.mp4"], stdin=subprocess.PIPE)
# corte em 2,0 | passagem para o lado de 4,0 a 4,6 | detalhes em 6,0 e 7,0 | corte forte em 9,0
for i in range(F * 12):
    t = i / F; c = 0 if t < 2 else 1 if t < 5 else 1 if t < 9 else 3; q = np.clip((t - 4) / .6, 0, 1); q = q * q * (3 - 2 * q); x = int(q * W) if c == 1 else 0; im = A[c].crop((x, 0, x + W, H)); d = ImageDraw.Draw(im); t >= 6 and c == 1 and d.ellipse([90, 60, 150, 120], fill=(240, 60, 80)); t >= 7 and c == 1 and d.rectangle([470, 220, 540, 270], fill=(20, 160, 90)); p.stdin.write(im.tobytes())
p.stdin.close(); p.wait()
P
"$PY_SOM" "$S/sonorizar.py" achar v.mp4 | tail -12; "$PY_SOM" "$S/sonorizar.py" montar v.mp4; "$PY_SOM" "$S/sonorizar.py" conferir v.mp4; "$PY_SOM" - <<'P'
import json; E = json.load(open("som/eventos.json"))["eventos"]; certo = [(2, "corte"), (4.3, "passagem"), (6, "detalhe"), (7, "detalhe"), (9, "corte")]
for t, k in certo: assert any(abs(e["t"] - t) < .15 and k in (e["tipo"], e.get("era")) for e in E), ("não achou", t, k)
assert len(E) == len(certo), ("achou coisa a mais", [(e["t"], e["tipo"]) for e in E]); print("TESTE OK")
P

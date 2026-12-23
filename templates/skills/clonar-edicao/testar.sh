#!/bin/bash
# testar.sh: referência com cortes e zooms conhecidos + brutos inventados; confere corte no mesmo quadro e zoom medido (cerca de 40 s)
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; export FF; cd "$(mktemp -d)"; mkdir brutos; "$PY_SOM" - <<'P'
import os, subprocess, numpy as np, cv2
FF = os.environ["FF"]; W, H, F = 640, 360, 30
def cena(s): r = np.random.default_rng(s); im = np.full((900, 1600, 3), r.integers(20, 200, 3), np.uint8); [cv2.rectangle(im, tuple(map(int, p)), tuple(map(int, p + r.integers(20, 160, 2))), tuple(map(int, r.integers(0, 255, 3))), -1) for p in r.integers(0, [1500, 850], (150, 2))]; return cv2.GaussianBlur(im, (0, 0), .8)
def grava(n, L): p = subprocess.Popen([FF, "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(F), "-i", "-", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", n], stdin=subprocess.PIPE); [p.stdin.write(q.tobytes()) for q in L]; p.stdin.close(); p.wait()
def plano(im, n, z, dx=0): return [cv2.warpAffine(im, np.float32([[k, 0, W / 2 - k * (800 + dx * i / n * W / k)], [0, k, H / 2 - k * 450]]), (W, H), flags=cv2.INTER_LINEAR) for i in range(n) for k in [.6 * z ** (i / (n - 1))]]
grava("ref.mp4", sum([plano(cena(10 + i), n, z) for i, (n, z) in enumerate([(37, 1.), (22, 1.12), (51, 1.), (14, 1.), (44, .9), (30, 1.06)])], []))
for i in range(4): grava(f"brutos/g{i}.mp4", plano(cena(50 + i), 170, 1.02, .05 * (i - 1)))
P
"$PY_SOM" "$S/clonar.py" medir ref.mp4; "$PY_SOM" "$S/clonar.py" escolher brutos | tail -7; "$S/motor/cap.sh" "$PY_SOM" "$S/clonar.py" montar --previa; "$PY_SOM" "$S/clonar.py" conferir; "$PY_SOM" - <<'P'
import json; R = json.load(open("clone/receita.json"))["planos"]; assert [p["dura"] for p in R] == [37, 22, 51, 14, 44, 30], [p["dura"] for p in R]
for p, z in zip(R, [1, 1.12, 1, 1, .9, 1.06]): assert abs(p["zoom"] - z) < .025, (p["n"], p["zoom"], z)
N = json.load(open("clone/resultado.json"))["planos"]; assert [p["dura"] for p in N] == [37, 22, 51, 14, 44, 30], [p["dura"] for p in N]; assert all(abs(a["zoom"] - b["zoom"]) < .04 for a, b in zip(R, N)), [(a["zoom"], b["zoom"]) for a, b in zip(R, N)]; print("TESTE OK: cortes no mesmo quadro e zoom igual ao da referência")
P

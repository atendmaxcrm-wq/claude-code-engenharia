#!/usr/bin/env python3
"""medir.py leitura                       quanto tempo cada frase de tempos.js fica na tela, contra o mínimo para ler
medir.py casamento video.mp4 [audio.wav]  quanto a imagem obedece à música (0 a 1)
Referência aprovada em filme real: leitura >= 0,5 s + 0,18 s por palavra em TODA frase; casamento de energia >= 0,55 e batida a batida >= 0,25."""
import json, subprocess, sys, numpy as np
if sys.argv[1] == "leitura":
    T = json.loads(open("tempos.js").read().split("window.T =", 1)[1].strip().rstrip(";")); A = np.array(T["ancoras"]); s = lambda b: np.interp(b, A[:, 0], A[:, 1]) * 60 / T["bpm"]; ruim = 0
    for frase, entra, sai in T["frases"]:              # [texto, batida em que metade já apareceu, batida em que começa a sair]
        n = len([p for p in frase.split() if any(c.isalnum() for c in p)]); tem, pede = s(sai) - s(entra), .5 + .18 * n; ruim += tem < pede - .02; print(f"{'FALTA' if tem < pede - .02 else 'ok   '} {tem:5.2f} s  (mínimo {pede:.2f})  {frase}")
    print(f"\n{ruim} frase(s) curta(s) demais. Conserto: abrir o vão em 'ancoras' (b quase parado, u andando), nunca desacelerar o movimento." if ruim else "\ntodas dão para ler"); sys.exit(1 if ruim else 0)
from scipy.signal import butter, sosfilt
v = sys.argv[2]; a = sys.argv[3] if len(sys.argv) > 3 else v; SR, F = 48000, 30; rod = lambda c: subprocess.run(["ffmpeg", "-nostdin", "-v", "error"] + c, capture_output=True).stdout
x = np.frombuffer(rod(["-i", a, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32); V = np.frombuffer(rod(["-i", v, "-an", "-vf", f"fps={F},scale=96:96,format=gray", "-f", "rawvideo", "-"]), np.uint8).reshape(-1, 96, 96).astype(float)
mv = np.r_[0, np.abs(np.diff(V, axis=0)).mean((1, 2))]; H = SR // F; n = min(len(mv), len(x) // H); mv = np.log1p(mv[:n] * 4); en = np.sqrt((x[:n * H].reshape(n, H) ** 2).mean(1)); on = np.zeros(n)
for f, t in ((130, "lowpass"), ([900, 4000], "bandpass")): e = np.abs(sosfilt(butter(2, f, t, fs=SR, output="sos"), x))[:n * H].reshape(n, H).mean(1); d = np.r_[0, np.maximum(0, np.diff(e))]; on += np.minimum(1, d / (np.quantile(d, .985) + 1e-9))
sm = lambda q, k: np.convolve(q, np.ones(k) / k, "same"); c = lambda p, q: float(np.corrcoef(p, q)[0, 1])
partes = [(0, n)] if n < 20 * F else [(i * n // 4, (i + 1) * n // 4) for i in range(4)] + [(0, n)]
for i, j in partes: print(f"{i / F:5.1f} a {j / F:5.1f} s   energia {c(sm(mv, F)[i:j], sm(en, F)[i:j]):5.2f}   batida a batida {max(c((mv - sm(mv, 15))[i:j], np.roll(on - sm(on, 15), k)[i:j]) for k in (0, 1, 2)):5.2f}" + ("   <- filme todo" if (i, j) == (0, n) else ""))

#!/usr/bin/env python3
"""demo_musica.py [saida.wav]: batida sintetizada a 160 BPM só para TESTAR a máquina e o casamento de imagem e som. Nunca entregar vídeo com ela."""
import os, sys, wave, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; u = 60 / 160; K = 340; r = np.random.default_rng(5); y = np.zeros(int((K + 4) * u * SR)); saida = sys.argv[1] if len(sys.argv) > 1 else "musica/demo.wav"; os.makedirs(os.path.dirname(saida) or ".", exist_ok=True)
f = lambda x, t, c: sosfilt(butter(2, c, t, fs=SR, output="sos"), x)
def put(q, s, g): p = int(q * u * SR); y[p:p + len(s)] += s[:len(y) - p] * g
T = lambda d: np.arange(int(d * SR)) / SR
bumbo = np.sin(2 * np.pi * np.cumsum(48 + 130 * np.exp(-T(.35) / .03)) / SR) * np.exp(-T(.35) / .13); palma = f(r.standard_normal(int(.18 * SR)), "bandpass", [900, 4200]) * np.exp(-T(.18) / .045); chim = f(r.standard_normal(int(.05 * SR)), "highpass", 7000) * np.exp(-T(.05) / .012)
baixo = lambda h: np.tanh(3 * np.sin(2 * np.pi * h * T(.7))) * np.exp(-T(.7) / .3); toque = lambda h: (np.sin(2 * np.pi * h * T(.5)) + .4 * np.sin(4 * np.pi * h * T(.5))) * np.exp(-T(.5) / .16)
peso = lambda q: 0 if q < 32 or 160 <= q < 240 else 1 if q < 64 or 96 <= q < 104 else 2; NOTAS = [220, 261.6, 329.6, 293.7, 220, 392, 329.6, 261.6]; RAIZ = [55, 55, 43.65, 49]
for q in range(K):
    p, c = peso(q), q % 8; put(q, toque(NOTAS[c] * (2 if 224 <= q < 240 else 1)), .12 if p < 2 else .07)
    if p: put(q, chim, .10); put(q + .5, chim, .07); c in (0, 3) and put(q + (.25 if c == 3 else 0), bumbo, .5 * p); c in (2, 6) and put(q, palma, .28 * p)
    if p == 2 and c in (0, 3, 5): put(q, baixo(RAIZ[q // 8 % 4]), .32)
y = np.tanh(y * 1.2); y = y / np.abs(y).max() * .9; w = wave.open(saida, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes()); w.close(); print(saida, "%.0f s" % (len(y) / SR))

#!/usr/bin/env python3
"""musica.py faixa.mp3 [bpm_min bpm_max]: o mapa da música, que se faz ANTES de desenhar qualquer cena.
Mostra BPM, fase exata do 1o tempo e, a cada 8 tempos, volume, grave, médio e agudo, e marca onde a faixa muda de peso.
BPM sai na régua rápida (140 a 180); faixa sentida em meio-tempo (77) aparece como 154."""
import json, subprocess, sys, numpy as np
from scipy.signal import butter, sosfilt
SR = 48000                                             # 48 amostras = 1 ms exato. Com 44100, "44 por ms" escorrega 95 ms em 70 s
x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32); dur = len(x) / SR
b0, b1 = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (120., 180.)
banda = lambda c, t: sosfilt(butter(2, c, t, fs=SR, output="sos"), x)
def ataque(y): e = np.abs(y[:len(y) // 48 * 48]).reshape(-1, 48).mean(1); d = np.r_[np.zeros(3), np.maximum(0, e[3:] - e[:-3])]; return np.minimum(d, np.quantile(d, .9993)) / (np.quantile(d, .9993) + 1e-9)
A = {"agudo": ataque(banda(5000, "highpass")), "medio": ataque(banda([900, 3500], "bandpass")), "grave": ataque(banda(130, "lowpass"))}; d = A["agudo"] + A["medio"] + .6 * A["grave"]; d = np.convolve(d, np.ones(5) / 5, "same")
def forca(T, passo): i = np.arange(0, len(d) - T, T); n = len(i); f = np.arange(0, T, passo); ix = (f[:, None] + i[None, :]).round().astype(int); v = d[np.minimum(ix, len(d) - 1)].mean(1); return v.max(), f[v.argmax()]
r = sorted(((forca(60000 / b, 6)[0], b) for b in np.arange(b0, b1, .25)), reverse=True)[:1]; bpm = r[0][1]
r = max((forca(60000 / b, 2)[0], b) for b in np.arange(bpm - .3, bpm + .3, .01)); bpm = round(r[1], 2); bpm = round(bpm) if abs(bpm - round(bpm)) < .06 else bpm; T = 60000 / bpm; fase = (forca(T, 1)[1] - 2) % T
u = T / 1000; k = int((dur - fase / 1000) / u)
S = lambda a, z, l, h: (lambda X, F: 10 * np.log10((np.abs(X[(F >= l) & (F < h)]) ** 2).sum() / max(1, len(X)) + 1e-9))(np.fft.rfft(x[int(a * SR):int(z * SR)]), np.fft.rfftfreq(int(z * SR) - int(a * SR), 1 / SR))
P = lambda q: 20 * np.log10(np.sqrt((x[int((fase / 1000 + q * u) * SR):int((fase / 1000 + (q + 8) * u) * SR)] ** 2).mean()) + 1e-6)
# onde começa o compasso de 8: o primeiro som da faixa quase sempre é o 1o tempo; as viradas de peso confirmam (ou desmentem)
nv = lambda y: np.array([np.sqrt((y[int((fase / 1000 + q * u) * SR):int((fase / 1000 + (q + 1) * u) * SR)] ** 2).mean()) for q in range(k)]); db = lambda v: 20 * np.log10(v + 1e-3); e1, e2 = nv(x), nv(banda(130, "lowpass"))
def salto(q): curto = db(e2[q:q + 2].mean()) - db(e2[q - 2:q].mean()) + db(e1[q:q + 2].mean()) - db(e1[q - 2:q].mean()); longo = db(e1[q:q + 8].mean()) - db(e1[q - 8:q].mean()); return max(0, curto) * max(0, longo)
v = {q: salto(q) for q in range(8, k - 8)}; topo = sorted(v, key=lambda q: -v[q])[:6]; votos = np.array([sum(v[q] for q in topo if q % 8 == o) for o in range(8)]); votos = votos / (votos.sum() or 1)
som0 = int(np.argmax(np.abs(x) > np.abs(x).max() * .03)) / SR; o0 = int(round((som0 * 1000 - fase) / T)) % 8; perto = abs((som0 * 1000 - fase) / T - round((som0 * 1000 - fase) / T)) < .2; votos[o0] += .75 if perto else .2; o = int(np.argmax(votos)); fase = fase + o * T
outra = [w for w in np.argsort(votos)[::-1] if w != o and votos[w] > .3 * votos[o]]
while fase - 8 * T >= -20: fase -= 8 * T
k = int((dur - fase / 1000) / u)
if outra: print("atenção: o compasso também pode começar em", " ou ".join(f"{(fase + ((w - o) % 8) * T) / 1000:.3f} s" for w in outra), "(confira se o maior PESO ENTRA cai onde o drop bate)")
print(f"BPM {bpm}  (tempo u = {u:.4f} s)   FASE {max(0, fase) / 1000:.3f} s   duração {dur:.1f} s = {k} tempos"); ant = None; sec = []
print("tempo   seg    volume  grave médio agudo")
for q in range(0, k - 7, 8):
    a, z = max(0, fase / 1000 + q * u), fase / 1000 + (q + 8) * u; v = P(q) if a > 0 or q == 0 else -60; g = S(a, z, 30, 130); marca = "" if ant is None else "  <<< PESO ENTRA" if v - ant[0] > 3.5 or g - ant[1] > 9 else "  <<< peso sai" if ant[0] - v > 3.5 or ant[1] - g > 9 else ""
    print(f"{q:4d}  {a:6.2f}  {v:6.1f}   {g:4.0f}  {S(a, z, 300, 2500):4.0f}  {S(a, z, 4000, 10000):4.0f}{marca}"); ant = (v, g); sec.append([q, round(v, 1), round(g)])
json.dump({"bpm": bpm, "fase": round(max(0, fase) / 1000, 4), "secoes": sec}, open("mapa.json", "w"), default=float); print("gravado mapa.json")

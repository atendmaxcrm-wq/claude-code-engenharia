#!/usr/bin/env python3
"""remix.py: transforma uma música, fala ou som solto em remix para vídeo ("edit audio").
  remix.py ouvir faixa.mp3                                   BPM, tom, compasso, onde está o refrão
  remix.py fazer faixa.mp3 --estilo trap [--refrao 48.2] [--comeco 12.0] [--dur 60] [--tom auto] [--voz voz.wav] [--saida remix.wav]
Estilos: trap, dubstep, phonk, house, lofi. --refrao e --comeco em segundos da faixa original (o programa sugere; o ouvido decide).
--bateria pasta: sons gravados no lugar dos sintetizados (bumbo*.wav, caixa*, palma*, chimbal*, aberto*). É o que mais melhora o resultado.
--voz: só a voz, já separada (demucs, UVR). Sem ela, o programa tira o grave e a bateria originais como dá.
Junto sai remix.json com o mapa (BPM, tempos u e seções) para a /filme-no-ritmo."""
import json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, resample
from scipy.ndimage import median_filter
SR = 44100; FF = os.environ.get("FF", "ffmpeg"); arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p; rod = lambda c, **k: subprocess.run(c, capture_output=True, **k); NOTA = "C C# D D# E F F# G G# A A# B".split(); rg = np.random.default_rng(12)
def ler(f, filtro=None): return np.frombuffer(rod([FF, "-nostdin", "-v", "error", "-i", f] + (["-af", filtro] if filtro else []) + ["-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]).stdout, np.float32).reshape(-1, 2).copy()
def filt(x, t, f, o=2, zero=False): return (sosfiltfilt if zero else sosfilt)(butter(o, f, t, fs=SR, output="sos"), x, axis=0).astype(np.float32)
def grava(x, f): w = wave.open(f, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
# ---------------------------------------------------------------- ouvir
def compasso(x):
    m = x.mean(1); M = int(len(m) / SR * 1000); ix = np.round(np.arange(M + 1) * SR / 1000).astype(int)
    def at(c, t): e = np.abs(filt(m[:, None], t, c)[:, 0]); s = np.r_[0, np.cumsum(e, dtype=np.float64)]; e = np.diff(s[np.minimum(ix, len(e))]) / 44.1; d = np.r_[np.zeros(4), np.maximum(0, e[4:] - e[:-4])]; q = np.quantile(d, .999) + 1e-9; return np.minimum(d, q) / q
    g = at(130, "lowpass"); d = np.convolve(at([900, 4000], "bandpass") + at(5000, "highpass") + .7 * g, np.ones(7) / 7, "same")
    def forca(T, p): i = np.arange(0, len(d) - T, T); f = np.arange(0, T, p); v = d[np.minimum((f[:, None] + i[None]).round().astype(int), len(d) - 1)].mean(1); return v.max(), f[v.argmax()]
    b = max((forca(60000 / b, 6)[0], b) for b in np.arange(110, 182, .25))[1]; b = max((forca(60000 / q, 2)[0], q) for q in np.arange(b - .3, b + .3, .01))[1]; b = round(b) if abs(b - round(b)) < .06 else round(b, 2); T = 60000 / b; fa = (forca(T, 1)[1] - 2) % T; n = int((M - fa) / T); niv = np.array([np.sqrt((m[int((fa + q * T) / 1000 * SR):int((fa + (q + 1) * T) / 1000 * SR)] ** 2).mean()) for q in range(n)]); gr = np.array([g[int(fa + q * T - 20):int(fa + q * T + 60)].max(initial=0) for q in range(n)])
    db = 20 * np.log10(niv + 1e-3); sal = {q: max(0, db[q:q + 2].mean() - db[q - 2:q].mean()) * max(0, db[q:q + 8].mean() - db[q - 8:q].mean()) for q in range(8, n - 8)}; top = sorted(sal, key=lambda q: -sal[q])[:6]; v = np.array([sum(sal[q] for q in top if q % 8 == o) for o in range(8)]); v = v / (v.sum() or 1) + .25 * np.array([gr[o::8].mean() for o in range(8)]); s0 = np.argmax(np.abs(m) > np.abs(m).max() * .03) / SR * 1000; o0 = int(round((s0 - fa) / T)) % 8; v[o0] += .75 if abs((s0 - fa) / T - round((s0 - fa) / T)) < .2 else .2; o = int(np.argmax(v)); fa += o * T
    while fa - 8 * T >= -20: fa -= 8 * T
    return b, max(0, fa) / 1000
def croma(x):
    m = filt(x, "bandpass", [70, 2200]).mean(1); n = 8192; Q = np.lib.stride_tricks.sliding_window_view(m, n)[::4096] * np.hanning(n) if len(m) > n else np.zeros((1, n)); S = np.abs(np.fft.rfft(Q, axis=1)); F = np.fft.rfftfreq(n, 1 / SR); ok = (F > 70) & (F < 2200); p = np.round(12 * np.log2(F[ok] / 261.63)).astype(int) % 12; return np.stack([S[:, ok][:, p == k].sum(1) for k in range(12)], 1)
MA, ME = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]), np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
def tom_(C): c = C.sum(0); return max((np.corrcoef(np.roll(p, k), c)[0, 1], k, m) for k in range(12) for p, m in ((MA, "maior"), (ME, "menor")))[1:]
def ouvir(f, fala=True):
    x = ler(f); b, fa = compasso(x); u = 60 / b; k, modo = tom_(croma(x)); n = int((len(x) / SR - fa) / (8 * u)); C = [x[int((fa + i * 8 * u) * SR):int((fa + (i + 1) * 8 * u) * SR)] for i in range(n)]; V = np.array([20 * np.log10(np.sqrt((c ** 2).mean()) + 1e-5) for c in C]); mi = np.array([20 * np.log10(np.sqrt((filt(c, "bandpass", [300, 3400]).mean(1) ** 2).mean()) + 1e-5) for c in C]); G = np.array([c.sum(0) / (np.linalg.norm(c.sum(0)) + 1e-9) for c in map(croma, C)]); R = G @ G.T; rep = np.array([np.sort(np.delete(R[i], i))[-3:].mean() if n > 4 else 0 for i in range(n)])
    s = [(mi[i:i + 4].mean() + V[i:i + 4].mean()) / 2 + 9 * rep[i:i + 4].mean() for i in range(max(1, n - 3))]; h = int(np.argmax(s)); cands = [i for i in range(0, max(1, h - 3)) if V[i:i + 4].mean() < V[h:h + 4].mean() - .5] or [0]; c0 = max(cands, key=lambda i: mi[i:i + 4].mean() - .15 * abs(h - 6 - i)); r = dict(bpm=b, fase=round(fa, 4), tom=NOTA[k], modo=modo, tonica=k, refrao=round(fa + h * 8 * u, 2), comeco=round(fa + c0 * 8 * u, 2), dur=round(len(x) / SR, 1))
    if fala: print(f"BPM {b} | fase {fa:.3f} s | tom {NOTA[k]} {modo} | refrão sugerido em {r['refrao']} s | começo sugerido em {r['comeco']} s | {r['dur']} s\ncompasso (8 tempos): segundo, volume, médio"); print("  ".join(f"{fa + i * 8 * u:.0f}s:{V[i]:.0f}/{mi[i]:.0f}{'*' if h <= i < h + 4 else ''}" for i in range(n)))
    return x, r
# ---------------------------------------------------------------- sons
t = lambda d: np.arange(int(d * SR)) / SR
def est(m, l=0.):
    m = m.mean(1) if m.ndim == 2 else m; return np.stack([m * np.sqrt((1 - l) / 2), m * np.sqrt((1 + l) / 2)], 1).astype(np.float32) * 1.414
def ru(d): return rg.standard_normal(int(d * SR))
def bp(m, a, b): return filt(m[:, None], "bandpass", [a, b])[:, 0]
def hp(m, a): return filt(m[:, None], "highpass", a)[:, 0]
def lp(m, a): m = m.mean(1) if m.ndim == 2 else m; return filt(m[:, None], "lowpass", a)[:, 0]
hz = lambda k, o=1: 440 * 2 ** ((k - 9) / 12) * 2 ** (o - 4)      # nota k (0 = C) na oitava o
def bumbo(f0=46, d=.42, dur=.16): x = t(d); s = np.sin(2 * np.pi * np.cumsum(f0 + 190 * np.exp(-x / .018) + 60 * np.exp(-x / .06)) / SR) * np.exp(-x / dur); return np.tanh(2.2 * s) + .5 * hp(ru(d), 2500) * np.exp(-x / .004) * .6
def caixa(peso=1.): x = t(.34); s = .7 * np.sin(2 * np.pi * np.cumsum(185 + 120 * np.exp(-x / .02)) / SR) * np.exp(-x / .07) + 1.1 * bp(ru(.34), 900, 7500) * np.exp(-x / .09) + .7 * hp(ru(.34), 4000) * np.exp(-x / .035); return np.tanh(1.7 * peso * s)
def palma(): x = t(.3); e = sum(np.where(x >= a, np.exp(-(x - a) / (.012 if a < .03 else .09)), 0) for a in (0, .011, .022, .033)); return np.tanh(1.4 * bp(ru(.3), 1000, 5200) * e)
def chim(ab=False): d = .28 if ab else .06; x = t(d); m = sum(np.sign(np.sin(2 * np.pi * f * x + i)) for i, f in enumerate((3170, 4270, 5330, 6210, 7480, 8620))) / 6; return hp(.6 * m + ru(d) * .7, 7200) * np.exp(-x / (.09 if ab else .016)) * .8
def prato(): x = t(2.2); return hp(ru(2.2), 3800) * np.exp(-x / .6) * .7
def sub808(k, d, desl=0, sujo=2.4): x = t(d); f = hz(k, 1) * 2 ** (desl / 12 * np.clip(x / d * 2 - 1, 0, 1)); s = np.sin(2 * np.pi * np.cumsum(f + 90 * np.exp(-x / .02)) / SR); e = np.minimum(1, x / .003) * np.exp(-x / (d * .42)); y = np.tanh(sujo * s * e) + .16 * np.tanh(5 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * e; return y * np.minimum(1, (d - x) / .02)
def rosnado(k, d, taxa, u, tipo=0):
    """baixo de dubstep: serra dobrada com filtro que abre e fecha no tempo da música"""
    x = t(d); f = hz(k, 1); s = sum(((x * f * (1 + dt) * o + p) % 1) * 2 - 1 for dt, o, p in ((-.004, 1, 0), (.005, 1, .3), (0, 2, .1), (.008, 2, .7))) / 3 + .5 * np.sin(2 * np.pi * f * x); l = .5 - .5 * np.cos(2 * np.pi * x / (u * taxa)); y = np.zeros_like(x); B = np.geomspace(140, 3600, 7); pos = (l ** (1.6 if tipo else 1)) * 6
    for i, c in enumerate(B): y += (lp(s, c) + (.9 * bp(s, c * .72, min(c * 1.3, 18000)) if tipo else 0)) * np.clip(1 - np.abs(pos - i), 0, 1)
    y = np.tanh(3.2 * y); return hp(hp(y, 170), 170) * np.minimum(1, x / .004) * np.minimum(1, (d - x) / .012)      # o grave de verdade fica só com o sub
def subida(d): x = t(d); n = ru(d); y = np.zeros_like(x); B = np.geomspace(350, 8500, 9); p = x / d * 8; [y.__iadd__(bp(n, c * .75, min(c * 1.35, 20000)) * np.clip(1 - np.abs(p - i), 0, 1)) for i, c in enumerate(B)]; return y * (x / d) ** 2 + .25 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (x / d * 2.6)) / SR) * (x / d) ** 3
def golpe(): x = t(2.4); return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(38 + 110 * np.exp(-x / .05)) / SR) * np.exp(-x / .6)) + .5 * lp(ru(2.4), 2600) * np.exp(-x / .09)
def fita(x, d=.5):                                         # parada de fita
    n = int(d * SR); p = np.cumsum(np.linspace(1, 0, n)); i = np.minimum(p.astype(int), len(x) - 1); return x[i] * np.linspace(1, .7, n)[:, None]
# ---------------------------------------------------------------- fazer
FAIXA = dict(trap=(134, 166), dubstep=(138, 156), phonk=(128, 158), house=(120, 129), lofi=(140, 172))
def alvo(b, est_): a, z = FAIXA[est_]; o = [b * k for k in (.5, 1, 2)]; o = [v for v in o if a * .86 <= v <= z * 1.14] or [min(o, key=lambda v: abs(np.log(v / np.sqrt(a * z))))]; v = min(o, key=lambda v: 0 if a <= v <= z else min(abs(v - a), abs(v - z))); return float(np.clip(v, a, z)), v / b
def harmonico(x):
    """tira o que é batida seca (percussivo) e deixa voz e instrumentos; uma máscara só para os dois lados"""
    n, h = 2048, 1024; w = np.sqrt(np.hanning(n + 1)[:-1]).astype(np.float32); P = [np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x[:, c], n), n)[::h] * w, axis=1).astype(np.complex64) for c in (0, 1)]; A = np.abs(P[0] + P[1]).astype(np.float32); H = median_filter(A, (9, 1)); Q = median_filter(A, (1, 15)); g = H ** 2 / (H ** 2 + (.9 * Q) ** 2 + 1e-9); y = np.zeros_like(x)
    for c in (0, 1): r = np.fft.irfft(P[c] * g, axis=1).astype(np.float32) * w; o = np.zeros(len(x) + 3 * n, np.float32); [o[i * h:i * h + n].__iadd__(r[i]) for i in range(len(r)) if i * h + n <= len(o)]; y[:, c] = o[n:n + len(x)]
    return y
def fazer(f):
    E = arg("--estilo", "trap"); E in FAIXA or sys.exit("estilo: " + ", ".join(FAIXA)); x, R = ouvir(f); b2, regua = alvo(R["bpm"], E); b2 = round(b2); fator = b2 / (R["bpm"] * regua); u = 60 / b2; u0 = 60 / (R["bpm"] * regua); lento = E == "lofi"; print(f"{E}: {R['bpm']} vira {b2} BPM (velocidade {fator:.3f}x)" + ("  ATENÇÃO: esticou mais de 12%, a voz muda de cara" if abs(fator - 1) > .12 else ""))
    src = arg("--voz") or f; tem_rb = "rubberband" in rod([FF, "-hide_banner", "-filters"], text=True).stdout; st = float(arg("--tom", {"phonk": -2, "lofi": -1}.get(E, 0)) if arg("--tom", "auto") != "auto" or E in ("phonk", "lofi") and "--tom" not in sys.argv else 0)
    F = f"rubberband=tempo={fator:.5f}:pitch={2 ** (st / 12):.5f}:formant=preserved:pitchq=quality" if tem_rb else (f"atempo={fator:.5f}" if not st else f"asetrate={int(SR * 2 ** (st / 12))},aresample={SR},atempo={fator / 2 ** (st / 12):.5f}"); m = ler(src, F) if abs(fator - 1) > .0005 or st else ler(src); k = int(R["tonica"] + st) % 12; menor = R["modo"] == "menor"
    seg = lambda s: max(0, s) / fator; mu = lambda s: round((seg(s) - R["fase"] / fator) / (8 * u)) * 8                # segundo da faixa -> tempo u do começo do compasso
    fase = R["fase"] / fator; ref, com = mu(float(arg("--refrao", R["refrao"]))), mu(float(arg("--comeco", R["comeco"])))
    def corta(q, n): a = int((fase + q * u) * SR); y = m[max(0, a):max(0, a) + int(n * u * SR) + 400]; return np.pad(y, ((0, max(0, int(n * u * SR) + 400 - len(y))), (0, 0)))
    q_a = ref - 16; base = corta(q_a, 56); base = base if arg("--voz") else filt(harmonico(base), "highpass", 170, 3)      # uma vez só: 16 tempos antes do refrão até 40 depois
    def musica(q, n): a = int((q - q_a) * u * SR); y = base[max(0, a):a + int(n * u * SR) + 400]; return np.pad(y, ((0, max(0, int(n * u * SR) + 400 - len(y))), (0, 0)))
    raiz = []
    for i in range(0, 40, 4): c = croma(filt(corta(ref + i % 32, 4), "lowpass", 700)).sum(0); esc = [0, 2, 3, 5, 7, 8, 10] if menor else [0, 2, 4, 5, 7, 9, 11]; g = np.array([c[(k + s) % 12] * (1.25 if s in (0, 5, 7) else 1) if s in esc else 0 for s in range(12)]); raiz.append((k + int(g.argmax())) % 12)
    D = int(round(float(arg("--dur", 60)) / u / 8)) * 8; D = max(72, D); it = 8 if D < 128 else 16; d1 = max(16, (D - it - 16 - 16 - 8) // 2 // 8 * 8); S = [("abertura", 0, it), ("subida", it, 16), ("drop", it + 16, d1), ("respiro", it + 16 + d1, 16), ("drop 2", it + 32 + d1, D - it - 32 - d1 - 8), ("final", D - 8, 8)]; N = int((D * u + 2.5) * SR); mus, bat, gra = (np.zeros((N, 2), np.float32) for _ in range(3)); chute, estalo = [], []
    def put(y, q, s, g=1.): i = int(q * u * SR); s = s if s.ndim == 2 else est(s); s = s[:max(0, N - i)]; y[i:i + len(s)] += s * g
    def poe(q, y, g=1., a=.004, z=.012): y = y.copy(); na, nz = int(a * SR), int(z * SR); y[:na] *= np.linspace(0, 1, na)[:, None]; y[-nz:] *= np.linspace(1, 0, nz)[:, None]; put(mus, q, y, g)
    pk = arg("--bateria"); som = lambda n, y: (lambda L: (lambda z: z / (np.abs(z).max() + 1e-9))(ler(L[0]))[:int(1.2 * SR)] if L else y)(sorted(q for q in ([os.path.join(pk, a) for a in os.listdir(pk)] if pk else []) if os.path.basename(q).lower().startswith(n)))
    Kk, Ca, Pa, Ch, Ca2 = som("bumbo", bumbo()), som("caixa", caixa(1.4 if E == "dubstep" else 1.1)), som("palma", palma()), som("chimbal", chim()), som("aberto", chim(True)); ganho = .2 / (np.sqrt((musica(ref, 16) ** 2).mean()) + 1e-9); gc = .2 / (np.sqrt((corta(com, 16) ** 2).mean()) + 1e-9)
    # abertura: a música como ela é, com o grave fechado que vai abrindo
    y = corta(com, it); y = filt(y, "highpass", 90); p = np.linspace(0, 1, len(y))[:, None] ** .7; poe(0, (filt(y, "lowpass", 900) * (1 - p) + y * p) * gc * .8)
    # subida: refrão chegando, rufo que dobra, ruído que sobe, vácuo antes do drop
    q0 = S[1][1]; y = musica(ref - 16, 15.5) if ref >= 16 else musica(ref, 15.5); p = np.linspace(0, 1, len(y))[:, None]; poe(q0, (y * (1 - p) + filt(y, "highpass", 700) * p) * ganho * .85); put(bat, q0, subida(15.4 * u), .30); q = 0.
    while q < 15.4: put(bat, q0 + q, Pa if q < 8 else Ca, .16 + .34 * (q / 16) ** 1.4); q += 2 if q < 4 else 1 if q < 8 else .5 if q < 12 else .25
    def drop(ini, n, var):
        put(bat, ini, golpe(), .55); put(bat, ini, prato(), .32); pica = [(0, 1.5), (0, 1), (2, 1.5), (0, .5), (0, .5), (4, 1), (4, 2)]                      # chops: pedaços do refrão nos tempos fortes
        for c in range(0, n, 8):
            ult = c + 8 >= n; w = c // 8; y = musica(ref + (c % 32), 8)
            if E in ("house", "lofi") or w % 4 in (1, 3) or var and w % 4 == 2: poe(ini + c, y[:int((7 if ult else 8) * u * SR)], ganho * (.72 if E != "lofi" else .9))
            else:
                a = 0.
                for de, d in pica:
                    if a + d <= 8: poe(ini + c + a, y[int(de * u * SR):int((de + d) * u * SR)], ganho * .82); a += d
                y2 = y[int(6 * u * SR):int((7 if ult else 8) * u * SR)]; a < 8 and poe(ini + c + a, y2[:int((8 - a) * u * SR)], ganho * .7)
            r = [raiz[((c + i) // 4) % len(raiz)] for i in range(0, 8, 4)]
            if E == "trap":
                for q in (0, 2.75, 3.5) if w % 2 == 0 else (0, 1.5, 3.5, 6.75): put(bat, ini + c + q, Kk, .78); chute.append(ini + c + q)
                put(bat, ini + c + 4, Ca, .74); put(bat, ini + c + 4, Pa, .5); estalo.append(ini + c + 4); H = [(i * .5, .15 if i % 2 else .2) for i in range(16)] + ([(6 + i * .125, .11 + .012 * i) for i in range(8)] if w % 2 else [(3 + i / 6, .13) for i in range(3)]); [put(bat, ini + c + a, est(Ch, .25 if i % 2 else -.2), g) for i, (a, g) in enumerate(H) if not (ult and a >= 7)]; [put(bat, ini + c + a, est(Ca2, .3), .13) for a in (2.5,)]
                for a, d, dn, i in ((0, 2.6, 0, 0), (2.75, 1.1, 0, 0), (4, 2.4, 0, 1), (6.5, .9 if ult else 1.4, -5 if w % 2 else 7, 1)): put(gra, ini + c + a, sub808(r[i], d * u, dn), .42)
            elif E == "dubstep":
                for q in (0, 3.0) if w % 2 == 0 else (0, 2.5, 5.5): put(bat, ini + c + q, Kk, .7); chute.append(ini + c + q)
                put(bat, ini + c + 4, Ca, .95); put(bat, ini + c + 4, Pa, .5); estalo.append(ini + c + 4); [put(bat, ini + c + a, est(Ch, .2 * (-1) ** int(a)), .13) for a in np.arange(.5, 7.6, 1)]; P = [((0, 1, .5), (1, 1, .333), (2, .75, .25), (3, 1, 1), (4.25, 1.75, .5), (6, 1 if ult else 2, .167)), ((0, .5, 1), (.75, .5, 1), (1.5, 1.5, .333), (3, 1, .25), (4.25, .75, .5), (5, 1, .667), (6, 1 if ult else 2, .25))][(w + var) % 2]
                for i, (a, d, tx) in enumerate(P): put(gra, ini + c + a, rosnado(r[int(a >= 4)], d * u, tx, u, (i + w) % 2), .25); put(gra, ini + c + a, sub808(r[int(a >= 4)], d * u, 0, 1.4), .34)
            elif E == "phonk":
                for q in (0, 1.5, 3, 4, 5.5, 7): put(bat, ini + c + q, np.tanh(2.4 * bumbo(50, .4, .2)), .5); chute.append(ini + c + q)
                [put(bat, ini + c + a, Pa, .5) for a in (2, 6)]; [put(bat, ini + c + a, Ch, .15) for a in np.arange(0, 7 if ult else 8, .5)]; mel = [0, 0, 3 if menor else 4, 0, 7, 0, 5, 3 if menor else 4]                # sino de vaca, a marca do estilo
                for i, s in enumerate(mel): z = t(.3); fz = hz(k + s, 5); put(mus, ini + c + i + (.5 if i in (3, 6) else 0), est(np.tanh(3 * (np.sign(np.sin(2 * np.pi * fz * z)) + np.sign(np.sin(2 * np.pi * fz * 1.483 * z))) / 2) * np.exp(-z / .08), .1), .10)
                for q in (0, 3, 4, 7): put(gra, ini + c + q, np.tanh(4 * sub808(r[int(q >= 4)], .9 * u)), .34)
            elif E == "house":
                for q in range(7 if ult else 8): put(bat, ini + c + q, bumbo(50, .3, .12), .62); chute.append(ini + c + q); put(bat, ini + c + q + .5, Ca2, .17); put(gra, ini + c + q + .5, sub808(r[q // 4], .42 * u, 0, 1.8), .42)
                [put(bat, ini + c + a, Pa, .45) for a in (1, 3, 5, 7) if not (ult and a >= 7)]; [put(bat, ini + c + a, est(Ch, .3), .09) for a in np.arange(.25, 7, .5)]
            else:
                for q in (0, 3.0, 4.5): put(bat, ini + c + q * 1.0, lp(bumbo(52, .35, .14), 1800), .55); chute.append(ini + c + q)
                [put(bat, ini + c + a, lp(caixa(.7), 3800), .30) for a in (2, 6)]; [put(bat, ini + c + a + (.12 if int(a * 2) % 2 else 0), est(Ch, .2), .07) for a in np.arange(0, 8, .5)]; [put(gra, ini + c + a, lp(sub808(r[int(a >= 4)], 1.6 * u, 0, 1.1), 500), .4) for a in (0, 3, 4.5)]
            if ult: put(bat, ini + c + 7, subida(.9 * u), .2)
    drop(S[2][1], S[2][2], 0)
    q0 = S[3][1]; y = corta(ref, 15.4); poe(q0, filt(y, "highpass", 140) * gc * .62, a=.02); put(bat, q0, prato(), .2); put(bat, q0 + 8, subida(7.3 * u), .28); [put(bat, q0 + 8 + a, Pa, .12 + .03 * a) for a in np.r_[np.arange(0, 4, 1), np.arange(4, 7.2, .5)]]
    drop(S[4][1], S[4][2], 1); q0 = S[5][1]; put(bat, q0, golpe(), .5); y = musica(ref, 4); poe(q0, y[:int(2 * u * SR)], ganho * .8); poe(q0 + 2, fita(y[int(2 * u * SR):], 1.6 * u), ganho * .8); put(gra, q0, sub808(raiz[0], 3 * u), .5)
    # a música abaixa a cada bumbo: é o que dá o balanço
    e = np.ones(N, np.float32); r = int(.24 * SR); cur = 1 - (.62 if E != "lofi" else .3) * (1 - np.linspace(0, 1, r) ** 1.6)
    for q in chute: i = int(q * u * SR); e[i:i + r] = np.minimum(e[i:i + r], cur[:max(0, N - i)])
    for q in estalo: i = int(q * u * SR); k_ = np.interp(np.arange(int(.16 * SR)), [0, .03 * SR, .16 * SR], [.42, .5, 1]).astype(np.float32); e[i:i + len(k_)] = np.minimum(e[i:i + len(k_)], k_[:max(0, N - i)])      # abre espaço para a caixa
    mus *= e[:, None]; gra *= (1 - (1 - e) * .8)[:, None]; gra = np.repeat(gra.mean(1, keepdims=True), 2, 1); sala = filt((rg.standard_normal((SR, 2)) * np.exp(-np.arange(SR) / SR * 6)[:, None]), "bandpass", [400, 6000]); L = 1 << int(np.ceil(np.log2(N + SR))); rv = np.fft.irfft(np.fft.rfft(filt(mus + bat * .35, "highpass", 300), L, axis=0) * np.fft.rfft(sala, L, axis=0), L, axis=0)[:N]; rv = rv / (np.abs(rv).max() + 1e-9) * .10
    for nome, q0, n in S:                                 # vácuo de meio tempo antes de cada drop
        if nome.startswith("drop"):
            for y in (mus, bat, gra): a, z = int((q0 - .3) * u * SR), int(q0 * u * SR); y[a:z] *= np.linspace(1, 0, z - a)[:, None] ** 4
    mix = mus * .95 + bat * .9 + gra * .85 + rv.astype(np.float32); mix = filt(mix, "highpass", 26); mix = np.tanh(mix * 1.35) / 1.1
    if E == "lofi": h = rg.standard_normal((N, 2)); mix = filt(mix, "lowpass", 7500) + filt(h, "bandpass", [900, 6500]).astype(np.float32) * .003 + ((rg.random(N) > .99993)[:, None] * rg.uniform(-.12, .12, (N, 1))).astype(np.float32)
    s = arg("--saida", "remix.wav"); grava(mix * .9 / np.abs(mix).max(), s + ".cru.wav"); q = rod([FF, "-nostdin", "-hide_banner", "-i", s + ".cru.wav", "-af", "loudnorm=I=-12:TP=-1:LRA=9:print_format=json", "-f", "null", "-"], text=True).stderr; I = float(json.loads(q[q.rindex("{"):q.rindex("}") + 1])["input_i"]); rod([FF, "-nostdin", "-v", "error", "-y", "-i", s + ".cru.wav", "-af", f"volume={-12 - I:.2f}dB,alimiter=limit=0.89:level=false:attack=2:release=50", s]); os.remove(s + ".cru.wav")
    json.dump(dict(estilo=E, bpm=b2, fase=0, tom=NOTA[k], secoes=[dict(nome=n, u=q, tempos=c, seg=round(q * u, 2)) for n, q, c in S]), open(os.path.splitext(s)[0] + ".json", "w"), indent=1, ensure_ascii=False); print(f"{s}: {D * u:.1f} s | " + " | ".join(f"{n} {q * u:.1f}s" for n, q, c in S))
if __name__ == "__main__": c = sys.argv[1] if len(sys.argv) > 2 else ""; ouvir(sys.argv[2]) if c == "ouvir" else fazer(sys.argv[2]) if c == "fazer" else print(__doc__)

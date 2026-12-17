#!/usr/bin/env python3
# Trilha e efeitos em código (numpy/scipy), ancorados nas frases da narração. Saídas: out/musica.wav (camas + música, entra no sidechain) e out/fx.wav (efeitos).
import json, numpy as np, scipy.signal as sg, scipy.io.wavfile as wav
SR = 44100; OFF = .5
FR = json.load(open("assets/tempos.json")); TOTAL = json.load(open("assets/total.json"))["total"]; N = int(TOTAL * SR)
import unicodedata
nrm = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
def F(i, w=None, n=1):
    f = FR[i]
    if w is None: return f["s"] + OFF
    k = 0
    for p in f["p"]:
        if nrm(p[0]).startswith(nrm(w)):
            k += 1
            if k == n: return p[1] + OFF
    raise SystemExit(f"palavra não achada {i} {w}")
rng = np.random.default_rng(11); mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
def bp(x, lo, hi): return sg.sosfilt(sg.butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x).astype(np.float32)
def lp(x, f): return sg.sosfilt(sg.butter(2, f, "lowpass", fs=SR, output="sos"), x).astype(np.float32)
def hp(x, f): return sg.sosfilt(sg.butter(2, f, "highpass", fs=SR, output="sos"), x).astype(np.float32)
def ruido(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def tt(d): return np.arange(int(d * SR), dtype=np.float32) / SR
def bordas(x, a=.3, b=.3):
    n = len(x); e = np.ones(n, np.float32); na, nb = min(int(a * SR), n // 2), min(int(b * SR), n // 2)
    if na: e[:na] = np.linspace(0, 1, na)
    if nb: e[-nb:] *= np.linspace(1, 0, nb)
    return x * e
def poe(dst, t0, x, g=1.0):
    i = int(t0 * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; dst[i:i + len(x)] += x * g
# ---------- camas de ambiente ----------
def dia(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); x = bp(ruido(d), 5200, 9000) * .012 * (1 + .35 * np.sin(2 * np.pi * .13 * t))
    k = 0.
    while k < d - 4:                                   # cigarras em rajadas
        L = 2 + rng.random() * 3; tk = tt(L); c = (np.sin(2 * np.pi * 4300 * tk) + .7 * np.sin(2 * np.pi * 4750 * tk)) * (sg.square(2 * np.pi * 105 * tk) * .5 + .5)
        x[int(k * SR):int(k * SR) + len(c)] += bordas(c.astype(np.float32), .8, 1.2)[:len(x) - int(k * SR)] * .008; k += L + 5 + rng.random() * 9
    k = rng.random() * 2
    while k < d - 1:                                   # passarinhos
        f0 = 2200 + rng.random() * 2600; rep = rng.integers(2, 5); L = .07 + rng.random() * .1
        for r in range(rep):
            tk = tt(L); ch = np.sin(2 * np.pi * (f0 * tk + (rng.random() - .3) * 4000 * tk * tk)) * np.hanning(len(tk)); i = int((k + r * (L + .05)) * SR)
            if i + len(ch) < len(x): x[i:i + len(ch)] += ch.astype(np.float32) * .022
        k += 2.5 + rng.random() * 5
    poe(mus, t0 - 1, bordas(np.concatenate([x, x[:2 * SR]]), 2.5, 2.5), g)
def noite(t0, t1, g=1.0):
    d = t1 - t0; t = tt(d); gr = np.sin(2 * np.pi * 4150 * t) * ((np.mod(t, .5) < .26) & (np.mod(t, .09) < .04)); gr2 = np.sin(2 * np.pi * 3650 * t) * ((np.mod(t + .2, .7) < .3) & (np.mod(t, .11) < .045))
    x = (gr * .014 + gr2 * .009).astype(np.float32) + bp(ruido(d), 300, 900) * .006; k = 1.5
    while k < d - 1:                                   # sapos
        f = 380 + rng.random() * 220; L = .5 + rng.random() * .5; tk = tt(L); s = sg.square(2 * np.pi * f * tk) * (sg.square(2 * np.pi * 22 * tk) * .5 + .5) * np.hanning(len(tk))
        i = int(k * SR); x[i:i + len(s)] += lp(s.astype(np.float32), 1400)[:len(x) - i] * .02; k += 2 + rng.random() * 4
    poe(mus, t0 - 1, bordas(np.concatenate([x, x[:2 * SR]]), 2.5, 2.5), g)
def chuva(t0, t1, g=1.0): d = t1 - t0; poe(mus, t0, bordas(bp(ruido(d), 500, 6000) * .034 * (1 + .2 * np.sin(2 * np.pi * .3 * tt(d))), 1.5, 1.5), g)
def rio(t0, t1, g=1.0): d = t1 - t0; poe(mus, t0, bordas(bp(ruido(d), 300, 2600) * .022 * (1 + .3 * np.sin(2 * np.pi * .4 * tt(d))), 1, 1), g)
def fundo_rio(t0, t1): d = t1 - t0; poe(mus, t0, bordas(lp(ruido(d), 260) * .09, .4, .4))
def fogo(t0, t1, g=1.0):
    d = t1 - t0; x = lp(ruido(d), 500) * .02; n = int(d * 14)
    for _ in range(n):
        i = rng.integers(0, max(1, len(x) - 2000)); L = rng.integers(200, 1400); x[i:i + L] += hp(rng.standard_normal(L).astype(np.float32), 1500) * np.exp(-np.arange(L) / (L / 4)).astype(np.float32) * (.03 + rng.random() * .05)
    poe(fx, t0, bordas(x, .5, .8), g)
# ---------- música ----------
def nota(f, d, g=.1, tipo="marimba"):
    t = tt(d)
    if tipo == "marimba": x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18)) * np.exp(-t * 5)
    else: x = lp((sg.sawtooth(2 * np.pi * f * t) + sg.sawtooth(2 * np.pi * f * 1.006 * t)).astype(np.float32), 900) * np.minimum(1, t * 3) * np.minimum(1, (d - t) * 2)
    return (x * g).astype(np.float32)
def pad(t0, t1, fs, g=.03, corte=420):
    d = t1 - t0; t = tt(d); x = np.zeros(len(t), np.float32)
    for f in fs: x += (sg.sawtooth(2 * np.pi * f * t) + sg.sawtooth(2 * np.pi * f * 1.004 * t + 1)).astype(np.float32)
    poe(mus, t0, bordas(lp(x, corte) * g * (1 + .25 * np.sin(2 * np.pi * .07 * t)), 3, 3))
def tambor(t0, g=.5, f=85):
    d = 1.4; t = tt(d); x = np.sin(2 * np.pi * (f * t - (f * .5) * t * t / d)) * np.exp(-t * 4) + lp(ruido(d), 900) * np.exp(-t * 30) * .5; poe(fx, t0, x.astype(np.float32), g)
def coracao(t0, t1, g=.15):
    k = t0
    while k < t1:
        for dt, a in ((0, 1), (.28, .7)):
            t = tt(.3); poe(mus, k + dt, (np.sin(2 * np.pi * (58 * t - 40 * t * t)) * np.exp(-t * 16) * a).astype(np.float32), g)
        k += 1.05
def carta(t0, noite_=False):                            # carta "DIA N": tambor + 3 notas
    tambor(t0, .45)
    for i, f in enumerate((220, 261.6, 329.6) if not noite_ else (164.8, 196, 220)): poe(fx, t0 + .12 + i * .16, nota(f, 1.2, .09))
def jeito(t0): tambor(t0, .6, 60); poe(fx, t0, nota(55, 2.2, .1, "serra") + nota(58.3, 2.2, .07, "serra"))
def carimbo(t0): poe(fx, t0, (lp(ruido(.35), 1800) * np.exp(-tt(.35) * 22)).astype(np.float32), .5); tambor(t0, .3, 110)
def susto(t0, g=.24): d = .9; t = tt(d); poe(fx, t0, (bp(ruido(d), 200, 5000) * np.exp(-t * 7) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 6)).astype(np.float32), g); poe(fx, t0, nota(104, 1.6, .08, "serra") + nota(110, 1.6, .08, "serra"))
def blip(t0, f=880, g=.06): t = tt(.12); poe(fx, t0, (np.sin(2 * np.pi * f * t) * np.hanning(len(t))).astype(np.float32), g)
def swish(t0, g=.12): d = .28; t = tt(d); poe(fx, t0, (hp(ruido(d), 1800) * np.hanning(len(t))).astype(np.float32), g)
def trovao(t0, g=.36): d = 3.2; t = tt(d); poe(fx, t0, (lp(ruido(d), 140) * np.exp(-t * 1.3) * 4 + bp(ruido(d), 800, 5000) * np.exp(-t * 14) * .5).astype(np.float32), g)
def motor(t0, t1, f=96, g=.07, tosse=None):
    d = t1 - t0; t = tt(d); x = (sg.sawtooth(2 * np.pi * f * t) * .6 + sg.square(2 * np.pi * f * .5 * t) * .3).astype(np.float32); x = lp(x, 1400) * (1 + .3 * sg.square(2 * np.pi * f / 4 * t)) + lp(ruido(d), 900) * .25
    if tosse is not None: m = np.ones(len(t), np.float32); i0 = int((tosse - t0) * SR); gate = lp((rng.random(len(t) - i0) > .45).astype(np.float32), 9); m[i0:] = gate * np.linspace(1, .5, len(t) - i0); x *= m
    return bordas(x * g, .6, .25)
def motosserra(t0, t1, g=.05, corte=1500):
    d = t1 - t0; t = tt(d); fq = 118 + 22 * np.sin(2 * np.pi * .7 * t) + 14 * np.sin(2 * np.pi * 2.3 * t); ph = 2 * np.pi * np.cumsum(fq) / SR
    x = (sg.sawtooth(ph) + .5 * sg.square(ph * 2)).astype(np.float32) * (1 + .4 * sg.square(2 * np.pi * 31 * t)) + ruido(d) * .5; poe(fx, t0, bordas(lp(x, corte) * g, .8, .6))
def guariba(t0, d=2.2, g=.2):
    t = tt(d); x = bp(ruido(d), 120, 520) * (1 + .7 * np.sin(2 * np.pi * 24 * t)) + lp(sg.sawtooth(2 * np.pi * (150 + 25 * np.sin(2 * np.pi * 1.1 * t)) * t).astype(np.float32), 600) * .8; poe(fx, t0, bordas(x, .35, .7), g)
# ================= montagem: "A Queda", episódio 1 completo =================
def batida(t0, g=.5):                                    # batida de dentro da caixa de metal
    d = .6; t = tt(d); x = np.sin(2 * np.pi * (105 * t - 40 * t * t)) * np.exp(-t * 11) * np.minimum(1, t * 220) + np.sin(2 * np.pi * 410 * t) * np.exp(-t * 16) * .22 + bp(ruido(d), 200, 1400) * np.exp(-t * 34) * .35; poe(fx, t0, x.astype(np.float32), g * .62)
def toque(t0, g=.3):                                     # você batendo na lataria
    d = .35; t = tt(d); poe(fx, t0, (np.sin(2 * np.pi * 320 * t) * np.exp(-t * 20) + bp(ruido(d), 800, 4000) * np.exp(-t * 50) * .5).astype(np.float32), g)
def clang(t0, g=.35):                                    # aço contra aço
    d = .9; t = tt(d); poe(fx, t0, ((np.sin(2 * np.pi * 1730 * t) + .7 * np.sin(2 * np.pi * 2610 * t) + .5 * np.sin(2 * np.pi * 3470 * t)) * np.exp(-t * 7) + bp(ruido(d), 2000, 8000) * np.exp(-t * 45)).astype(np.float32), g * .5)
def estalo(t0, g=.5): d = .25; t = tt(d); poe(fx, t0, (bp(ruido(d), 900, 6000) * np.exp(-t * 60) + np.sin(2 * np.pi * 240 * t) * np.exp(-t * 30)).astype(np.float32), g)
def agua_cai(t0, d, g=.07): poe(fx, t0, bordas(bp(ruido(d), 1500, 5500) * lp(np.abs(ruido(d)), 30) * g, .15, .4))
def impacto(t0, g=.3): d = 1.6; t = tt(d); poe(fx, t0, (bp(ruido(d), 80, 3500) * np.exp(-t * 3.5) + np.sin(2 * np.pi * 48 * t) * np.exp(-t * 3)).astype(np.float32), g)
FIMAB = FR[8]["e"] + OFF; FIMV = FR[-1]["e"] + OFF
FE = lambda i: FR[i]["e"] + OFF
# ================= montagem: "A Queda", episódio 2 "A Voz" (v2) =================
# Os instantes de batida, bicada, estalo e pedrada são os MESMOS das cenas (cenas2/3/4.js): caem nas pausas da narração.
# ---- recapitulação ----
dia(0, F(8) + .5, .7); pad(0, F(8) + 1, [55, 82.4], .022)
for i in range(3): batida(F(0, "bate") + i * .3, .35)
d = F(2) - F(1); poe(fx, F(1), motor(F(1), F(2), 92, .08) * np.linspace(1, .3, int(d * SR)).astype(np.float32))
agua_cai(F(1, "pousou"), 1.4, .08); susto(F(2, "gaiola"), .14); coracao(F(3), F(8), .16)
carimbo(F(7, "nunca")); tambor(F(8, "abrir"), .4, 62); clang(F(8, "abrir") + .3, .14)
tambor(FIMAB + .45, .7, 55); poe(fx, FIMAB + .45, nota(55, 3.2, .12, "serra") + nota(82.4, 3.2, .08, "serra") + nota(65.4, 3.2, .06, "serra"))
pad(F(9), FIMV + 4, [55, 82.4, 110], .026)
# ---- a mochila e a fumaça ----
dia(F(9), F(15), .6); fogo(F(9), F(15), .7); swish(F(11) + .62, .14); clang(F(11, "amarra") + .2, .08); swish(F(13, "joga") + .3, .1)
# ---- o barranco e o igarapé ----
dia(F(15), F(62), .5); rio(F(15), F(36) + 1, .9); agua_cai(F(16) + .25, 1.2, .1)
susto(F(22), .1); estalo(F(23) + .24, .4); poe(fx, F(23) + .24, bordas(hp(ruido(.6), 1500) * np.exp(-tt(.6) * 6) * .08, .02, .2))
coracao(F(25), F(36), .15)
k = F(26, "tá")
while k < F(28): blip(k, 1400, .035); k += .25
susto(F(33) - .2, .2); tambor(F(35) - .2, .3, 62)
# ---- a sumaúma ----
rio(F(36), F(62), .6)
k = F(38) + .25 / 1.5
while k < F(38, "som") - .2: toque(k, .25); k += 1 / 1.5
tambor(F(38, "som"), .2, 70)
coracao(F(41), F(62), .17)
for i in range(6): tambor(F(41) + i * .55, .12, 95)
k = F(44)
while k < F(46): blip(k, 1400, .03); k += .25
susto(F(48) - .2, .18)
for k in (F(51, "lá") - .17, F(51, "bem") - .2, F(51, "vêm") - .2): batida(k, .5)
tambor(F(52), .25, 60)
for dt in (0, .11, .22): toque(F(57, "ele") - .27 + dt, .26)
# ---- a placa e o rastreador ----
dia(F(62), F(78) + 1, .5); rio(F(62), F(78), .7)
clang(F(64, "parafusos"), .08); estalo(F(65) + 1.0, .3)
k = F(67)
while k < F(70): blip(k, 1400, .03); k += .5
carimbo(F(68)); agua_cai(F(74, "solta") + .25, 1.2, .08)
# ---- a noite das batidas ----
noite(F(78), F(102) + 1, .9)
for dt in (0, .12, .24): toque(F(83) - .34 + dt, .34); batida(F(84) - .34 + dt, .45)
for dt in (0, .13): toque(F(85) - .27 + dt, .34); batida(F(86) - .33 + dt, .45)
PB = [0, .085, .17, .34, .51, .68]
for dt in PB: toque(F(86, "que") - .19 + dt, .34); batida(F(87, "nota") - .08 + dt, .55)
for i, f in enumerate(range(88, 94)): blip(F(f), 660 + i * 110, .04)
susto(F(96) - .2, .22); tambor(F(96) - .2, .4, 62)
pad(F(97), F(102), [65.4, 98], .02)
# ---- dia 4 ----
carta(F(102)); dia(F(102), F(123) + 1, .9)
impacto(F(105, "cai") + .75, .24); tambor(F(106, "pancada") + .25, .3, 70)
k = F(113) + .3 / 2.7
while k < F(113, "rachar"): estalo(k, .3); k += 1 / 2.7
estalo(F(113, "rachar") + .15, .5)
estalo(F(115) - .3, .6); susto(F(116, "sábado") - .25, .2)
coracao(F(120), F(123), .16)
# ---- o hidroavião volta ----
d = F(127) - F(123); t = tt(d); env = (np.exp(-((t - (F(124) - F(123) + 1.4)) / 1.6) ** 2) + .15).astype(np.float32)
poe(fx, F(123), motor(F(123), F(127), 92, .12) * env); dia(F(123), F(137), .6); rio(F(123), F(137), .7)
coracao(F(127), F(137), .17)
susto(F(132, "tô") - .25, .24); tambor(F(132, "tô") - .25, .4, 60); susto(F(133, "tô") - .2, .18)
k = F(134)
while k < F(136, "cai"): tambor(k, .14, 100); k += .3
impacto(F(136, "cai") + .3, .3); agua_cai(F(136, "cai") + .3, 1.8, .12)
fundo_rio(F(137), F(139, "arrasta"))
k = F(137)
while k < F(139, "arrasta"): blip(k, 520 + 300 * rng.random(), .028); k += .2
# ---- abrir ----
dia(F(139, "arrasta"), FIMV + 4, .5); rio(F(139, "arrasta"), F(147), .7); agua_cai(F(139, "arrasta"), 1.4, .08); coracao(F(141), F(147), .2)
for i in range(6): batida(F(141) + i * .25, .3)
for hh in (F(144) - .37, F(145) - .34): clang(hh, .34); tambor(hh, .35, 68)
poe(fx, F(146, "range"), bordas((np.sin(2 * np.pi * (300 * tt(1.2) + 200 * tt(1.2) ** 2)) * .03 + bp(ruido(1.2), 400, 2000) * .05).astype(np.float32), .1, .3))
# ---- a voz ----
d = FIMV - F(147); t = tt(d); poe(mus, F(147), bordas((np.sin(2 * np.pi * (82.4 * t + 2.2 * t * t / 2)) * .04).astype(np.float32), 2, .1))
susto(F(147, "te"), .14); tambor(F(151), .3, 60)
susto(F(152, "mata") - .25, .26); tambor(F(152, "mata") - .25, .5, 55)
coracao(F(153), F(157), .14)
tambor(FIMV + .5, .7, 55); poe(fx, FIMV + .5, nota(55, 3.6, .12, "serra") + nota(82.4, 3.6, .08, "serra") + nota(65.4, 3.6, .06, "serra"))
for nome, x in (("musica", mus), ("fx", fx)):
    x = np.clip(x, -1, 1); fim = int(1.0 * SR); x[-fim:] *= np.linspace(1, 0, fim)
    wav.write(f"out/{nome}.wav", SR, (x * 32767).astype(np.int16)); print(nome, "pico %.2f" % np.abs(x).max(), "rms %.4f" % np.sqrt(np.mean(x ** 2)))

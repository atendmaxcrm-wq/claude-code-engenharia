#!/usr/bin/env python3
"""sfx.py [pasta]: efeitos do filme sintetizados em código (sem licença de terceiros). Só ar, matéria e água: nada de sino, bip ou nota,
que soam baratos e brigam com a música. Trocar um efeito = pôr outro wav com o mesmo nome em assets/fx."""
import os, sys, wave, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; r = np.random.default_rng(11); D = sys.argv[1] if len(sys.argv) > 1 else "assets/fx"; os.makedirs(D, exist_ok=True)
t = lambda d: np.arange(int(d * SR)) / SR
R = lambda d: r.standard_normal(int(d * SR))
def f(x, tipo, c, o=2): return sosfilt(butter(o, c, tipo, fs=SR, output="sos"), x)
def cai(d, a, q): x = t(d); return np.minimum(1, x / a) * np.exp(-x / q)
def anda(x, f0, f1, larg=.7):                          # filtro que anda: ar passando
    n = 24; s = np.zeros_like(x); m = len(x); w = np.linspace(0, n - 1, m)
    for i in range(n): c = f0 * (f1 / f0) ** (i / (n - 1)); s += f(x, "bandpass", [c * (1 - larg / 2), min(c * (1 + larg / 2), 20000)]) * np.clip(1 - np.abs(w - i), 0, 1)
    return s
def grave(d, f0, f1, q): x = t(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-x / .035)) / SR) * np.exp(-x / q)
sino = lambda d, p=2: np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** p
S = {
 "tique": f(R(.05), "bandpass", [2500, 7000]) * cai(.05, .0004, .006),
 "trava": f(R(.12), "bandpass", [900, 5200]) * cai(.12, .0005, .014) + .8 * grave(.12, 320, 150, .03),
 "clique": np.concatenate([f(R(.05), "bandpass", [1800, 8000]) * cai(.05, .0003, .005), .55 * f(R(.07), "bandpass", [1400, 6000]) * cai(.07, .0003, .006)]),
 "corda": f(grave(1.3, 95, 62, .34) + .35 * grave(1.3, 190, 124, .16), "lowpass", 900),
 "estica": anda(R(1.2), 260, 1500, .35) * np.linspace(.1, 1, int(1.2 * SR)) ** 2 * (1 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(18, 46, int(1.2 * SR))) / SR))),
 "pingo": grave(.5, 520, 130, .07) + .3 * f(R(.5), "bandpass", [600, 2600]) * cai(.5, .002, .03),
 "gota": np.sin(2 * np.pi * np.cumsum(500 + 1100 * (t(.12) / .12) ** 2) / SR) * cai(.12, .002, .03) + .2 * f(R(.12), "highpass", 3000) * cai(.12, .0005, .006),
 "pop": np.sin(2 * np.pi * np.cumsum(260 + 420 * (t(.09) / .09)) / SR) * cai(.09, .002, .022),
 "queda": anda(R(.7), 3200, 260) * np.linspace(.2, 1, int(.7 * SR)) ** 1.6,
 "impacto": np.tanh(1.8 * grave(1.7, 150, 42, .42)) + .5 * f(R(1.7), "lowpass", 2200) * cai(1.7, .001, .06) + .16 * f(R(1.7), "bandpass", [300, 1800]) * cai(1.7, .004, .4),
 "soco": np.tanh(2.2 * grave(.32, 210, 58, .08)) + .35 * f(R(.32), "bandpass", [700, 4000]) * cai(.32, .0005, .012),
 "sopro": anda(R(.8), 380, 2600) * sino(.8, 1.8),
 "swish": anda(R(.28), 1400, 5200, .8) * sino(.28, 2.6),
 "vibra": np.tanh(3 * np.sin(2 * np.pi * 165 * t(.42)) * (np.sin(2 * np.pi * 4.8 * t(.42)) > -.2)) * sino(.42, .4) + .12 * f(R(.42), "bandpass", [900, 3000]) * sino(.42, .4),
 "carta": f(R(.16), "bandpass", [1600, 7500]) * (cai(.16, .001, .02) + .5 * np.roll(cai(.16, .001, .012), int(.055 * SR))),
 "visto": f(R(.09), "bandpass", [2000, 6500]) * cai(.09, .001, .016),
 "agua": anda(R(1.6), 240, 1300, .9) * sino(1.6, 1.1) + sum(.10 * np.pad(np.sin(2 * np.pi * np.cumsum(300 * (1 + r.random()) + 900 * (t(.09) / .09)) / SR) * cai(.09, .003, .025), (int(p * SR), max(0, int(1.6 * SR) - int(p * SR) - int(.09 * SR))))[:int(1.6 * SR)] for p in r.uniform(.1, 1.4, 26)),
 "subida": anda(R(2), 300, 7000, .6) * np.linspace(0, 1, 2 * SR) ** 2.4,
 "suga": anda(R(.7), 500, 3600, .7) * np.linspace(0, 1, int(.7 * SR)) ** 3,
 "apaga": np.tanh(2 * grave(.5, 240, 50, .1)) + .5 * f(R(.5), "bandpass", [500, 3000]) * cai(.5, .0005, .02),
}
for k, x in S.items():
    x = np.asarray(x, float); n = min(len(x) // 4, int(.004 * SR)); x[-n:] *= np.linspace(1, 0, n); x = x / np.abs(x).max() * .9; w = wave.open(f"{D}/{k}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
print(len(S), "efeitos em", D)

#!/usr/bin/env python3
"""som.py: lê tempos.js (relógio) e montagem.py (qual música, que pedaço em cada cena), mixa com os efeitos e escreve
out/som.wav (-14 LUFS) e musica.js (o que a imagem lê: golpes do grave e da caixa, energia, onda e 8 bandas).
  python motor/som.py            monta tudo          python motor/som.py --duracao    só a duração do filme, em segundos"""
import json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfilt, resample
SR = 44100; T = json.loads(open("tempos.js").read().split("window.T =", 1)[1].strip().rstrip(";")); UU = u = 60 / T["bpm"]; ANC = np.array(T["ancoras"]); N = int(T["fim"] * UU * SR) + 1
if "--duracao" in sys.argv: print("%.3f" % (T["fim"] * UU)); sys.exit()
seg = lambda b: float(np.interp(b, ANC[:, 0], ANC[:, 1])) * UU; dur_ = lambda b, d: seg(b + d) - seg(b)      # batida da coreografia -> segundos
rng = np.random.default_rng(7)
def ler(f):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if not r.stdout: sys.exit(f"não consegui ler {f}: {r.stderr.decode()[:200]}")
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()
def filt(x, tipo, f, o=2): return sosfilt(butter(o, f, tipo, fs=SR, output="sos"), x, axis=0)
def rampa(x, i=.004, o=.02):
    x = x.copy(); a, z = min(len(x), int(i * SR)), min(len(x), int(o * SR)); a and x[:a].__imul__(np.linspace(0, 1, a)[:, None]); z and x[-z:].__imul__(np.linspace(1, 0, z)[:, None]); return x

# ---------- efeitos: corta o silêncio do começo, normaliza e guarda onde está o pico
FX = {}
def fx(k, a=0, z=None, th=.05):
    x = ler(f"assets/fx/{k}.wav")[int(a * SR):int(z * SR) if z else None]; m = np.abs(x).max(1); x = x[np.argmax(m > m.max() * th):]; x = x / np.abs(x).max(); return rampa(x, .001, min(.03, len(x) / SR / 4))
def tom(x, r):                                       # r > 1 sobe e encurta
    return resample(x, max(8, int(len(x) / r)), axis=0).astype(np.float32)
def estica(x, seg): return tom(x, len(x) / SR / seg)
F = {k: fx(k) for k in "tique trava corda estica pingo queda impacto soco sopro swish gota vibra pop carta clique agua subida apaga suga visto".split()}
def isola(x, seg):                                   # só o transiente mais forte
    p = np.abs(x).max(1).argmax(); a = max(0, p - int(.006 * SR)); y = x[a:a + int(seg * SR)]; return rampa(y / np.abs(y).max(), .001, seg * .5)
F["tique"] = isola(F["tique"], .05); F["clique"] = isola(F["clique"], .13); F["visto"] = isola(F["visto"], .16)
F["vibra"] = F["vibra"][:int(.42 * SR)]; F["vibra"] = rampa(filt(F["vibra"], "highpass", 90), .004, .06)

fxs = np.zeros((N, 2), np.float32); duck = np.zeros(N, np.float32)
def put(x, b, g=1, pan=0, pico=False, abaixa=0, dur=.18):
    i = int(seg(b) * SR) - (int(np.abs(x).max(1).argmax()) if pico else 0); j = max(0, -i); i = max(0, i); y = x[j:j + N - i]
    fxs[i:i + len(y)] += y * g * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)], np.float32) * 1.414
    if abaixa: n = int((dur + .25) * SR); e = np.concatenate([np.ones(int(dur * SR)), np.linspace(1, 0, int(.25 * SR))])[:N - i] * abaixa; duck[i:i + len(e)] = np.maximum(duck[i:i + len(e)], e)
# ar: corpo tirado do sopro gravado, esticado na duração do movimento, com o pico perto do meio
def ar(b, d, g=.5, pan=(0, 0), tonal=1.0):
    n = int(max(.22, dur_(b, d)) * SR * 1.25); x = np.tile(filt(F["sopro"][:int(.36 * SR)], "highpass", 180), (1 + n // int(.3 * SR), 1))[:n]
    r = rng.standard_normal((n, 2)).astype(np.float32); u = np.linspace(0, 1, n); env = (np.sin(np.pi * u ** .8) ** 2.2)[:, None]
    lo, hi = filt(r, "bandpass", [250, 900]), filt(r, "bandpass", [900, 3800]); m = env ** 1.5
    y = (lo * (1 - m) + hi * m * .7) * env * .55 + x * env * .25; p = np.linspace(pan[0], pan[1], n); y = y / np.abs(y).max(); y[:, 0] *= np.sqrt(1 - p); y[:, 1] *= np.sqrt(1 + p); put(y.astype(np.float32), b - .06, g)
# roda: cada tique no instante exato em que um item passa pelo centro (mesmas curvas da imagem)
def roda(b0, b1, pos, g=.35):
    bs = np.linspace(b0, b1, 4000); q = np.floor(pos(bs) + .5); ult = -9
    for i in np.where(np.diff(q) != 0)[0]:
        if seg(bs[i]) - (seg(ult) if ult >= 0 else -9) < .028: continue
        ult = bs[i]; f = (bs[i] - b0) / (b1 - b0); put(tom(F["tique"], 1 + .12 * rng.random()), bs[i], g * (.55 + .45 * f), rng.uniform(-.25, .25))
out4 = lambda p: 1 - (1 - np.clip(p, 0, 1)) ** 4
io = lambda p: np.where(np.clip(p, 0, 1) < .5, 8 * np.clip(p, 0, 1) ** 4, 1 - 8 * (1 - np.clip(p, 0, 1)) ** 4)
im = np.zeros(int(1.1 * SR)); tt = np.arange(len(im)) / SR; sala = np.stack([rng.standard_normal(len(im)) * np.exp(-tt * 6.5) for _ in range(2)], 1); sala = filt(sala, "bandpass", [300, 5000])
def rev(x):
    n = len(x) + len(sala); L = 1 << int(np.ceil(np.log2(n))); y = np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(sala, L, axis=0), L, axis=0)[:len(x)]; return y / np.abs(y).max()
TOM = [1, 1.12, 1.26, 1.12, 1.33, 1.5]                # sobe com a sequência, sem virar melodia

for ev in T["som"]:
    b, k, p = ev[0], ev[1], (ev[2] if len(ev) > 2 else 0)
    if k == "giro":
        if b == 0: roda(0, 1.95, lambda x: -19 + 19 * out4((x + .35) / 2.25), .68)
        elif b == 4: roda(4, 4.95, lambda x: 4 * io((x - 4) / .9), .75)
        else: ar(b, 1.3, .3, (-.6, .6))
    elif k == "trava": put(F["trava"], b, .5 if b > 70 else .8, 0, True)
    elif k == "aperta": put(estica(F["suga"], dur_(b, p)), b, .55 if b < 20 else .4); ar(b, p, .35)
    elif k == "linha": put(F["swish"], b, .4, 0, True); put(tom(F["corda"], 1.25), b, .4)
    elif k == "corda": put(tom(F["corda"], [1, .84, 1.12][p % 4]), b, [.85, .95, .5][p % 4]); put(tom(F["soco"], .8), b, .25)
    elif k == "estica": put(estica(filt(F["estica"], "lowpass", 2600), dur_(b, p)), b, .3)
    elif k == "pingo": put(F["pingo"], b, .55)
    elif k == "queda": ar(b, p * 1.1, .55 if b < 20 else .4)
    elif k == "impacto": put(filt(F["impacto"], "highpass", 50), b, .62 * min(1.15, p), 0, False, .3, .12); put(tom(F["soco"], 1.1), b, .5)
    elif k == "soco": put(F["soco"], b, .7, 0, False, .15, .06); put(F["swish"], b, .16, 0, True)
    elif k == "onda": put(tom(F["soco"], .75), b, .4); ar(b, 1.2, .2)
    elif k == "pisca": put(tom(F["tique"], .8), b, .3); put(tom(F["tique"], 1.1), b + .22, .2)
    elif k == "sopro": ar(b, p, .5, (-.5, .5) if int(b) % 2 else (.5, -.5))
    elif k == "bloco": put(tom(F["trava"], [.7, .76, .84, .92][p % 4]), b, .3, -.35, True); put(tom(F["soco"], 1.5), b, .4)
    elif k == "rola": put(F["swish"], b + .2, .2, 0, True); put(F["tique"], b + .38, .4)
    elif k == "gota": put(tom(F["gota"], TOM[p % 4]), b, 1.0, [-.2, 0, .2, 0, -.4, .4][p % 4]); put(tom(F["pop"], .9 * TOM[p % 4]), b, .4)
    elif k == "fecha": put(estica(F["suga"], dur_(b, .5)), b, .3); put(F["trava"], b + .5, .3, 0, True)
    elif k == "alarme": put(F["vibra"], b, .5); put(F["vibra"], b + .5, .34); put(tom(F["soco"], .9), b, .45)
    elif k == "risco": put(tom(F["swish"], [1, 1.1, 1.2][p % 4]), b + .12, .62, [-.5, .5, 0][p % 3], True)
    elif k == "encolhe": ar(b, p, .45, (0, .3)); put(estica(filt(F["suga"], "lowpass", 1400), dur_(b, p)), b, .22)
    elif k == "pop": put(F["pop"], b, .7)
    elif k == "voz": pass                               # a fala entra por FALAS, em montagem.py
    elif k == "tique": put(tom(F["pop"], [1.3, 1.45, 1.6][p % 4]), b, .3)
    elif k == "carta": put(tom(F["carta"], [1, 1.06, .95, 1.1][p % 4]), b + .12, .8, [-.45, -.15, .15, .45][p % 3], True); put(tom(F["soco"], 1.4), b + .15, .22)
    elif k == "visto": put(tom(F["trava"], [.95, 1.02, 1.1, 1.2][p % 4]), b, .3, [-.45, -.15, .15, .45][p % 3], True); put(tom(F["pop"], [1.1, 1.2, 1.32, 1.48][p % 4]), b, .45, [-.45, -.15, .15, .45][p % 4])
    elif k == "clique": put(F["clique"], b, .95); put(tom(F["soco"], 1.3), b, .3)
    elif k == "agua": put(estica(F["agua"][:int(1.2 * SR)], dur_(b, p) * 1.25), b, .75)
    elif k == "barra": put(tom(F["soco"], [.85, .95, 1.07, 1.2][p % 4]), b, .7, [-.5, -.2, .2, .5][p % 4]); put(tom(F["trava"], [.7, .8, .9, 1][p % 4]), b, .2)
    elif k == "subida": x = F["subida"][-int(dur_(b, p) * SR):]; put(rampa(x, .15, .004), b, .5)
    elif k == "apaga": put(tom(F["trava"], .62), b, .75, 0, True); put(tom(F["soco"], .7), b, .8); put(tom(F["corda"], .7), b, .5)


# ---------- música: tudo em tempos u do filme
t = np.arange(N) / SR / u; X = .012
class Musica:
    """Faixa cortada na grade. k = tempo dentro da faixa (veja musica.py), un = tempo do filme."""
    def __init__(s, arq, bpm, fase): s.m = tom(ler(arq)[int(fase * SR):], T["bpm"] / bpm); s.y = np.zeros((N + SR * 6, 2), np.float32)
    def trecho(s, k, n, extra=X): a = int(k * u * SR); return s.m[a:a + int((n * u + extra) * SR)].copy()
    def cola(s, un, k, n, g=1, i=.003, o=.012, grave=None, extra=X):   # no tempo un do filme entra a faixa a partir do tempo k, por n tempos
        x = s.trecho(k, n, extra); x = filt(x, "lowpass", grave) if grave else x; x = rampa(x, i, o); p = int(un * u * SR); s.y[p:p + len(x)] += x * g
    def silencio(s, a, z, g=0, r=.03): n = len(s.y); e = np.interp(np.arange(n) / SR / u, [a - r, a, z, z + .03], [1, g, g, 1]).astype(np.float32); s.y *= e[:, None]
    def repique(s, a, passo, vezes, sobe=.25):         # gagueja: repete um pedaço curto até o próximo golpe
        p = int(a * u * SR); n = int(passo * u * SR); y = rampa(s.y[p:p + n].copy(), .002, .006)
        for v in range(vezes): s.y[p + v * n:p + (v + 1) * n] = y * (1 - sobe + sobe * v / max(1, vezes - 1))
    def golpe_final(s, un, k, seg_=1.9):               # último tempo da faixa com cauda de sala: o filme acaba, não é cortado
        g = rampa(s.trecho(k, .95, 0), .002, .12); n = int(seg_ * SR); r = np.random.default_rng(3); ir = filt(filt(r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2)[:, None], "lowpass", 3200), "highpass", 70); L = 1 << int(np.ceil(np.log2(len(g) + n)))
        c = np.fft.irfft(np.fft.rfft(g, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:n]; c = c / np.abs(c).max() * .55; c[:len(g)] += g; c = rampa(c.astype(np.float32), .002, .4); p = int(un * u * SR); s.y[p:p + len(c)] += c
FALAS, GANHO_FX, GANHO_VOZ, REFERENCIA = [], .5, .95, None
exec(compile(open("montagem.py").read(), "montagem.py", "exec"))
M = Musica(FAIXA, BPM_FAIXA, FASE); montar(M); mus = filt(M.y[:N], "highpass", 28); a, z = REFERENCIA or (0, T["fim"]); mus = mus / (np.sqrt((mus[int(a * u * SR):int(z * u * SR)] ** 2).mean()) + 1e-9) * .16
# ---- a imagem le a musica: envelopes a 120 Hz em musica.js
def exporta(x):
    F = 120; mono = x.mean(1)                             # quadros por posicao exata: 44100/120 nao e inteiro, arredondar escorrega 95 ms em 70 s
    def media(y, hz): M = int(len(y) / SR * hz); ix = np.round(np.arange(M + 1) * SR / hz).astype(int); ix[-1] = min(ix[-1], len(y)); c = np.r_[0, np.cumsum(y.astype(np.float64))]; return (c[ix[1:]] - c[ix[:-1]]) / np.maximum(1, ix[1:] - ix[:-1])
    R = lambda y: np.sqrt(media(y ** 2, F)); B_ = lambda a, b: filt(mono[:, None], "bandpass", [a, b], 2)[:, 0]
    ATR = 13                                              # atraso da propria medida, em ms
    def golpes(y, tau, th):                              # ataques -> pulso que cai
        e = media(np.abs(y), 1000); e = np.convolve(e, np.ones(6) / 6, "same"); d = np.r_[np.zeros(14), np.maximum(0, e[14:] - e[:-14])]; ref = np.quantile(d, .9985); q = np.zeros(int(len(mono) / SR * F) + 2); lst = []
        i = 0
        while i < len(d):
            if d[i] > th * ref and d[i] == d[max(0, i - 80):i + 80].max(): lst.append((i - ATR, min(1, d[i] / ref))); i += 80
            i += 1
        for t0, v in lst:
            a = max(0, int(round(t0 * F / 1000)) - 1); m_ = np.arange(len(q) - a); c_ = v * np.exp(-m_ / F / tau); c_[0] *= .5; q[a:] = np.maximum(q[a:], c_)
        return q, lst
    K_, lk = golpes(B_(35, 130), .13, .3); S_, ls = golpes(B_(900, 4500), .10, .34)
    def suave(v, sob, des):
        o = np.zeros_like(v); y = 0
        for i, a in enumerate(v): y += (a - y) * (sob if a > y else des); o[i] = y
        return o
    L_ = suave(R(B_(30, 140)), .5, .08); L_ /= np.quantile(L_, .97)
    W_ = R(B_(250, 5000)); loc = np.array([W_[max(0, i - 240):i + 240].max() for i in range(len(W_))]); W_ = suave(W_ / np.maximum(loc, W_.max() * .08), .8, .35)
    fr = np.geomspace(45, 9000, 9); EQ = []
    for a, b in zip(fr[:-1], fr[1:]): v = suave(R(B_(a, b)), .7, .10); lo_ = np.array([v[max(0, i - 480):i + 480].max() for i in range(0, len(v), 60)]); lo_ = np.interp(np.arange(len(v)), np.arange(len(lo_)) * 60, lo_); EQ.append(np.clip(v / np.maximum(lo_, v.max() * .1), 0, 1.2))
    E_ = suave(R(mono), .04, .02); E_ /= np.quantile(E_, .95); f2 = lambda v: "[" + ",".join(("%.2f" % min(1.3, max(0, a))).rstrip("0").rstrip(".") for a in v) + "]"
    open("musica.js", "w").write("window.MUS={f:120,k:" + f2(K_) + ",s:" + f2(S_) + ",l:" + f2(L_) + ",w:" + f2(W_) + ",e:" + f2(E_) + ",li:[" + ",".join("%.3f" % a for a in np.cumsum(L_) / F) + "],eq:[" + ",".join(f2(e) for e in EQ) + "]};\n")
    json.dump({"k": [[t0 / 1000 / UU, v] for t0, v in lk], "s": [[t0 / 1000 / UU, v] for t0, v in ls]}, open("out/golpes.json", "w")); print("golpes: grave", len(lk), "caixa", len(ls))
exporta(mus)
# ---------- falas: [tempo u, arquivo, quanto a música abaixa]
for un, arq, ab in FALAS:
    v = ler(arq); a = np.abs(v).max(1); v = v[np.argmax(a > .04):len(a) - np.argmax(a[::-1] > .02)]; d = len(v) / SR; v = filt(v, "highpass", 120); v = v / np.abs(v).max(); v = np.concatenate([rampa(v, .003, .05), np.zeros((int(.5 * SR), 2), np.float32)]); v = v + rev(v).astype(np.float32) * .16
    p = int(un * u * SR); v = v[:N - p]; fxs[p:p + len(v)] += v * GANHO_VOZ / GANHO_FX * .5; n = int((d + .25) * SR); e = np.concatenate([np.ones(int(d * SR)), np.linspace(1, 0, n - int(d * SR))])[:N - p] * ab; duck[p:p + len(e)] = np.maximum(duck[p:p + len(e)], e); print(f"fala {arq}: {d:.2f} s em u{un}")
mus *= (1 - np.minimum(duck * 1.25, .8))[:, None]; mus = np.tanh(mus * 1.5) / 1.5; fxs = fxs + rev(filt(fxs, "highpass", 200)).astype(np.float32) * .09
mix = np.tanh((mus + fxs * GANHO_FX) * 1.15) / 1.15 * np.interp(t, [0, T["fim"] - 1.4, T["fim"]], [1, .8, 0]).astype(np.float32)[:, None]
def grava(x, f): w = wave.open(f, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
os.makedirs("out", exist_ok=True); grava(mix, "out/cru.wav"); grava(mus, "out/so-musica.wav"); grava(fxs * GANHO_FX, "out/so-efeitos.wav")
r = subprocess.run("ffmpeg -nostdin -hide_banner -i out/cru.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null -".split(), capture_output=True, text=True).stderr; j = json.loads(r[r.rindex("{"):r.rindex("}") + 1]); g = -14 - float(j["input_i"])
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "out/cru.wav", "-af", f"volume={g}dB,alimiter=limit=0.87:level=false:attack=3:release=60", "-ar", "48000", "out/som.wav"], check=True)
niv = lambda x: " ".join("%4.0f" % (20 * np.log10(np.sqrt((x[i:i + int(8 * u * SR)] ** 2).mean()) + 1e-6)) for i in range(0, len(x) - int(4 * u * SR), int(8 * u * SR)))
print("a cada 8 tempos, música ", niv(mus)); print("a cada 8 tempos, efeitos", niv(fxs * GANHO_FX)); print(f"out/som.wav pronto, {T['fim'] * u:.1f} s")

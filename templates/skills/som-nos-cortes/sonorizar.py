#!/usr/bin/env python3
"""sonorizar.py: assiste ao vídeo, acha onde algo acontece e põe o som certo no instante certo.
  sonorizar.py achar    video.mp4 [--densidade 1.1]      som/eventos.md (ler) e som/eventos.json (corrigir)
  sonorizar.py montar   video.mp4 [--efeitos 0.8] [--fundo 1.0] [--musica faixa.mp3] [--sons pasta]
  sonorizar.py conferir video.mp4                        mede o atraso entre imagem e som de cada evento
Tipos: corte (troca seca), passagem (movimento de tela), golpe (o momento grande), detalhe (algo pequeno aparece)."""
import glob, json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfilt, resample
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 48000; FF = os.environ.get("FF", "ffmpeg"); arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p; rod = lambda c, **k: subprocess.run(c, capture_output=True, **k)
FPS, LW, LH = 30, 160, 90
def quadros(f): return np.frombuffer(rod([FF, "-nostdin", "-v", "error", "-i", f, "-an", "-vf", f"fps={FPS},scale={LW}:{LH},format=yuv444p", "-f", "rawvideo", "-"]).stdout, np.uint8).reshape(-1, 3, LH, LW)
def desloca(a, b):
    """para que lado a imagem andou entre dois quadros (correlação de fase)"""
    j = np.hanning(LH)[:, None] * np.hanning(LW)[None, :]; A, B = np.fft.rfft2((a - a.mean()) * j), np.fft.rfft2((b - b.mean()) * j); R = A * B.conj(); c = np.fft.irfft2(R / (np.abs(R) + 1e-6), s=(LH, LW)); i = int(c.argmax()); y, x = divmod(i, LW); return (x - LW if x > LW // 2 else x), (y - LH if y > LH // 2 else y), float(c.max())
def achar(f):
    Q = quadros(f).astype(np.float32); n = len(Q); Y = Q[:, 0]; d = np.abs(np.diff(Q, axis=0)); D = np.r_[0, d.mean((1, 2, 3))]; area = np.r_[0, (d.max(1) > 18).mean((1, 2))]; toda = np.r_[0, (d.max(1) > 7).mean((1, 2))]; luz = Y.mean((1, 2)); h = np.array([np.histogram(q, 24, (0, 255))[0] / q.size for q in Y]); H = np.r_[0, np.abs(np.diff(h, axis=0)).sum(1) / 2]
    med = np.array([np.median(np.r_[D[max(0, i - 8):i], D[i + 1:i + 9]]) for i in range(n)]); E = []; usado = np.zeros(n, bool)
    # corte: um quadro só, muito diferente dos vizinhos, com a imagem inteira trocando
    for i in range(1, n):
        if D[i] > max(6, 4.5 * med[i] + 3) and toda[i] > .6 and D[i] == D[max(0, i - 3):i + 4].max() and (H[i] > .16 or area[i] > .7): E.append(dict(tipo="corte", t=i / FPS, a=i / FPS, z=i / FPS, forca=float(D[i]), lado=0.)); usado[max(0, i - 2):i + 3] = True
    # passagem: vários quadros seguidos de movimento grande
    s = np.convolve(np.where(usado, np.minimum(D, med + 1), D), np.ones(3) / 3, "same"); base = np.quantile(s, .5); lim = max(2.2, base * 1.8 + 1.2); i = 1
    while i < n:
        if s[i] > lim:
            j = i
            while j < n and s[j] > lim * .7: j += 1
            if 4 <= j - i <= 75:
                p = i + int(s[i:j].argmax()); vx = [x * c for k in range(max(1, i), min(n, j)) for x, y, c in [desloca(Y[k - 1], Y[k])] if c > .06 and abs(x) < LW * .4]; lado = float(np.clip(np.sum(vx) / 60, -1, 1)) if vx else 0.; A = float(area[i:j].max())
                if A > .2 and not any(e["tipo"] == "corte" and abs(e["t"] - p / FPS) < .1 for e in E): E.append(dict(tipo="passagem", t=p / FPS, a=max(0, i - 1) / FPS, z=j / FPS, forca=float(s[p]), lado=-lado)); usado[i:j] = True
            i = j
        i += 1
    # detalhe: mudança pequena e localizada com a tela quieta
    for i in range(2, n - 1):
        if not usado[max(0, i - 3):i + 4].any() and .0015 < area[i] < .14 and D[i] > .22 + 2.5 * np.median(D[max(0, i - 12):i]) and D[i] == D[max(0, i - 6):i + 7].max(): E.append(dict(tipo="detalhe", t=i / FPS, a=i / FPS, z=i / FPS, forca=float(D[i]), lado=float((np.nonzero(d[i - 1].max(0) > 18)[1].mean() / LW - .5) * 1.4))); usado[i - 1:i + 2] = True
    E.sort(key=lambda e: e["t"]); dur = n / FPS
    # golpe: no máximo 1 a cada 12 s (de 1 a 3): o que mais muda a luz e a cena
    peso = lambda e: e["forca"] * (1 + abs(float(luz[min(n - 1, int(e["t"] * FPS) + 3)] - luz[max(0, int(e["t"] * FPS) - 4)])) / 60) if e["tipo"] != "detalhe" else 0
    G = []
    for e in sorted(E, key=peso, reverse=True):
        if len(G) < max(1, min(3, int(dur / 12))) and peso(e) > 14 and all(abs(e["t"] - g["t"]) > 4 for g in G) and e["t"] > .8: G.append(e)
    for g in G: g["era"] = g["tipo"]; g["tipo"] = "golpe"
    # som em tudo cansa: respeita a densidade, tirando primeiro o mais fraco e o que está colado em outro
    dens = float(arg("--densidade", 1.1)); ordem = {"golpe": 0, "passagem": 1, "corte": 2, "detalhe": 3}; fica = []
    for e in sorted(E, key=lambda e: (ordem[e["tipo"]], -e["forca"])):
        perto = [x for x in fica if abs(x["t"] - e["t"]) < (.22 if e["tipo"] != "detalhe" else .3)]
        if not perto and len(fica) < max(3, dens * dur): fica.append(e)
    for e in E: e["usa"] = e in fica; e["ganho"] = {"golpe": 1., "passagem": .7, "corte": .5, "detalhe": .42}[e["tipo"]]; e["t"], e["a"], e["z"] = (round(e[k], 3) for k in "taz"); e["forca"] = round(e["forca"], 1); e["lado"] = round(e["lado"], 2)
    os.makedirs("som", exist_ok=True); json.dump(dict(duracao=dur, eventos=E), open("som/eventos.json", "w"), indent=1); L = ["# Eventos do vídeo", "", "Olhe o quadro de cada um. Mude `tipo`, `t`, `ganho` ou `usa` em eventos.json.", "", "| tempo | tipo | dura | lado | força | usa |", "|---|---|---|---|---|---|"] + [f"| {e['t']:.2f} | {e['tipo']} | {e['z'] - e['a']:.2f} | {e['lado']:+.1f} | {e['forca']} | {'sim' if e['usa'] else 'não'} |" for e in E]
    open("som/eventos.md", "w").write("\n".join(L) + "\n"); print("\n".join(L)); print(f"\n{len(fica)} sons em {dur:.1f} s ({len(fica) / dur:.1f} por segundo)")
def filt(x, t, f, o=2): return sosfilt(butter(o, f, t, fs=SR, output="sos"), x, axis=0)
def ler(f, est=True): return np.frombuffer(rod([FF, "-nostdin", "-v", "error", "-i", f, "-vn", "-ac", "2" if est else "1", "-ar", str(SR), "-f", "f32le", "-"]).stdout, np.float32).reshape(-1, 2 if est else 1).copy()
class Banco:
    """sons da pasta (--sons), nomeados pelo tipo: ar_*.wav, impacto_*.wav, soco_*, tique_*, pop_*, swish_*, subida_*. Sem pasta, os sintetizados."""
    def __init__(s, pasta):
        s.d = {}; s.k = {}; p = os.path.expanduser("~/.cache/som-nos-cortes")
        if not glob.glob(p + "/*.wav"): rod([sys.executable, os.path.join(AQUI, "motor", "sfx.py"), p])
        for q in ([pasta] if pasta else []) + [p]:
            for f in sorted(glob.glob(q + "/*.*")): n = os.path.basename(f).split(".")[0].split("_")[0].split("-")[0].lower(); (n not in s.d or s.d[n][0].startswith(q)) and s.d.setdefault(n, []).append(f)
    def pega(s, n): l = s.d[n]; i = s.k.get(n, 0); s.k[n] = i + 1; x = ler(l[i % len(l)]); m = np.abs(x).max(1); x = x[np.argmax(m > m.max() * .04):]; return x / (np.abs(x).max() + 1e-9)
def tom(x, r): return resample(x, max(8, int(len(x) / r)), axis=0).astype(np.float32)
def montar(f):
    P = json.load(open("som/eventos.json")); N = int(P["duracao"] * SR); y = np.zeros((N + SR * 3, 2), np.float32); duck = np.zeros(N, np.float32); r = np.random.default_rng(4); B = Banco(arg("--sons")); V = [e for e in P["eventos"] if e.get("usa", True)]
    def put(x, t, g, lado=0., pico=False):
        i = int(t * SR) - (int(np.abs(x).max(1).argmax()) if pico else 0); x = x[max(0, -i):]; i = max(0, i); x = x[:len(y) - i]; y[i:i + len(x)] += x * g * np.array([np.sqrt((1 - lado * .7) / 2), np.sqrt((1 + lado * .7) / 2)], np.float32) * 1.414
    def ar(e, g):                                          # ar com a duração do movimento, o pico no pico e andando para o lado certo
        d = max(.24, (e["z"] - e["a"]) * 1.3); a = min(e["a"], e["t"] - .10); n = int(d * SR); p = np.clip((e["t"] - a) / d, .25, .8); u = np.linspace(0, 1, n); env = np.where(u < p, (u / p) ** 2.2, ((1 - u) / (1 - p)) ** 1.7)[:, None]; v = r.standard_normal((n, 2)).astype(np.float32); w = min(1.6, .6 + e["forca"] / 30)
        x = (filt(v, "bandpass", [220, 900]) * (1 - env) + filt(v, "bandpass", [700, min(9000, 3200 * w)]) * env * .75) * env; x /= np.abs(x).max(); l = np.linspace(-e["lado"], e["lado"], n); x[:, 0] *= np.sqrt(np.clip(1 - l, 0, 2)); x[:, 1] *= np.sqrt(np.clip(1 + l, 0, 2)); put(x.astype(np.float32), a, g * .5)
    for k, e in enumerate(V):
        g, t = e["ganho"], e["t"]
        if e["tipo"] == "passagem": ar(e, g); put(tom(B.pega("soco"), 1.5), e["z"] - .03, g * .16, e["lado"])
        elif e["tipo"] == "corte": put(B.pega("swish"), t, g * .45, r.uniform(-.4, .4), True); put(tom(B.pega("soco"), 1.15 + .1 * (k % 3)), t, g * .34)
        elif e["tipo"] == "detalhe": put(tom(B.pega("pop" if k % 2 else "tique"), 1 + .08 * (k % 4)), t, g * .55, e["lado"])
        elif e["tipo"] == "golpe":
            livre = t - max([x["t"] for x in V if x["t"] < t - .01] + [0]); s = B.pega("subida"); d = min(1.6, livre - .1, t)
            if d > .5: x = s[-int(d * SR):].copy(); x[:int(.2 * SR)] *= np.linspace(0, 1, int(.2 * SR))[:, None]; put(x, t - d - .03, g * .32)
            put(B.pega("impacto"), t, g * .9); put(B.pega("soco"), t, g * .4); i = int(t * SR); q = np.r_[np.ones(int(.18 * SR)), np.linspace(1, 0, int(.5 * SR))][:N - i]; duck[i:i + len(q)] = np.maximum(duck[i:i + len(q)], q * .45)
            i = int(max(0, t - .14) * SR); duck[i:int(t * SR)] = .8                # respiro antes do golpe: é o que faz ele parecer grande
    im = r.standard_normal((SR, 2)) * np.exp(-np.arange(SR) / SR * 7)[:, None]; im = filt(im, "bandpass", [350, 5200]); L = 1 << int(np.ceil(np.log2(len(y) + SR))); s = np.fft.irfft(np.fft.rfft(filt(y, "highpass", 220), L, axis=0) * np.fft.rfft(im, L, axis=0), L, axis=0)[:len(y)]; s = s / (np.abs(s).max() + 1e-9) * np.abs(y).max() * .14; fx = (y + s)[:N].astype(np.float32) * float(arg("--efeitos", .8))
    tem = "audio" in rod(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", f], text=True).stdout; mus = arg("--musica"); fundo = np.zeros((N, 2), np.float32)
    for q in ([mus] if mus else []) + ([f] if tem else []): z = ler(q)[:N]; fundo[:len(z)] += z * (float(arg("--fundo", 1.)) if q == mus or not mus else 1.)
    m = fundo * (1 - duck)[:, None] + fx; m = np.tanh(m) if np.abs(m).max() > 1 else m; w = wave.open("som/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m, -1, 1) * 32767).astype("<i2").tobytes()); w.close(); w = wave.open("som/efeitos.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(fx, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
    q = rod([FF, "-nostdin", "-hide_banner", "-i", "som/mix.wav", "-af", "loudnorm=I=-14:TP=-1.3:LRA=11:print_format=json", "-f", "null", "-"], text=True).stderr; I = float(json.loads(q[q.rindex("{"):q.rindex("}") + 1])["input_i"]); g = np.clip(-14 - I, -12, 12) if (tem or mus) else np.clip(-18 - I, -12, 20)
    s = "som/" + os.path.splitext(os.path.basename(f))[0] + "-com-som.mp4"; e = rod([FF, "-nostdin", "-v", "error", "-y", "-i", f, "-i", "som/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"volume={g:.2f}dB,alimiter=limit=0.86:level=false", "-c:a", "aac", "-b:a", "224k", "-movflags", "+faststart", s], text=True); sys.exit(e.stderr) if e.returncode else print(f"{s}: {len(V)} eventos, ajuste {g:+.1f} dB")
def conferir(f):
    P = json.load(open("som/eventos.json")); x = np.abs(ler("som/efeitos.wav")).max(1); n = len(x) // 48; e = np.convolve(x[:n * 48].reshape(n, 48).max(1), np.ones(5) / 5, "same"); ruim = 0
    for v in P["eventos"]:
        if not v.get("usa", True): continue
        i = int(v["t"] * 1000); j = e[max(0, i - 160):i + 160]; d = int(j.argmax()) - min(i, 160); mudo = j.max() < .01; larg = 95 if v["tipo"] == "passagem" else 45; r = mudo or abs(d) > larg; ruim += r; print(f"{'!!' if r else 'ok'} {v['t']:6.2f} s {v['tipo']:9s} " + ("SEM SOM" if mudo else f"som a {d:+4d} ms"))
    print("TUDO CERTO" if not ruim else f"{ruim} fora do lugar"); return ruim
if __name__ == "__main__": c = sys.argv[1] if len(sys.argv) > 2 else ""; {"achar": achar, "montar": montar, "conferir": conferir}.get(c, lambda *_: print(__doc__))(*sys.argv[2:3])

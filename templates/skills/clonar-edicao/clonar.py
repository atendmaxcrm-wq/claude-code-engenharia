#!/usr/bin/env python3
"""clonar.py: mede a edição de um vídeo de referência e monta as SUAS gravações no mesmo ritmo.
  clonar.py medir    referencia.mp4                  clone/receita.json, receita.md e folha-ref.jpg (cortes, duração, zoom, câmera, cor, batida)
  clonar.py escolher pasta_dos_brutos                clone/montagem.json, montagem.md e folha-brutos.jpg (que pedaço entra em cada plano)
  clonar.py montar   [--formato 1920x1080] [--cor 0.6] [--musica faixa.mp3] [--inicio 0] [--previa]
  clonar.py conferir                                 mede o resultado e compara corte a corte com a referência
Copia o RITMO e o tratamento, nunca as imagens nem a música da referência."""
import glob, json, os, subprocess, sys, numpy as np, cv2
from scipy.signal import butter, sosfilt
FF = os.environ.get("FF", "ffmpeg"); D = "clone"; arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p; rod = lambda c, **k: subprocess.run(c, capture_output=True, **k); le = lambda f: json.load(open(f"{D}/{f}")); cv2.setNumThreads(1)
def grava(f, x): os.makedirs(D, exist_ok=True); json.dump(x, open(f"{D}/{f}", "w"), indent=1, default=float, ensure_ascii=False)
def info(f):
    j = json.loads(rod(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f], text=True).stdout); v = next(s for s in j["streams"] if s["codec_type"] == "video"); a, b = map(int, v["r_frame_rate"].split("/")); return dict(w=v["width"], h=v["height"], fps=a / b, dur=float(j["format"]["duration"]), audio=any(s["codec_type"] == "audio" for s in j["streams"]))
def quadros(f, w, h, a=0, d=None, fps=None):
    p = rod([FF, "-nostdin", "-v", "error"] + (["-ss", f"{a:.4f}"] if a else []) + ["-i", f] + (["-t", f"{d:.4f}"] if d else []) + ["-an", "-vf", (f"fps={fps}," if fps else "") + f"scale={w}:{h}:flags=area", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"]).stdout; return np.frombuffer(p, np.uint8)[:len(p) // (w * h * 3) * (w * h * 3)].reshape(-1, h, w, 3)
def cortes(Q):
    q = Q.astype(np.float32); d = np.abs(np.diff(q, axis=0)); m = np.r_[0, d.mean((1, 2, 3))]; toda = np.r_[0, (d.max(3) > 7).mean((1, 2))]; h = np.array([np.histogram(x, 24, (0, 255))[0] / x.size for x in q]); H = np.r_[0, np.abs(np.diff(h, axis=0)).sum(1) / 2]; n = len(q); r = [0]
    for i in range(1, n):
        viz = np.r_[m[max(0, i - 7):i], m[i + 1:i + 8]]; med = np.median(viz) if len(viz) else 0
        if m[i] > max(6, 3.2 * med + 3) and toda[i] > .55 and m[i] == m[max(0, i - 2):i + 3].max() and (H[i] > .10 or m[i] > 22) and i - r[-1] >= 3: r.append(i)
    return r
def casa(a, b):
    """escala e deslocamento da câmera entre dois quadros, por pontos que casam"""
    o = cv2.ORB_create(900, fastThreshold=7); ka, da = o.detectAndCompute(a, None); kb, db = o.detectAndCompute(b, None)
    if da is None or db is None or len(ka) < 12 or len(kb) < 12: return None
    m = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, True).match(da, db), key=lambda x: x.distance)[:260]
    if len(m) < 12: return None
    M, ok = cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in m]), np.float32([kb[x.trainIdx].pt for x in m]), method=cv2.RANSAC, ransacReprojThreshold=1.6)
    if M is None or ok.sum() < 10 or ok.mean() < .3: return None
    s = float(np.hypot(M[0, 0], M[1, 0])); h, w = a.shape; c = M @ np.array([w / 2, h / 2, 1]); return s, (c[0] - w / 2) / w, (c[1] - h / 2) / h
def camera(q, fps):
    g = [cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in q]; n = len(g)
    if n < 4: return dict(zoom=1., meio=.5, dx=0., dy=0., certeza=0.)
    pa = max(1, int(fps * .35)); I = sorted(set(list(range(0, n - 1, pa)) + [n - 1])); s = [0.]; x = y = 0.; bom = 0
    for a, b in zip(I[:-1], I[1:]):
        r = casa(g[a], g[b]); bom += r is not None
        if r and .7 < r[0] < 1.45: s.append(s[-1] + np.log(r[0])); x += r[1]; y += r[2]
        else: s.append(s[-1])
    z = float(np.exp(s[-1] * (n + 1) / max(1, n - 1))); return dict(zoom=round(z, 3), meio=round(float(np.interp(.5, np.array(I) / (n - 1), s) / s[-1]) if abs(s[-1]) > .02 else .5, 2), dx=round(x, 3), dy=round(y, 3), certeza=round(bom / max(1, len(I) - 1), 2))
def cor(q): L = cv2.cvtColor(q[len(q) // 2].astype(np.float32) / 255, cv2.COLOR_BGR2Lab).reshape(-1, 3); return dict(media=L.mean(0).round(2).tolist(), desvio=(L.std(0) + .01).round(2).tolist())
def batida(f):
    x = np.frombuffer(rod([FF, "-nostdin", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"]).stdout, np.float32)
    if len(x) < 48000 * 4: return None
    e = sum(np.abs(sosfilt(butter(2, c, t, fs=48000, output="sos"), x))[:len(x) // 480 * 480].reshape(-1, 480).mean(1) * p for c, t, p in ((130, "lowpass", 1.), ([1000, 5000], "bandpass", 2.))); d = np.maximum(0, np.diff(e)); d = np.minimum(d, np.quantile(d, .99)); m = (0,)
    for b in np.arange(75, 176, .25):
        T = 6000 / b
        for f0 in np.arange(0, T, 2): i = (f0 + np.arange(int((len(d) - f0) / T)) * T).astype(int); m = max(m, (float(d[i].mean()), float(b), float(f0 / 100)))
    return dict(bpm=m[1], fase=m[2], forca=round(m[0] / (d.mean() + 1e-9), 2))
def folha(L, saida, col=8):
    w, h = 240, 135; T = [cv2.resize(x, (w, h)) for x in L]; T += [np.zeros((h, w, 3), np.uint8)] * (-len(T) % col); cv2.imwrite(saida, np.vstack([np.hstack(T[i:i + col]) for i in range(0, len(T), col)]))
def medir(f, saida="receita"):
    I = info(f); k = 320 / I["w"]; w, h = 320, max(2, int(I["h"] * k) // 2 * 2); Q = quadros(f, w, h); fps = I["fps"]; C = cortes(Q) + [len(Q)]; B = batida(f) if I["audio"] else None; P = []
    for i, (a, b) in enumerate(zip(C[:-1], C[1:])):
        q = Q[a:b]; mv = float(np.abs(np.diff(q[:, ::3, ::3].astype(np.float32), axis=0)).mean()) if b - a > 1 else 0.; p = dict(n=i, quadro=a, dura=b - a, t=round(a / fps, 3), seg=round((b - a) / fps, 3), **camera(q[1:-1] if b - a > 6 else q, fps), cor=cor(q), movimento=round(mv, 2)); s = 60 / B["bpm"] if B else 0
        if B and a: x = (a / fps - B["fase"]) / (s / 2); p["na_batida"] = bool(abs(x - round(x)) * s / 2 < .06)
        P.append(p)
    r = dict(arquivo=os.path.basename(f), w=I["w"], h=I["h"], fps=fps, quadros=len(Q), batida=B, planos=P); grava(saida + ".json", r)
    if saida == "receita":
        folha([Q[(a + b) // 2] for a, b in zip(C[:-1], C[1:])], f"{D}/folha-ref.jpg"); S = [p["seg"] for p in P]; nb = [p["na_batida"] for p in P if "na_batida" in p]
        T = [f"# Receita de {r['arquivo']}", "", f"{len(P)} planos em {len(Q) / fps:.1f} s, mediana de {np.median(S):.2f} s (de {min(S):.2f} a {max(S):.2f}). " + (f"Música perto de {B['bpm']:.0f} BPM, {100 * np.mean(nb):.0f}% dos cortes na batida." if B and nb else "Sem música medida."), "", "| plano | começa | dura | zoom | câmera anda (x, y) | movimento | claro/cor |", "|---|---|---|---|---|---|---|"] + [f"| {p['n']} | {p['t']:.2f} | {p['seg']:.2f} | {p['zoom']:.2f}x{'' if p['certeza'] > .5 else ' (?)'} | {p['dx']:+.2f}, {p['dy']:+.2f} | {p['movimento']:.1f} | L{p['cor']['media'][0]:.0f} |" for p in P]; open(f"{D}/receita.md", "w").write("\n".join(T) + "\n"); print("\n".join(T))
    return r
def escolher(pasta):
    R = le("receita.json"); A = sorted(x for x in glob.glob(pasta + "/**/*", recursive=True) if x.lower().endswith((".mp4", ".mov", ".mkv", ".webm", ".m4v"))); J = []
    if not A: sys.exit("nenhum vídeo em " + pasta)
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml") if hasattr(cv2, "CascadeClassifier") else None      # o OpenCV 5 tirou; sem ele, a escolha ignora rosto
    for f in A:                                            # janelas de meio segundo: nitidez, luz, movimento, rosto
        I = info(f); w, h = 320, max(2, int(I["h"] * 320 / I["w"]) // 2 * 2); q = quadros(f, w, h, fps=6)
        for i in range(0, max(1, len(q) - 2), 3):
            g = cv2.cvtColor(q[i], cv2.COLOR_BGR2GRAY); J.append(dict(f=os.path.abspath(f), t=i / 6, dur=I["dur"], nit=float(cv2.Laplacian(g, cv2.CV_64F).var()), luz=float(g.mean()), mov=float(np.abs(np.diff(q[i:i + 4].astype(np.float32), axis=0)).mean()) if len(q) > i + 1 else 0., rosto=int(cas is not None and len(cas.detectMultiScale(g, 1.15, 5, minSize=(24, 24))) > 0), img=q[i]))
    nit = np.array([j["nit"] for j in J]); mv = np.array([j["mov"] for j in J]); rk = lambda v: np.argsort(np.argsort(v)) / max(1, len(v) - 1); N, M = rk(nit), rk(mv); alvo = rk(np.array([p["movimento"] for p in R["planos"]])); uso, M2, vistos = [], [], {}
    for p, am in zip(R["planos"], alvo):
        me = (-1e9, None); d = p["seg"]
        for i, j in enumerate(J):
            if j["t"] + d + .1 > j["dur"]: continue
            sobra = min([abs(j["t"] - t) for f, t, dd in uso if f == j["f"]] + [99]); s = .9 * N[i] - .8 * abs(M[i] - am) + .15 * j["rosto"] - (.6 if j["luz"] < 28 or j["luz"] > 235 else 0) - (1.6 if uso and uso[-1][0] == j["f"] and len(A) > 1 else 0) - (2.5 if sobra < d + .4 else 0) - .22 * vistos.get(j["f"], 0)
            if s > me[0]: me = (s, i)
        if me[1] is None: sys.exit(f"nenhum bruto tem {d:.1f} s para o plano {p['n']}")
        j = J[me[1]]; uso.append((j["f"], j["t"], d)); vistos[j["f"]] = vistos.get(j["f"], 0) + 1; M2.append(dict(plano=p["n"], arquivo=j["f"], de=round(j["t"], 2), quadros=p["dura"], zoom=p["zoom"] if p["certeza"] > .5 else 1., meio=p["meio"], dx=float(np.clip(p["dx"], -.12, .12)) if p["certeza"] > .5 else 0., dy=float(np.clip(p["dy"], -.12, .12)) if p["certeza"] > .5 else 0., x=.5, y=.5)); J[me[1]]["_"] = 1
    grava("montagem.json", M2); folha([next(j["img"] for j in J if j["f"] == m["arquivo"] and abs(j["t"] - m["de"]) < .01) for m in M2], f"{D}/folha-brutos.jpg"); T = ["# Montagem", "", "Compare folha-brutos.jpg com folha-ref.jpg, plano a plano. Troque `arquivo`, `de` (segundo em que começa), `x` e `y` (centro do enquadramento) em montagem.json.", "", "| plano | gravação | de | dura | zoom |", "|---|---|---|---|---|"] + [f"| {m['plano']} | {os.path.basename(m['arquivo'])} | {m['de']:.2f} | {m['quadros'] / R['fps']:.2f} | {m['zoom']:.2f}x |" for m in M2]; open(f"{D}/montagem.md", "w").write("\n".join(T) + "\n"); print("\n".join(T))
def montar():
    R, M = le("receita.json"), le("montagem.json"); fps = R["fps"]; fo = arg("--formato"); W, H = map(int, fo.split("x")) if fo else (R["w"] // 2 * 2, R["h"] // 2 * 2); forca = float(arg("--cor", .6))
    if "--previa" in sys.argv: k = min(1, 640 / max(W, H)); W, H = int(W * k) // 2 * 2, int(H * k) // 2 * 2
    mus = arg("--musica"); s = f"{D}/{'previa' if '--previa' in sys.argv else 'final'}.mp4"; p = subprocess.Popen([FF, "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", f"{fps:.6f}", "-i", "-"] + (["-ss", arg("--inicio", "0"), "-i", mus] if mus else []) + ["-map", "0:v"] + (["-map", "1:a", "-c:a", "aac", "-b:a", "224k", "-shortest", "-af", "aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.3,aresample=48000"] if mus else []) + ["-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", s], stdin=subprocess.PIPE)
    for m, pl in zip(M, R["planos"]):
        I = info(m["arquivo"]); k = max(W / I["w"], H / I["h"]) * 1.0; zmax = max(1, m["zoom"], 1 / m["zoom"]); folga = 1 + 2 * max(abs(m["dx"]), abs(m["dy"])); w, h = int(I["w"] * k + 1) // 2 * 2, int(I["h"] * k + 1) // 2 * 2; n = m["quadros"]; c = subprocess.Popen([FF, "-nostdin", "-v", "error", "-ss", f"{m['de']:.4f}", "-i", m["arquivo"], "-an", "-vf", f"fps={fps:.6f},scale={w}:{h}:flags=lanczos", "-frames:v", str(n), "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE); T = None; q = None
        for i in range(n):
            b = c.stdout.read(w * h * 3)
            if len(b) == w * h * 3: q = np.frombuffer(b, np.uint8).reshape(h, w, 3)
            if q is None: sys.exit(f"não li {m['arquivo']} em {m['de']} s")
            u = i / max(1, n - 1); g = np.log(.5) / np.log(np.clip(m["meio"], .15, .85)) if m["meio"] else 1; e = u ** (1 / g) if g else u; z0 = 1 if m["zoom"] >= 1 else 1 / m["zoom"]; z = z0 * np.exp(np.log(m["zoom"]) * e) * folga; cx = m["x"] * w - (m["dx"] * (e - .5)) * W / 1; cy = m["y"] * h - (m["dy"] * (e - .5)) * H; cx = np.clip(cx, W / 2 / z, w - W / 2 / z); cy = np.clip(cy, H / 2 / z, h - H / 2 / z)
            o = cv2.warpAffine(q, np.float32([[z, 0, W / 2 - z * cx], [0, z, H / 2 - z * cy]]), (W, H), flags=cv2.INTER_CUBIC if z > 1.01 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            if forca > 0:                                  # aproxima luz, contraste e cor do plano da referência, sem trocar a cor das coisas
                L = cv2.cvtColor(o.astype(np.float32) / 255, cv2.COLOR_BGR2Lab)
                if T is None: v = L[::4, ::4].reshape(-1, 3); mu, sd = v.mean(0), v.std(0) + .5; mr, sr = np.array(pl["cor"]["media"]), np.array(pl["cor"]["desvio"]); ga = 1 + (np.clip(sr / sd, .6, 1.6) - 1) * forca; de = np.clip(mr - mu, [-22, -12, -14], [22, 12, 14]) * forca; T = (mu, ga, de)
                o = (np.clip(cv2.cvtColor(((L - T[0]) * T[1] + T[0] + T[2]).astype(np.float32), cv2.COLOR_Lab2BGR), 0, 1) * 255 + .5).astype(np.uint8)
            p.stdin.write(o.tobytes())
        c.stdout.close(); c.wait()
    p.stdin.close(); p.wait() and sys.exit("o ffmpeg parou com erro"); print(f"{s}: {len(M)} planos, {sum(m['quadros'] for m in M) / fps:.1f} s em {W}x{H}")
def conferir():
    R = le("receita.json"); s = f"{D}/final.mp4" if os.path.exists(f"{D}/final.mp4") else f"{D}/previa.mp4"; N = medir(s, "resultado"); a, b = [p["quadro"] for p in R["planos"]], [p["quadro"] for p in N["planos"]]; perto = [min((abs(x - y) for y in b), default=99) for x in a]; ex = sum(v == 0 for v in perto); print(f"cortes no mesmo quadro: {ex} de {len(a)}" + (f"  (fora: {[x for x, v in zip(a, perto) if v]})" if ex < len(a) else ""))
    d = lambda P: np.array([p["cor"]["media"] for p in P]); M = min(len(R["planos"]), len(N["planos"])); print(f"distância de cor média para a referência: {np.linalg.norm(d(R['planos'])[:M] - d(N['planos'])[:M], axis=1).mean():.1f}") if len(a) == len(b) else print("número de planos diferente: um corte entre imagens parecidas pode não aparecer na medida; confira a olho"); return ex, len(a)
if __name__ == "__main__": c = sys.argv[1] if len(sys.argv) > 1 else ""; medir(sys.argv[2]) if c == "medir" else escolher(sys.argv[2]) if c == "escolher" else {"montar": montar, "conferir": conferir}.get(c, lambda: print(__doc__))()

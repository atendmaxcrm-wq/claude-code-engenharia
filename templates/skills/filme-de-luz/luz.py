#!/usr/bin/env python3
"""luz.py: filme feito de pontos de luz (até 150 mil), quadro a quadro, sem placa de vídeo e sem navegador.
  luz.py quadros roteiro.py 1.5 4 9.2 [--saida pasta]      quadros soltos, para compor
  luz.py folha   roteiro.py folha.jpg [--colunas 6] [--n 18]
  luz.py filme   roteiro.py filme.mp4 [--previa] [--musica faixa.mp3] [--inicio 0]
O roteiro é um arquivo Python com FORMAS, CAMERA, DURACAO e o que mais quiser (veja exemplo/roteiro.py)."""
import os, subprocess, sys, zlib, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter
from scipy.signal import butter, sosfilt
AQUI = os.path.dirname(os.path.abspath(__file__)); FF = os.environ.get("FF", "ffmpeg"); arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p
N = 90000; BRANCO, FRIO, QUENTE, VERMELHO = (1., .98, .94), (.72, .84, 1.), (1., .78, .48), (1., .16, .14)
sem = lambda *a: np.random.default_rng(zlib.crc32(repr(a).encode()))


# ================================================================ formas: cada uma devolve pontos (n, 3) e brilho (n,)
class Nuvem:
    def __init__(s, p, b=None, cor=None):
        s.p = np.asarray(p, np.float32); n = len(s.p); s.b = np.ones(n, np.float32) if b is None else np.broadcast_to(np.asarray(b, np.float32), (n,)).copy(); s.cor = None if cor is None else np.broadcast_to(np.asarray(cor, np.float32), (n, 3)).copy(); s.oco = np.zeros(n, np.float32)      # oco = 1: some quando está do outro lado (globo)

    def move(s, x=0, y=0, z=0): s.p = s.p + np.float32([x, y, z]); return s

    def escala(s, k): s.p = s.p * np.float32(k); return s

    def gira(s, eixo, graus):
        a = np.radians(graus); c, q = np.cos(a), np.sin(a); i, j = {"x": (1, 2), "y": (2, 0), "z": (0, 1)}[eixo]; p = s.p.copy(); p[:, i] = c * s.p[:, i] - q * s.p[:, j]; p[:, j] = q * s.p[:, i] + c * s.p[:, j]; s.p = p; return s

    def pinta(s, cor, onde=None): s.cor = np.ones((len(s.p), 3), np.float32) if s.cor is None else s.cor; m = slice(None) if onde is None else onde(s.p); s.cor[m] = cor; return s


def junta(*L):                                         # junta formas; cada uma leva a sua parte dos pontos
    cor = None if all(q.cor is None for q in L) else np.concatenate([q.cor if q.cor is not None else np.ones((len(q.p), 3), np.float32) for q in L]); r = Nuvem(np.concatenate([q.p for q in L]), np.concatenate([q.b for q in L]), cor); r.oco = np.concatenate([q.oco for q in L]); return r


def _mascara(m, n, larg, prof, sm, borda=.35):
    """espalha n pontos numa máscara: a maior parte em malha fina, o resto no contorno, que é o que dá nitidez"""
    y, x = np.nonzero(m > 110); k = np.pad(m > 110, 1); e = (m > 110) & ~(k[:-2, 1:-1] & k[2:, 1:-1] & k[1:-1, :-2] & k[1:-1, 2:]); ye, xe = np.nonzero(e); r = sem("m", sm); ne = int(n * borda); i, j = r.integers(0, len(x), n - ne), r.integers(0, len(xe), ne); passo = max(2, int(np.sqrt(len(x) / max(1, n - ne)) + .5))
    X = np.r_[x[i] // passo * passo + r.uniform(-.25, .25, n - ne) * passo, xe[j] + r.uniform(-.5, .5, ne)]; Y = np.r_[y[i] // passo * passo + r.uniform(-.25, .25, n - ne) * passo, ye[j] + r.uniform(-.5, .5, ne)]; h, w = m.shape; e_ = larg / w; return Nuvem(np.stack([(X - w / 2) * e_, (h / 2 - Y) * e_, r.uniform(-prof, prof, n)], 1), np.r_[np.full(n - ne, .42), np.full(ne, .95)])


def texto(s, largura=6., prof=.05, fonte="Anton.ttf", n=None, espaco=0):
    f = ImageFont.truetype(fonte if os.path.exists(fonte) else f"{AQUI}/fontes/{fonte}", 420); L = s.split("\n"); T = [[f.getlength(c) + espaco * 420 for c in l] for l in L]; W = int(max(map(sum, T)) + 80); H = int(480 * len(L) + 90); im = Image.new("L", (W, H)); d = ImageDraw.Draw(im)
    for k, (l, t) in enumerate(zip(L, T)):
        x = (W - sum(t)) / 2
        for c, a in zip(l, t): d.text((x, 20 + k * 480), c, font=f, fill=255); x += a
    return _mascara(np.asarray(im.crop(im.getbbox())), n or N, largura, prof, s)


def imagem(arq, largura=5., prof=.05, n=None, contorno=.35):
    """logo ou desenho em PNG: usa a transparência; sem ela, o que é claro"""
    im = Image.open(arq); a = np.asarray(im.convert("RGBA")); m = a[..., 3] if a[..., 3].min() < 250 else np.asarray(im.convert("L")); k = 900 / max(m.shape); return _mascara(np.asarray(Image.fromarray(m).resize((int(m.shape[1] * k), int(m.shape[0] * k)))), n or N, largura, prof, arq, contorno)


def globo(r=2., terra=.86, n=None):
    n = n or N; g = sem("globo"); m = np.asarray(Image.open(f"{AQUI}/dados/terra.png").convert("L")); h, w = m.shape; k = np.arange(n * 5); la = np.arcsin(1 - 2 * (k + .5) / len(k)); lo = (k * 2.399963) % (2 * np.pi) - np.pi; t = m[np.minimum(h - 1, ((np.pi / 2 - la) / np.pi * h).astype(int)), np.minimum(w - 1, ((lo + np.pi) / (2 * np.pi) * w).astype(int))] > 0
    i = np.r_[g.choice(np.nonzero(t)[0], int(n * terra)), g.choice(np.nonzero(~t)[0], n - int(n * terra))]; la, lo = la[i], lo[i]; q = Nuvem(np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], 1) * r, np.r_[np.full(int(n * terra), 1.), np.full(n - int(n * terra), .30)]); q.oco[:] = 1; return q


def ponto_no_globo(lat, lon, r=2.): la, lo = np.radians([lat, lon]); return np.float32([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)]) * r


def arco(a, b, alto=.5, n=2500, cor=VERMELHO):         # a, b: (lat, lon)
    p, q = ponto_no_globo(*a, 1), ponto_no_globo(*b, 1); t = np.linspace(0, 1, n)[:, None]; w = np.arccos(np.clip(p @ q, -1, 1)); v = (np.sin((1 - t) * w) * p + np.sin(t * w) * q) / np.sin(w); return Nuvem(v * 2 * (1 + alto * np.sin(np.pi * t) * .5), 2.2, cor)


def esfera(r=2., n=None, casca=1.): n = n or N; g = sem("esf"); v = g.standard_normal((n, 3)); v /= np.linalg.norm(v, axis=1)[:, None]; return Nuvem(v * r * (g.random(n) ** (1 / 3) * (1 - casca) + casca)[:, None])


def galaxia(r=4.5, bracos=3, n=None): n = n or N; g = sem("gal"); d = g.random(n) ** .62; a = g.integers(0, bracos, n) * 2 * np.pi / bracos + d * 5.2 + g.normal(0, .28, n) * (1.25 - d); return Nuvem(np.stack([np.cos(a) * d * r, g.normal(0, .16, n) * (1.1 - d) * r * .35, np.sin(a) * d * r], 1), .45 + 1.1 * (1 - d) ** 2)


def poeira(r=9., n=None): n = n or N; g = sem("po"); return Nuvem(g.uniform(-r, r, (n, 3)) * [1, .6, 1], g.uniform(.05, .6, n) ** 2 * 2)


def tunel(r=2.4, fundo=26., n=None): n = n or N; g = sem("tun"); a = np.round(g.random(n) * 90) / 90 * 2 * np.pi; z = np.round(g.random(n) * 130) / 130 * fundo; return Nuvem(np.stack([np.cos(a) * r, np.sin(a) * r, -z + 4], 1) + g.normal(0, .02, (n, 3)), g.uniform(.4, 1.3, n))


def terreno(l=14., alto=1.1, n=None): n = n or N; k = int(np.sqrt(n)); x, z = np.meshgrid(np.linspace(-l / 2, l / 2, k), np.linspace(-l / 2, l / 2, k)); y = sum(np.sin(x * f + s) * np.cos(z * f * 1.13 + s * 2) / f for f, s in ((.55, 1), (1.2, 2.3), (2.6, 4), (5.3, .7))) * alto; p = np.stack([x, y - 1.2, z], -1).reshape(-1, 3); return Nuvem(p, np.clip(.35 + (p[:, 1] + 1.6) * .5, .2, 1.5))


def cidade(predios=70, l=13., n=None, reflexo=True):
    """prédios de janelas acesas à beira da água"""
    n = n or N; g = sem("cid"); P = []; B = []; C = []; por = n // (2 if reflexo else 1) // predios
    for i in range(predios):
        w = g.uniform(.12, .34); h = (.35 + 2.1 * np.exp(-((i / predios - .5) / .2) ** 2) * g.uniform(.35, 1)) * g.uniform(.65, 1.1); x = -l / 2 + l * (i + g.random()) / predios; z = g.uniform(-1.6, .3); nx, ny = max(3, int(w * 26)), max(5, int(h * 20)); u, v = g.integers(0, nx, por), g.integers(0, ny, por); ac = np.random.default_rng(i).random((nx, ny)) < .5; b = np.where(ac[u, v], g.uniform(.6, 1.5), .06); lado = g.random(por) < .16
        P.append(np.stack([np.where(lado, np.sign(g.random(por) - .5) * w / 2, (u / (nx - 1) - .5) * w * .92) + x, (v + .5) / ny * h, np.full(por, z)], 1) + g.normal(0, .004, (por, 3))); B.append(np.where(lado, .35, b)); C.append(np.broadcast_to(QUENTE if g.random() < .62 else FRIO, (por, 3)))
    p, b, c = np.concatenate(P), np.concatenate(B), np.concatenate(C)
    if reflexo: q = p.copy(); q[:, 1] = -q[:, 1] * .82 - .03; q[:, 0] += np.sin(q[:, 1] * 38 + q[:, 0] * 3) * .035 + g.normal(0, .014, len(q)); p = np.r_[p, q]; b = np.r_[b, b * .30 * np.exp(q[:, 1] * .55)]; c = np.r_[c, c]
    return Nuvem(p, b, c)


def barras(valores, l=6., alto=3., n=None): n = n or N; g = sem("bar"); v = np.float32(valores) / max(valores); k = len(v); i = g.choice(k, n, p=v / v.sum()); w = l / k; f = g.integers(0, 3, n); x, y, z = g.random((3, n)); p = np.stack([(i - (k - 1) / 2) * w + (x - .5) * w * .68, y * v[i] * alto - alto / 2, (z - .5) * w * .5], 1); p[f == 0, 1] = v[i[f == 0]] * alto - alto / 2; p[f == 1, 2] = w * .25; return Nuvem(p, np.where(f == 0, 1.5, .55))


def curva(pontos, grosso=.02, n=None): n = n or N; g = sem("cur"); P = np.float32(pontos); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.sort(g.random(n)) * s[-1]; return Nuvem(np.stack([np.interp(t, s, P[:, k]) for k in range(P.shape[1])] + [np.zeros(n)] * (3 - P.shape[1]), 1) + g.normal(0, grosso, (n, 3)))


def objeto(arq, tamanho=4., n=None):
    """modelo 3D em .obj: pontos nas arestas e nas faces"""
    V, F = [], []
    for l in open(arq, errors="ignore"):
        q = l.split()
        if l.startswith("v "): V.append([float(x) for x in q[1:4]])
        elif l.startswith("f "): k = [int(x.split("/")[0]) for x in q[1:]]; F += [[k[0], k[i], k[i + 1]] for i in range(1, len(k) - 1)]
    V = np.float32(V); F = np.array(F); F = np.where(F > 0, F - 1, F + len(V)); V -= (V.max(0) + V.min(0)) / 2; V *= tamanho / (V.max(0) - V.min(0)).max(); n = n or N; g = sem(arq); T = V[F]; A = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); k = n // 2; i = g.choice(len(F), k, p=A / A.sum()); u, v = g.random((2, k)); m = u + v > 1; u[m], v[m] = 1 - u[m], 1 - v[m]
    f = T[i, 0] + u[:, None] * (T[i, 1] - T[i, 0]) + v[:, None] * (T[i, 2] - T[i, 0]); a = T[:, [0, 1, 2]].reshape(-1, 3); b = T[:, [1, 2, 0]].reshape(-1, 3); c = np.linalg.norm(b - a, axis=1); j = g.choice(len(a), n - k, p=c / c.sum()); w = g.random((n - k, 1)); return Nuvem(np.r_[f, a[j] + w * (b[j] - a[j])], np.r_[np.full(k, .35), np.full(n - k, 1.2)])


# ================================================================ movimento
liso = lambda p: p * p * p * (p * (p * 6 - 15) + 10)


def iguala(q, n, chave):                               # todo mundo com n pontos, em ordem que faz a passagem parecer um corpo só
    g = sem("ig", chave); i = g.permutation(len(q.p))[:n] if len(q.p) >= n else np.r_[np.arange(len(q.p)), g.integers(0, len(q.p), n - len(q.p))]; p = q.p[i]; o = np.lexsort((p[:, 1] + g.normal(0, .25, n), np.round(p[:, 0] * 2.2 + g.normal(0, .35, n)))); i = i[o]; rep = len(q.p) / n if len(q.p) < n else 1.; return q.p[i], q.b[i] * rep, (q.cor[i] if q.cor is not None else np.ones((n, 3), np.float32)), q.oco[i]


def vento(p, t, k=1.): x, y, z = p[:, 0] * k, p[:, 1] * k, p[:, 2] * k; return np.stack([np.sin(y * 1.7 + t) + np.cos(z * 1.3 - t * .7), np.sin(z * 1.6 + t * .9) + np.cos(x * 1.4 + t * .5), np.sin(x * 1.5 - t * .6) + np.cos(y * 1.2 + t)], 1).astype(np.float32)


class Filme:
    def __init__(s, arq):
        s.g = {k: v for k, v in globals().items() if not k.startswith("__")}; exec(compile(open(arq, encoding="utf-8").read(), arq, "exec"), s.g); s.n = s.g.get("PONTOS", N); s.dur = s.g["DURACAO"]; s.cor = np.float32(s.g.get("COR", BRANCO))
        s.F = [dict(t=f[0], jeito=(f[2] if len(f) > 2 else "vento"), dur=(f[3] if len(f) > 3 else 1.6), q=iguala(f[1], s.n, k)) for k, f in enumerate(s.g["FORMAS"])]; r = sem("fase"); s.at = r.random(s.n).astype(np.float32); s.r3 = r.standard_normal((s.n, 3)).astype(np.float32); s.K = None

    def nuvem(s, t):
        k = max([i for i, f in enumerate(s.F) if f["t"] <= t] or [0]); f = s.F[k]; p, b, c, o = f["q"]; viva = s.g.get("VIVA"); mex = lambda q, i: viva(q, t, i) if viva else q; p = mex(p, k)
        if k and t < f["t"] + f["dur"]:
            p0, b0, c0, o0 = s.F[k - 1]["q"]; p0 = mex(p0, k - 1); u = (t - f["t"]) / f["dur"]; j = f["jeito"]
            if j == "varre": x = p[:, 0]; atraso = (x - x.min()) / (np.ptp(x) + 1e-6) * .55 + s.at * .08
            elif j == "explode": atraso = s.at * .22
            elif j == "chuva": atraso = (1 - (p[:, 1] - p[:, 1].min()) / (np.ptp(p[:, 1]) + 1e-6)) * .45 + s.at * .15
            else: atraso = s.at * .42
            e = liso(np.clip((u - atraso) / (1 - atraso.max()), 0, 1))[:, None]; m = np.sin(np.pi * e); q = p0 * (1 - e) + p * e
            if j == "explode": q = q + m * (s.r3 * 1.1 + q * .35)
            elif j == "chuva": q = q + m * (np.float32([0, 1.5, 0]) + s.r3 * .12)
            else: q = q + m * (vento(q, t * 1.2, .8) * .42 + s.r3 * .10)
            return q, b0 * (1 - e[:, 0]) + b * e[:, 0], c0 * (1 - e) + c * e, o0 * (1 - e[:, 0]) ** 3 + o * e[:, 0] ** 3
        return p, b, c, o

    def camera(s, t):
        C = s.g["CAMERA"]; T = np.array([q[0] for q in C]); fv = lambda q: q[3] if len(q) > 3 else 38
        if len(C) == 1: return np.float32(C[0][1]), np.float32(C[0][2]), fv(C[0])
        k = int(np.clip(np.searchsorted(T, t, "right") - 1, 0, len(C) - 2)); a, b = C[k], C[k + 1]; e = liso(np.clip((t - a[0]) / max(1e-6, b[0] - a[0]), 0, 1)); return np.float32(a[1]) * (1 - e) + np.float32(b[1]) * e, np.float32(a[2]) * (1 - e) + np.float32(b[2]) * e, fv(a) * (1 - e) + fv(b) * e

    def desenha(s, t, W, H, sub=3, fps=30):
        """soma cada ponto como luz em três telas (nítida, meio foco, fora de foco), espalha o brilho e revela como filme"""
        G = s.K[min(len(s.K) - 1, int(t * 60))] if s.K is not None else (0, 0, 0); esc = min(W, H) / 1080; T = [np.zeros((H, W, 3), np.float32), np.zeros((H // 2, W // 2, 3), np.float32), np.zeros((H // 6, W // 6, 3), np.float32)]
        for i in range(sub):
            tt = t + i / sub * .7 / fps; p, b, c, o = s.nuvem(tt); cam, al, fov = s.camera(tt); cam = al + (cam - al) * (1 - .018 * G[0]); f = al - cam; dist = np.linalg.norm(f); f = f / dist; d = np.cross(f, [0, 1, 0]); d /= np.linalg.norm(d); u = np.cross(d, f); v = p - cam; z = v @ f; ok = z > .15; k = min(W, H) / 2 / np.tan(np.radians(fov / 2)) * (1 if W >= H else .92); z = np.where(ok, z, 1); X = W / 2 + v @ d / z * k; Y = H / 2 - v @ u / z * k
            foco = s.g.get("FOCO", dist); coc = np.abs(1 / z - 1 / foco) * k * .035 * s.g.get("ABERTURA", 1.); pis = 1 + .28 * np.sin(tt * (3 + 5 * s.at) + s.at * 40); w = b * pis * (foco / z) ** 1.35 * (1 + .55 * G[0]) * 90000 / s.n * esc ** 2; w = w * (1 - o * .95 * ((p * v).sum(1) > 0)); w = np.where(ok, np.minimum(w, 9), 0); m1 = np.clip((coc - .7 * esc) / (1.6 * esc), 0, 1); m2 = np.clip((coc - 3.5 * esc) / (5 * esc), 0, 1)
            for A, r, peso in ((T[0], 1, w * (1 - m1)), (T[1], 2, w * m1 * (1 - m2)), (T[2], 6, w * m2)):
                h, l = A.shape[:2]; x, y = X / r - .5, Y / r - .5; i0, j0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64); fx, fy = x - i0, y - j0; dentro = (i0 >= 0) & (i0 < l - 1) & (j0 >= 0) & (j0 < h - 1) & (peso > 1e-5)
                if not dentro.any(): continue
                i1, j1, fx, fy, q, cc = i0[dentro], j0[dentro], fx[dentro], fy[dentro], peso[dentro] / sub, c[dentro]
                for a, e, g in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
                    ix = (j1 + e) * l + i1 + a
                    for ch in range(3): A[..., ch] += np.bincount(ix, q * g * cc[:, ch], h * l).reshape(h, l).astype(np.float32)
        bl = lambda a, sg: np.stack([gaussian_filter(a[..., k], sg) for k in range(3)], -1); up = lambda a: np.stack([np.asarray(Image.fromarray(a[..., k]).resize((W, H), Image.BICUBIC)) for k in range(3)], -1); red = lambda a, n: a[:a.shape[0] // n * n, :a.shape[1] // n * n].reshape(a.shape[0] // n, n, a.shape[1] // n, n, 3).mean((1, 3))
        I = bl(T[0], .62 * esc) * 1.15 + up(bl(T[1], 1.1 * esc)) * .30 + up(bl(T[2], 1.3 * esc)) * .035; q = red(I, 4); q16 = red(q, 4); I = I + up(bl(q, 2.2 * esc)) * .55 + up(bl(q16, 2.4 * esc)) * .75 + up(bl(q16, 7 * esc)) * (.5 + .8 * G[0]); I = np.maximum(I, 0) * s.cor * s.g.get("BRILHO", 1.) * 2.1
        y, x = np.mgrid[0:H:8, 0:W:8]; vg = np.asarray(Image.fromarray((1 - .42 * (((x / W - .5) * 1.7) ** 2 + ((y / H - .5) * 1.7) ** 2)).clip(.2, 1).astype(np.float32)).resize((W, H), Image.BILINEAR))[..., None]; fim = max(0, min(1, (t + .02) / s.g.get("ABRE", .8), (s.dur - t) / s.g.get("FECHA", .9)))
        I = (1 - np.exp(-I * 1.25)) ** .82 * vg * liso(fim) + np.float32(s.g.get("FUNDO", (.006, .008, .014))) + sem("gr", int(t * 1000)).normal(0, .010, (H, W, 1)); im = (np.clip(I, 0, 1) * 255 + .5).astype(np.uint8)
        for a, z, tx, *o in s.g.get("LEGENDAS", []):
            if a <= t <= z:
                f_ = min(1, (t - a) / .5, (z - t) / .4); m = Image.fromarray(im); q = Image.new("L", (W, H)); ft = ImageFont.truetype(f"{AQUI}/fontes/Texto.ttf", int(min(W, H) * (o[1] if len(o) > 1 else .040))); d_ = ImageDraw.Draw(q); l = d_.textlength(tx, font=ft); d_.text(((W - l) / 2, H * (o[0] if o else .82)), tx, font=ft, fill=int(255 * liso(max(0, f_)))); m.paste((236, 238, 244), mask=q); im = np.asarray(m)
        return im


def golpes(arq, ini, dur):
    """grave e caixa da música, 60 valores por segundo: a imagem pulsa junto"""
    x = np.frombuffer(subprocess.run([FF, "-nostdin", "-v", "error", "-ss", str(ini), "-t", str(dur + 1), "-i", arq, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); n = len(x) // 800; r = []
    for c, t, tau in ((130, "lowpass", .16), ([900, 4000], "bandpass", .11)):
        e = np.abs(sosfilt(butter(2, c, t, fs=48000, output="sos"), x))[:n * 800].reshape(n, 800).mean(1); d = np.r_[0, np.maximum(0, np.diff(e))]; d = np.minimum(1, d / (np.quantile(d, .985) + 1e-9)); d[d < .35] = 0; o = np.zeros(n); v = 0.
        for i in range(n): v = max(d[i], v * np.exp(-1 / 60 / tau)); o[i] = v
        r.append(o)
    return np.stack(r + [np.zeros(n)], 1)


def tam(): W, H = map(int, arg("--formato", "1920x1080").split("x")); k = 1 if "--previa" not in sys.argv else .5; return int(W * k) // 2 * 2, int(H * k) // 2 * 2


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 2 else ""
    if c == "quadros":
        F = Filme(sys.argv[2]); W, H = tam(); p = arg("--saida", "."); os.makedirs(p, exist_ok=True)
        for a in sys.argv[3:]:
            if not a.replace(".", "").isdigit(): break
            Image.fromarray(F.desenha(float(a), W, H)).save(f"{p}/luz-{float(a):06.2f}.jpg", quality=93)
    elif c == "folha":
        F = Filme(sys.argv[2]); n, col = int(arg("--n", 18)), int(arg("--colunas", 6)); W, H = tam(); k = 480 / max(W, H); w, h = int(W * k) // 2 * 2, int(H * k) // 2 * 2; T = [F.desenha((i + .5) * F.dur / n, w, h, 1) for i in range(n)]; T += [np.zeros((h, w, 3), np.uint8)] * (-n % col); Image.fromarray(np.vstack([np.hstack(T[i:i + col]) for i in range(0, len(T), col)])).save(sys.argv[3], quality=90)
    elif c == "filme":
        F = Filme(sys.argv[2]); W, H = tam(); prev = "--previa" in sys.argv; fps = 24 if prev else int(F.g.get("FPS", 30)); m, ini = arg("--musica", F.g.get("MUSICA")), float(arg("--inicio", F.g.get("INICIO", 0))); F.K = golpes(m, ini, F.dur) if m else None; n = int(F.dur * fps); s = sys.argv[3]
        p = subprocess.Popen([FF, "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-"] + (["-ss", str(ini), "-i", m] if m else []) + ["-map", "0:v"] + (["-map", "1:a", "-af", f"afade=t=out:st={F.dur - 1.2:.2f}:d=1.2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.3,aresample=48000", "-c:a", "aac", "-b:a", "224k"] if m else []) + ["-t", str(F.dur), "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-tune", "grain", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", s], stdin=subprocess.PIPE)
        for i in range(n):
            p.stdin.write(F.desenha(i / fps, W, H, 2 if prev else 3, fps).tobytes())
            if i % 60 == 0: print(f"{i}/{n}", flush=True)
        p.stdin.close(); p.wait() and sys.exit("o ffmpeg parou com erro"); print(s, "pronto")
    else: print(__doc__)

#!/usr/bin/env python3
"""cortar.py: tira silêncio, vício, gaguejo e tomada repetida de uma gravação falada, põe legenda, zoom e trata a voz.
  cortar.py ouvir   bruto.mp4 [--lingua pt]                transcreve palavra a palavra e acha as ilhas de fala pelo SOM
  cortar.py plano                                          propõe o que fica e o que sai: plano.md (para ler) e plano.json (para corrigir)
  cortar.py montar  [--formato original|9x16|16x9|1x1] [--sem-legenda] [--sem-zoom] [--cor FFD400] [--altura .17] [--previa]
  cortar.py conferir                                       ouve o resultado de novo e acusa palavra comida e pausa que sobrou
Roda na pasta do projeto (cria corte/). O corte segue a energia da voz, nunca só o tempo da transcrição, que erra até 0,3 s."""
import difflib, json, os, re, shutil, subprocess, sys, unicodedata, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); D = "corte"; SR = 48000; FF = os.environ.get("FF", "ffmpeg")
arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p
rod = lambda c, **k: subprocess.run(c, capture_output=True, **k)
le = lambda f: json.load(open(f"{D}/{f}", encoding="utf-8")); grava = lambda f, x: json.dump(x, open(f"{D}/{f}", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
def limpa(t): return re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode())
def audio(f): return np.frombuffer(rod([FF, "-nostdin", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]).stdout, np.float32)
def energia(x): n = len(x) // 480; e = 20 * np.log10(np.sqrt((x[:n * 480].reshape(n, 480) ** 2).mean(1)) + 1e-6); return np.convolve(e, np.ones(3) / 3, "same")      # 1 valor a cada 10 ms
def ilhas(e, junta=.16, menor=.07):
    """trechos com voz: limiar entre o ruído da sala e a voz desta gravação"""
    chao, voz = np.quantile(e, .08), np.quantile(e, .85); lim = max(chao + 6, min(voz - 26, chao + .38 * (voz - chao))); v = e > lim; r = []; i = 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and v[j:j + int(junta * 100)].any(): j += 1
            r.append([i / 100, j / 100]) if (j - i) / 100 >= menor else None; i = j
        i += 1
    return r, lim
def transcreve(wav, base, lingua):
    """whisper-cli (whisper.cpp, com WHISPER_MODEL) ou qualquer programa com a mesma interface em TRANSCRITOR"""
    p = os.environ.get("TRANSCRITOR") or shutil.which("whisper-cli") or sys.exit("falta transcritor: instale o whisper.cpp (whisper-cli + WHISPER_MODEL) ou aponte TRANSCRITOR para um programa com a mesma interface")
    c = [p, "-f", wav, "-l", lingua, "-ojf", "-ml", "1", "-sow", "-of", base, "-np"] + (["-m", os.environ["WHISPER_MODEL"]] if os.environ.get("WHISPER_MODEL") else []); r = rod(c, text=True)
    if not os.path.exists(base + ".json"): sys.exit("transcritor falhou: " + (r.stderr or r.stdout)[-300:])
    o = [dict(t=s["text"].strip(), a=s["offsets"]["from"] / 1000, z=s["offsets"]["to"] / 1000) for s in json.load(open(base + ".json", encoding="utf-8"))["transcription"]]; return [w for w in o if limpa(w["t"]).strip() or w["t"] in ("é", "É", "é...", "É...")]
VICIO = {"e", "eh", "ee", "eee", "ah", "ahn", "ha", "han", "hum", "hmm", "uh", "um", "hã"}; MULETA = {"tipo", "ne", "entao", "assim", "ai", "bom", "cara"}
MARCA = ("corta", "de novo", "deixa eu repetir", "vou repetir", "repetindo", "errei", "perai", "pera ai", "comecar de novo", "volta", "outra vez", "nao ficou bom")

def ouvir(f):
    os.makedirs(D, exist_ok=True); lg = arg("--lingua", "pt"); rod([FF, "-nostdin", "-v", "error", "-y", "-i", f, "-vn", "-ac", "1", "-ar", "16000", f"{D}/voz16k.wav"]); x = audio(f); e = energia(x); I, lim = ilhas(e); P = transcreve(f"{D}/voz16k.wav", f"{D}/transcricao", lg)
    # cada palavra vai para a ilha de voz mais perto do meio dela
    for w in P: m = (w["a"] + w["z"]) / 2; w["ilha"] = int(np.argmin([0 if a <= m <= z else min(abs(m - a), abs(m - z)) for a, z in I]))
    grava("palavras.json", P); grava("base.json", dict(arquivo=os.path.abspath(f), ilhas=I, limiar=float(lim), duracao=len(x) / SR, lingua=lg)); print(f"{len(P)} palavras, {len(I)} trechos de voz, {len(x) / SR:.1f} s ({sum(z - a for a, z in I):.1f} s falando)")

def plano():
    P, B = le("palavras.json"), le("base.json"); I = B["ilhas"]; F = []                    # frase = ilhas seguidas com pausa curta e sem ponto final no meio
    for i, (a, z) in enumerate(I):
        w = [p for p in P if p["ilha"] == i]; t = " ".join(p["t"] for p in w); novo = not F or a - F[-1]["z"] > .55 or re.search(r"[.!?]$", F[-1]["texto"]) or not F[-1]["ils"]
        if novo: F.append(dict(a=a, z=z, texto=t, ils=[i]))
        else: F[-1]["z"] = z; F[-1]["texto"] = (F[-1]["texto"] + " " + t).strip(); F[-1]["ils"].append(i)
    T = []
    for f in F:
        for i in f["ils"]:
            w = [p for p in P if p["ilha"] == i]; t = " ".join(p["t"] for p in w); s = [q for q in limpa(t).split()] or (["e"] if t else []); T.append(dict(id=len(T), a=I[i][0], z=I[i][1], frase=F.index(f), texto=t or "(som sem palavra)", fica=True, motivo=""))
            if not w: T[-1].update(fica=False, motivo="som sem palavra (respiração, estalo)")
            elif all(q in VICIO for q in s) and re.search(r"é|eh|ah|h[ãu]|uh|um\b", t.lower()): T[-1].update(fica=False, motivo="vício de fala")
    tk = [limpa(f["texto"]).split() for f in F]; tk = [[q for q in s if q not in VICIO] for s in tk]
    for s in tk:
        while len(s) > 1 and s[0] in MULETA: s.pop(0)          # "então, hoje eu vou" compara como "hoje eu vou"
    def sai(n, m): [t.update(fica=False, motivo=m) for t in T if t["frase"] == n and t["fica"]]
    for n in range(len(F)):
        txt = " ".join(tk[n])
        if any(txt == m or (len(tk[n]) <= 6 and (txt.startswith(m) or txt.endswith(m))) for m in MARCA): sai(n, "recado para o editor"); n and len(tk) > n + 1 and difflib.SequenceMatcher(None, tk[n - 1], tk[n + 1]).ratio() > .3 and sai(n - 1, "tomada refeita depois do recado"); continue
        for k in range(n + 1, min(n + 4, len(F))):           # falsa largada ou tomada repetida: fica a ÚLTIMA
            if not tk[n] or not tk[k] or F[k]["a"] - F[n]["z"] > 25: continue
            comum = sum(b.size for b in difflib.SequenceMatcher(None, tk[n], tk[k]).get_matching_blocks()); ini = tk[n][:2] == tk[k][:2] or tk[n][:1] == tk[k][:1] and len(tk[n]) <= 3
            if comum / len(tk[n]) >= (.6 if ini else .8) and (len(tk[n]) > 1 or ini): sai(n, f"repetida melhor na frase {k}"); break
    grava("plano.json", T); L = ["# Plano de corte", "", "Leia inteiro. O programa acerta o óbvio; quem entende o sentido é você. Para mudar, troque `fica` em plano.json (true ou false). Na dúvida, **fica**.", "", "| id | tempo | fica | texto | motivo |", "|---|---|---|---|---|"]
    for t in T: L.append(f"| {t['id']} | {t['a']:.2f} a {t['z']:.2f} | {'sim' if t['fica'] else 'NÃO'} | {t['texto'] if t['fica'] else '~~' + t['texto'] + '~~'} | {t['motivo']} |")
    L += ["", "## Como fica falado", "", " ".join(t["texto"] for t in T if t["fica"])]; open(f"{D}/plano.md", "w", encoding="utf-8").write("\n".join(L) + "\n"); print("\n".join(L)); print(f"\nde {B['duracao']:.1f} s para cerca de {sum(t['z'] - t['a'] + .16 for t in T if t['fica']):.1f} s")

def edl():
    """trechos do bruto que entram: folga antes e depois da voz, pausa máxima de 0,2 s, nunca invadindo o que saiu"""
    T, B = le("plano.json"), le("base.json"); R = []
    for i, t in enumerate(T):
        if not t["fica"]: continue
        ant = T[i - 1]["z"] if i else 0; prox = T[i + 1]["a"] if i + 1 < len(T) else B["duracao"]; a = max(t["a"] - .07, (ant + t["a"]) / 2 if i else 0, 0); z = min(t["z"] + .12, (t["z"] + prox) / 2, B["duracao"])
        if R and i and T[i - 1]["fica"] and a - R[-1]["z"] < .03: R[-1]["z"] = z; R[-1]["ids"].append(t["id"])
        else: R.append(dict(a=a, z=z, ids=[t["id"]], frase=t["frase"]))
    return R, T, B
def rosto(f, tempos):
    try: import cv2
    except ImportError: return None
    if not hasattr(cv2, "CascadeClassifier"): print("aviso: este OpenCV não traz detector de rosto (use opencv-python-headless<5); enquadro pelo centro"); return None
    c = cv2.VideoCapture(f); h = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml"); r = []
    for t in tempos:
        c.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, q = c.read()
        if not ok: continue
        k = 640 / max(q.shape[:2]); g = cv2.cvtColor(cv2.resize(q, None, fx=k, fy=k), cv2.COLOR_BGR2GRAY); d = h.detectMultiScale(g, 1.1, 6, minSize=(40, 40))
        if len(d): x, y, w, a = max(d, key=lambda b: b[2] * b[3]); r.append(((x + w / 2) / g.shape[1], (y + a / 2) / g.shape[0]))
    return tuple(np.median(r, 0)) if r else None
def montar():
    R, T, B = edl(); f = B["arquivo"]; j = json.loads(rod(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-of", "json", f], text=True).stdout)["streams"][0]; W, H = j["width"], j["height"]
    if any(abs(int(s.get("rotation", 0))) in (90, 270) for s in j.get("side_data_list", [])): W, H = H, W
    a, b = map(int, j["r_frame_rate"].split("/")); fps = min(60, a / b); fo = arg("--formato", "original"); alvo = {"9x16": (1080, 1920), "16x9": (1920, 1080), "1x1": (1080, 1080)}.get(fo) or ((W // 2 * 2, H // 2 * 2)); OW, OH = alvo; pq = "--previa" in sys.argv
    if pq: OW, OH = OW // 3 // 2 * 2, OH // 3 // 2 * 2
    c = rosto(f, np.linspace(R[0]["a"], R[-1]["z"], 14)) or (.5, .42); print("rosto em", "%.2f, %.2f" % c); prop = OW / OH; cw, ch = (W, W / prop) if W / H < prop else (H * prop, H)
    fc, seg, zoom, ult = [], [], False, None; n = len(R)
    for i, r in enumerate(R):
        if "--sem-zoom" not in sys.argv and i and r["frase"] != ult: zoom = not zoom
        ult = r["frase"]; k = 1.09 if zoom else 1.0; w, h = cw / k, ch / k; x = min(max(c[0] * W - w / 2, 0), W - w); y = min(max(c[1] * H - h * .40, 0), H - h); d = r["z"] - r["a"]
        fc.append(f"[0:v]trim={r['a']:.4f}:{r['z']:.4f},setpts=PTS-STARTPTS,fps={fps:.4f},crop={int(w) // 2 * 2}:{int(h) // 2 * 2}:{int(x)}:{int(y)},scale={OW}:{OH}:flags=lanczos,setsar=1[v{i}]")
        fc.append(f"[0:a]atrim={r['a']:.4f}:{r['z']:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.008,afade=t=out:st={max(0, d - .012):.4f}:d=0.012[a{i}]"); seg.append(f"[v{i}][a{i}]")
    fc.append("".join(seg) + f"concat=n={n}:v=1:a=1[vc][ac]"); P = le("palavras.json"); t0 = 0; Q = []
    for r in R:                                            # leva cada palavra para o relógio novo
        for w in [p for p in P if any(T[i]["a"] - .02 <= (p["a"] + p["z"]) / 2 <= T[i]["z"] + .02 or p["ilha"] == i for i in r["ids"])]: Q.append(dict(t=w["t"], a=t0 + min(max(w["a"], r["a"]), r["z"]) - r["a"], z=t0 + min(max(w["z"], r["a"]), r["z"]) - r["a"]))
        t0 += r["z"] - r["a"]
    grava("final.json", dict(palavras=Q, duracao=t0, trechos=R)); v = "[vc]"
    if "--sem-legenda" not in sys.argv: legenda(Q, OW, OH); fc.append(f"[vc]ass={D}/legenda.ass:fontsdir='{AQUI}/fontes'[vl]"); v = "[vl]"
    voz = "highpass=f=75,afftdn=nr=10:nf=-28,deesser=i=0.35,equalizer=f=220:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2"
    fc.append(f"[ac]{voz}[am]"); open(f"{D}/filtro.txt", "w").write(";\n".join(fc)); saida = f"{D}/{'previa' if pq else 'final'}.mp4"; cru = f"{D}/cru.mp4"
    r = rod([FF, "-nostdin", "-v", "error", "-y", "-i", f, "-filter_complex_script", f"{D}/filtro.txt", "-map", v, "-map", "[am]", "-c:v", "libx264", "-preset", "veryfast" if pq else "medium", "-crf", "24" if pq else "18", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-f", "matroska", cru], text=True)
    if r.returncode: sys.exit(r.stderr[-1200:])
    m = rod([FF, "-nostdin", "-hide_banner", "-i", cru, "-vn", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], text=True).stderr; q = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    r = rod([FF, "-nostdin", "-v", "error", "-y", "-i", cru, "-c:v", "copy", "-af", f"volume={-14 - float(q['input_i']):.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=80", "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida], text=True); r.returncode and sys.exit(r.stderr[-800:]); os.remove(cru); print(f"{saida}: {B['duracao']:.1f} s viraram {t0:.1f} s em {n} trechos")
def legenda(Q, W, H):
    """3 ou 4 palavras por vez; a que está sendo dita acende na cor da marca"""
    cor = arg("--cor", "FFD400"); bgr = "&H00" + cor[4:6] + cor[2:4] + cor[0:2]; tam = int(min(W * .092, H * .066)); y = int(H * float(arg("--altura", .17 if H > W else .09))); G = []      # altura: baixa o bastante para não cobrir a boca
    for w in Q:
        if not G or len(G[-1]) >= 4 or sum(len(x["t"]) for x in G[-1]) + len(w["t"]) > (18 if H > W else 26) or w["a"] - G[-1][-1]["z"] > .5 or re.search(r"[.!?]$", G[-1][-1]["t"]): G.append([])
        G[-1].append(w)
    ts = lambda s: f"{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}"; L = [f"[Script Info]\nScriptType: v4.00+\nPlayResX: {W}\nPlayResY: {H}\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\nStyle: L,Legenda,{tam},&H00FFFFFF,&H00101010,&H80000000,0,1,{max(2, tam // 14)},{max(1, tam // 26)},2,40,40,{y}\n\n[Events]\nFormat: Layer, Start, End, Style, Text"]
    for n, g in enumerate(G):
        fim = min(g[-1]["z"] + .12, G[n + 1][0]["a"] - .05 if n + 1 < len(G) else 1e9)
        for i, w in enumerate(g):
            a = w["a"] if i else max(0, w["a"] - .04); z = g[i + 1]["a"] if i + 1 < len(g) else fim; txt = " ".join((f"{{\\c{bgr}\\fscx106\\fscy106}}{x['t']}{{\\c&H00FFFFFF\\fscx100\\fscy100}}" if k == i else x["t"]) for k, x in enumerate(g)); z > a and L.append(f"Dialogue: 0,{ts(a)},{ts(z)},L,{re.sub(r'[.,]+$', '', txt)}")
    open(f"{D}/legenda.ass", "w", encoding="utf-8").write("\n".join(L) + "\n")
def conferir():
    f = f"{D}/final.mp4" if os.path.exists(f"{D}/final.mp4") else f"{D}/previa.mp4"; rod([FF, "-nostdin", "-v", "error", "-y", "-i", f, "-vn", "-ac", "1", "-ar", "16000", f"{D}/conf.wav"]); N = transcreve(f"{D}/conf.wav", f"{D}/conf", le("base.json")["lingua"]); A = [limpa(w["t"]) for w in le("final.json")["palavras"] if limpa(w["t"])]; C = [limpa(w["t"]) for w in N if limpa(w["t"])]; ruim = 0
    for op, i, j, k, l in difflib.SequenceMatcher(None, A, C).get_opcodes():
        if op in ("delete", "replace"): ruim += 1; print(f"{'COMIDA' if op == 'delete' else 'diferente'}: '{' '.join(A[i:j])}'" + (f" ouvi '{' '.join(C[k:l])}'" if op == "replace" else "") + f"  (perto de {le('final.json')['palavras'][min(i, len(A) - 1)]['a']:.1f} s)")
    e = energia(audio(f)); I, _ = ilhas(e); P = [(I[i][1], I[i + 1][0] - I[i][1]) for i in range(len(I) - 1) if I[i + 1][0] - I[i][1] > .4]; [print(f"pausa de {d:.2f} s em {t:.1f} s") for t, d in P]; q = rod([FF, "-nostdin", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], text=True).stderr; print("volume", re.findall(r"I:\s+(-?[\d.]+) LUFS", q)[-1], "LUFS"); print("TUDO CERTO" if not ruim and not P else f"{ruim} diferença(s) e {len(P)} pausa(s): ouça esses pontos e corrija o plano.json")
if __name__ == "__main__": c = sys.argv[1] if len(sys.argv) > 1 else ""; ouvir(sys.argv[2]) if c == "ouvir" else {"plano": plano, "montar": montar, "conferir": conferir}.get(c, lambda: print(__doc__))()

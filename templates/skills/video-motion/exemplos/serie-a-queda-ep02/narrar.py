#!/usr/bin/env python3
# Narração do episódio em PARTES (cada parte = 1 chamada, salva na hora; nunca paga 2x a mesma parte).
# Uso: python3 narrar.py <env> [parte]     (sem parte = todas as que faltam)   | python3 narrar.py juntar
# Saídas: assets/parte_N.json (resposta crua), assets/parte_N.mp3; juntar -> assets/narracao.wav + assets/tempos.js/json
import json, os, sys, base64, subprocess, re, urllib.request, urllib.error
VOZ = "N2lVS1w4EtoT3dr4eOWO"; MODELO = "eleven_v4"   # Callum (voz 5 escolhida pelo dono em 21/11; premade, funciona no grátis e no pago)
VEL = 1.15          # velocidade pedida à ElevenLabs (máx. 1.2)
TEMPO = float(open("assets/tempo.txt").read()) if os.path.exists("assets/tempo.txt") else 1.0   # aceleração extra no ffmpeg (atempo), sem mudar o tom
PARTES = [(0, 3), (3, 7), (7, 11), (11, 15), (15, 19), (19, 23), (23, 25)]
PAUSA = 0.7                                             # silêncio entre partes
PAUSAS = {0: 3.4}                                       # depois da abertura entra o cartão de título
BL = [l.strip() for l in open("narracao.txt", encoding="utf-8") if l.strip() and not l.startswith("#")]
def texto(i): a, b = PARTES[i]; return " ... ".join(BL[a:b])
def saldo(k):
    d = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": k}), timeout=60))
    return d["character_count"], d["character_limit"]
def gerar(k, i):
    arq = f"assets/parte_{i}.json"
    if os.path.exists(arq): print("parte", i, "já existe, pulando"); return
    txt = texto(i); u0, lim = saldo(k)
    if u0 + len(txt) > lim: raise SystemExit(f"sem saldo: usados {u0} + {len(txt)} > {lim}")
    body = {"text": txt, "model_id": MODELO, "language_code": "pt", "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.3, "speed": VEL}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_128",
                                 json.dumps(body).encode(), {"xi-api-key": k, "Content-Type": "application/json"})
    try: raw = urllib.request.urlopen(req, timeout=900).read()
    except urllib.error.HTTPError as e: raise SystemExit(f"ERRO {e.code} {e.read().decode()[:400]}")
    open(arq, "wb").write(raw); d = json.loads(raw)
    open(f"assets/parte_{i}.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
    u1, _ = saldo(k); a = d["alignment"]
    print(f"parte {i}: {len(txt)} caracteres, {a['character_end_times_seconds'][-1]:.1f} s, créditos gastos {u1-u0}, saldo usado {u1}/{lim}")
def dur(arq): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]).decode())
def juntar():
    fr, off, wavs, pausas = [], 0.0, [], []
    for i in range(len(PARTES)):
        if not os.path.exists(f"assets/parte_{i}.json"): print("juntando só até a parte", i - 1, "(falta a", i, ")"); break   # junta o que já existe, em ordem
        d = json.load(open(f"assets/parte_{i}.json")); a = d["alignment"]
        w = f"assets/parte_{i}.wav"; subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", f"assets/parte_{i}.mp3", "-af", f"atempo={TEMPO}", "-ar", "48000", "-ac", "1", w], check=True); wavs.append(w)
        ch, st, en = a["characters"], [v / TEMPO for v in a["character_start_times_seconds"]], [v / TEMPO for v in a["character_end_times_seconds"]]
        txt = "".join(ch); bloco = PARTES[i][0]; novo_bloco = True
        # frases: corta em . ! ? (e no " ... " entre blocos)
        pos = 0
        for m in re.finditer(r"[^.!?]+[.!?]+", txt):
            s = m.group(0)
            if not re.search(r"\w", s):
                if "..." in s or s.strip() == "..": pass
                continue
            ini = m.start() + (len(s) - len(s.lstrip())); fim = m.end()
            if txt[max(0, m.start() - 4):m.start() + 2].count(".") >= 3 or s.lstrip().startswith(".."): pass
            pal, wtxt, ws, we = [], "", None, None
            for j in range(ini, fim):
                c = ch[j]
                if c.strip() and c not in ".,?!…:;":
                    if not wtxt: ws = st[j]
                    wtxt += c; we = en[j]
                elif wtxt: pal.append([wtxt, round(ws + off, 3), round(we + off, 3)]); wtxt = ""
            if wtxt: pal.append([wtxt, round(ws + off, 3), round(we + off, 3)])
            if not pal: continue
            fr.append({"t": s.strip(), "s": pal[0][1], "e": pal[-1][2], "p": pal, "parte": i})
        pausas.append(PAUSAS.get(i, PAUSA)); off += dur(w) + pausas[-1]
    # bloco de cada frase: casa pelo texto original
    k = 0
    for b, linha in enumerate(BL):
        n = len([x for x in re.findall(r"[^.!?]+[.!?]+", linha) if re.search(r"\w", x)])
        for f in fr[k:k + n]: f["b"] = b
        k += n
        if k >= len(fr): break
    lst = "assets/lista.txt"; sil = "assets/sil.wav"
    linhas = ""
    for j, w in enumerate(wavs):
        sj = f"assets/sil_{j}.wav"; subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(pausas[j]), "-c:a", "pcm_s16le", sj], check=True)
        linhas += f"file '{os.path.basename(w)}'\nfile 'sil_{j}.wav'\n"
    open(lst, "w").write(linhas)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "pcm_s16le", "assets/narracao.wav"], check=True)
    json.dump(fr, open("assets/tempos.json", "w"), ensure_ascii=False)
    open("assets/tempos.js", "w").write("window.FR=" + json.dumps(fr, ensure_ascii=False) + ";")
    json.dump({"total": round(fr[-1]["e"] + 5.5, 2)}, open("assets/total.json", "w"))   # duração do filme: fim da última frase + 0,5 s de atraso da voz + 5 s de cartão final
    print(len(fr), "frases;", sum(len(f["p"]) for f in fr), "palavras; duração", round(dur("assets/narracao.wav"), 1), "s")
if __name__ == "__main__":
    if sys.argv[1] == "juntar": juntar(); sys.exit()
    k = [l.split("=", 1)[1].strip() for l in open(sys.argv[1]) if l.startswith("ELEVENLABS_API_KEY=")][0]
    for i in ([int(sys.argv[2])] if len(sys.argv) > 2 else range(len(PARTES))): gerar(k, i)

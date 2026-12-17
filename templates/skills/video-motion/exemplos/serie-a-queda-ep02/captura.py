#!/usr/bin/env python3
# Quadros do filme (render(t) puro em canvas) -> JPEG pelo próprio canvas (toDataURL), sem screenshot: bem mais leve.
#   python3 captura.py quadros <pagina.html> <pasta> t1 t2 ...      -> pasta/q000.jpg ...
#   python3 captura.py folha <pagina.html> <saida.jpg> <colunas> t1 t2 ...   -> folha de contato
#   WORKERS=1 nice -n 19 python3 captura.py tudo <saida.mp4> [t0 t1]   -> vídeo 30 fps com out/mix.wav (se existir)
# Em horário de atendimento: WORKERS=1 e nice 19 (cada worker = 1 Chromium + 1 ffmpeg com 2 threads).
import os, subprocess, sys, time, base64, json
from multiprocessing import Process
AQUI = os.path.dirname(os.path.abspath(__file__)); FPS = 30; W, H = 1920, 1080
JS = "t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', %s); }"
def abre(p, pagina):
    nav = p.chromium.launch(args=["--disable-gpu", "--force-color-profile=srgb", "--allow-file-access-from-files"])
    pg = nav.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    pg.on("pageerror", lambda e: print("ERRO NA PAGINA:", e, flush=True)); pg.on("console", lambda m: print("console:", m.text, flush=True) if m.type == "error" else None)
    pg.goto("file://" + os.path.join(AQUI, pagina)); pg.wait_for_function("!!window.PRONTO", timeout=30000)
    return nav, pg
def quadros(pagina, pasta, ts, q=".9"):
    from playwright.sync_api import sync_playwright
    os.makedirs(pasta, exist_ok=True); nomes = []
    with sync_playwright() as p:
        nav, pg = abre(p, pagina)
        for i, t in enumerate(ts):
            d = pg.evaluate(JS % q, t); n = os.path.join(pasta, f"q{i:03d}.jpg"); open(n, "wb").write(base64.b64decode(d.split(",", 1)[1])); nomes.append(n)
        nav.close()
    return nomes
def seg(k, f0, f1, saida, log):
    from playwright.sync_api import sync_playwright
    ff = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-threads", "2", "-r", str(FPS), saida], stdin=subprocess.PIPE)
    t0 = time.time()
    with sync_playwright() as p:
        nav, pg = abre(p, "filme.html")
        for f in range(f0, f1):
            d = pg.evaluate(JS % ".93", f / FPS); ff.stdin.write(base64.b64decode(d.split(",", 1)[1]))
            if (f - f0) % 300 == 299: open(log, "a").write(f"seg {k}: {f-f0+1}/{f1-f0} quadros, {(f-f0+1)/(time.time()-t0):.1f} fps\n")
        nav.close()
    ff.stdin.close(); ff.wait()
    if ff.returncode: raise SystemExit("ffmpeg falhou")
def run(a): subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"] + a, check=True)
if __name__ == "__main__":
    modo = sys.argv[1]; t0 = time.time()
    if modo == "quadros":
        print("\n".join(quadros(sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4:]])))
    elif modo == "folha":
        pagina, saida, col = sys.argv[2], sys.argv[3], int(sys.argv[4]); ts = [float(x) for x in sys.argv[5:]]
        pasta = saida + ".q"; quadros(pagina, pasta, ts, ".8"); lin = (len(ts) + col - 1) // col
        run(["-framerate", "1", "-i", os.path.join(pasta, "q%03d.jpg"), "-vf", f"scale=480:-1,tile={col}x{lin}:padding=6:color=white", "-frames:v", "1", "-q:v", "3", saida])
        subprocess.run(["rm", "-rf", pasta]); print(saida, f"{time.time()-t0:.0f}s")
    else:
        saida = sys.argv[2]; nw = int(os.environ.get("WORKERS", "1")); os.makedirs(os.path.join(AQUI, "out", "seg"), exist_ok=True)
        tot = json.load(open(os.path.join(AQUI, "assets", "total.json")))["total"]
        a = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0; b = float(sys.argv[4]) if len(sys.argv) > 4 else tot
        f0, f1 = int(a * FPS), int(b * FPS); cortes = [f0 + (f1 - f0) * i // nw for i in range(nw + 1)]; log = os.path.join(AQUI, "out", "render.log"); open(log, "w").write("")
        segs = [os.path.join(AQUI, "out", "seg", f"s{k}.mp4") for k in range(nw)]
        ps = [Process(target=seg, args=(k, cortes[k], cortes[k + 1], segs[k], log)) for k in range(nw)]
        [p.start() for p in ps]; [p.join() for p in ps]
        if any(p.exitcode for p in ps): raise SystemExit("render falhou")
        lst = os.path.join(AQUI, "out", "seg", "lista.txt"); open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
        mix = os.path.join(AQUI, "out", "mix.wav"); som = ["-ss", str(a), "-i", mix] if os.path.exists(mix) else []
        run(["-f", "concat", "-safe", "0", "-i", lst] + som + ["-c:v", "copy"] + (["-c:a", "aac", "-b:a", "192k", "-shortest"] if som else []) + ["-movflags", "+faststart", saida])
        open(log, "a").write(f"pronto {saida} {time.time()-t0:.0f}s\n"); print(f"pronto {saida} {time.time()-t0:.0f}s")

#!/usr/bin/env python3
# captura.py (rode por motor/cap.sh; b = batida da coreografia)
# captura.py folha <b0> <b1> <passo> <saida.jpg> [9x16] [colunas]  -> folha de quadros (escala .3)
# captura.py quadros <saida_dir> <9x16|16x9> b1 b2 ...            -> quadros cheios
# captura.py trecho <16x9|9x16> <i0> <i1> <saida.mp4>             -> quadros i0..i1-1 direto num mp4
import base64, http.server, io, json, os, re, socketserver, subprocess, sys, threading, time
from multiprocessing import Process
import tempfile
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s = open(A + "/tempos.js").read(); BPM = float(re.search(r'"bpm":(\d+)', s)[1]); FPS = int(re.search(r'"fps":(\d+)', s)[1])
FF = os.environ.get("FF") or (os.path.expanduser("~/.video-motion/bin/ffmpeg") if os.path.exists(os.path.expanduser("~/.video-motion/bin/ffmpeg")) else "ffmpeg")
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=A, **k)
    def log_message(s, *a): pass
def pagina(p, f, k):
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), S); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
    nav = p.chromium.launch(args=["--disable-gpu", "--force-color-profile=srgb", "--no-sandbox"]); pg = nav.new_page()
    pg.on("pageerror", lambda e: print("ERRO:", e, flush=True)); pg.on("console", lambda m: m.type == "error" and print("CONSOLE:", m.text, flush=True))
    pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/motor/filme.html?f={f}&k={k}"); pg.wait_for_function("!!window.PRONTO"); pg.evaluate("window.PRONTO"); return nav, pg
def trab(f, k, itens, n, q=.9):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        nav, pg = pagina(p, f, k)
        for b, arq in itens: open(arq, "wb").write(base64.b64decode(pg.evaluate(f"quadro(seg({b:.5f}),{n},{q})")))
        nav.close()
def par(f, k, itens, n, np_=1, q=.9):
    ps = [Process(target=trab, args=(f, k, itens[i::np_], n, q)) for i in range(np_)]; [x.start() for x in ps]; [x.join() for x in ps]
    if any(x.exitcode for x in ps): sys.exit("captura falhou")
if __name__ == "__main__":
    m = sys.argv[1]; t0 = time.time()
    if m == "folha":
        b0, b1, pa, out = float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; f = "9x16" if "9x16" in sys.argv else "16x9"; col = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 6
        d = tempfile.mkdtemp(prefix="folha_"); n = int(round((b1 - b0) / pa)); k = .3 if f == "16x9" else .25
        par(f, k, [(b0 + i * pa, f"{d}/{i:04d}.jpg") for i in range(n)], 4)
        lin = -(-n // col); subprocess.run([FF, "-v", "error", "-y", "-framerate", "1", "-i", f"{d}/%04d.jpg", "-vf", f"tile={col}x{lin}:padding=4:color=red", "-frames:v", "1", "-q:v", "3", out], check=True)
        print(f"{n} quadros {time.time() - t0:.1f}s ->", out)
    elif m == "quadros":
        d, f = sys.argv[2], sys.argv[3]; os.makedirs(d, exist_ok=True); par(f, 1, [(float(b), f"{d}/{f}_{b}.jpg") for b in sys.argv[4:]], 0, 1, .93); print(f"{time.time() - t0:.1f}s")
    elif m == "trecho":
        from playwright.sync_api import sync_playwright
        f, i0, i1, out = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; ns = int(os.environ.get("SUB") or 0); FPS = int(os.environ.get("QPS") or FPS)
        ff = subprocess.Popen([FF, "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-threads", "1", "-pix_fmt", "yuv420p", out + ".tmp.mp4"], stdin=subprocess.PIPE)
        with sync_playwright() as p:
            nav, pg = pagina(p, f, float(os.environ.get("K") or 1))
            for i in range(i0, i1): ff.stdin.write(base64.b64decode(pg.evaluate(f"quadro({i / FPS:.6f},{ns},.96)")))
            nav.close()
        ff.stdin.close(); assert ff.wait() == 0; os.rename(out + ".tmp.mp4", out); print(f"{out} {i1 - i0} quadros {time.time() - t0:.0f}s", flush=True)

#!/usr/bin/env python3
# Tira de movimento: N quadros por cena, 1 cena por linha, para ver o MOVIMENTO (direção de quem anda, água, alinhamento).
#   python3 strip.py <cena0> <cena1> [n=4] [larg=480]   -> out/rev/s_<cena0>.jpg
#   python3 strip.py 14,21,22 x [n] [larg]              -> lista de cenas
import os, sys, base64, subprocess
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__))
LST = [int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] or sys.argv[2] == 'x' else None
a, b = (LST[0], 10**6) if LST else (int(sys.argv[1]), int(sys.argv[2]))
n = int(sys.argv[3]) if len(sys.argv) > 3 else 4; larg = int(sys.argv[4]) if len(sys.argv) > 4 else 480
FR = [.06 + i * (.9 / max(1, n - 1)) for i in range(n)] if n > 1 else [.6]
os.makedirs(AQUI + "/out/rev/q", exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--disable-gpu", "--force-color-profile=srgb", "--allow-file-access-from-files"])
    pg = nav.new_page(viewport={"width": 1920, "height": 1080}); erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto("file://" + AQUI + "/filme.html?r=1"); pg.wait_for_function("!!window.PRONTO", timeout=30000)
    sh = pg.evaluate("window.SHOTS"); tot = pg.evaluate("window.TOTAL"); b = min(b, len(sh)); k = 0
    cenas = LST or list(range(a, b))
    for i in cenas:
        d = (sh[i + 1] if i + 1 < len(sh) else tot) - sh[i]
        for f in FR:
            t = sh[i] + min(d * f, max(d - .04, 0))
            u = pg.evaluate("t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .85); }", t)
            open(f"{AQUI}/out/rev/q/q{k:04d}.jpg", "wb").write(base64.b64decode(u.split(",", 1)[1])); k += 1
    nav.close()
    for e in erros[:8]: print("ERRO NA PAGINA:", e[:300])
saida = f"{AQUI}/out/rev/s_{cenas[0]:03d}.jpg"; lin = len(cenas)
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", AQUI + "/out/rev/q/q%04d.jpg", "-vf", f"scale={larg}:-1,tile={n}x{lin}:padding=4:color=white", "-frames:v", "1", "-q:v", "3", saida], check=True)
subprocess.run(["rm", "-rf", AQUI + "/out/rev/q"]); print(saida, "cenas", len(sh), "linhas", lin)

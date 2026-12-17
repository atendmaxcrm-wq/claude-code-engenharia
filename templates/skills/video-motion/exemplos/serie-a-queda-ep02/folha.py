#!/usr/bin/env python3
# Folhas de revisão: 1 quadro por cena (plano). Uso: python3 folha.py <cena0> <cena1> [frac=0.6] -> out/rev/f_<cena0>.jpg (4 colunas)
# Para conferir alinhamento de perto: COL=3 LARG=640 python3 folha.py 110,112,117 x .7
import os, sys, base64, subprocess
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); LST = [int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else None; a, b = (LST[0], 10**6) if LST else (int(sys.argv[1]), int(sys.argv[2])); fr = float(sys.argv[3]) if len(sys.argv) > 3 else .6
os.makedirs(AQUI + "/out/rev/q", exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--disable-gpu", "--force-color-profile=srgb", "--allow-file-access-from-files"])
    pg = nav.new_page(viewport={"width": 1920, "height": 1080}); erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto("file://" + AQUI + "/filme.html?r=1"); pg.wait_for_function("!!window.PRONTO", timeout=30000)
    sh = pg.evaluate("window.SHOTS"); tot = pg.evaluate("window.TOTAL"); b = min(b, len(sh)); n = 0
    for i in (LST or range(a, b)):
        d = (sh[i + 1] if i + 1 < len(sh) else tot) - sh[i]; t = sh[i] + min(d * fr, max(d - .05, 0))
        try: u = pg.evaluate("t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .8); }", t)
        except Exception as e: print("ERRO cena", i, "t=%.2f" % t, str(e)[:300]); continue
        open(f"{AQUI}/out/rev/q/q{n:03d}.jpg", "wb").write(base64.b64decode(u.split(",", 1)[1])); n += 1
    nav.close()
    for e in erros[:8]: print("ERRO NA PAGINA:", e[:300])
COL = int(os.environ.get("COL", 4)); LARG = int(os.environ.get("LARG", 480)); lin = (n + COL - 1) // COL; saida = f"{AQUI}/out/rev/f_{a:03d}.jpg"
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", AQUI + "/out/rev/q/q%03d.jpg", "-vf", f"scale={LARG}:-1,tile={COL}x{lin}:padding=6:color=white", "-frames:v", "1", "-q:v", "4", saida], check=True)
subprocess.run(["rm", "-rf", AQUI + "/out/rev/q"]); print(saida, "cenas", len(sh), "total %.1f" % tot)

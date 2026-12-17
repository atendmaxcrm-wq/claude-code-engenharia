#!/usr/bin/env python3
# Página de teste de peças: python3 teste/ver.py <k|k1,k2|todos> [t=1.0,2.0] [larg=640] [col=3] -> out/rev/t.jpg
import os, sys, base64, subprocess
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ts = [float(x) for x in (sys.argv[2] if len(sys.argv) > 2 else "1.0").split(",")]; larg = int(sys.argv[3]) if len(sys.argv) > 3 else 640; col = int(sys.argv[4]) if len(sys.argv) > 4 else 3
os.makedirs(AQUI + "/out/rev/q", exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--disable-gpu", "--force-color-profile=srgb", "--allow-file-access-from-files"]); pg = nav.new_page(viewport={"width": 1920, "height": 1080}); er = []
    pg.on("pageerror", lambda e: er.append(str(e))); pg.goto("file://" + AQUI + "/teste/pecas.html"); pg.wait_for_function("!!window.PRONTO", timeout=30000)
    n = pg.evaluate("window.N"); ks = list(range(n)) if sys.argv[1] == "todos" else [int(x) for x in sys.argv[1].split(",")]; i = 0
    for k in ks:
        for t in ts:
            try: u = pg.evaluate("([k, t]) => { window.render(k, t); return document.getElementById('c').toDataURL('image/jpeg', .88); }", [k, t])
            except Exception as e: print("ERRO teste", k, str(e)[:300]); continue
            open(f"{AQUI}/out/rev/q/q{i:03d}.jpg", "wb").write(base64.b64decode(u.split(",", 1)[1])); i += 1
    nav.close(); [print("ERRO NA PAGINA:", e[:300]) for e in er[:6]]
lin = (i + col - 1) // col
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", AQUI + "/out/rev/q/q%03d.jpg", "-vf", f"scale={larg}:-1,tile={col}x{lin}:padding=4:color=white", "-frames:v", "1", "-q:v", "3", AQUI + "/out/rev/t.jpg"], check=True)
subprocess.run(["rm", "-rf", AQUI + "/out/rev/q"]); print(AQUI + "/out/rev/t.jpg", i, "quadros")

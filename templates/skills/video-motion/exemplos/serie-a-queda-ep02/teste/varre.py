#!/usr/bin/env python3
# Varre o filme inteiro chamando render(t) a cada 0,2 s (sem gerar imagem) para achar erro de JS antes do render.
import os, sys
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--disable-gpu", "--allow-file-access-from-files"]); pg = nav.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("file://" + AQUI + "/filme.html"); pg.wait_for_function("!!window.PRONTO", timeout=30000)
    r = pg.evaluate("""() => { const er = []; let n = 0; const t0 = performance.now(); for (let t = 0; t < window.TOTAL; t += .2) { try { window.render(t); n++; } catch (e) { if (er.length < 12) er.push(t.toFixed(1) + 's: ' + e.message); } } return { n, er, ms: (performance.now() - t0) / n }; }""")
    print("quadros ok:", r["n"], "| ms por quadro: %.1f" % r["ms"]); [print("ERRO", e) for e in r["er"]]; nav.close()

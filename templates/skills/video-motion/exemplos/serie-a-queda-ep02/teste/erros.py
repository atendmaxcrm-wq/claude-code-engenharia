#!/usr/bin/env python3
# Abre o filme.html e mostra erro de carga (cena que não registra, nome repetido, palavra não achada).
import os, sys
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--disable-gpu", "--allow-file-access-from-files"]); pg = nav.new_page(); er = []
    pg.on("pageerror", lambda e: er.append(str(e))); pg.on("console", lambda m: er.append("console: " + m.text) if m.type == "error" else None)
    pg.goto("file://" + AQUI + "/" + (sys.argv[1] if len(sys.argv) > 1 else "filme.html")); pg.wait_for_timeout(2500)
    print("PRONTO:", pg.evaluate("!!window.PRONTO"), "| cenas:", pg.evaluate("window.SHOTS ? window.SHOTS.length : -1")); [print("ERRO:", e[:400]) for e in er[:10]]; nav.close()

"""Troca o rosto de UMA cena no FaceFusion de um PC com placa de vídeo, pelo túnel (127.0.0.1:17860). Uma sessão gradio por cena (cada page load = sessão nova).
Uso: python3 -I fazer.py <foto_da_pessoa> <cena.mp4> <one|reference|many> <saida.mp4> [ordem: right-left|left-right|large-small] [so_previa]
Config aplicada: face_swapper + face_enhancer, hyperswap_1a_256, pixel boost 512x512, peso 0,8. ~6 min por cena de 10 s na RTX 2060.
Com várias pessoas: modo one + ordem pra escolher a pessoa (ex.: right-left = a mais à direita). Gera <saida>-previa.png antes de rodar."""
import sys, time
from playwright.sync_api import sync_playwright
URL='http://127.0.0.1:17860/'
src, tgt, modo, out = sys.argv[1:5]; extra = sys.argv[5:]; so_previa = 'so_previa' in extra; ordem = next((x for x in extra if x != 'so_previa'), None)
def bloco(pg, t): return pg.locator('div.block, div.form').filter(has=pg.locator(f'text="{t}"')).last
def dropdown(pg, t, v):
    bloco(pg,t).locator('input').first.click(); pg.wait_for_timeout(600)
    pg.locator(f'ul[role="listbox"] li:has-text("{v}")').first.click(); pg.wait_for_timeout(2000)
def numero(pg, t, v):
    i=bloco(pg,t).locator('input[type="number"]').first; i.fill(str(v)); i.press('Enter'); pg.wait_for_timeout(1500)
def marca(pg, n):
    lab=pg.locator(f'label:has-text("{n}")').first
    if not lab.locator('input[type="checkbox"]').is_checked(): lab.click(); pg.wait_for_timeout(4000)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1600,'height':2400})
    pg.goto(URL,wait_until='domcontentloaded',timeout=60000); pg.wait_for_timeout(8000)
    marca(pg,'face_enhancer'); dropdown(pg,'FACE SWAPPER PIXEL BOOST','512x512'); numero(pg,'FACE SWAPPER WEIGHT',0.8)
    pg.locator('input[type="file"]').nth(0).set_input_files(src); pg.wait_for_timeout(6000)
    pg.locator('input[type="file"]').nth(1).set_input_files(tgt); pg.wait_for_timeout(15000)
    dropdown(pg,'FACE SELECTOR MODE',modo); pg.wait_for_timeout(6000)
    if ordem: dropdown(pg,'FACE SELECTOR ORDER',ordem); pg.wait_for_timeout(6000)
    pg.wait_for_timeout(6000)
    prev=pg.locator('img').filter(has=pg.locator('xpath=.')).all()
    bloco(pg,'PREVIEW').screenshot(path=out.replace('.mp4','-previa.png'))
    pg.screenshot(path='estado.png',full_page=True)
    if so_previa: b.close(); sys.exit()
    ob=bloco(pg,'OUTPUT')
    antes=(ob.locator('video').first.get_attribute('src') if ob.locator('video').count() else None)
    pg.locator('button:has-text("START")').first.click(); t0=time.time(); url=None
    while time.time()-t0 < 1200:
        pg.wait_for_timeout(5000)
        ob=bloco(pg,'OUTPUT')
        if ob.locator('video').count():
            s2=ob.locator('video').first.get_attribute('src')
            if s2 and s2!=antes: url=s2
        term=pg.locator('textarea').last.input_value() if pg.locator('textarea').count() else ''
        print(int(time.time()-t0),'s |', (term.strip().splitlines() or [''])[-1][:110], flush=True)
        if url: break
    if url:
        u=url if url.startswith('http') else URL.rstrip('/')+url
        r=pg.request.get(u); open(out,'wb').write(r.body()); print('baixado',out,len(r.body()))
    else: print('SEM SAIDA')
    pg.screenshot(path='estado.png',full_page=True); b.close()

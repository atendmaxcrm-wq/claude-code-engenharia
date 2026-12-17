"""Imagem (Gemini 3 Pro Image, 9:16) e vídeo (Gemini Omni, 10 s, 720p 9:16).
  python3 -I gerar.py imagem <saida.png> "<prompt>" [ref1 ref2]     (máx 2 refs: com 4 refs a imagem custou ~10x)
  python3 -I gerar.py video  <saida.mp4> <primeiro_quadro.png> "<prompt>"
Custo medido 12/12/2026: imagem ~US$ 0,13 (1.120 tokens); vídeo US$ 1,01 (57.920 tokens, sempre 10 s)."""
import sys, os, json, base64, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _chave
BASE = 'https://generativelanguage.googleapis.com/v1beta'; K = _chave.gemini()
def post(url, body, t=900):
    r = urllib.request.Request(url, json.dumps(body).encode(), {'content-type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=t))
    except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code}: {e.read()[:1500].decode()}')
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
def mime(p): return 'image/png' if p.endswith('png') else 'image/jpeg'
modo, saida = sys.argv[1], sys.argv[2]
if modo == 'imagem':
    prompt, refs = sys.argv[3], sys.argv[4:]
    if len(refs) > 2: print('AVISO: mais de 2 referências pode custar ~10x (11.200 tokens de imagem).', file=sys.stderr)
    parts = [{'text': prompt}] + [{'inline_data': {'mime_type': mime(r), 'data': b64(r)}} for r in refs]
    d = post(f'{BASE}/models/gemini-3-pro-image-preview:generateContent?key={K}', {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '9:16'}}})
    for p in d['candidates'][0]['content']['parts']:
        if 'inlineData' in p:
            open(saida, 'wb').write(base64.b64decode(p['inlineData']['data'])); u = d.get('usageMetadata', {})
            print('ok', saida, 'tokens de imagem:', sum(x.get('tokenCount', 0) for x in u.get('candidatesTokensDetails', []))); sys.exit()
    sys.exit('sem imagem ' + json.dumps(d)[:600])
elif modo == 'video':
    primeiro, prompt = sys.argv[3], sys.argv[4]
    body = {'model': 'gemini-omni-1.1-flash', 'input': [{'type': 'image', 'data': b64(primeiro), 'mime_type': mime(primeiro)}, {'type': 'text', 'text': prompt}],
            'response_format': {'type': 'video', 'aspect_ratio': '9:16', 'resolution': '720p'}}
    d = post(f'{BASE}/interactions?key={K}', body)
    json.dump({k: v for k, v in d.items() if k != 'steps'}, open(saida + '.meta.json', 'w'), indent=1, default=str)
    def acha(o):
        if isinstance(o, dict):
            if o.get('type') == 'video' and o.get('data'): return o['data']
            for v in o.values():
                r = acha(v)
                if r: return r
        if isinstance(o, list):
            for v in o:
                r = acha(v)
                if r: return r
    b = acha(d)
    if not b: sys.exit('sem vídeo (se for "safety", suavize o prompt: criança sem camisa, desespero etc.) ' + json.dumps(d, default=str)[:1500])
    open(saida, 'wb').write(base64.b64decode(b)); print('ok', saida, d.get('usage', {}).get('total_output_tokens'))

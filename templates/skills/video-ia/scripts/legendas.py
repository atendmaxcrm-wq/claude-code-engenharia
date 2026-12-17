"""Legenda palavra por palavra (1 a 3 por vez, pop, palavras-chave amarelas) em ASS.
python3 -I legendas.py <projeto.json>   (lê projeto.legenda e o palavras.json; grava o .ass e imprime os grupos)
projeto.legenda = {"palavras": "audio/palavras.json", "saida": "final/legendas.ass", "fim": 29.2,
  "troca": {"CLIMAX EXEMPLO": "CLIMA EXEMPLO"}, "chave": ["CIDADE EXEMPLO", ...], "grupos": "RAPAZ | AQUI EM CIDADE EXEMPLO | ..." (opcional),
  "tamanho": 138, "margem": 470}
Sem "grupos", agrupa sozinho (quebra em pontuação/pausa > 0,3 s, até 3 palavras e 16 letras, palavrinha não fica no fim).
Confira os grupos impressos: se algum quebrar feio, passe "grupos" à mão (foi o que deu o melhor resultado)."""
import json, re, sys
P = json.load(open(sys.argv[1])); L = P['legenda']
FIM = L.get('fim', 1e9); TROCA = L.get('troca', {}); CHAVE = set(L.get('chave', []))
PEQ = {'O','A','E','DE','DO','DA','EM','À','AO','COM','NA','NO','QUE','SEU','SUA','OU','PELO','PELA','É','OS','AS','UM','UMA'}
ws = [w for w in json.load(open(L['palavras']))['words'] if w.get('type') == 'word']
pal = []
for w in ws:
    if w['start'] >= FIM: break
    t = w['text'].strip(); p = bool(re.search(r'[,.!?]$', t)); t = re.sub(r'[,.!?]', '', t).upper(); t = TROCA.get(t, t)
    pal.append(dict(t=t, s=w['start'], e=w['end'], p=p))
def ln(g): return sum(len(x['t']) for x in g) + len(g) - 1
if L.get('grupos'):
    grupos, i = [], 0
    for parte in L['grupos'].split('|'):
        n = len(parte.split()); g = pal[i:i+n]
        assert [x['t'] for x in g] == parte.split(), ('grupo não bate com a fala', parte, [x['t'] for x in g]); grupos.append(g); i += n
    assert i == len(pal), f'grupos cobrem {i} de {len(pal)} palavras'
else:
    grupos, g = [], []
    for i, w in enumerate(pal):
        prox = pal[i+1] if i+1 < len(pal) else None
        if g and (len(g) == 3 or ln(g + [w]) > 16): grupos.append(g); g = []
        g.append(w)
        if w['p'] or prox is None or (prox['s'] - w['e']) > 0.3: grupos.append(g); g = []
    if g: grupos.append(g)
    mudou = True
    while mudou:
        mudou = False
        for i in range(len(grupos) - 1):
            a, b = grupos[i], grupos[i+1]
            if len(a) > 1 and a[-1]['t'] in PEQ and not a[-1]['p'] and len(b) < 3 and ln([a[-1]] + b) <= 18: b.insert(0, a.pop()); mudou = True
    grupos = [g for g in grupos if g]
def ts(x): return f'{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}'
AMAR, BRAN = r'{\c&H00D4FF&}', r'{\c&HFFFFFF&}'
POP, NORM = r'{\fscx135\fscy135\t(0,120,\fscx100\fscy100)}', r'{\fscx100\fscy100}'
ev = []
for gi, g in enumerate(grupos):
    prox = grupos[gi+1][0]['s'] if gi+1 < len(grupos) else None
    fim_g = min(prox, g[-1]['e'] + 0.6) if prox else min(g[-1]['e'] + 0.5, FIM)
    for k in range(len(g)):
        a = g[k]['s']; b = g[k+1]['s'] if k+1 < len(g) else fim_g
        txt = ' '.join((POP if j == k else NORM) + (AMAR if g[j]['t'] in CHAVE else BRAN) + g[j]['t'] for j in range(k+1))
        ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Leg,,0,0,0,,{txt}')
cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Leg,Anton,{L.get('tamanho',138)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,8,3,2,60,60,{L.get('margem',470)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open(L['saida'], 'w').write(cab + '\n'.join(ev) + '\n')
for g in grupos: print(f"{g[0]['s']:6.2f}  " + ' '.join(w['t'] for w in g))

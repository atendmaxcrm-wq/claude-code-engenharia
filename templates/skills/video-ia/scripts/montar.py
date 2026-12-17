"""Monta o vídeo final a partir do projeto.json (rodar de dentro da pasta do projeto).
python3 -I montar.py projeto.json [saida.mp4]
Campos: fonte, fim, saida, cenas[{arquivo, ss, dur, de, ate, vol}], vozes[{arquivo, inicio}], musica{arquivo, pular, volume},
textos[{de, ate, texto, estilo: grande|tag|selo|sub, y?}], legendas (arquivo .ass), cartao{de, fundo{arquivo, ss}, logo, logo_y, linhas[{texto, y, tamanho, cor, atraso}]}.
A cena é esticada/acelerada pra caber exatamente de "de" a "ate" (velocidade = dur / (ate - de)). Saída 1080x1920, -14 LUFS."""
import json, os, subprocess, sys
P = json.load(open(sys.argv[1])); OUT = sys.argv[2] if len(sys.argv) > 2 else P['saida']
FONT = P.get('fonte', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'Anton.ttf'))
FIM = P['fim']; os.makedirs('final/txt', exist_ok=True)
ins, fc = [], []
def add(*a): ins.extend(a); return sum(1 for x in ins if x == '-i') - 1
def txt(i, s): p = f'final/txt/t{i}.txt'; open(p, 'w').write(s); return p
def fade(a, b, f=0.12): return f"alpha='if(lt(t,{a}),0,if(lt(t,{a+f}),(t-{a})/{f},if(lt(t,{b-f}),1,if(lt(t,{b}),({b}-t)/{f},0))))'"
vs, ss_ = [], []
for i, c in enumerate(P['cenas']):
    n = add('-i', c['arquivo']); dur = round(c['ate'] - c['de'], 3); sp = c['dur'] / dur; a, b = c['ss'], c['ss'] + c['dur']
    fc.append(f"[{n}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp:.5f},fps=30,scale=1080:1920,setsar=1,trim=0:{dur}[v{i}]")
    at = 'anull' if abs(sp - 1) < 1e-3 else (f'atempo=2.0,atempo={sp/2:.4f}' if sp > 2 else (f'atempo=0.5,atempo={sp*2:.4f}' if sp < 0.5 else f'atempo={sp:.4f}'))
    fc.append(f"[{n}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,{at},volume={c.get('vol',0.15)},aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:{dur}[s{i}]"); vs.append(f'[v{i}]'); ss_.append(f'[s{i}]')
K = P.get('cartao')
if K:
    n = add('-i', K['fundo']['arquivo']); d = FIM - K['de']; a = K['fundo'].get('ss', 0)
    fc.append(f"[{n}:v]trim={a}:{a+d},setpts=PTS-STARTPTS,fps=30,scale=1080:1920,setsar=1,boxblur=18:2,eq=brightness=-0.32:saturation=0.8,trim=0:{d}[vf]")
    fc.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{d}[sf]"); vs.append('[vf]'); ss_.append('[sf]')
fc.append(''.join(vs) + f'concat=n={len(vs)}:v=1:a=0[base]'); fc.append(''.join(ss_) + f'concat=n={len(ss_)}:v=0:a=1[amb]')
v, k = 'base', 0
def dt(opts):
    global v, k
    k += 1; fc.append(f'[{v}]drawtext=fontfile={FONT}:{opts}[x{k}]'); v = f'x{k}'
EST = {'grande': ('190', 'white', 'borderw=10:bordercolor=0xE53935', 250), 'tag': ('70', 'white', 'borderw=6:bordercolor=black', 470),
       'selo': ('80', 'white', 'box=1:boxcolor=0x1E88E5:boxborderw=26', 230), 'sub': ('58', 'white', 'borderw=5:bordercolor=black', 380)}
for i, t in enumerate(P.get('textos', [])):
    fs, cor, extra, y = EST[t['estilo']]
    dt(f"textfile={txt(i, t['texto'])}:fontsize={t.get('tamanho', fs)}:fontcolor={cor}:{extra}:x=(w-tw)/2:y={t.get('y', y)}:{fade(t['de'], t['ate'])}")
if P.get('legendas'):
    k += 1; fc.append(f"[{v}]ass={P['legendas']}:fontsdir={os.path.dirname(FONT)}[x{k}]"); v = f'x{k}'
if K:
    n = add('-loop', '1', '-i', K['logo'])
    fc.append(f"[{n}:v]format=rgba,fade=t=in:st={K['de']+0.15}:d=0.4:alpha=1[logo]")
    fc.append(f"[{v}][logo]overlay=x=(W-w)/2:y={K.get('logo_y',420)}:enable='gte(t,{K['de']})'[vl]"); v = 'vl'
    for j, l in enumerate(K.get('linhas', [])):
        dt(f"textfile={txt(100+j, l['texto'])}:fontsize={l.get('tamanho',92)}:fontcolor={l.get('cor','white')}:borderw=4:bordercolor=black:x=(w-tw)/2:y={l['y']}:{fade(K['de']+l.get('atraso',0.5), FIM+1)}")
vozes = []
for j, vz in enumerate(P.get('vozes', [])):
    n = add('-i', vz['arquivo']); ms = int(vz.get('inicio', 0) * 1000)
    fc.append(f"[{n}:a]adelay={ms}|{ms},asetpts=PTS-STARTPTS[vz{j}]"); vozes.append(f'[vz{j}]')
fc.append(''.join(vozes) + f"amix=inputs={len(vozes)}:duration=longest:normalize=0[voz]" if len(vozes) > 1 else f"{vozes[0]}anull[voz]")
mus = []
if P.get('musica'):
    M = P['musica']; n = add('-ss', str(M.get('pular', 0)), '-i', M['arquivo'])
    fc.append(f"[{n}:a]atrim=0:{FIM},asetpts=PTS-STARTPTS,volume={M.get('volume',0.085)},afade=t=in:d=0.3,afade=t=out:st={FIM-1.6}:d=1.6[mus]"); mus = ['[mus]']
fc.append(f"[voz]{''.join(mus)}[amb]amix=inputs={2+len(mus)}:duration=longest:normalize=0,apad,atrim=0:{FIM},loudnorm=I=-14:TP=-1.5[aout]")
cmd = ['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fc), '-map', f'[{v}]', '-map', '[aout]', '-t', str(FIM),
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT]
sys.exit(subprocess.run(cmd).returncode)

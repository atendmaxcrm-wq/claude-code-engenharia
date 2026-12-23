#!/bin/bash
# testar.sh: confere todas as formas e faz 2 s de filme com som (cerca de 40 s)
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; export FF; cd "$(mktemp -d)"; cat > r.py <<'P'
PONTOS, DURACAO, ABRE, FECHA = 30000, 2, .1, .1
FORMAS = [(0, cidade()), (.8, texto("LUZ", 5), "varre", .7)]; CAMERA = [(0, (0, .8, 6), (0, .4, 0)), (2, (0, 0, 7), (0, 0, 0))]
P
"$FF" -nostdin -v error -y -f lavfi -i "aevalsrc='sin(2*PI*55*t)*exp(-9*mod(t,0.5))':s=48000:d=4" m.wav; nice "$PY_SOM" - "$S" <<'P'
import sys, importlib.util, numpy as np
s = importlib.util.spec_from_file_location("luz", sys.argv[1] + "/luz.py"); L = importlib.util.module_from_spec(s); a = sys.argv; sys.argv = ["luz"]; s.loader.exec_module(L); open("cubo.obj", "w").write("\n".join([f"v {x} {y} {z}" for x in (0, 1) for y in (0, 1) for z in (0, 1)] + ["f 1 2 4 3", "f 5 6 8 7", "f 1 2 6 5", "f 3 4 8 7", "f 1 3 7 5", "f 2 4 8 6"]))
from PIL import Image, ImageDraw; im = Image.new("RGBA", (300, 200)); ImageDraw.Draw(im).ellipse([50, 20, 250, 180], fill=(255, 255, 255, 255)); im.save("logo.png")
F = dict(globo=L.globo(n=9000), arco=L.arco((-3, -38), (38, -9)), cidade=L.cidade(n=9000), terreno=L.terreno(n=9000), galaxia=L.galaxia(n=9000), poeira=L.poeira(n=9000), tunel=L.tunel(n=9000), esfera=L.esfera(n=9000), texto=L.texto("AÇÃO 10", n=9000), imagem=L.imagem("logo.png", n=9000), barras=L.barras([3, 5, 9], n=9000), curva=L.curva([(0, 0), (1, 1), (2, 0)], n=9000), objeto=L.objeto("cubo.obj", n=9000))
for k, q in F.items(): assert np.isfinite(q.p).all() and np.isfinite(q.b).all() and len(q.p) > 500, k
f = L.Filme("r.py"); a = f.desenha(.5, 480, 270); assert (a == f.desenha(.5, 480, 270)).all(), "quadro não é puro"; assert a.max() > 120 and f.desenha(1.8, 480, 270).max() > 120, "escuro demais"; print(len(F), "formas ok")
P
nice "$PY_SOM" "$S/luz.py" filme r.py v.mp4 --previa --formato 960x540 --musica m.wav | tail -1; [ "$(ffprobe -v error -show_entries stream=codec_type -of csv=p=0 v.mp4 | tr '\n' ' ')" = "video audio " ] || { echo "faltou áudio no filme"; exit 1; }; echo "TESTE OK"

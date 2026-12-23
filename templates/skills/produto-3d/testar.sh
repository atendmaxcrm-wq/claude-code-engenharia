#!/bin/bash
# testar.sh: modela todos os tipos numa prateleira e renderiza 1 quadro bem pequeno (1 a 2 minutos sem placa de vídeo)
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; export FF NUCLEOS="${NUCLEOS:-2}"; [ -x "$HOME/.blender-portatil/blender" ] || [ -n "$BLENDER" ] || command -v blender >/dev/null || { echo "falta o Blender: bash $S/instalar.sh"; exit 1; }
D="$(mktemp -d)"; cd "$D"; cp "$S"/exemplo/*.png .; printf 'v 0 0 0\nv 1 0 0\nv 0 1 0\nv 0 0 1\nf 1 3 2\nf 1 2 4\nf 2 3 4\nf 3 1 4\n' > t.obj
"$PY_SOM" - <<'P'
import json; t = ["lata", "frasco", "pote", "garrafa", "tubo", "caixa", "celular", "arquivo"]; n = len(t)
json.dump(dict(formato=[960, 400], fps=24, produtos=[dict(tipo=k, nome=k, altura=1.0 if k != "pote" else .5, lugar=[(i - (n - 1) / 2) * .72, 0, 0], **(dict(rotulo="rotulo-lata.png") if k in ("lata", "caixa", "celular") else {}), **(dict(gotas=40) if k == "lata" else {}), **(dict(arquivo="t.obj") if k == "arquivo" else {})) for i, k in enumerate(t)], planos=[dict(produto=0, dura=1, quadro=2.9, alvo=[2.52, 0, .5], de=-4, ate=4, altura=.9, lente=60, junto=list(range(1, n)), luz_larga=2.2), dict(produto=1, dura=1, quadro=2.4, explode=.2, gira=20)]), open("r.json", "w"))
P
Q="${Q:-150}" MEM=3G "$S/motor/cap.sh" "$PY_SOM" "$S/produto.py" quadros "$D/r.json" 12 --escala .5 --amostras 12
[ -s r-prova/q00012.png ] && "$PY_SOM" -c "
import numpy as np; from PIL import Image; a=np.asarray(Image.open('r-prova/q00012.png').convert('L')).astype(float); c=[a[:,i*a.shape[1]//8:(i+1)*a.shape[1]//8].std() for i in range(8)]; assert min(c)>4, ('algum produto sumiu', c); print('8 produtos na tela'); print('TESTE OK: $D/r-prova/q00012.png')"

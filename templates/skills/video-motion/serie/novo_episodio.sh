#!/bin/bash
# Episódio novo do modo série a partir do episódio anterior (ou do exemplo da skill).
#   bash novo_episodio.sh <pasta-destino> <numero> "<TÍTULO>" [pasta-do-episodio-anterior]
# Copia motor (lib/), ajudantes (defs.js), peças (pecas2.js), ferramentas e som; guarda as cenas do anterior em ref/ (consulta);
# zera narração, tempos, cenas e a montagem do som; ajusta número e título. Depois: escrever narracao.txt, gravar a voz e encenar.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; DEST="$1"; NUM="$2"; TIT="$3"; ORIG="${4:-$AQUI/../exemplos/serie-a-queda-ep02}"
[ -n "$DEST" ] && [ -n "$NUM" ] && [ -n "$TIT" ] || { echo 'uso: bash novo_episodio.sh <pasta-destino> <numero> "<TÍTULO>" [pasta-do-episodio-anterior]'; exit 1; }
[ -e "$DEST" ] && { echo "já existe: $DEST"; exit 1; }
[ -f "$ORIG/filme.html" ] || { echo "origem sem filme.html: $ORIG"; exit 1; }
mkdir -p "$DEST/ref" "$DEST/assets" "$DEST/out/rev" "$DEST/out/seg" "$DEST/teste"
cp -r "$ORIG/lib" "$DEST/"
for f in filme.html defs.js pecas2.js narrar.py som.py mix.py captura.py folha.py strip.py render.sh preparar.sh; do [ -f "$ORIG/$f" ] && cp "$ORIG/$f" "$DEST/"; done
cp "$ORIG"/teste/*.py "$ORIG"/teste/pecas.html "$ORIG"/teste/testes.js "$DEST/teste/" 2>/dev/null || true
cp "$ORIG"/cenas*.js "$ORIG"/capa*.html "$ORIG/narracao.txt" "$DEST/ref/" 2>/dev/null || true
[ -f "$ORIG/assets/tempo.txt" ] && cp "$ORIG/assets/tempo.txt" "$DEST/assets/"
for f in Montserrat.ttf Anton.ttf; do [ -s "$ORIG/assets/$f" ] && cp "$ORIG/assets/$f" "$DEST/assets/"; done
NUM="$NUM" TIT="$TIT" DEST="$DEST" python3 - <<'PY'
import os, re
D = os.environ["DEST"] + "/"; N = os.environ["NUM"]; T = os.environ["TIT"].upper()
p = open(D + "pecas2.js", encoding="utf-8").read()
p = re.sub(r"window\.EP = \d+; window\.EPN = '[^']*';", f"window.EP = {N}; window.EPN = '{T}';", p)
open(D + "pecas2.js", "w", encoding="utf-8").write(p)
h = open(D + "filme.html", encoding="utf-8").read()
h = re.sub(r'(<script src="cenas\d+\.js"></script>)+', '<script src="cenas0.js"></script>', h)
open(D + "filme.html", "w", encoding="utf-8").write(h)
open(D + "cenas0.js", "w", encoding="utf-8").write(f"""// cenas0.js: episódio {N} "{T}". Uma cena por frase (Q) e cortes no meio da frase (QW). Blocos seguintes em cenas1.js, cenas2.js... (acrescentar no filme.html).
// Q(bloco, frase, (t, l, d) => ...)   QW(bloco, frase, 'palavra', fn)   QT(tempo, fn)   TW(bloco, frase, 'palavra')   tw(t, bloco, frase, 'palavra', dur)
// As cenas do episódio anterior estão em ref/ (consulta; não são carregadas). Regras e enquadramento: serie/LEIAME.md da skill video-motion.
Q(0, 0, (t, l, d) => painel(t, l, d, {{ d: () => texto('CENA A FAZER', CX, 500, 90, '#fff') }}));
QT(FR[I(0, 0)].e + .45, (t, l, d) => titulo(t, l));   // mover para o fim da abertura (a pausa de PAUSAS no narrar.py)
cartaoFim('EPISÓDIO {int(N) + 1}: TÍTULO');
""")
open(D + "narracao.txt", "w", encoding="utf-8").write("")
s = open(D + "som.py", encoding="utf-8").read()
a = s.index("FIMAB = FR["); b = s.index('for nome, x in (("musica"')
s = s[:a] + f'''FIMAB = FR[0]["e"] + OFF; FIMV = FR[-1]["e"] + OFF      # FIMAB = fim da abertura (trocar o índice pela última frase antes do título)
FE = lambda i: FR[i]["e"] + OFF
# ================= montagem do episódio {N} =================
# Os instantes de batida, golpe e estalo são os MESMOS das cenas (definidos por palavra da narração). Batida cai na pausa entre as falas.
# Camas: dia(t0, t1, g), noite(...), rio(...), chuva(...), fogo(...). Efeitos: batida, toque, clang, estalo, susto, tambor, impacto, agua_cai, blip, swish, coracao, motor.
dia(0, FIMV + 4, .5); pad(0, FIMV + 4, [55, 82.4, 110], .026)
tambor(FIMAB + .45, .7, 55); poe(fx, FIMAB + .45, nota(55, 3.2, .12, "serra") + nota(82.4, 3.2, .08, "serra") + nota(65.4, 3.2, .06, "serra"))
tambor(FIMV + .5, .7, 55); poe(fx, FIMV + .5, nota(55, 3.6, .12, "serra") + nota(82.4, 3.6, .08, "serra") + nota(65.4, 3.6, .06, "serra"))
''' + s[b:]
open(D + "som.py", "w", encoding="utf-8").write(s)
n = open(D + "narrar.py", encoding="utf-8").read()
n = re.sub(r"^PARTES = .*$", "PARTES = [(0, 3)]   # faixas de blocos (linhas do narracao.txt): 1 parte = 1 chamada; AJUSTAR depois de escrever o roteiro", n, flags=re.M)
open(D + "narrar.py", "w", encoding="utf-8").write(n)
PY
chmod +x "$DEST"/*.sh "$DEST"/strip.py 2>/dev/null || true
echo "episódio $NUM criado em $DEST"
echo "próximos passos: 1) narracao.txt (1 bloco por linha); 2) PARTES e PAUSAS no narrar.py, gravar e 'python3 narrar.py juntar'; 3) ./preparar.sh (fontes) e python3 teste/erros.py; 4) encenar em cenas0.js (ver ref/); 5) serie/LEIAME.md da skill, do passo 7 em diante"

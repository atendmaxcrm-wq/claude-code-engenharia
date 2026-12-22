#!/bin/bash
# testar.sh: prova a skill sem internet e sem voz de verdade (cerca de 30 s): fala simulada com vício, recado e tomada repetida; confere o que sobrou
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; D="$(mktemp -d)"; cd "$D"; export FF TRANSCRITOR="$S/teste/transcritor_falso.py"
"$PY_SOM" - <<'P'
import json, subprocess, wave, numpy as np
SR = 48000; r = np.random.default_rng(2); F = [("Hoje eu vou", .8), ("Hoje eu vou mostrar como cortar", .9), ("É...", .7), ("Corta, de novo.", .9), ("Hoje eu vou mostrar como cortar sozinho.", 1.1), ("Primeiro grave tudo.", .6)]; x = [np.zeros(int(.5 * SR))]; g = []; t = .5
for f, pausa in F:
    for p in f.split():
        d = .12 + .045 * len(p); n = int(d * SR); k = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * 130 * h * k * (1 + .02 * np.sin(20 * k))) / h for h in range(1, 14)) * np.sin(np.pi * k / d) ** .5 * .12; x.append(y); g.append([p, t, t + d]); t += d; x.append(np.zeros(int(.05 * SR))); t += .05
    x.append(np.zeros(int(pausa * SR))); t += pausa
x = np.concatenate(x) + r.standard_normal(sum(map(len, x))) * .0006; w = wave.open("v.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close(); json.dump({"bruto": g}, open("gabarito.json", "w"))
P
"$FF" -nostdin -v error -y -f lavfi -i "testsrc2=s=1280x720:r=30" -i v.wav -shortest -pix_fmt yuv420p -c:v libx264 -preset ultrafast bruto.mp4
"$PY_SOM" "$S/cortar.py" ouvir bruto.mp4; "$PY_SOM" "$S/cortar.py" plano | tail -4; "$S/motor/cap.sh" "$PY_SOM" "$S/cortar.py" montar --formato 9x16 --previa; "$PY_SOM" "$S/cortar.py" conferir
"$PY_SOM" -c "
import json; t=' '.join(p['texto'] for p in json.load(open('corte/plano.json')) if p['fica']); assert t=='Hoje eu vou mostrar como cortar sozinho. Primeiro grave tudo.', t; print('TESTE OK:', '$D/corte/previa.mp4')"

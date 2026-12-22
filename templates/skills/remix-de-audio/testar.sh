#!/bin/bash
# testar.sh: inventa uma música (92 BPM, Lá menor, refrão em lugar conhecido) e confere andamento, tom, refrão, drop no tempo e volume (cerca de 40 s)
set -e; S="$(cd "$(dirname "$0")" && pwd)"; . "$S/motor/amb.sh"; export FF; cd "$(mktemp -d)"; "$PY_SOM" - <<'P'
import wave, numpy as np
SR = 44100; u = 60 / 124; N = int(96 * u * SR); y = np.zeros(N); r = np.random.default_rng(3); A = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]; f = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(q, s, g): i = int(q * u * SR); s = s[:N - i]; y[i:i + len(s)] += s * g
for q in range(96):
    c = A[q // 4 % 4]; forte = 32 <= q < 64; t = np.arange(int(u * SR)) / SR
    put(q, sum(np.sin(2 * np.pi * f(m) * t) for m in c) * np.exp(-t / .5), .06 if not forte else .10); put(q, np.sin(2 * np.pi * f(c[0] - 12) * t) * np.exp(-t / .3), .12); k = np.arange(int(.15 * SR)) / SR; put(q, np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-k / .03)) / SR) * np.exp(-k / .06), .22 if q % 4 == 0 else .1)
    if forte: put(q, sum(np.sin(2 * np.pi * f(c[q % 3] + 12) * h * t) / h for h in range(1, 7)) * np.exp(-t / .4), .16); put(q + .5, r.standard_normal(int(.04 * SR)) * np.exp(-np.arange(int(.04 * SR)) / 300), .05)
w = wave.open("musica.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y / np.abs(y).max() * 28000).astype("<i2").tobytes()); w.close()
P
nice "$PY_SOM" "$S/remix.py" ouvir musica.wav; for e in ${ESTILOS:-house trap}; do nice "$PY_SOM" "$S/remix.py" fazer musica.wav --estilo $e --dur 45 --saida $e.wav | tail -1; done; "$PY_SOM" - "$S" ${ESTILOS:-house trap} <<'P'
import importlib.util, json, sys, numpy as np
s = importlib.util.spec_from_file_location("r", sys.argv[1] + "/remix.py"); R = importlib.util.module_from_spec(s); a = sys.argv; sys.argv = ["r"]; s.loader.exec_module(R); x, m = R.ouvir("musica.wav", False); u = 60 / 124
assert abs(m["bpm"] - 124) < .3, m; assert (m["tom"], m["modo"]) in (("A", "menor"), ("C", "maior")), m; assert abs(m["refrao"] - 32 * u) < 4.1 * u, m
for e in a[2:]:
    y = R.ler(e + ".wav"); j = json.load(open(e + ".json")); d = next(q for q in j["secoes"] if q["nome"] == "drop")["seg"]; v = lambda a, z: 20 * np.log10(np.sqrt((y[int(a * R.SR):int(z * R.SR)] ** 2).mean()) + 1e-6); b = np.abs(R.filt(y, "lowpass", 120)).mean(1); i = int(d * R.SR); q = b[i - 6000:i + 6000]; at = (np.argmax(q > q.max() * .4) - 6000) / R.SR * 1000
    assert v(d, d + 3) - v(d - .1, d - .02) > 8, (e, "sem vácuo antes do drop"); assert abs(at) < 25, (e, "drop fora do tempo", at); print(f"{e}: {j['bpm']} BPM, drop em {d} s, entra a {at:+.0f} ms, {v(d, d + 3) - v(0, 3):+.1f} dB sobre a abertura")
print("TESTE OK")
P

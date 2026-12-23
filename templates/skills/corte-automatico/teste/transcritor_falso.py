#!/usr/bin/env python3
# só para o testar.sh: responde como o whisper-cli, com as palavras que o teste sabe que estão no áudio
import json, os, sys
a = sys.argv; b = a[a.index("-of") + 1]; g = json.load(open("gabarito.json")); P = g["bruto"] if b.endswith("transcricao") else [[w["t"], w["a"], w["z"]] for w in json.load(open("corte/final.json"))["palavras"]]
json.dump({"transcription": [{"text": " " + t, "offsets": {"from": int(x * 1000), "to": int(z * 1000)}} for t, x, z in P]}, open(b + ".json", "w"))

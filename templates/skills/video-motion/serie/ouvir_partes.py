#!/usr/bin/env python3
# Gemini ouve cada PARTE da narração do episódio e compara com o texto esperado: fala trocada, ruído, e som que a voz "atua" sozinha
# (riso, suspiro, imitação de bicho). Rodar na pasta do episódio, depois de gravar as partes:
#   GEMINI_API_KEY=... python3 <skill>/serie/ouvir_partes.py [parte ...]        (sem número = todas)
# Chave: a do projeto do cliente; em vídeo pessoal do dono, a que ele liberou só para ouvir áudio. Modelo: GEMINI_MODEL (padrão gemini-2.5-flash).
import base64, json, os, sys, urllib.request
sys.path.insert(0, os.getcwd()); import narrar
K = os.environ["GEMINI_API_KEY"]; M = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
partes = [int(x) for x in sys.argv[1:]] or range(len(narrar.PARTES))
for i in partes:
    arq = f"assets/parte_{i}.mp3"
    if not os.path.exists(arq): print(f"===== PARTE {i}: não gravada"); continue
    a, b = narrar.PARTES[i]; txt = " ".join(narrar.BL[a:b])
    q = (f'Texto esperado desta narração: "{txt}". Responda em português, curto: 1) Trechos em que o falado difere do texto esperado '
         "(com minuto:segundo), ignorando pra/para e número por extenso. 2) Algum som que NÃO seja fala (ruído, clique, riso, suspiro, "
         "imitação de animal, música)? Diga o segundo exato. 3) Notas 0-10 de clareza e naturalidade.")
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/mpeg", "data": base64.b64encode(open(arq, "rb").read()).decode()}}, {"text": q}]}]}
    r = urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": K}), timeout=300)
    print(f"===== PARTE {i}"); print(json.load(r)["candidates"][0]["content"]["parts"][0]["text"], flush=True)

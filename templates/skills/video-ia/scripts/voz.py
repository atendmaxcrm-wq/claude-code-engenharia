"""Narração pelo Gemini TTS. python3 -I voz.py <voz> <saida.mp3> <texto.txt> [modelo]
Vozes masculinas testadas 12/12: Puck (animado, ESCOLHIDA), Fenrir, Algenib, Charon. Modelo padrão gemini-3.8-flash-tts.
GOTCHA: instrução longa no texto pode ser LIDA EM VOZ ALTA (Charon leu 40 s de instruções). Sempre conferir a duração
e transcrever (palavras.py) antes de usar. Sotaque regional forte NÃO sai: fica leve."""
import sys, os, json, base64, urllib.request, urllib.error, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _chave
voz, saida, arq = sys.argv[1], sys.argv[2], sys.argv[3]
modelo = sys.argv[4] if len(sys.argv) > 4 else 'gemini-3.8-flash-tts'
body = {'contents': [{'parts': [{'text': open(arq).read()}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voz}}}}}
r = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent?key={_chave.gemini()}', json.dumps(body).encode(), {'content-type': 'application/json'})
try: d = json.load(urllib.request.urlopen(r, timeout=300))
except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code}: {e.read()[:600].decode()}')
pcm = base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data'])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '160k', saida], input=pcm, check=True)
dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', saida], capture_output=True, text=True).stdout.strip()
print(saida, dur, 's')

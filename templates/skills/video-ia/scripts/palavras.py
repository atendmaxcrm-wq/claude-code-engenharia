"""Tempo de cada palavra (ElevenLabs speech-to-text scribe_v1, funciona no plano grátis). python3 -I palavras.py <audio> <saida.json>
Imprime a transcrição com os tempos: confira se a voz não leu instruções e se nomes saíram certos (ajuste em legenda.troca)."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _chave
aud, out = sys.argv[1], sys.argv[2]
r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-H', f'xi-api-key: {_chave.eleven()}', '-F', f'file=@{aud}',
                    '-F', 'model_id=scribe_v1', '-F', 'language_code=por', '-F', 'timestamps_granularity=word', '-o', out, '-w', '%{http_code}'], capture_output=True, text=True)
if r.stdout != '200': sys.exit('falhou ' + r.stdout + ' ' + open(out).read()[:300])
ws = [w for w in json.load(open(out))['words'] if w.get('type') == 'word']
print(len(ws), 'palavras'); print(' '.join(f"{w['text']}@{w['start']:.2f}" for w in ws))

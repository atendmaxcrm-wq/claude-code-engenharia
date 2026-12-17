"""Tira ruído e vozes de fundo de uma gravação (ElevenLabs audio-isolation; o dono escolheu este contra o RNNoise local).
python3 -I limpar_voz.py <entrada> <saida.mp3>. Gasta ~1.000 créditos por minuto. O número da API do ElevenLabs é o GASTO, não o saldo."""
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _chave
r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/audio-isolation', '-H', f'xi-api-key: {_chave.eleven()}', '-F', f'audio=@{sys.argv[1]}', '-o', sys.argv[2], '-w', '%{http_code}'], capture_output=True, text=True)
print(sys.argv[2], r.stdout)

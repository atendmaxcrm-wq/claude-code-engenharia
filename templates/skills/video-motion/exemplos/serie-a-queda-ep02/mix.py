#!/usr/bin/env python3
# Voz (com atraso OFF) + cama/música com sidechain pela voz + efeitos -> out/mix.wav a -14 LUFS. Uso: python3 mix.py [vol_musica=0.55] [vol_fx=0.6]
import json, subprocess, sys
D = json.load(open("assets/total.json"))["total"]; A = 500
vm = sys.argv[1] if len(sys.argv) > 1 else "0.55"; vf = sys.argv[2] if len(sys.argv) > 2 else "0.6"
st = "aformat=sample_fmts=fltp:channel_layouts=stereo"
f = [f"[0:a]aresample=48000,highpass=f=70,{st},adelay={A}|{A},volume=1.6,apad=whole_dur={D},asplit=3[voz][sc][sc2]",
     f"[1:a]aresample=48000,highpass=f=40,{st},volume={vm}[mus0]", "[mus0][sc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=450[mus]",
     f"[2:a]aresample=48000,highpass=f=48,{st},volume={vf}[fx0]", "[fx0][sc2]sidechaincompress=threshold=0.025:ratio=7:attack=4:release=260[fx]",
     f"[mus][voz][fx]amix=inputs=3:normalize=0,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=11[out]"]
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", "assets/narracao.wav", "-i", "out/musica.wav", "-i", "out/fx.wav",
                "-filter_complex", ";".join(f), "-map", "[out]", "-ar", "48000", "out/mix.wav"], check=True)
print("ok out/mix.wav", D, "s")

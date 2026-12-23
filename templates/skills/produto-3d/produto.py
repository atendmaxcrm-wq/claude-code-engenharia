#!/usr/bin/env python3
"""produto.py: comercial de produto em 3D, do estúdio ao vídeo, com o Blender por trás.
  produto.py quadros roteiro.json 0 40 90 [--escala .35] [--amostras 24]     quadros soltos para compor (o que mais se usa)
  produto.py folha   roteiro.json folha.jpg [--escala .25]                   um quadro do meio de cada plano
  produto.py render  roteiro.json [--escala 1] [--de 0 --ate 200]            quadros finais em <roteiro>-quadros/, retoma de onde parou
  produto.py filme   roteiro.json saida.mp4 [--musica faixa.mp3] [--inicio 0] junta os quadros prontos
Placa de vídeo é usada sozinha se existir. Sem ela, funciona, mas devagar: a conta aparece antes de começar."""
import json, os, shutil, subprocess, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); FF = os.environ.get("FF", "ffmpeg"); arg = lambda n, p=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else p
def blender():
    for b in (os.environ.get("BLENDER"), os.path.expanduser("~/.blender-portatil/blender"), shutil.which("blender"), "/Applications/Blender.app/Contents/MacOS/Blender"):
        if b and os.path.exists(b): return b
    sys.exit("falta o Blender: rode instalar.sh, ou aponte BLENDER para o executável")
def roda(rot, saida, modo, esc, am):
    t = time.time(); p = subprocess.Popen([blender(), "-b", "--factory-startup", "-noaudio", "-P", f"{AQUI}/estudio.py", "--", rot, saida, modo, str(esc), str(am)] + (["--salvar"] if "--salvar" in sys.argv else []), stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="ignore"); n = 0; fim = []
    for l in p.stdout:
        fim = (fim + [l.rstrip()])[-25:]
        if l.startswith(("QUADRO", "TOTAL", "placa")): n += l.startswith("QUADRO"); print(l.strip() + (f"  {(time.time() - t) / n:.1f} s por quadro" if n else ""), flush=True)
    if p.wait() or any("Error" in x or "Traceback" in x for x in fim): print("\n".join(fim)); sys.exit("o Blender parou com erro")
def main():
    if len(sys.argv) < 3: return print(__doc__)
    c, rot = sys.argv[1], os.path.abspath(sys.argv[2]); R = json.load(open(rot, encoding="utf-8")); fps = R.get("fps", 24); D = [round(p.get("dura", 3) * fps) for p in R["planos"]] if R.get("planos") else [R["total"] // 8 + (i < R["total"] % 8) for i in range(8)]; T = sum(D); base = os.path.splitext(rot)[0]; P = base + "-quadros"
    if c in ("quadros", "folha"):
        Q = [sum(D[:i]) + d // 2 for i, d in enumerate(D)] if c == "folha" else [int(x) for x in sys.argv[3:] if x.isdigit() and sys.argv[sys.argv.index(x) - 1][:2] != "--"]; s = arg("--saida", base + "-prova"); os.makedirs(s, exist_ok=True); [os.remove(f"{s}/q{q:05d}.png") for q in Q if os.path.exists(f"{s}/q{q:05d}.png")]; roda(rot, s, ",".join(map(str, Q)), float(arg("--escala", .35 if c == "quadros" else .25)), int(arg("--amostras", 24)))
        if c == "folha": col = min(4, len(Q)); subprocess.run([FF, "-nostdin", "-v", "error", "-y"] + sum([["-i", f"{s}/q{q:05d}.png"] for q in Q], []) + ["-filter_complex", "".join(f"[{i}]setpts=PTS-STARTPTS+{i}/TB[a{i}];" for i in range(len(Q))) + "".join(f"[a{i}]" for i in range(len(Q))) + f"concat=n={len(Q)}:v=1:a=0,tile={col}x{-(-len(Q) // col)}:padding=6:color=0x303030", "-frames:v", "1", "-q:v", "2", sys.argv[3]], check=True); print(sys.argv[3])
        else: print(s)
    elif c == "render": a, z = int(arg("--de", 0)), int(arg("--ate", T - 1)); f = sum(1 for i in range(a, z + 1) if not os.path.exists(f"{P}/q{i:05d}.png")); print(f"{f} quadros para fazer em {P}"); f and roda(rot, P, f"{a}-{z}", float(arg("--escala", 1)), int(arg("--amostras", R.get("amostras", 96))))
    elif c == "filme":
        f = [i for i in range(T) if not os.path.exists(f"{P}/q{i:05d}.png")]; f and sys.exit(f"faltam {len(f)} quadros (o primeiro é {f[0]}): rode render"); m = arg("--musica"); d = T / fps
        subprocess.run([FF, "-nostdin", "-v", "error", "-y", "-framerate", str(fps), "-i", f"{P}/q%05d.png"] + (["-ss", arg("--inicio", "0"), "-i", m] if m else []) + ["-map", "0:v"] + (["-map", "1:a", "-af", f"afade=t=out:st={d - 1:.2f}:d=1,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.3,aresample=48000", "-c:a", "aac", "-b:a", "224k"] if m else []) + ["-t", f"{d:.3f}", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", sys.argv[3]], check=True); print(sys.argv[3], f"{d:.1f} s")
    else: print(__doc__)
main()

# acha as ferramentas: python com numpy/scipy (som), python com playwright (imagem) e ffmpeg
export PYTHONDONTWRITEBYTECODE=1
acha_py() { for p in "$1" "$HOME/.video-motion/venv/bin/python" python3; do [ -n "$p" ] && command -v "$p" >/dev/null 2>&1 && "$p" -c "import $2" 2>/dev/null && { echo "$p"; return; }; done; }
export PY_SOM="$(acha_py "$PY_SOM" "numpy, scipy")" FF="${FF:-$([ -x "$HOME/.video-motion/bin/ffmpeg" ] && echo "$HOME/.video-motion/bin/ffmpeg" || command -v ffmpeg)}"
[ -n "$PY_SOM" ] || { echo "falta numpy e scipy: pip install numpy scipy"; exit 1; }
[ -n "$FF" ] || { echo "falta ffmpeg: apt install ffmpeg"; exit 1; }

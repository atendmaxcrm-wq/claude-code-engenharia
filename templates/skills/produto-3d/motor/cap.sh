#!/bin/bash
# cap.sh <comando...>: roda dentro de um teto de CPU e memória. TODO teste ou render com navegador passa por aqui: "nice" sozinho não
# segura a máquina, e vários navegadores ao mesmo tempo já derrubaram os serviços de uma VPS. Teto: Q=60 (% de um núcleo) MEM=2G.
U="${UNIDADE:-filme-teste-$$}"
if [ "$(id -u)" = 0 ] && command -v systemd-run >/dev/null && [ -d /run/systemd/system ]; then
  v=(); for n in K SUB QPS SRC PRE FF PY_SOM PY_WEB TMPDIR PLAYWRIGHT_BROWSERS_PATH BLENDER NUCLEOS USA_GPU; do [ -n "${!n}" ] && v+=(--setenv="$n=${!n}"); done
  exec systemd-run --quiet --wait --pipe --collect --unit="$U" -p CPUQuota="${Q:-60}%" -p CPUWeight=1 -p IOWeight=1 -p MemoryMax="${MEM:-2G}" -p Nice=19 --setenv=HOME="$HOME" --setenv=PATH="$PATH" "${v[@]}" --working-directory="$PWD" "$@"
fi
echo "aviso: sem systemd ou sem root, rodando só com nice" >&2; exec nice -n 19 "$@"

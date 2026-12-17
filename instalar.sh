#!/usr/bin/env bash
# Instala ou atualiza o CCE em qualquer VPS Linux, com um comando:
#   curl -fsSL https://raw.githubusercontent.com/atendmaxcrm-wq/claude-code-engenharia/main/instalar.sh | bash
# Opcoes vao depois de `-s --`, por exemplo:  ... | bash -s -- --dir /root --dry-run
# Chave da busca por significado: exporte GEMINI_API_KEY antes. Banco proprio: CCE_DB_HOST, CCE_DB_PORT, CCE_DB_USER, CCE_DB_PASSWORD.
# Instala o que faltar (git, curl, Node 22, Docker). O clone fica em ~/.cce (mude com CCE_HOME).
set -euo pipefail

principal() {
  local repo="${CCE_REPO:-https://github.com/atendmaxcrm-wq/claude-code-engenharia.git}" casa="${CCE_HOME:-$HOME/.cce}" ramo="${CCE_RAMO:-main}"
  local args=("$@") dir="$HOME" modulo=full seco=0 i
  for ((i = 0; i < ${#args[@]}; i++)); do
    case "${args[i]}" in --dir) dir="${args[i+1]}" ;; --module) modulo="${args[i+1]}" ;; --dry-run) seco=1 ;; esac
  done
  if [ -f "$dir/.claude/.cce-version" ] && grep -qE '"module": "(core|standard)"' "$dir/.claude/.cce-version" && [[ " $* " != *" --module "* ]]; then modulo=standard; fi

  SUDO=""; [ "$(id -u)" = 0 ] || SUDO="sudo"
  local pacotes=()
  command -v git >/dev/null || pacotes+=(git)
  command -v curl >/dev/null || pacotes+=(curl ca-certificates)
  [ ${#pacotes[@]} = 0 ] || { echo "Instalando ${pacotes[*]}"; pacote "${pacotes[@]}"; }
  if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ] || ! command -v npm >/dev/null; then
    echo "Instalando Node 22"
    if command -v apt-get >/dev/null; then curl -fsSL https://deb.nodesource.com/setup_22.x | $SUDO bash - >/dev/null; else curl -fsSL https://rpm.nodesource.com/setup_22.x | $SUDO bash - >/dev/null; fi
    pacote nodejs
  fi
  if [ "$modulo" = full ] && [ "$seco" = 0 ] && [ -z "${CCE_DB_HOST:-}${CCE_DB_PASSWORD:-}" ] && ! grep -qs claude-code-memory "$dir/.mcp.json" && ! command -v docker >/dev/null; then
    echo "Instalando Docker (para o pgvector)"; curl -fsSL https://get.docker.com | $SUDO sh >/dev/null
    $SUDO systemctl enable --now docker 2>/dev/null || true
  fi

  if [ -d "$casa/.git" ]; then git -C "$casa" fetch -q origin "$ramo" && git -C "$casa" checkout -q "$ramo" && git -C "$casa" merge -q --ff-only "origin/$ramo"
  else git clone -q --branch "$ramo" "$repo" "$casa"; fi
  [[ " $* " == *" --dir "* ]] || args+=(--dir "$dir")
  node "$casa/install.js" --yes "${args[@]}"
}

pacote() {
  if command -v apt-get >/dev/null; then $SUDO apt-get update -qq && DEBIAN_FRONTEND=noninteractive $SUDO apt-get install -y -qq "$@" >/dev/null
  elif command -v dnf >/dev/null; then $SUDO dnf install -y -q "$@" >/dev/null
  else echo "ERRO: sem apt nem dnf. Instale manualmente: $*"; exit 1; fi
}

principal "$@"

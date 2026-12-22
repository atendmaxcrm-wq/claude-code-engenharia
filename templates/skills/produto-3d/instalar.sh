#!/bin/bash
# instalar.sh: Blender portátil (grátis, da página oficial) em ~/.blender-portatil. Não mexe no sistema. Uns 400 MB para baixar, 1,3 GB em disco.
set -e; V=${BLENDER_VERSAO:-4.5}; D="$HOME/.blender-portatil"; [ -x "$D/blender" ] && { "$D/blender" --version | head -1; exit 0; }
[ "$(uname -s)-$(uname -m)" = Linux-x86_64 ] || { echo "instale o Blender por https://www.blender.org/download/ e aponte BLENDER para o executável"; exit 1; }
L=$(df -Pm "$HOME" | awk 'NR==2{print $4}'); [ "$L" -gt 4000 ] || { echo "pouco disco: $L MB livres, preciso de 4000"; exit 1; }
B="https://download.blender.org/release/Blender$V/"; A=$(curl -fsSL "$B" | grep -oE "blender-[0-9.]+-linux-x64\.tar\.xz" | sort -uV | tail -1); T=$(mktemp -d); echo "baixando $A"
nice -n 19 curl -fSL --limit-rate 25M -sS -o "$T/b.tar.xz" "$B$A"; S=$(curl -fsSL "${B}${A%-linux-x64.tar.xz}.sha256" | grep "$A" | cut -d' ' -f1); [ "$(sha256sum "$T/b.tar.xz" | cut -d' ' -f1)" = "$S" ] || { echo "arquivo não confere com o oficial"; exit 1; }
mkdir -p "$D"; nice -n 19 tar -xJf "$T/b.tar.xz" -C "$D" --strip-components=1; unlink "$T/b.tar.xz"; "$D/blender" --version | head -1
F=$(ldd "$D/blender" | grep "not found" | cut -d' ' -f1 | tr -d '\t' | tr '\n' ' '); [ -z "$F" ] || echo "faltam bibliotecas: $F (Debian/Ubuntu: apt install libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libegl1 libxkbcommon0 libsm6)"

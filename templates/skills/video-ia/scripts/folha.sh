#!/bin/bash
# Folha de quadros pra conferir um clipe antes de usar. Uso: folha.sh <video> <saida.jpg> [fps=1.2]
# Procure: objeto que some/aparece, pessoa ou bicho duplicado, coisa que volta (picolé inteiro de novo), rosto deformado.
f=${3:-1.2}; ffmpeg -v error -y -i "$1" -vf "fps=$f,scale=200:-1,tile=12x1" "$2" && echo "$2"

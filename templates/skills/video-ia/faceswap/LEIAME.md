# Troca de rosto num PC com placa de vídeo (FaceFusion)

**Só com autorização por escrito da pessoa que aparece, para aquele vídeo.**

Por que: pedir pra IA "desenhar alguém parecido" a partir de fotos NÃO fica parecido (testado 12/12/2026: duas tentativas, as duas reprovadas). Troca de rosto no vídeo pronto, com o rosto real das fotos, fica idêntico.

## O PC (testado em 12/2026)
Windows com RTX 2060 e 16 GB de RAM. FaceFusion 3.9.2 instalado pelo **Pinokio** (Discover > FaceFusion > Install; ~7 GB). Rodar = **Run Default** no menu do FaceFusion; a tela abre em `127.0.0.1:7860`.

## Ligar o acesso (o dono faz)
No PowerShell do PC, com o FaceFusion aberto:
```
ssh -N -R 17860:127.0.0.1:7860 root@<ip-da-vps>
```
Senha da VPS; o cursor fica parado = conectado. Conferir daqui: `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:17860/` = 200. Fecha = Ctrl+C na janela (acaba o acesso). Durante o processamento: PC ligado, FaceFusion e PowerShell abertos, nada pesado na placa.

## Rodar
```
python3 -I fazer.py foto-frente.jpg cena.mp4 one cena-rosto.mp4 so_previa     # só a prévia (PNG) pra conferir
python3 -I fazer.py foto-frente.jpg cena.mp4 one cena-rosto.mp4               # processa e baixa
python3 -I fazer.py foto-frente.jpg familia.mp4 one familia-rosto.mp4 right-left   # várias pessoas: só a da direita
```
Fonte: a foto de FRENTE inteira deu melhor que o recorte do rosto.

## Conferir SEMPRE (quadro a quadro, zoom no rosto)
```
ffmpeg -ss <ini> -t <dur> -i cena-rosto.mp4 -vf "fps=8,crop=W:H:X:Y,scale=180:-1" q/r%02d.jpg && montage -geometry +2+2 -tile 10x q/r*.jpg folha.jpg
```
- **Perfil borra e deforma**: quando a pessoa vira de lado o FaceFusion falha. Corte esses trechos e monte a cena só com os pedaços de frente (ex.: `cena3-fix` = 1,35-2,85 + 4,45-5,35).
- Olhando pra baixo e 3/4 seguraram bem. Braço passando na frente do rosto suaviza um instante (aceitável).
- O cabelo fica o da cena gerada: a troca muda só o rosto.

## Gotchas
- `networkidle` nunca chega no gradio: usar `domcontentloaded` + espera.
- O 1º lote baixou o vídeo do TARGET (mesmo tamanho do original = sinal de erro). O script espera o vídeo da área OUTPUT.

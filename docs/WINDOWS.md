# Skills de vídeo no Windows: guia para o Claude que vai adaptar

O CCE é feito para VPS Linux. No Windows, use só as 7 skills de vídeo: `filme-no-ritmo`, `corte-automatico`, `som-nos-cortes`, `clonar-edicao`, `remix-de-audio`, `filme-de-luz` e `produto-3d`. Banco de memória, hooks e deploy não servem para fazer vídeo num computador pessoal: **não rode o `instalar.sh`**.

Sua tarefa: copiar `templates/skills/<nome>` para `%USERPROFILE%\.claude\skills\<nome>` e fazer cada uma passar no próprio teste, sem mudar o que ela produz.

## Regras
- Não mexa na lógica dos motores (`remix.py`, `estudio.py`, `nucleo.js` e outros). Mude só o que é do sistema: caminho, comando, codificação.
- O conserto continua funcionando em Linux: descubra o sistema no código em vez de trocar uma coisa pela outra.
- Uma skill por vez. Só passe para a próxima quando o `testar.sh` terminar com OK, e mostre o resultado.
- Pergunte antes de instalar programa. Um render pesado por vez.

## Ambiente
1. Git for Windows (os `.sh` rodam no Git Bash). Mantenha os `.sh` com fim de linha LF.
2. Python 3.11 ou mais novo, com venv em `%USERPROFILE%\.video-motion\venv`: `numpy scipy pillow playwright "opencv-python-headless<5"`, depois `playwright install chromium`.
3. FFmpeg com libx264 e libass no PATH.
4. Blender 4.5 para `/produto-3d`: a versão portátil em zip basta. Aponte `BLENDER` para o `blender.exe`.
5. Só para `/corte-automatico`: whisper.cpp (`whisper-cli`) com um modelo em `WHISPER_MODEL`.

## O que deve quebrar (levantado lendo o código, confirme na prática)
| Onde | Problema | Caminho |
|---|---|---|
| `*/motor/amb.sh`, linha 3 | procura `venv/bin/python` e `python3` | aceitar também `venv/Scripts/python.exe` e `python` |
| todos os `.py` | muitos `open()` sem `encoding`: no Windows o acento quebra | `export PYTHONUTF8=1` no `amb.sh` |
| `*/motor/cap.sh` | limite por `systemd-run`, que não existe; cai em `nice` | se `nice` faltar no Git Bash, rodar direto. Num computador pessoal não precisa de limite |
| `filme-no-ritmo/motor/render.sh` | `systemd`, `nproc`, `/proc`, congelar e descongelar | pular a parte de congelar |
| `corte-automatico/cortar.py` | filtro `ass` do FFmpeg com caminho `C:\...`: os dois-pontos precisam de escape | usar `/` e `C\:` dentro do filtro |
| `produto-3d/produto.py`, função `blender()` | não procura `blender.exe` | usar `BLENDER`, depois `C:\Program Files\Blender Foundation\` |
| `produto-3d/instalar.sh` | só baixa a versão Linux | baixar o zip `windows-x64` e conferir o sha256 |
| arquivos recém-criados | o antivírus segura por um instante | `estudio.py` já tenta de novo; repetir a ideia se aparecer `PermissionError` |

## Ordem
`som-nos-cortes`, `remix-de-audio`, `clonar-edicao`, `corte-automatico`, `filme-de-luz`, `produto-3d`, `filme-no-ritmo`.

## No fim
Um `MUDANCAS.md` curto: arquivo, o que mudou e por quê. Proponha as mudanças em um PR para o repositório, depois de testar.

Já confirmado na prática: o motor do `/produto-3d` renderiza no Windows com o Blender 4.5.18 e placa RTX (OptiX).

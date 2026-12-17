# Exemplo do modo série: "A Queda", episódio 2 "A Voz" (9 min 11 s, 1920x1080, 221 cenas)

Episódio aprovado pelo dono em 23/11/2026 ("ficou surreal de bom, temos que manter esse padrão para todos os eps"). É o ponto de partida de todo episódio novo: guia em `../../serie/LEIAME.md`.

Mídia não acompanha (voz, mix, vídeo, fontes). Os tempos da narração vêm em `assets/tempos.js`, então as cenas carregam e as ferramentas de conferência rodam:

```bash
./preparar.sh                          # copia as fontes de ~/.video-motion/fonts para assets/
python3 teste/erros.py                 # PRONTO: True | cenas: 221
python3 strip.py 30 42 4 480           # tira de movimento: 4 quadros por cena, 12 cenas -> out/rev/s_030.jpg
python3 teste/ver.py todos 1.0         # página de teste das peças -> out/rev/t.jpg
nice -n 19 python3 teste/varre.py      # filme inteiro sem erro de JS
```

Para render com som é preciso gravar a voz (`narrar.py`, ElevenLabs) e gerar `out/mix.wav` (`som.py` + `mix.py`).

## Peças

| Arquivo | O que é |
|---|---|
| `narracao.txt` | Roteiro, 1 bloco por linha (25 blocos, 158 frases, 1.565 palavras). |
| `narrar.py` | Voz em partes retomáveis; `juntar` gera `narracao.wav`, `tempos.js|json` e `total.json`. |
| `lib/` | Motor: `base.js` (câmera, mundo, tela, luz por hora), `gente.js` (`palito()`, poses, `pontoPalito()`, ganchos `o.carga`/`o.alca`), `mundo.js` (floresta, água, fogo, avião, bichos), `ui.js` (legenda, ícones, `mata`/`painel`/`close`), `planos.js` (céu, copa, mapa, cartões), `queda.js` (peças da série), `comuns.js`. |
| `defs.js` | Ajudantes de cena herdados do episódio 1. |
| `pecas2.js` | Peças do episódio e atalhos: `VB` (boneco com a caixa nas costas), `noRio` + `marola`, `rioFundo`, sumaúma, esconderijo, barranco, `hm`/`bustoH`, bichos e objetos; `I/Q/QW/QT/TW/tw`. |
| `cenas0.js` a `cenas4.js` | As 221 cenas, por bloco. |
| `som.py`, `mix.py` | Som em código com os mesmos instantes das cenas; mix com a voz mandando nos efeitos, -14 LUFS. |
| `strip.py`, `folha.py`, `teste/` | Tiras de movimento, folha de 1 quadro por cena, página de peças, erro de carga, varredura. |
| `captura.py`, `render.sh` | Render por pipe (canvas direto no ffmpeg), 2 processos em prioridade mínima. |
| `capa3.html` | Capa: caixa aberta com os olhos, balão saindo dela, piloto tapando a boca, fundo desfocado; 4 variações em `VAR`. |

Direção de tela deste episódio: rio abaixo = direita, rio acima = esquerda.

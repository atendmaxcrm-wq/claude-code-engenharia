---
name: corte-automatico
description: 'Corta sozinho a gravação de alguém falando: tira silêncio, "é...", gaguejo, falsa largada, recado ("corta, de novo") e tomada repetida, e entrega com legenda palavra por palavra, zoom nas trocas de frase e voz tratada a -14 LUFS, em 9:16, 16:9, 1:1 ou no formato original. Use quando pedirem "corta os erros desse vídeo", "tira os silêncios", "edita essa gravação", "deixa só a parte boa", "põe legenda". A pessoa manda só o vídeo bruto. Para copiar o ritmo de um vídeo de referência use /clonar-edicao; para pôr efeitos sonoros use /som-nos-cortes.'
---

# /corte-automatico

> A regra que não se quebra: **nenhuma palavra comida**. O programa propõe o corte pela energia da voz; quem entende o sentido e decide é você, lendo o plano.

```bash
S=.claude/skills/corte-automatico; bash $S/testar.sh       # prova a máquina em 30 s
. $S/motor/amb.sh; export FF                               # acha python e ffmpeg
```
Precisa de `ffmpeg`, `numpy`, `scipy` e um transcritor com a interface do `whisper-cli` (whisper.cpp com `WHISPER_MODEL`, ou outro programa em `TRANSCRITOR`). `opencv-python-headless<5` é opcional: com ele o enquadramento segue o rosto.

## Passos (dentro da pasta do vídeo; o bruto nunca é alterado)

1. **Ouvir:** `$PY_SOM $S/cortar.py ouvir bruto.mp4`. Transcreve e separa os trechos de voz pelo som.
2. **Planejar:** `$PY_SOM $S/cortar.py plano`. Leia `corte/plano.md` **inteiro** e a seção "Como fica falado" em voz alta na cabeça. Corrija `corte/plano.json` (`fica`: true ou false):
   - de duas tomadas da mesma frase fica a **completa**, quase sempre a última; se a última ficou pior, troque;
   - frase que perdeu o sentido sem a anterior: volte a anterior;
   - "tipo", "né", "então" no meio da fala são jeito da pessoa, não erro. Só tire se ela pedir;
   - pausa de efeito antes de uma revelação fica.
3. **Prévia:** `$S/motor/cap.sh "$PY_SOM" $S/cortar.py montar --formato 9x16 --previa`. Opções: `--cor` (hex da marca na palavra acesa), `--altura` (altura da legenda, para não cobrir a boca), `--sem-legenda`, `--sem-zoom`.
4. **Conferir:** `$PY_SOM $S/cortar.py conferir` ouve o resultado de novo e acusa palavra comida e pausa sobrando. Cada aviso se resolve ouvindo aquele segundo, não ignorando. Olhe também uma folha de quadros (rosto inteiro, legenda sem cobrir a boca, nome próprio escrito certo em `corte/palavras.json`).
5. **Final:** o mesmo `montar` sem `--previa`, e `conferir` de novo.

## Detalhes que fazem diferença
- Folga de 0,07 s antes e 0,12 s depois de cada trecho, sem invadir o que saiu; pausa máxima fica perto de 0,2 s.
- Entrada e saída de 8 a 12 ms no áudio: corte sem estalo.
- Zoom de 9% alternado só quando muda a **frase**, centrado no rosto; em todo corte cansa.
- Voz: corta grave de sala, tira chiado de leve, segura o "s", comprime e sobe para -14 LUFS. Ruído forte (vento, eco) não some: avise em vez de prometer.
- Vídeo longo (mais de 10 min): faça por blocos.

## Limites, para dizer à pessoa
Não corrige foco nem luz, não inventa imagem para cobrir corte e não publica nada. Sotaque, música ao fundo e duas pessoas falando juntas pedem mais correção no plano.

---
name: som-nos-cortes
description: 'Põe efeito sonoro num vídeo pronto, no instante e na duração certa de cada coisa que acontece: acha sozinho os cortes, as passagens com movimento, os detalhes que aparecem e o momento grande, escolhe o som, anda com ele para o lado do movimento, abre um respiro antes do golpe e mixa com o áudio ou a música que já existe a -14 LUFS. Use quando pedirem "põe som nesse vídeo", "agora bota os efeitos", "sound design", "esse motion está mudo", "whoosh nas transições". Para um filme novo em que a imagem nasce da música use /filme-no-ritmo.'
---

# /som-nos-cortes

> Som bom não é som em tudo. É o golpe certo, com silêncio antes, e o resto quase invisível. Pontuar cada corte cansa em dez segundos.

```bash
S=.claude/skills/som-nos-cortes; bash $S/testar.sh; . $S/motor/amb.sh; export FF
$PY_SOM $S/sonorizar.py achar video.mp4              # escreve som/eventos.md e som/eventos.json
$PY_SOM $S/sonorizar.py montar video.mp4             # som/<nome>-com-som.mp4 (a imagem não é recodificada)
$PY_SOM $S/sonorizar.py conferir video.mp4           # atraso entre imagem e som, evento por evento
```

## O trabalho de verdade é a escolha
1. **Assista.** Tire uma folha com um quadro por evento (`ffmpeg -ss <t> -i video.mp4 -frames:v 1`) e olhe cada linha de `eventos.md`. O programa vê pixel; você vê o que é aquilo.
2. **Corrija `eventos.json`:** `usa` false no que não merece som; `tipo` golpe só no momento que a pessoa tem que lembrar (1 a 3 por filme); `t` no quadro em que a coisa **bate**, não quando começa; `ganho` menor no que é repetido.
3. **Densidade:** `--densidade 1.1` é o teto de sons por segundo. Fala ou música forte: 0,5. Motion rápido e sem voz: até 1,3.
4. **Com voz:** nada de efeito em cima de palavra. Empurre para a pausa ou desligue.
5. **Com música:** `--musica faixa.mp3`; se o golpe não cai no tempo da música, mude o golpe ou a música, porque som fora do compasso é pior que silêncio.

## Tipos
| Tipo | O que é | Som |
|---|---|---|
| passagem | a tela anda | ar com a duração do movimento, pico no pico, andando para o mesmo lado, pouso leve |
| corte | troca seca | risco de ar curto com um baque leve |
| detalhe | algo pequeno aparece | estalo ou pingo baixo, no lado da tela em que apareceu |
| golpe | o momento grande | subida, 0,14 s de respiro, impacto com corpo |

Os sons são sintetizados (ar, matéria, água), sem licença de terceiro. Para usar uma biblioteca, passe `--sons pasta` com arquivos nomeados pelo tipo: `ar_1.wav`, `impacto_grave.wav`, `soco_2.wav`, `tique_a.wav`, `pop_a.wav`, `swish_1.wav`, `subida_1.wav`; ele alterna entre os do mesmo tipo. Confira a licença da biblioteca antes de entregar para cliente. Evite sino, bip e nota musical: soam baratos e brigam com a música.

## Antes de entregar
`conferir` sem aviso; ouvir do começo ao fim em volume baixo (se um efeito chama atenção, está alto: `--efeitos 0.6`); e dizer à pessoa quais 1 a 3 momentos você escolheu como golpe.

---
name: remix-de-audio
description: 'Faz remix de música, fala ou som solto no formato "edit audio" para vídeo, em trap, dubstep, phonk, house ou lo-fi: acha BPM, tom e refrão, acelera ou desacelera sem mudar a voz, tira a bateria e o grave originais, põe bateria e baixo novos no tom certo, monta subida, drop, respiro e segundo drop, e entrega o mapa de tempos para a /filme-no-ritmo. Use quando pedirem "faz um remix", "transforma em trap", "versão phonk dessa música", "remixa esse áudio", "deixa essa fala em cima de uma batida". Resultado é rascunho para testar ideia; para peça final, remix pronto de DJ ou bateria gravada.'
---

# /remix-de-audio

> Seja honesto com a pessoa: a bateria e o baixo daqui são sintetizados. Serve para **ouvir a ideia** e para vídeo interno. Comparado com remix de DJ, em teste às cegas, ficou na metade da nota. Quando a pessoa quer o melhor som, procure um remix pronto (veja a /filme-no-ritmo) ou use bateria gravada com `--bateria`.

```bash
S=.claude/skills/remix-de-audio; bash $S/testar.sh; . $S/motor/amb.sh; export FF
nice $PY_SOM $S/remix.py ouvir faixa.mp3
nice $PY_SOM $S/remix.py fazer faixa.mp3 --estilo trap --dur 60 --saida remix.wav       # uns 20 s
```

## Passos
1. **Ouvir** mostra BPM, tom, volume por compasso e sugere o refrão (`*`). Confira no ouvido: abra a faixa naquele segundo. Refrão errado estraga tudo; passe `--refrao` e `--comeco` com o segundo certo.
2. **Estilo:** o programa escolhe o andamento mais perto dentro do estilo e avisa se esticou mais de 12%, quando a voz começa a soar estranha. Nesse caso mude o estilo, não force.
3. **Voz limpa:** se houver `demucs` ou outro separador, separe a voz antes e passe `--voz voz.wav`. É a segunda coisa que mais melhora.
4. **Bateria gravada:** `--bateria pasta` com `bumbo*.wav`, `caixa*.wav`, `palma*.wav`, `chimbal*.wav`, `aberto*.wav`, de um pacote que a pessoa tenha direito de usar. É a primeira.
5. **Fala no lugar de música:** funciona melhor com 10 a 30 s de frase forte; use `--refrao` na frase que tem que ficar na cabeça.
6. Mande para a pessoa ouvir antes de montar imagem em cima.

| Estilo | Andamento | Marca |
|---|---|---|
| trap | 134 a 166 | caixa no 3o tempo, chimbal que acelera, 808 que escorrega |
| dubstep | 138 a 156 | caixa pesada, baixo que rosna no tempo |
| phonk | 128 a 158 | bumbo sujo, sino de vaca, tom mais grave |
| house | 120 a 129 | bumbo em todo tempo, baixo no contratempo |
| lofi | 70 a 86 em meio-tempo | batida abafada, chiado de fita, sem drop agressivo |

`remix.json` traz BPM, fase 0 e as seções em tempos u: na `/filme-no-ritmo`, use `BPM_FAIXA` e `FASE = 0` e cole cada seção na cena dela.

## Direito autoral
Remix de música dos outros continua sendo música dos outros. Sem licença: uso particular. Diga uma vez, antes de fazer.

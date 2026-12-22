---
name: clonar-edicao
description: 'Edita as gravações da pessoa igual a um vídeo de referência: mede cada corte, duração, zoom, movimento de câmera, cor e batida da referência e monta os brutos dela no mesmo ritmo, com os cortes no mesmo quadro. Copia o ritmo e o tratamento, nunca as imagens nem a música. Use quando pedirem "edita igual a esse vídeo", "quero nesse estilo", "clona essa edição", "monta minha viagem como esse reels", mandando um vídeo pronto como referência e uma pasta de gravações. Para cortar erro de fala use /corte-automatico; para motion feito em código use /filme-no-ritmo.'
---

# /clonar-edicao

> A referência ensina **quando** trocar, **quanto** aproximar e **que luz** usar. O que aparece é sempre material da pessoa.

```bash
S=.claude/skills/clonar-edicao; bash $S/testar.sh; . $S/motor/amb.sh; export FF
$PY_SOM $S/clonar.py medir referencia.mp4      # clone/receita.md + folha-ref.jpg
$PY_SOM $S/clonar.py escolher pasta_dos_brutos # clone/montagem.md + folha-brutos.jpg
$S/motor/cap.sh "$PY_SOM" $S/clonar.py montar --previa
$PY_SOM $S/clonar.py conferir                  # corte a corte contra a referência
```
Precisa de `ffmpeg`, `numpy`, `scipy`, `pillow` e `opencv-python-headless<5`.

## Passos
1. **Referência de 10 a 60 s.** Do Instagram ou YouTube, baixe só para medir. Leia `receita.md` e olhe `folha-ref.jpg`: que tipo de imagem é cada plano (aberto, detalhe, rosto, gente andando)? Escreva isso ao lado de cada um; é o que o programa não sabe.
2. **Brutos:** peça pelo menos 3 vezes a duração do vídeo final, com variedade (aberto, médio, detalhe). Faltou material, diga antes de montar.
3. **Escolha:** o programa sugere por nitidez, luz e movimento, sem repetir trecho. **Você refaz a escolha pelo sentido**: compare as duas folhas plano a plano e troque em `montagem.json` o que não conta a mesma coisa (`arquivo`, `de`, e `x`, `y` para o que tem que ficar no centro). Gente no plano 5 da referência pede gente no plano 5.
4. **Cor:** `--cor 0.6` aproxima luz e contraste sem trocar a cor das coisas. Pele estranha: 0.3. Referência em preto e branco ou com filtro forte: diga e trate à parte.
5. **Música:** a da referência não vai junto. Use `--musica` com faixa que a pessoa possa usar. Se a tabela diz que os cortes estão na batida, escolha andamento igual ou múltiplo e acerte o começo com `--inicio`, senão o vídeo perde o que tinha de melhor.
6. **Conferir:** `cortes no mesmo quadro` tem que dar todos. Depois assista: ritmo igual com história errada não serve.
7. **Formato:** `--formato 1080x1920` recorta para vertical; ajuste `x` e `y` plano a plano.

## Limites
- Passagem com desfoque, giro ou máscara entra como corte seco; se for a marca do vídeo, avise e faça à parte.
- Zoom com "(?)" na tabela é chute: pouco ponto para medir. Olhe e corrija `zoom`.
- Câmera lenta não é detectada. Se o plano parecer lento, grave ou escolha um trecho mais calmo.
- Copiar o ritmo é aprender; copiar cena, texto, marca ou voz de outra pessoa não. Não ajude a se passar por outro criador.

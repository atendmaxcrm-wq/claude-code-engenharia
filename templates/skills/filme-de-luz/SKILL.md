---
name: filme-de-luz
description: Filme feito só de pontos de luz (até 150 mil) que se juntam e se desfazem em planeta, cidade com reflexo na água, montanha, palavra, número, gráfico, logo ou modelo 3D, com câmera, foco, brilho e pulso na batida da música. Tudo calculado em código, sem placa de vídeo, sem navegador e sem IA de vídeo. Use quando pedirem "transforma a história da minha empresa num filme", "abertura épica", "filme com partículas", "pontos de luz formando a logo", "retrospectiva do ano", "institucional emocionante". Para motion de produto com telas use /filme-no-ritmo; para objeto realista use /produto-3d.
---

# /filme-de-luz

> A luz não ilustra: ela **vira** a próxima ideia. Quatro ou cinco formas em 20 a 40 segundos bastam. Quem conta a história é a ordem delas.

```bash
S=.claude/skills/filme-de-luz; bash $S/testar.sh; . $S/motor/amb.sh; export FF
cp -r $S/exemplo meu-filme                                     # roteiro.py é o filme inteiro
nice $PY_SOM $S/luz.py quadros meu-filme/roteiro.py 1 6 10     # compor quadro a quadro
nice $PY_SOM $S/luz.py folha   meu-filme/roteiro.py folha.jpg
nice $PY_SOM $S/luz.py filme   meu-filme/roteiro.py previa.mp4 --previa --musica faixa.mp3
$S/motor/cap.sh "$PY_SOM" $S/luz.py filme meu-filme/roteiro.py final.mp4 --musica faixa.mp3
```
Precisa de `numpy`, `scipy`, `pillow` e `ffmpeg`. Conta de tempo num núcleo: perto de 1 s por quadro em Full HD com 90 mil pontos (30 s de filme = uns 15 min), e um quarto disso na prévia.

## Passos
1. **História em uma linha por forma.** "Começou numa serra / virou rota / virou cidade / virou número / virou nome." Se a pessoa trouxe a história da empresa, tire dela os objetos concretos, um lugar de verdade, um número de verdade. Número, data e nome conferidos com a pessoa antes.
2. **Escolha as formas** em `FORMAS = [(segundo, forma, passagem, duração)]`:
   `globo()` com `arco((lat, lon), (lat, lon))`, `cidade()`, `terreno()`, `galaxia()`, `poeira()`, `tunel()`, `esfera()`, `texto("NOME")`, `imagem("logo.png")`, `barras([3, 5, 9])`, `curva([(x, y), ...])`, `objeto("modelo.obj")`. `junta(a, b)` combina; `.gira("y", 30)`, `.escala(1.2)`, `.move(x=1)`, `.pinta(QUENTE)` ajustam.
3. **Passagens:** `vento` (padrão, orgânica), `varre` (da esquerda para a direita, boa para texto), `chuva` (cai e monta, boa para cidade), `explode` (uma vez por filme, antes da marca). De 1,5 a 2,2 s, com pelo menos 2 s de forma parada depois, para dar tempo de reconhecer.
4. **Câmera** em `CAMERA = [(segundo, posição, alvo, abertura)]`: devagar, sempre andando um pouco. Nunca pare de vez.
5. **Vida:** a função `VIVA(p, t, k)` mexe a forma parada (planeta gira, água treme). Movimento de milímetro; exagero vira tela de descanso.
6. **Texto na tela:** `LEGENDAS = [(começa, termina, "frase", altura, tamanho)]`. Uma frase por forma, 0,5 s mais 0,3 s por palavra. `altura` .90 tira a frase de cima da forma. A palavra feita de luz não precisa de legenda igual embaixo.
7. **Cor:** branco quente quase sempre. **Uma** cor de destaque, usada para uma coisa só (a rota, a janela acesa, a marca).
8. **Música** com `--musica` e `--inicio`: a luz pulsa no grave. Acerte a troca de forma para o tempo forte (use o `musica.py` da `/filme-no-ritmo` para o mapa) e a marca para o maior momento.

## Confira
Olhe a folha: cada forma se reconhece em meio segundo, sem legenda? Se não, menos profundidade, câmera mais de frente ou mais pontos no contorno. Nome e logo legíveis no celular. Meio da passagem bonito parado. Vertical: `--formato 1080x1920`, com texto mais estreito (`largura` perto de 3) e câmera mais longe.

## Limites
Rosto de pessoa fica irreconhecível: use objeto dela. Foto não vira ponto bem; logo e desenho de poucas formas, sim. O mapa dos continentes é o Natural Earth, de domínio público.

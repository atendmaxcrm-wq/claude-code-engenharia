---
name: produto-3d
description: 'Comercial de produto em 3D sem estúdio e sem filmagem: modela lata, frasco, pote, garrafa, tubo, caixa ou celular com o rótulo real (ou importa um .glb/.obj/.stl), acende um estúdio de contorno, move a câmera, abre o produto em peças e renderiza no Blender, que é grátis, tudo por código. Use quando pedirem "comercial em 3D do meu produto", "foto de produto em 3D", "mockup da embalagem", "vídeo da lata girando", "mostra o produto por dentro". Foto (um quadro) sai em qualquer máquina; vídeo pede placa de vídeo ou paciência. Para filme com telas de sistema use /filme-no-ritmo; para partículas de luz use /filme-de-luz.'
---

# /produto-3d

> O que faz parecer caro é a **luz de contorno no escuro** e a quina com chanfro pegando brilho, não a quantidade de coisa na cena. Um produto, dois reflexos, fundo que some.

```bash
S=.claude/skills/produto-3d; bash $S/instalar.sh        # Blender portátil em ~/.blender-portatil (400 MB), sem mexer no sistema
bash $S/testar.sh; . $S/motor/amb.sh; export FF
cp -r $S/exemplo meu-produto                            # roteiro.json + rótulos fictícios
python3 $S/produto.py quadros meu-produto/roteiro.json 30 84              # compor: pequeno e rápido
python3 $S/produto.py folha   meu-produto/roteiro.json folha.jpg          # um quadro por plano
python3 $S/produto.py render  meu-produto/roteiro.json                    # todos os quadros, retoma de onde parou
python3 $S/produto.py filme   meu-produto/roteiro.json final.mp4 --musica faixa.mp3
```

## Onde renderizar (decida antes de prometer prazo)
- **Computador com placa de vídeo** (NVIDIA RTX, AMD ou Mac M1 em diante): é onde se faz o vídeo. O programa acha a placa sozinho.
- **VPS sem placa:** serve para foto e para compor. Todo comando com teto: `Q=150 MEM=3G NUCLEOS=2 $S/motor/cap.sh python3 $PWD/$S/produto.py ...`. Meça um quadro final (`--escala 1 --amostras 96`), multiplique pelo total que ele imprime e diga a conta para a pessoa **antes** de começar. Se der horas, leve a pasta para o computador com placa: os quadros já prontos são aproveitados.

## Passos
1. **Material:** foto do produto de frente e de lado, medidas (altura e largura) e a **arte do rótulo** em PNG de boa resolução. Sem a arte, não invente marca: use rótulo liso e avise.
2. **Produto** em `produtos`: `tipo` (`lata`, `frasco`, `pote`, `garrafa`, `tubo`, `caixa`, `celular` ou `arquivo` com `"arquivo": "modelo.glb"`), `altura` 1.0 (tudo é relativo), `cor`, `cor2` (tampa), `rotulo`, `abre` (graus que a arte ocupa em volta), `lugar`. Lata aceita `gotas` (300 a 500 = gelada) e `fosca`. Confira contra a foto: proporção, onde começa o rótulo, cor.
3. **Planos** em `planos`, 4 a 6, de 2 a 3,5 s:

| Campo | O que faz |
|---|---|
| `quadro` | quantas alturas do produto cabem na tela: 1.35 inteiro, 0.45 detalhe, 2.5 para abrir em peças |
| `de`, `ate` | graus em volta do produto (0 = de frente). 20 a 35 graus por plano; volta inteira parece vitrine |
| `altura`, `altura_fim`, `alvo` | altura da câmera e ponto que ela olha |
| `aproxima` | 0.92 chega perto de leve durante o plano |
| `lente`, `abertura` | 70 a 120; abertura 5.6 desfoca o fundo, 11 deixa o produto inteiro nítido |
| `explode` | peças se separam no eixo e voltam (0.15 a 0.3) |
| `gira` | graus que o produto roda |
| `junto` | outros produtos que aparecem no plano; `luz_larga` 1.35 abre as luzes para o grupo |

4. **Estúdio:** `"estudio": "preto"` (premium, bebida, perfume, eletrônico) ou `"claro"` (cosmético, saúde, comida). Vidro escuro demais: suba `luz_no_vidro` (padrão 0.8). Chão muito apagado: `chao` (9). Tudo claro ou escuro: `exposicao` (-0.5 a 0.5).
5. **Compor barato:** `quadros` com `--escala .3 --amostras 20` até cada plano ficar bom parado. Só então `render`.
6. **Som:** a música com `--musica`; para impacto e ar nos cortes, passe o vídeo pronto na `/som-nos-cortes`.

## Filme com ação (o padrão para comercial)
Só câmera girando foi reprovado: "achei simples, com pouco movimento". Para comercial, parta de `exemplo/acao/` (14 s a 138 BPM: `roteiro.json` aponta para `coreografia.py`) e reescreva a função `estado(t)`, em que `t` é a batida da música. Ela já traz:
- produto que cai e bate na batida pesada, com água que salta e paira em câmera lenta;
- anel de luz que transforma um produto no outro (`corte`), peças que abrem girando, luz que corre pelo metal (`varre`), luz que pulsa na batida (`soco`), produtos que entram voando;
- câmera que nunca para, com curva `pico` ou `suave` e uma deriva somada.

`total` no `roteiro.json` é o número de quadros (batidas x 60 / BPM x fps, arredondado).

Antes do render grande, confira **em movimento**: um quadro a cada três em `--escala .2 --amostras 6`, numa folha. Foto parada não mostra quadro preto, produto cortado nem cena parada; os três já aconteceram. Marcador de corte é o primeiro quadro da cena nova (arredonde para cima), e valor de material anima com interpolação constante, senão o corte desliza de uma cena para outra.

Nome no rótulo da lata: até uns 80 graus em volta. Com 130 ele sai cortado na lateral.

## Confira em cada quadro
Rótulo legível e sem corte na lateral · quina com fio de luz · nada estourado de branco · chão refletindo só o produto · vidro com cor de líquido, não preto · mesma cor da embalagem de verdade (compare com a foto).

## Limites
Comida, tecido, planta e gente não saem bem por código: use modelo pronto (`tipo: arquivo`, confira a licença) ou foto de verdade. Forma muito desenhada (frasco esculpido) pede modelo 3D do fabricante. É ilustração do produto: não mostre função, tamanho ou acabamento que ele não tem.

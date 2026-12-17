# Modo SÉRIE: episódios longos de ficção com personagem fixo (canal dark)

Feito em 23/11/2026 a partir da série "A Queda" (canal Risco de Vida). É o padrão aprovado pelo dono para TODO episódio: o ep. 1 depois de três rodadas de revisão ("ficou muito bom") e o ep. 2 depois de ser refeito inteiro ("ficou surreal de bom, temos que manter esse padrão para todos os eps").

Diferença para o modo história (`../historia/LEIAME.md`): lá é vídeo solto de ~90 s em 9:16; aqui é episódio de 9 a 15 minutos em 16:9, ficção seriada com gancho, o mesmo boneco em todos os episódios e uma cena nova a cada ~2 s. Não usa o motor HyperFrames: é o método sem framework (`render(t)` em canvas + Playwright + FFmpeg).

Exemplo completo e que roda: `../exemplos/serie-a-queda-ep02/` (9 min 11 s, 221 cenas). Todo episódio novo parte dele (`novo_episodio.sh`).

## Lição que deu origem a este modo

A primeira versão do ep. 2 foi feita em 1h30 para caber num prazo e foi recusada: homens flutuando e andando de costas, gente em pé em cima do rio, fogueira na beira d'água, um círculo de destaque longe do que destacava, capa copiada da anterior. A causa não foi falta de peça: foi escrever ~190 cenas sem ler o motor e conferir só um quadro parado por cena. Refazer levou mais 2 horas e um render a mais.

**Episódio recusado custa mais que episódio atrasado.** Se o prazo não cabe com o processo abaixo, diga isso ao dono antes de começar e proponha outro horário.

## Antes de produzir

1. **Formato aprovado em 1 minuto pronto.** O dono decide vendo, não lendo: mostre 1 minuto com voz, boneco e ritmo antes de produzir o episódio inteiro. Premissa, tom e personagem são decisão dele.
2. **Bíblia da temporada** (`../modelos/biblia-serie.md`): segredo, personagens, mapa de pistas (toda pista plantada entra na tabela com o episódio que responde, ANTES de ir ao ar) e o gancho de cada episódio. Leia a bíblia antes de escrever qualquer episódio.
3. **Roteiro** em `narracao.txt`, um bloco por linha. Narração em "você", frases curtas, mistério no primeiro minuto, fatos reais com fonte guardada (nunca link inventado), gancho no fim e uma pergunta de duas opções para os comentários. Nunca fechar com "parabéns".
4. **Conta de tamanho:** ~175 palavras por minuto, ~5,3 caracteres por palavra, então ~930 caracteres por minuto de episódio. Um episódio de 13 minutos pede ~12 mil caracteres de voz. Confira o saldo das contas antes de gravar.

## Passo a passo

```bash
SK=~/.claude/skills/video-motion
bash $SK/serie/novo_episodio.sh <pasta-do-episodio> <numero> "<TÍTULO>" [pasta-do-episodio-anterior]
cd <pasta-do-episodio>
```

1. **Voz em partes.** Ajuste `PARTES` no `narrar.py` (faixas de blocos; cada parte é uma chamada e fica salva, nunca se paga duas vezes) e `PAUSAS` (a pausa depois da abertura é onde entra o cartão de título). `python3 narrar.py <arquivo-env-com-a-chave> [parte]`, depois `python3 narrar.py juntar` (gera `assets/narracao.wav`, `assets/tempos.js|json` e `assets/total.json`).
2. **Ouça cada parte** (`GEMINI_API_KEY=... python3 $SK/serie/ouvir_partes.py`): fala diferente do texto, ruído, e sons que a voz "atua" por conta própria (no ep. 2 ela imitou um papagaio depois de "Um papagaio."; resolvido silenciando o trecho no `narracao.wav` com `volume=enable='between(t,a,b)':volume=0`). Quando o Gemini lista muita divergência numa parte só, pergunte de novo pelo trecho específico antes de regravar.
3. **Liste as frases por bloco** (o `narrar.py juntar` deixa cada frase com seu bloco em `assets/tempos.json`) e monte a tabela de encenação antes de escrever código: para cada bloco, ONDE ele está, QUE HORAS são, QUEM aparece e PARA QUE LADO cada um anda.
4. **Leia o motor antes de escrever cena:** `lib/base.js` (`cam`, `mundo`, `tela`), `mata()`/`close()`/`painel()` em `lib/ui.js`, `palito()` e `pontoPalito()` em `lib/gente.js`, e o `pecas2.js` inteiro. No `mata()` a ordem é `d` (mundo, atrás da água), a água, `f` (mundo, na frente da água) e `s` (tela).
5. **Peça nova passa pela página de teste** antes de entrar em cena: acrescente em `teste/testes.js` e veja com `python3 teste/ver.py todos 1.0`.
6. **Cenas por bloco** em `cenas0.js`, `cenas1.js`... com os atalhos do `pecas2.js`: `Q(bloco, frase, fn)`, `QW(bloco, frase, 'palavra', fn)` para cortar no meio da frase, `QT(tempo, fn)` para cena em tempo livre, `TW(bloco, frase, 'palavra')` e `tw(t, bloco, frase, 'palavra')` para amarrar um movimento a uma palavra. As cenas do episódio anterior ficam em `ref/` para consulta.
7. **Confira em movimento, o filme inteiro:** `python3 teste/erros.py` (carga), depois `python3 strip.py 0 12 4 480`, `12 24`, `24 36`... (4 quadros por cena, 12 cenas por folha) lendo em ordem: onde ele está, para onde olha, para onde anda, o que encosta em quê. Corrija, refaça a tira das cenas mexidas (`python3 strip.py 14,21,22 x 3 640`) e feche com `nice -n 19 python3 teste/varre.py`.
8. **Som** no trecho de montagem do `som.py`, com os MESMOS instantes das cenas. `~/.video-motion/venv/bin/python som.py && python3 mix.py 0.5 0.5`, e o Gemini ouve o mix (`GEMINI_API_KEY=... python3 -I $SK/historia/ouvir_mix.py out/mix.wav "<sons do episódio>"`).
9. **Render:** `./render.sh out/<nome>.mp4` (2 processos, prioridade mínima, ~2 minutos de render por minuto de vídeo). Em horário de atendimento, avise antes. Durante o render não mexa em tempo de cena nem de som.
10. **Confira o arquivo final:** `bash $SK/serie/conferir_mp4.sh out/<nome>.mp4` (duração, resolução, volume e folhas de quadros tirados do MP4 em `out/rev/final/`). Olhe as folhas do começo ao fim.
11. **Capa** com composição própria (ver abaixo), descrição com capítulos tirados do tempo das frases, e entrega.
12. **Registre:** pistas novas na bíblia, LEIAME do episódio, memória.

Tempo de referência (ep. 2, 9 min): roteiro e voz 30 min, encenação e conferência 2 h, render 17 min. Um episódio de 13 a 15 min pede uma tarde.

## As regras de cena

Lugar e continuidade:
1. **O lugar da imagem é o lugar da narração, palavra por palavra.** Se a frase diz "dentro do avião", a imagem mostra dentro. Depois de um acidente nunca aparece o veículo inteiro nem céu na janela; de noite não há céu azul. Se a reclamação do dono e a narração parecem pedir coisas opostas, o errado é o desenho do cenário, não o lugar.
2. **Direção de tela fixa no episódio.** Em "A Queda": rio abaixo é para a direita, rio acima para a esquerda. Quem persegue entra pelo lado de onde vem a história. Quem anda olha para onde anda (`dir` e o sinal do deslocamento batem; fase do passo `x / 22` para a direita e `-x / 22` para a esquerda).
3. **Hora do dia por bloco** (`hr`), inclusive nos closes: fundo de close com a luz do lugar (`tinta(hr)`), flashback em sépia.

Chão, água e fogo:
4. **O contato fica acima de y = 900 na tela.** A legenda ocupa de 930 a 1010; pé, linha d'água e objeto no chão não podem ficar atrás dela (`chao` controla onde o chão cai na tela).
5. **Boneco na água fica dentro dela:** `noRio()` em `d` (pés abaixo da linha d'água, a água opaca cobre as pernas) e `marola()` em `f`. Linha d'água perto de y = 740 (`chao` = 740 menos `rio` vezes o zoom).
6. **Ninguém pisa em água.** Rio largo com gente em terra = `rioFundo()` (rio atrás, margem na frente) e os bonecos em y = G.
7. **Fogo só em terra seca,** sem água no mesmo plano do chão.
8. **Pose de chão com o pé no chão** (`senta`, `agacha`, `ajoelha` já calculadas); ninguém flutua: quem está no mundo usa y = G ou a altura calculada do terreno (barranco).

Contato e marcação:
9. **Tudo que encosta no boneco sai de `pontoPalito()`** (`'boca'`, `'mao'`, `'maoT'`, `'cabeca'`, `'olho'`): água, batida, objeto, corda, faísca. Nunca posicionar no olho.
10. **Ferramenta encosta no alvo:** calcule a ponta (mão + comprimento na direção `propRot + inc`) e ponha o alvo ali, ou desenhe a ferramenta da mão até o alvo.
11. **Braço erguido não cruza o rosto:** use o braço de trás (`oT`, `cT`) ou `oF` acima de 3.3. Objeto de mão também não tapa o rosto.
12. **O que aponta para algo do mundo é desenhado no mundo ou ancorado com `tela(wx, wy)`.** Círculo, seta, balão e etiqueta nunca em posição fixa de tela quando a câmera se mexe.
13. **Objeto de mão pequeno:** `ITEM.*` foi feito para ficha de inventário (200 px); na mão use peça própria ou `em(x, y, .1 a .2, ...)`.
14. **O que o boneco carrega vai preso nele** (ganchos `o.carga` e `o.alca` do `palito()`), não solto perto do corpo.

Personagens e bichos:
15. **Figurante não usa a paleta de personagem da trama** (em "A Queda", `BENE` é o mecânico; figurante usa `ROCA`).
16. **Bicho com rosto legível,** testado na página de peças antes da cena.

Som e conferência:
17. **Som e imagem com o mesmo relógio.** Toda batida que aparece na tela tem o instante definido uma vez, por palavra da narração, e repetido no `som.py`. Batida cai na pausa entre as falas; golpe grande entra 0,25 a 0,4 s ANTES da frase que o nomeia.
18. **Conferir em movimento.** Folha de um quadro por cena não mostra direção, flutuação nem desalinhamento; tira de movimento mostra.

## Enquadramento que funciona

| Plano | Zoom (`c[1]`) | `chao` | Uso |
|---|---|---|---|
| Geral | 1,0 a 1,25 | 830 a 860 | chegada, lugar novo, vários bonecos |
| Médio | 1,4 a 1,7 | 860 a 880 | ação do boneco |
| Perto | 1,9 a 2,3 | 880 a 900 | detalhe, reação no cenário |
| Revelar tamanho | 1,1 caindo para 0,45 a 0,6 | subindo | árvore gigante, coluna de fumaça |
| Dentro d'água | 1,15 a 2,1 | 610 a 730 | ver regra 5 |

Boneco com `esc: 1.5` no mundo (o `V()` já põe). Busto em close: `busto()` (piloto) e `bustoH()` (homens). Alterne mundo, close, painel de informação e cartão de fato real: três cenas seguidas do mesmo tipo cansam.

## Capa

Uma composição por episódio: nunca reaproveitar a capa anterior trocando o texto. Base: `capa3.html` do exemplo.
- Ideia única que se lê em 1 segundo (no ep. 2: a caixa fala e o piloto tapa a própria boca).
- Boneco em close com a cabeça em metade da altura do quadro; 2 ou 3 palavras em letra Anton.
- Fundo desenhado fora da tela e aplicado com desfoque (`X = BUF2.getContext('2d')` ... `X.filter = 'blur(5px)'`), primeiro plano nítido, luz quente do lado do objeto.
- Pose calculada: a mão chega no ponto certo por busca com `pontoPalito()`, não no olho.
- Cor diferente da capa anterior (noite azul no ep. 1, fim de tarde laranja no ep. 2) para não se confundirem na lista.
- Teste de miniatura: reduza para 640 px de largura; tem que continuar legível.
- Mande ao dono uma folha com 3 opções numeradas e a recomendada; ele responde só o número.

## Gotchas medidos

- **Nome repetido entre arquivos derruba a página sem aviso** (`const X` em dois `cenasN.js`, ou `const pista` contra a função `pista()` do motor): o `strip.py` só diz "timeout". `python3 teste/erros.py` mostra o erro.
- **`QW(..., n)` com n errado** (palavra que só aparece uma vez) quebra a carga e corta todas as cenas seguintes.
- **Primeiro quadro vazio:** painel cujo primeiro item só aparece numa palavra fica 1 s em branco. O primeiro item entra em `l = 0`.
- **Texto perto da base:** dentro do `fato()` o conteúdo passa da legenda acima de y = 250 local; pílula abaixo de y = 850 fica atrás da legenda.
- **`okv()` e `seta()` com progresso 0** desenhavam um ponto; o `okv()` do exemplo já sai sem desenhar.
- **Render em andamento carrega os scripts uma vez:** mudança de cena não entra e mudança de tempo de som fica fora de sincronia. Pare o render antes de mexer.
- **`pkill -f` com o nome do script mata o próprio terminal** que digitou o comando; use o PID.
- **Voz `eleven_v4` atua o texto:** pode rir, suspirar ou imitar o bicho citado. Sempre ouvir as partes.
- **O Gemini às vezes ouve o que não existe** ("música de fundo" numa parte só de voz, lista de palavras "trocadas" iguais ao texto). Tire a dúvida com medida: `ffmpeg -i assets/parte_N.mp3 -af silencedetect=noise=-50dB:d=0.15 -f null -` (se as pausas entre as frases aparecem como silêncio, não há som de fundo) ou pergunte de novo só pelo trecho.
- **Conta grátis da ElevenLabs não tem licença comercial:** episódio para monetizar pede regravar no plano pago.

## Arquivos deste modo

- `LEIAME.md` (este guia), `novo_episodio.sh` (episódio novo a partir do anterior ou do exemplo), `ouvir_partes.py` (Gemini confere cada parte da voz com o texto), `conferir_mp4.sh` (dados e folhas do arquivo final).
- `../modelos/biblia-serie.md`: modelo de bíblia da temporada.
- `../exemplos/serie-a-queda-ep02/`: episódio completo (motor em `lib/`, `defs.js`, `pecas2.js`, `cenas0-4.js`, `som.py`, `strip.py`, `teste/`, `capa3.html`). Mídia e voz não acompanham; `preparar.sh` copia as fontes e as tiras e testes rodam com os tempos de narração que vêm no exemplo.

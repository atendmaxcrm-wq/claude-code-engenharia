---
name: filme-no-ritmo
description: Filme de lançamento em motion (30 a 90 s, 16:9 e 9:16) em que a IMAGEM OBEDECE À MÚSICA. Fundo líquido na cor da marca, frases curtas, mascote simples, uma coisa virando a outra sem corte, telas reais do produto, palavra gigante no drop e assinatura luminosa, com câmera, letras e blocos reagindo ao grave e à caixa quadro a quadro. Tudo em código (canvas + numpy), sem IA de vídeo e sem template. Use quando pedirem vídeo de lançamento de app, sistema, produto ou marca "no estilo daquele reels", "motion com remix", "vídeo no ritmo da música", "edit audio", "igual ao filme da clínica". Para tutorial narrado, história ou reel com motor pronto use /video-motion; para gravação de pessoa use /corte-automatico.
---

# /filme-no-ritmo

> Saída: MP4 Full HD a 60 quadros, 16:9 e 9:16, com trilha a -14 LUFS. O que separa este filme de um "motion genérico" é a ordem: **a música vem primeiro** e a imagem é desenhada em cima dela. Fazer ao contrário (encaixar a música depois) foi reprovado: "antes dos 40 segundos não tá combinando".

## Antes de tudo

```bash
bash .claude/skills/filme-no-ritmo/testar.sh          # prova que a máquina aguenta (1 min). Falta algo? ele diz o comando
bash .claude/skills/filme-no-ritmo/novo.sh <pasta>    # cria o projeto a partir de um filme de 71 s completo, que já roda
```

Precisa de `ffmpeg`, Python com `numpy` e `scipy`, e Python com `playwright` + chromium. O ambiente da `/video-motion` (`~/.video-motion`) já serve.

**Regra da máquina:** todo comando com navegador passa por `motor/cap.sh` (teto de 60% de um núcleo e 2 GB) e roda **um por vez**. Vários navegadores soltos, mesmo com `nice 19`, já derrubaram os serviços de uma VPS em horário de atendimento. Render longo: avise antes.

## Processo (nesta ordem)

### 1. Conversa curta
Produto e o que a pessoa tem que lembrar em uma frase; marca (cor, fonte, ícone, site); 1 a 3 referências; onde vai ser usado (cliente, perfil da empresa, anúncio). Baixe a referência, tire folha de quadros e copie a **gramática** (como uma coisa vira a outra, quanto tempo fica parado), nunca o conteúdo.

### 2. Música
Padrão que mais agradou: **remix estilo dubstep ou trap de música muito conhecida** (no YouTube, "edit audio"). Ofereça 3 links e deixe a pessoa escolher; gosto musical não se adivinha.
- Achar: `yt-dlp "scsearch6:nome da música remix"` (SoundCloud, costuma liberar) ou `ytsearch`. Se o YouTube pedir login, peça o arquivo.
- **Direito autoral, avise uma vez e registre:** sem licença serve para mostrar em particular; no perfil da empresa pode ser silenciada e em anúncio não passa. Para anúncio, use faixa liberada (o Mixkit permite uso comercial em rede social e anúncio online; no Free Music Archive confira a licença de cada uma, muitas são NãoComercial).
- Mapear: `python motor/musica.py musica/faixa.mp3` dá BPM, fase do 1o tempo e onde o peso entra e sai. Confira a fase no drop.

### 3. História em cima do mapa
Preencha `tempos.js` e `montagem.py` juntos, numa tabela: tempo u, o que se vê, frase, pedaço da faixa.

| Trecho do filme | Pedaço da música |
|---|---|
| Problema em 2 frases (0 a 6 s) | abertura reconhecível, batida entra na 2a frase |
| Virada quieta | só o ambiente |
| Chega o mascote | **1o peso** |
| Cenas de leitura (como funciona) | parte leve com batida |
| Tensão (alerta, atraso) | peso de volta |
| Fala ou demonstração com voz | trecho **sem voz** da faixa |
| Logo antes do momento grande | a parte mais conhecida |
| Palavra gigante | **o drop mais pesado** |
| Resumo e assinatura | peso, 1 silêncio, último golpe com cauda |

Erro clássico: drop pesado em cima de cena parada de leitura.

### 4. Marca, telas e textos
`marca.js` tem tudo que muda por cliente: nome, palavra curta (de preferência um pedaço do nome), cores, rampa do fundo, imagens. As imagens são **recortes reais** do produto, com dado fictício; sem elas o filme roda com desenho provisório, que não pode ir para entrega. Texto: até 5 palavras por tela, português falado, sem promessa de resultado.

### 5. Cenas
Edite `cenas1.js` e `cenas2.js`: são o filme-exemplo, cena a cena. Troque os objetos e guarde a gramática:
- Toda passagem é **transformação**: tela vira linha, linha pinga e vira personagem, olhos viram colunas, discos abrem, pontos viram anel, tela encolhe até virar botão. Fade puro e corte seco, não.
- Todo trecho parado reage ao som. No núcleo: `KK` (golpe do grave), `SS` (caixa), `LL` (corpo do grave), `EE` (energia), `EQ(0..7)` (bandas), `onda(t)`. A câmera já empurra e treme sozinha.
- Coisa viva usa o relógio real `BN`; coisa que acontece uma vez usa `b`.
- `P(b, início, fim, curva)` dá o progresso; entra freando (`out4`, `expo`), sai acelerando (`in3`). Mola só no que é brinquedo.
- 9:16 não é corte do 16:9: `VERT` recompõe (blocos na vertical, cartões 2x2).

### 6. Som
`motor/som.sh` monta a trilha, põe os efeitos (ar, matéria e água; nunca sino, bip ou nota) e escreve `musica.js`. **Rode de novo sempre que mudar `tempos.js` ou `montagem.py`**, porque a imagem lê esse arquivo. Nada de grito ou voz por cima da música; voz só no fim, junto com a palavra na tela, ou na demonstração.

### 7. Conferir com número e com olho
```bash
. motor/amb.sh
$PY_SOM motor/medir.py leitura                       # toda frase precisa passar
motor/cap.sh $PY_WEB motor/captura.py folha 0 96 1.5 out/folha.jpg 8          # e de novo com 9x16
motor/previa.sh                                       # filme inteiro pequeno, com som (uns 5 min)
$PY_SOM motor/medir.py casamento out/previa-16x9.mp4  # energia >= 0,55 e batida a batida >= 0,25
```
Olhe a folha quadro a quadro e as passagens a 10 quadros por segundo. Mande a **prévia** e espere o ok de ritmo e música antes do render: trocar música depois refaz tudo.

### 8. Render e entrega
`motor/render.sh 16x9` e depois `motor/render.sh 9x16`: trechos de 150 quadros, retoma de onde parou, pausa se a máquina apertar, converte a cor certo e junta o som. Conta com cerca de 1 h por formato para 70 s. Entregue com o que falta para publicar (licença da música, desenho provisório, mascote criado para o filme).

## O que já deu errado, e a regra que ficou

| Aconteceu | Regra |
|---|---|
| Frase completa por 0,2 s | `medir.py leitura` antes da prévia; esticar a **pausa**, nunca o movimento |
| Música encaixada depois da imagem | música primeiro, e mapa antes da cena |
| Batida 65 ms fora e escorregando | medir a 48 kHz (48 amostras = 1 ms) e por posição exata; alvo 0 ms no áudio montado |
| Gritos por cima do remix | tirar; a música já tem voz |
| Desfoque por letra na tela inteira (6 s por quadro) | recortar a área antes do `filter`, ou desenhar em `carimbo()` e desfocar uma vez |
| Azul da marca mudou no player | quadro JPEG é matriz 601: converter e etiquetar 709 (o `render.sh` faz) |
| Trilha sintetizada em código | reprovada duas vezes: use música de verdade |
| Unidade ou termo do cliente errado ("ul" em vez de "U") | conferir com quem é da área |

## Arquivos
`motor/` nucleo.js (desenho, texto, líquido, mascote, leitura da música) · som.py · sfx.py · musica.py · medir.py · captura.py · cap.sh · previa.sh · render.sh. `exemplo/` filme completo com marca fictícia. `fontes/` Anton e Plus Jakarta Sans (licença OFL ao lado).

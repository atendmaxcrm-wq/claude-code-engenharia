---
name: video-ia
description: Vídeo vertical (Reels/Shorts/TikTok) de negócio local com CENAS GERADAS POR IA e a PESSOA REAL do cliente como apresentador, com identificação local. Pipeline completo - copy pra viralizar (Schwartz, Halbert, Hormozi, Sugarman, Ogilvy; formato de humor com identificação local), referências REAIS da cidade (prints do Street View), imagem Gemini 3 Pro Image + vídeo Gemini Omni conferidos quadro a quadro, TROCA DE ROSTO num PC com placa de vídeo (FaceFusion via túnel) pra pessoa ficar idêntica, voz (gravação limpa pelo ElevenLabs ou voz do Gemini), legenda palavra por palavra com pop e palavras-chave em amarelo, selos, música Lyria, cartão final com logo, entrega no WhatsApp por link. Use quando o usuário pedir vídeo pra cliente com IA e a pessoa dele, vídeo de humor de empresa, reels com cenas de IA, vídeo com o rosto do cliente, ou mandar fotos de uma pessoa + um vídeo de referência de outra empresa. NÃO é motion graphics por código (isso é /video-motion) nem edição de gravação bruta (isso é /reel).
---

# /video-ia: vídeo de negócio local com cenas de IA e a pessoa real

> Saída: MP4 1080x1920, ~30-45 s, -14 LUFS, legendado. Exemplo completo e aprovado: `exemplo/ar-condicionado/`.
> Regra de ouro: **cada etapa é conferida antes da próxima**, e o dono vê cada coisa nova (cena de teste, voz, rosto) antes de gastar no resto.

## 0. Antes de tudo (perguntar ao dono)
- **Chave do Gemini do projeto.** Nunca assumir. A chave da memória do CCE (`.mcp.json`) não é para gerar mídia. Exportar `GEMINI_KEY_FILE=<arquivo>` ou `GEMINI_API_KEY` antes dos scripts.
- **Orçamento.** Medido: vídeo Omni US$ 1,01 cada (sempre 10 s), imagem ~US$ 0,13 (com 4 referências custou ~US$ 1,30), música Lyria US$ 0,08. Um vídeo de 11 cenas com retrabalho = **~US$ 15-17**. Avisar quando passar da estimativa.
- **Autorização da pessoa.** Rosto e voz reais só com autorização por escrito de quem aparece, para aquele uso.
- **Avisar antes de processo pesado na VPS.** A troca de rosto roda num PC com placa de vídeo, não aqui.

## 1. Briefing (juntar antes de escrever)
Do cliente/dono: nome da empresa como está no logo, serviços, cidades atendidas, oferta que ele BANCA (garantia, prazo), WhatsApp, Instagram, logo/arte, **4 fotos da pessoa** (frente, perfil esquerdo, perfil direito, costas, corpo inteiro, fundo liso), vídeo de referência se houver.
Da cidade: **prints do Street View** que o dono escolhe (vários ângulos do mesmo lugar: avenida principal, rua de casas, um ponto que todo mundo reconhece). O Instagram da prefeitura serviu pouco (quase só cartaz e gente). Print do Maps = SÓ referência, nunca a imagem no vídeo (licença do Google não permite em propaganda; tem interface e borrão).
Ler o Instagram do cliente e o vídeo de referência pela Apify (`apify~instagram-scraper`, token em `APIFY_TOKEN`; vídeo baixa pelo `videoUrl`).

## 2. Copy (ver `referencias/copy.md`)
Institucional não viraliza. Formato que funcionou: **humor de identificação local** ("em <cidade> faz tanto calor que..." + 5 piadas absurdas + a empresa como solução no fim + cartão). Dado local real pesquisado. Sem promessa não confirmada. Mostrar a copy e o roteiro ao dono antes de gerar qualquer coisa.

## 3. Voz
- **A pessoa grava** (melhor sotaque): pedir áudios separados por parte, lugar quieto, celular a um palmo. Limpar: `python3 -I scripts/limpar_voz.py in.ogg out.mp3` (isolador do ElevenLabs; o dono preferiu ao RNNoise local).
- **Voz de IA** (quando a pessoa não gosta da própria voz): `python3 -I scripts/voz.py Puck voz.mp3 roteiro.txt` (Gemini 3.8 TTS; Puck foi a escolhida). Sotaque regional forte NÃO sai. As vozes nordestinas boas do ElevenLabs (André Ambrosio, Eduardo Monteiro) só pelo plano pago (402 `paid_plan_required` no grátis via API); vozes americanas/britânicas falando PT o dono reprovou. Voz do plano grátis do ElevenLabs não tem licença comercial.
- **Tempo de cada palavra:** `python3 -I scripts/palavras.py voz.mp3 audio/palavras.json` (ElevenLabs STT, grátis). Ler a transcrição: pega voz que leu as instruções (aconteceu) e nome errado (vai em `legenda.troca`).

## 4. Cenas (imagem > vídeo > conferência)
- `python3 -I scripts/gerar.py imagem cena.png "<prompt>" ref1 [ref2]`: 9:16, fotorrealista "shot on a phone", **cores e céu iguais às referências** (céu branco estourado deixou a cidade irreconhecível; céu azul com nuvens acertou), sem texto, sem marca. Máximo 2 referências.
- Olhar a imagem ANTES do vídeo (barata). Depois `python3 -I scripts/gerar.py video cena.mp4 cena.png "<prompt>"`: no prompt, "keep every building/person exactly the same; nothing appears or disappears", som ambiente, "no dialogue, no music, no text".
- `scripts/folha.sh cena.mp4 folha.jpg` e **usar só o trecho bom** (o Omni costuma estragar depois dos 3-6 s: cachorro duplicado, moto que some, picolé que volta inteiro). Acelerar/desacelerar pra caber na fala é normal (0,7x a 2x).
- Filtro de segurança barrou "criança sem camisa no chão + desespero": suavizar o texto do prompt e repetir.
- A pessoa do cliente: gerar a imagem com as fotos + `polo/arte` e a cena; **o rosto fica genérico de propósito**, ele é trocado na etapa 5. Gerar cada cena da pessoa a partir das FOTOS, nunca encadeando imagem gerada (o rosto vai se afastando).
- Primeira cena = teste pro dono aprovar o estilo antes de gerar o resto.

## 5. Rosto real (ver `faceswap/LEIAME.md`)
FaceFusion num PC com placa de vídeo (funciona numa RTX 2060), túnel `ssh -N -R 17860:127.0.0.1:7860 root@<ip-da-vps>` que o dono roda no PowerShell; eu opero com `python3 -I faceswap/fazer.py foto-frente.jpg cena.mp4 one saida.mp4 [right-left] [so_previa]`. **Conferir quadro a quadro com zoom no rosto**: perfil borra, cortar esses trechos.

## 6. Montagem
Pasta do projeto com `projeto.json` (modelo: `exemplo/ar-condicionado/projeto.json`):
```
python3 -I ~/.claude/skills/video-ia/scripts/legendas.py projeto.json    # imprime os grupos: conferir
python3 -I ~/.claude/skills/video-ia/scripts/montar.py projeto.json
```
- Cada cena tem `de`/`ate` cravados nos tempos das palavras (início da frase que ela ilustra).
- **Legenda palavra por palavra**: 1 a 3 palavras, pop de 120 ms, palavras-chave em amarelo, Anton 138, sem palavrinha solta no fim do grupo. Se a quebra automática ficar feia, passar `legenda.grupos` à mão (foi o que ficou melhor).
- `textos`: `grande` (ex.: "41,9°C" no topo da abertura), `tag`, `selo` (azul, nome do serviço), `sub`. Texto da abertura some quando a cena troca.
- Música: Lyria 3.5 (`/v1beta/interactions`, model `lyria-3.5`, ~3 min, pular a intro, volume ~0,085 sob a voz). Forró instrumental combinou com humor nordestino.
- Logo do cartão: recorte da arte é pequeno demais; redesenhar em alta com `gerar.py imagem` sobre fundo preto e tirar o preto (`convert ... -fuzz 12% -trim`, máscara por luminância).
- Conferir: quadros-chave (`ffmpeg -ss T -frames:v 1`), volume (`ebur128`, ~-14/-15 LUFS) e pedir ao Gemini pra ouvir (voz acima da música?). O Gemini como juiz de SOTAQUE se contradiz: quem decide é o ouvido do dono.

## 7. Entrega
`python3 -I scripts/entregar.py final/video.mp4 <pasta>/<nome>.mp4 <numero> "legenda"`: sobe num S3/MinIO (link de 7 dias que baixa com o nome certo) e manda o vídeo pelo link (base64 de vídeo dá 500 na Evolution). Configurar antes `~/.config/cce/entrega.env` (variáveis no topo do script). Antes, comprimir pra ~12 MB (`-b:v 2800k`). Prévias e comparações lado a lado: artifact privado ou imagem no WhatsApp do dono. Com o dono no terminal, responder aqui; no WhatsApp dele vai o material.
Legenda do post: gancho + convite pra completar a piada nos comentários + serviços + cidades + WhatsApp + hashtags locais.

## Ordem de aprovação que funcionou
copy > cena 1 de teste > (referência real se "não parece a cidade") > resto das cenas > vídeo v1 > voz > rosto (prévia de 1 cena) > v2 > ajustes quadro a quadro > legenda. Cada aprovação no WhatsApp do dono.

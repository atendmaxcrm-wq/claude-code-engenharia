# Exemplo: empresa de ar-condicionado (nomes e contatos fictícios)

Vídeo de humor "aqui na cidade faz tanto calor que...", 34 s, 11 cenas, baseado num vídeo real aprovado.

- `projeto.json`: o que o `montar.py` e o `legendas.py` leem (cenas com tempos, textos, selos, cartão final, grupos de legenda).
- `prompts/p_*.txt` (imagem) e `v_*.txt` (vídeo) de cada cena; `pessoa.txt` = modelo da descrição da pessoa (só a descrição não basta: o rosto fica igual com a troca de rosto).
- `roteiro-voz.txt`: texto com direção para a voz do Gemini (Puck).

Linha do tempo: abertura na avenida real da cidade (número local real) > 5 piadas (ovo, picolé, cachorro na geladeira, vó abanando o ventilador, ar velho pingando) > o técnico no ponto conhecido da cidade, "aí é com a gente" > instalação / preventiva / corretiva com selos > a mesma família agora fresquinha > cartão final (logo, WhatsApp, @).
Custo medido: ~US$ 17 (13 vídeos Omni, ~16 imagens, 1 música). Tempo de placa de vídeo na troca de rosto: ~35 min.

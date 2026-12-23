# Mudanças

## 2.1.0 (22/12/2026)

Estúdio de vídeo.

**Novo**
- Skill `filme-no-ritmo`: filme de lançamento em motion em que a imagem obedece à música (fundo líquido, mascote, telas reais, palavra gigante no drop), em 16:9 e 9:16. Vem com motor, mapa da música, medidores de leitura e de casamento com o som, um filme-exemplo completo e `testar.sh`, que prova a máquina em 1 minuto.
- Skill `corte-automatico`: tira silêncio, vício de fala, falsa largada, recado e tomada repetida de uma gravação, com legenda palavra por palavra, zoom e voz tratada. Ouve o resultado de novo e acusa palavra comida.
- Skill `som-nos-cortes`: acha cortes, passagens, detalhes e o momento grande de um vídeo pronto e põe o efeito no instante certo.
- Skill `clonar-edicao`: mede cortes, zoom, câmera e cor de uma referência e monta as gravações da pessoa no mesmo ritmo.
- Skill `remix-de-audio`: remix em trap, dubstep, phonk, house ou lo-fi, com mapa de tempos para o filme.
- Skill `filme-de-luz`: filme de pontos de luz (planeta, cidade, montanha, texto, logo, modelo 3D), sem placa de vídeo.
- Skill `produto-3d`: comercial de produto em 3D no Blender portátil, por roteiro em JSON. Inclui um filme com ação escrito em batidas (`exemplo/acao/`): produto que cai, água em câmera lenta, anel que transforma um produto no outro.
- `docs/WINDOWS.md`: guia para adaptar as skills de vídeo ao Windows.
- Todas têm `testar.sh`, que prova a skill na máquina em até 2 minutos.
- Teto de CPU e memória para render com navegador (`motor/cap.sh`), que evita derrubar os serviços da VPS.

## 2.0.1 (17/12/2026)

- Memória: a busca por significado olhava só parte do índice e perdia cerca de 4% dos resultados certos. Agora olha tudo (migration 009).
- `scripts/verificar.js`: não acusa mais falha falsa no hook da memória quando o banco já tem muitas memórias.

## 2.0.0 (17/12/2026)

Funciona em qualquer VPS, com um comando só para instalar e atualizar.

**Novo**
- `instalar.sh`: instala git, Node e Docker se faltarem, sobe o pgvector e testa tudo no final.
- `scripts/verificar.js`: confere hooks, memória, MCP e ferramentas de uma máquina.
- `scripts/checar-publicacao.js`: barra chave, e-mail, telefone, IP, caminho fixo e nome de cliente antes do push.
- Skills `video-ia`, `meta-template-utilidade`, `copy-lp-infoproduto`, `descricao-para-montar-sua-ia` e modo série da `video-motion`.
- Metodologia de auditoria de agentes (na `testar-agente`), briefing de cliente (na `ai-agent-prompt-builder`) e guia de aprovação da Meta.
- `extras/`: correções opcionais do Chatwoot e da Evolution.

**Corrigido**
- Hooks usam caminho absoluto: antes não rodavam com o Claude aberto em outra pasta.
- `block-destructive` agora é Node: sem `jq`, a versão antiga liberava qualquer comando.
- O instalador não corrompe mais fontes e imagens, e mantém a permissão de execução.
- `/agent-teams` e as skills que o usam não dependem mais do `TeamCreate`, que saiu do Claude Code.
- Falha no banco interrompe a instalação com erro claro, em vez de só avisar.
- Pendências do `progresso.md` voltam depois do `/compact` mesmo sem armadilha crítica cadastrada.

**Mudou**
- Uma pasta por skill em `templates/skills/`: acabaram as cópias duplicadas e o `_archive`.
- `--force` não sobrescreve mais `CLAUDE.md`, `memoria/` e `.mcp.json`.
- `scripts/atualizar-skills.js` saiu: use o `instalar.sh`, que atualiza tudo.
- Dados pessoais, nomes de clientes e caminhos de uma VPS específica saíram das skills.

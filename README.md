# CCE: Claude Code Engenharia

Deixa o Claude Code de qualquer VPS pronto para trabalhar: memória que sobrevive entre sessões (pgvector), 60 skills, regras de processo, agentes e hooks de proteção.

## Instalar ou atualizar (o mesmo comando)

```bash
export GEMINI_API_KEY=...        # opcional, recomendado: liga a busca por significado na memória
curl -fsSL https://raw.githubusercontent.com/atendmaxcrm-wq/claude-code-engenharia/main/instalar.sh | bash
```

Instala em `$HOME`, então vale para todos os projetos da máquina. Para outra pasta: `... | bash -s -- --dir /caminho`.

O comando instala o que faltar (git, Node 22, Docker), sobe o pgvector, copia tudo, configura os hooks e **testa**: grava e busca uma memória, roda os hooks e o servidor MCP. Se algo essencial falhar, ele termina com erro e diz o quê.

Precisa de: Linux com `apt` ou `dnf`, e root ou sudo. Testado em Debian 12 e Ubuntu 24.04.

### O que uma atualização nunca toca
- `CLAUDE.md`, `memoria/` e o conteúdo do banco.
- Outros servidores MCP, outros hooks e o resto do seu `settings.json`.
- Skills que só existem na sua máquina.
- Arquivo do CCE que você editou: fica como está e aparece numa lista (`--force` troca, com backup).

Na primeira atualização vinda da 1.x ainda não dá para saber o que você editou: os arquivos do CCE são trocados, com backup em `.claude/backups/`.

### Opções

| Opção | Efeito |
|---|---|
| `--dry-run` | Mostra o que mudaria, sem alterar nada na pasta de destino |
| `--dir <pasta>` | Onde instalar (padrão: `$HOME`) |
| `--module standard` | Tudo, menos a memória em banco |
| `--module core` | Só hooks, regras, commands, agentes e memória em markdown |
| `--force` | Troca também os arquivos do CCE que você editou |

Também dá para clonar o repo e rodar `node install.js --dir <pasta>`, que faz perguntas se for instalação nova.

## Banco da memória

O instalador procura nesta ordem: `CCE_DB_*` do ambiente, banco já configurado no `.mcp.json`, container `cce-pgvector`, outro container pgvector com porta publicada. Se não achar nenhum, sobe um `pgvector/pgvector:pg16` só em `127.0.0.1`, com senha aleatória.

| Variável | Para quê |
|---|---|
| `CCE_DB_HOST`, `CCE_DB_PORT`, `CCE_DB_USER`, `CCE_DB_PASSWORD`, `CCE_DB_NAME` | Usar um Postgres seu, com pgvector |
| `CCE_PG_NOVO=1` | Não reaproveitar outro container: subir um próprio |
| `GEMINI_API_KEY` ou `OPENAI_API_KEY` | Busca por significado. Sem chave, a busca funciona só por palavra |

A senha fica em `~/.config/cce/cce-pgvector.env` e no `.mcp.json` (permissão 600). **Não versione o `.mcp.json`.** Os dados ficam no volume `cce-pgvector-dados`: inclua no seu backup.

## Conferir uma máquina

```bash
node ~/.cce/scripts/verificar.js --dir ~
```

Diz o que funciona, o que falhou e quais ferramentas faltam para skills específicas (ffmpeg, Playwright, yt-dlp...).

## O que vem junto

| Parte | O que faz |
|---|---|
| **Skills** (60) | Lista completa em [docs/SKILLS.md](docs/SKILLS.md) |
| **Hooks** | `block-destructive` barra `rm -rf`, push forçado, `DROP TABLE` e afins; `contextual-memory` busca memórias a cada mensagem; `reinject-memory` devolve o contexto depois de `/compact` e `/clear`; `safari-guard` avisa de código que quebra no Safari |
| **Regras** | Classificam o pedido (bug, feature, melhoria, tarefa grande) e definem o processo de cada um |
| **Agentes** | `dev`, `reviewer`, `investigador`, `arquiteto` |
| **Memória** | Markdown em `memoria/` + pgvector com servidor MCP. No fim da sessão: `/atualizar-memoria` |

### Opcionais
- **Skills de terceiros** (11, baixadas do repo oficial de cada autor): `bash ~/.cce/terceiros/instalar.sh ~/.claude/skills`
- **[extras/chatwoot](extras/chatwoot/LEIAME.md)**: contato duplicado pelo 9º dígito e PDF com nome quebrado.
- **[extras/evolution](extras/evolution/LEIAME.md)**: contato `@lid` e mensagem de anúncio perdida na v2.3.4.

## Contribuir de outra VPS

```bash
cd ~/.cce && git config core.hooksPath .githooks && git checkout -b feat/minha-mudanca
```

1. Skill nova: crie `templates/skills/<nome>/SKILL.md`. Regra, command, agente e hook também entram sozinhos pela pasta.
2. Use caminhos relativos (`.claude/skills/...`) ou `$HOME`, e configuração por variável de ambiente. Nada de caminho que só existe na sua máquina.
3. Rode `node scripts/gerar-docs.js` e `node scripts/checar-publicacao.js`.

A checagem roda antes de cada `git push` e barra chave, e-mail, telefone, IP, caminho fixo e nome de cliente. Os nomes ficam fora do repo, um por linha, em `~/.config/cce/nomes-privados.txt`.

## Licença

MIT. Veja [LICENSE](LICENSE). Mudanças por versão em [CHANGELOG.md](CHANGELOG.md).

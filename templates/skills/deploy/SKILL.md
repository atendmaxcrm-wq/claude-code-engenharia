---
name: deploy
description: Deploy completo com verificacao e caminho de volta (Docker Swarm, Docker Compose ou PM2). Use ao fazer deploy de mudancas.
---

## Pre-requisitos (OBRIGATORIO)

1. A mudanca ja foi testada.
2. O usuario aprovou o deploy de forma explicita.
3. Voce leu no CLAUDE.md: nome do servico, comando de health check e comando de logs. Faltou algum? Pergunte, nao chute.

## Passos

### 1. Anotar como voltar ANTES de mexer
```bash
git log -1 --format=%h
docker service inspect <servico> --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}'   # Swarm
docker compose images                                                                   # Compose
pm2 describe <app> | head -20                                                           # PM2
```

### 2. Publicar (o que o projeto usar)
```bash
# Swarm: tag NOVA a cada build, com o hash do commit. Nunca reaproveitar tag.
git status --short            # tem que estar limpo: build sem commit publica codigo que ninguem acha depois
docker build -t <app>:$(git rev-parse --short HEAD) . && docker service update --image <app>:$(git rev-parse --short HEAD) <servico>
# Compose
docker compose up -d --build <servico>
# PM2
npm run build && pm2 restart <app>
```

### 3. Verificar
```bash
<health check do CLAUDE.md>
<comando de logs do CLAUDE.md>
```
- [ ] Health check responde 200
- [ ] Logs sem erro de inicio
- [ ] A versao NOVA esta no ar (nao so "o servico esta de pe")
- [ ] O que mudou funciona no endereco real
- [ ] Crons e filas continuam rodando

Se algum passo falhar, NAO continue: volte e reporte o erro.

### Voltar
```bash
docker service update --image <imagem-anotada-no-passo-1> <servico>   # Swarm
git checkout <commit-anotado> && docker compose up -d --build <servico>   # Compose
git checkout <commit-anotado> && npm run build && pm2 restart <app>       # PM2
```

## Armadilhas
- Variavel de ambiente nova no Swarm: `docker service update --env-add NOME=valor`; trocar so a imagem nao a inclui.
- Rotina de `docker image prune -a` apaga a tag que nenhum container usa: guarde a imagem de volta ate confirmar a nova.
- Build pesado divide CPU com o que esta no ar: em horario de uso, avise antes e rode com `nice`.

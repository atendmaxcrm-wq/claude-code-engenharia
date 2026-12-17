---
description: Orquestrar tarefa complexa com um time de agentes nomeados que conversam entre si (Agent com name + SendMessage + quality gate). Use para tarefas grandes com multiplos dominios ou arquivos.
argument-hint: "[descricao da tarefa]"
user-invocable: true
---

Invoque imediatamente a skill `agent-teams` passando a tarefa adiante:

```
Skill({ skill: "agent-teams", args: "$ARGUMENTS" })
```

Este command nao tem logica propria. NAO improvise com Agent sem `name`: e a skill que decide se
vale montar time, divide os arquivos e faz o quality gate.

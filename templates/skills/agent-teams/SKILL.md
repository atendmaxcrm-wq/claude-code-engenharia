---
name: agent-teams
description: "Orquestracao multi-agent com Agent Teams nativo do Claude Code. Cria times reais com comunicacao entre teammates, divisao de arquivos e quality gates. Use para tarefas grandes que envolvem multiplos arquivos ou dominios. Ativa quando o usuario pede: agent teams, time de agentes, trabalho paralelo, decompor tarefa, orquestrar agentes, swarm, ou qualquer tarefa complexa que beneficie de paralelismo."
---

# Agent Teams - Orquestracao Multi-Agent Nativa

Tarefa recebida: $ARGUMENTS

---

## STOP - LEIA ANTES DE SPAWNAR

O time do Claude Code e **implicito**: existe um por sessao e nao precisa ser criado.
As ferramentas antigas `TeamCreate`, `TeamDelete`, `TaskCreate` e o parametro `team_name`
foram aposentados. Nao procure por elas e nao trave por causa delas.

| Para | Use |
|------|-----|
| Colocar alguem no time | `Agent` com **`name`** |
| Conversar (lead e teammates, entre si) | `SendMessage({ to: "<nome>", message: "..." })` |
| Encerrar quem ainda roda | `TaskStop` |

`SendMessage` e `TaskStop` podem estar como deferred tools. Carregue primeiro:

```
ToolSearch({ query: "select:SendMessage,TaskStop", max_results: 2 })
```

(Versao antiga do Claude Code, em que o ToolSearch ainda devolve `TeamCreate`: crie o time com ela
e siga o resto igual.)

### O que separa time de agentes soltos

```
# ERRADO: agentes sem nome, sem divisao de arquivos, sem saber dos colegas
Agent({ subagent_type: "dev", prompt: "..." })
Agent({ subagent_type: "dev", prompt: "..." })

# CERTO: nome, arquivos exclusivos e colegas declarados no prompt (todos no mesmo bloco = paralelo)
Agent({ name: "api",  subagent_type: "dev", prompt: "... seus arquivos: ... colegas: tela" })
Agent({ name: "tela", subagent_type: "dev", prompt: "... seus arquivos: ... colegas: api" })
```

Nao existe lista de tarefas compartilhada: a divisao vai escrita no prompt de cada um, e o
lead guarda o quadro de andamento.

**Voce (lead) coordena.** Teammates sao instancias independentes, com contexto proprio.

---

## FASE 1: ANALISE E DECOMPOSICAO

Antes de criar o time:

1. **Classificar a tarefa:**
   - Qual o escopo? (5-10 arquivos / 10+ arquivos / sistema inteiro)
   - Tem dependencias entre sub-tarefas?
   - Qual o risco? (baixo: UI/CSS | medio: logica | alto: types/API/banco)

2. **Mapear arquivos afetados:**
   - Use Agent tool com subagent_type="Explore" para levantar todos os arquivos
   - Agrupe por dominio (UI, logica, types, backend, config)

3. **Verificar se Agent Teams e necessario:**
   - Menos de 3 tarefas independentes? → Usar Agent tool simples (subagents)
   - Tarefas sequenciais sem paralelismo? → Fazer direto, sem time
   - 3+ tarefas paralelas com comunicacao util? → Agent Teams

4. **Escolher padrao de orquestracao:**

   | Padrao | Quando usar | Exemplo |
   |--------|-------------|---------|
   | **Parallel** | Sub-tarefas 100% independentes | Aplicar design em 5 modulos |
   | **Pipeline** | Fases sequenciais com handoff | Analyze → Implement → Test |
   | **Competing** | Multiplas hipoteses pro mesmo problema | Debug com 3 teorias |
   | **Specialist** | Cada teammate tem dominio diferente | Frontend + Backend + DB |
   | **Review** | Multiplos revisores com perspectivas distintas | Security + Performance + Patterns |

---

## FASE 2: MONTAGEM DO PLANO

Apresentar ao usuario neste formato ANTES de executar:

```
## Plano de Execucao - Agent Teams

**Tarefa:** [descricao]
**Padrao:** [parallel/pipeline/competing/specialist/review]
**Risco:** [baixo/medio/alto]
**Arquivos afetados:** [N arquivos]
**Modelo:** opus em todos os teammates (padrao)
**Custo estimado:** [N teammates opus x contexto = ~Nx tokens - custo alto por escolha de qualidade]

### Time
| # | Teammate | Tipo | Dominio | Arquivos |
|---|----------|------|---------|----------|
| 1 | [nome] | [general-purpose/Explore/Plan] | [area] | file1, file2 |
| 2 | [nome] | [tipo] | [area] | file3, file4 |

### Tasks (com dependencias)
| # | Task | Owner | Depende de |
|---|------|-------|------------|
| 1 | [descricao] | [teammate] | - |
| 2 | [descricao] | [teammate] | Task 1 |
| 3 | [descricao] | [teammate] | - |

### Quality Gate
| Validacao | Como |
|-----------|------|
| Build | npm run build / tsc |
| Testes | npm test (se existir) |
| Health | curl endpoint (se backend) |
| Conflitos | Verificar se teammates nao sobrescreveram mesmo arquivo |

**Aguardando aprovacao para executar...**
```

### Regras do plano:
- Maximo **5 teammates simultaneos** (custo escala linearmente)
- Cada teammate recebe **lista explicita de arquivos** que pode editar
- Teammates em paralelo **NAO podem editar o mesmo arquivo** (segundo sobrescreve primeiro)
- Quality gate **obrigatorio** ao final
- Se risco alto: adicionar teammate arquiteto na fase de design
- **5-6 tasks por teammate** e o ideal
- **PADRAO: opus em TODOS os teammates** (`model: "opus"`)
  - Prioriza qualidade de raciocinio sobre custo
  - A versao exata (4.8/4.7) NAO e selecionavel por teammate - herda o opus da sessao atual
  - Para usar uma versao especifica em todos, rodar a sessao inteira nessa versao (`/model`) antes de orquestrar
  - Custo escala linearmente com N teammates opus em paralelo (limite de 5 mantido)
  - Se custo for restricao explicita do usuario, ai sim cair pra sonnet nos executores

---

## FASE 3: EXECUCAO (Apos aprovacao do usuario)

### Passo 1 - Carregar as ferramentas
`ToolSearch({ query: "select:SendMessage,TaskStop" })`

### Passo 2 - Escrever a divisao
Um quadro com: teammate, tarefa, arquivos que pode editar, de quem depende. Dependencia = onda
seguinte: so spawne quem depende depois que a onda anterior terminar e for conferida.

### Passo 3 - Spawnar a onda
Todos da mesma onda em PARALELO (varios Agent no mesmo bloco):
```
Agent: {
  name: "[nome-do-teammate]",
  subagent_type: "[tipo]",
  prompt: "[prompt autossuficiente]",
  isolation: "worktree"   // quando mexem em codigo do mesmo repo ao mesmo tempo
}
```

### Template de prompt para teammate:
```
## CONTEXTO
Voce e [papel]. Seus colegas: [nome = o que cada um faz].
Projeto: [stack, framework, patterns relevantes]

## SUA TAREFA
[Descricao clara e especifica do que fazer]

## ARQUIVOS QUE VOCE PODE EDITAR
- [lista explicita de arquivos]

## ARQUIVOS QUE VOCE PODE LER (mas NAO editar)
- [arquivos de referencia]

## RESTRICOES
- NAO edite arquivos fora da sua lista
- NAO instale dependencias sem comunicar ao lead
- NAO spawne outros agentes

## ENTREGAVEL
[O que exatamente se espera como resultado]

## COMUNICACAO
- Para falar com outro teammate: SendMessage to "[nome]"
- Ao terminar: responda com o que fez, os arquivos tocados, a evidencia do teste e o que ficou pendente
```

### Passo 4 - Monitorar
- Mensagens de teammates chegam automaticamente (nao precisa poll)
- Teammate parado: ler o que ele entregou e conferir antes de dar como pronto
- Se teammate travar: SendMessage com orientacao
- Se conflito detectado: intervir e redirecionar

### Passo 5 - Quality Gate
Apos todos teammates completarem:
1. Conferir a entrega de cada teammate contra o quadro
2. Build: verificar que compila sem erros
3. Conflitos: verificar se algum teammate sobrescreveu outro
4. Health check: curl endpoints se alterou backend
5. Testes: rodar se existirem

### Passo 6 - Encerrar
Avise por SendMessage quem ainda estiver rodando e use `TaskStop` no nome de cada um. Nao deixe
teammate orfao: mensagem de um colega pode religar um agente que ja tinha parado.

---

## FASE 4: RELATORIO FINAL

```
## Resultado - Agent Teams

**Time:** [nome]
**Duracao:** [tempo aproximado]
**Teammates:** [N]

### Status por Teammate
| Teammate | Tasks | Status | Observacoes |
|----------|-------|--------|-------------|
| [nome] | [N/M] | Completo | [notas] |

### Quality Gate
| Check | Resultado |
|-------|-----------|
| Build | OK/FALHA |
| Testes | OK/FALHA/N/A |
| Health | OK/FALHA/N/A |
| Conflitos | Nenhum/[detalhes] |

### Arquivos Modificados
- [lista de todos os arquivos tocados por todos teammates]
```

---

## QUANDO NAO USAR AGENT TEAMS

- Tarefa com menos de 3 sub-tarefas independentes → Agent tool simples
- Tudo toca os mesmos 2-3 arquivos → sessao unica
- Workflow estritamente sequencial sem paralelismo → sessao unica
- Ajuste simples (texto, cor, config) → fazer direto
- Custo e preocupacao principal → subagents sao mais baratos

## REGRAS INVIOLAVEIS

1. **NUNCA criar time sem plano aprovado pelo usuario**
2. **NUNCA dois teammates editando o mesmo arquivo** (segundo sobrescreve)
3. **SEMPRE encerrar o time ao final** (TaskStop em quem sobrou)
4. **SEMPRE quality gate antes de declarar concluido**
5. **NUNCA spawnar mais de 5 teammates simultaneos**
6. **SEMPRE dar prompt autossuficiente** (teammate nao tem seu contexto)
7. **NUNCA deixar teammates orfaos** (sem shutdown)

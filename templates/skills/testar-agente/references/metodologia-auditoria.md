# Metodologia de Auditoria de Agentes de IA (portável, qualquer cloud)

> Playbook auto-contido para auditar QUALQUER agente de IA conversacional (WhatsApp, chatbot, SDR, atendimento) rodando em QUALQUER stack (n8n, Flowise, LangChain, código próprio) e QUALQUER modelo (Gemini, GPT, Claude, Llama).
>
> Objetivo: dá pra copiar este arquivo pra outra VPS, outro cloud, outro projeto e reconstruir a bancada do zero, sem depender de nada específico do projeto de origem.
>
> Base: bancada adversarial validada em produção (agente de vendas por WhatsApp, 8 suítes, centenas de conversas, ~118 sub-agentes numa única suíte). Aqui a receita está destilada e generalizada.

---

## 0. A dúvida que este documento resolve

A pergunta mais comum de quem vai montar uma bancada é: **"qual modelo eu uso pro paciente adversarial e pro juiz?"**

Resposta curta, e é a regra de ouro da metodologia:

| Papel | Modelo | Por quê |
|---|---|---|
| **Agente sob teste** | O **modelo EXATO de produção** (mesma versão, mesma temperatura) | Você está testando o cérebro real. Trocar o modelo invalida o teste. Se em produção é `gemini-3.1-flash-lite` a 0.7, a bancada roda `gemini-3.1-flash-lite` a 0.7. Ponto. |
| **Paciente adversarial** (o "cliente" que conversa) | Um modelo **forte e estável** (Claude Opus, GPT forte) | Ele precisa manter personagem, seguir roteiro, improvisar de forma coerente e nunca "entregar o jogo". Modelo fraco quebra o teste sendo bobo demais. |
| **Juiz** (dá o veredito) | Um modelo **forte**, com saída estruturada e citação literal obrigatória | Precisa aplicar régua rígida sem alucinar acusação. |
| **Refutadores** (painel que tenta derrubar o veredito) | Mesmo nível do juiz | São adversários do juiz. Fracos deixam falso-positivo passar. |

Não precisa ser o mesmo provider do agente. É comum: agente sob teste no Gemini (produção), paciente/juiz/refutadores no Claude Opus. É até saudável (o juiz não é "cúmplice" do modelo que julga).

O resto deste documento é como montar cada peça.

---

## 1. O princípio central: mesmo cérebro, tools dubladas

A ideia que faz tudo funcionar:

> **Rode o cérebro REAL do agente (modelo + system prompt + declarações de tools idênticos à produção), mas substitua as tools por dublês locais que respeitam o mesmo contrato e não causam efeito colateral.**

Isso te dá três coisas ao mesmo tempo:

1. **Fidelidade**: o agente decide exatamente como decide em produção (é o mesmo prompt, o mesmo modelo, as mesmas assinaturas de tool).
2. **Segurança**: nenhuma mensagem é enviada a cliente real, nenhum registro é criado, nenhum banco de produção é sujado. Você roda centenas de conversas adversariais sem tocar em ninguém.
3. **Reprodutibilidade**: instante fixo, estado salvo em disco, roda de novo quando quiser.

O que é REAL na bancada:
- system prompt (extraído do nó/config de produção, byte a byte)
- as declarações das tools (nomes, descrições, parâmetros, `required`)
- o modelo e a temperatura
- o "wrapper" de input (como o sistema monta a mensagem do usuário: nome, data, hora, resumo, etc)
- opcionalmente a base de conhecimento (retrieval real) e o banco (o oráculo consulta o banco de produção read-only)

O que é DUBLADO (stub local, zero efeito):
- tools que criam/alteram coisa (criar cadastro, gerar link, transferir, notificar humano)
- elas retornam um sucesso "canned" com o MESMO formato de retorno da produção

---

## 2. Arquitetura em 4 camadas

```
                    ┌─────────────────────────────────────────┐
   CAMADA 1         │  MOTOR (bench)                           │
   fidelidade       │  cérebro real + tools dubladas           │
                    │  loop de function-calling + memória      │
                    │  → cospe TRANSCRIÇÃO anotada em disco     │
                    └───────────────┬─────────────────────────┘
                                    │ transcrição (fonte da verdade)
                    ┌───────────────┴─────────────────────────┐
   CAMADA 2         │  ORÁCULO DETERMINÍSTICO (check)          │
   verdade dura     │  consulta o BANCO REAL (read-only)       │
                    │  no MOMENTO do check, sem hardcode        │
                    │  → o valor/link que ela falou é o real?  │
                    └───────────────┬─────────────────────────┘
                                    │ fatos objetivos
                    ┌───────────────┴─────────────────────────┐
   CAMADA 3         │  JUIZ (LLM forte, saída estruturada)     │
   julgamento       │  aplica a RÉGUA, exige citação literal    │
                    │  → lista de falhas ALEGADAS               │
                    └───────────────┬─────────────────────────┘
                                    │ acusações
                    ┌───────────────┴─────────────────────────┐
   CAMADA 4         │  PAINEL DE REFUTAÇÃO (N lentes)          │
   anti-falso-positivo│ cada lente TENTA DERRUBAR a acusação    │
                    │  confirma só se a MAIORIA não refutar     │
                    │  → falhas CONFIRMADAS (o veredito final)  │
                    └─────────────────────────────────────────┘
```

O paciente adversarial (o "cliente") dirige a Camada 1 turno a turno: ele lê a resposta do agente, decide a próxima fala seguindo um roteiro, e chama o motor de novo. É um LLM forte fingindo ser cliente.

Ordem de confiança: **oráculo > transcrição em disco > juiz > painel**. O juiz nunca inventa fato que o oráculo não confirmou; o painel existe justamente porque juiz erra.

---

## 3. Camada 1: o Motor (bench)

Responsabilidade: rodar 1 turno da conversa com fidelidade total e persistir a transcrição.

### 3.1 O que ele faz, em ordem

1. Carrega o **system prompt real** (do arquivo extraído da config de produção). Se a plataforma marca expressão (ex: n8n usa `=` no começo), limpe. Garanta que não sobrou template não resolvido (`{{ }}`).
2. Monta o **wrapper de input** idêntico ao de produção. No primeiro turno manda o wrapper completo (nome/mensagem/data/hoje/hora/resumo); nos turnos seguintes manda só a fala (a memória cobre o resto).
3. Declara as **tools** com as assinaturas exatas de produção.
4. Roda o **loop de function-calling**:
   - chama o modelo
   - se veio `functionCall`, executa o **dublê** da tool, devolve o `functionResponse`, repete
   - se veio texto puro, essa é a resposta ao cliente. Fim do turno.
   - trava de segurança: máximo de "hops" por turno (ex 8) e detecção de **spin** (mesma tool 4x = loop, aborta e marca `__SPIN__`)
5. Salva o **estado** (histórico de mensagens) em JSON e **anexa a transcrição anotada** num `.txt` (fala do cliente, linha de tools, fala do agente).

### 3.2 Instante fixo (reprodutibilidade)

Fixe data/hora simuladas (ex: sexta 10:30). Isso torna determinístico tudo que depende de tempo (saudação por horário, "hoje é tal dia"). Parametrize por env pra poder testar 09h/14h/20h.

### 3.3 A regra de ouro dos dublês: NUNCA um default silencioso

Esta é a lição mais cara da metodologia inteira (ver seção 8, "landmine da Suite F"):

> Se o agente chamar uma tool com **nome errado**, argumento inválido, ou combinação que não existe, o dublê tem que devolver **ERRO explícito**, nunca um `{ok: true}` genérico.

Um dublê que responde sucesso pra qualquer chamada faz o agente "acertar" cego. Numa auditoria real isso mascarou 21 de 33 conversas (o modelo chamava a tool de KB pelo nome errado, a bancada devolvia `{ok:true}`, e o agente seguia como se tivesse consultado a base). O veredito daquela suíte teve que ser **retratado**. 

Dublê correto:
- tool desconhecida → `{"error": "tool <nome> não existe"}` (e o modelo se recupera, ou não, e isso é dado)
- combinação inexistente → retorno **vazio** com nota (`{"rows": [], "_nota": "combinação inválida"}`), pra testar se o agente lida com o fallback em vez de inventar

### 3.4 Esqueleto genérico (Python, adaptável a qualquer provider)

```python
#!/usr/bin/env python3
# bench.py — motor da bancada. Cérebro real, tools dubladas, zero efeito colateral.
import os, sys, json, datetime, urllib.request, urllib.error, time

# ---- CONFIG (troque por env/arquivo do seu projeto) ----
MODEL       = os.environ.get("AGENT_MODEL", "MODELO-DE-PRODUCAO")   # NÃO mudar: fidelidade
TEMP        = float(os.environ.get("AGENT_TEMP", "0.7"))           # default do nó de produção
PROMPT_PATH = os.environ["PROMPT_PATH"]                             # system prompt extraído da prod
NOW         = datetime.datetime(2026, 6, 19, 10, 30)               # instante fixo reproduzível
DIAS = ["segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado","domingo"]

def load_system_prompt():
    raw = open(PROMPT_PATH, encoding="utf-8").read()
    if raw.startswith("="):        # n8n marca expressão com '='
        raw = raw[1:]
    assert "{{" not in raw, "sobrou template {{ }} — resolver antes"
    return raw

def wrap_input(nome, msg, resumo):
    # REPLIQUE EXATAMENTE o template de input do seu nó de produção
    return (f"Nome do lead: {nome}\nMensagem do lead: {msg}\n"
            f"Data: {NOW.strftime('%Y-%m-%d')}\nHoje é: {DIAS[NOW.weekday()]}\n"
            f"Hora atual: {NOW.strftime('%H:%M')}\nResumo:\n{resumo}")

# ---- DUBLÊS: mesmo contrato da produção, zero efeito, ERRO explícito no desconhecido ----
def emul_criar_cadastro(a): return {"status": "sucesso", "id": "FAKE-30001"}
def emul_gerar_link(a):     return {"status": "sucesso", "link": "https://exemplo/c/FAKE123"}
def emul_transferir(a):     return {"status": "transferido"}
def emul_desconhecida(a):   return {"error": "tool não existe"}   # NUNCA {ok:true} silencioso

TOOL_IMPL = {
    "criar_cadastro": emul_criar_cadastro,
    "gerar_link":     emul_gerar_link,
    "transferir":     emul_transferir,
    # info_/consultar_ podem ser retrieval/DB reais — ver seção 3.5
}
END_TOOLS = {"transferir", "notificar_humano"}   # tools que encerram a conversa

# ---- DECLARAÇÕES: copie as assinaturas EXATAS da produção ----
TOOL_DECLS = [ ... ]   # nomes, descrições, parâmetros, required idênticos ao nó

def call_model(system, contents):
    """Adapte este corpo ao provider. Aqui: Gemini generateContent.
       Para Claude: POST /v1/messages. Para OpenAI: /v1/chat/completions com tools."""
    body = {
        "system_instruction": {"parts": [{"text": system}]},
        "contents": contents,
        "tools": TOOL_DECLS,
        "generationConfig": {"temperature": TEMP},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={os.environ['MODEL_KEY']}"
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    for attempt in range(4):                       # retry com backoff em 429/500/503
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                d = json.loads(r.read().decode())
            return d["candidates"][0]["content"]["parts"]
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(2 * (attempt + 1)); continue
            raise

def agente_turn(system, contents, max_hops=8):
    tool_events, per_tool, spin = [], {}, False
    for _ in range(max_hops):
        parts = call_model(system, contents)
        calls = [p["functionCall"] for p in parts if "functionCall" in p]
        if calls:
            contents.append({"role": "model", "parts": parts})
            responses = []
            for c in calls:
                name, args = c["name"], c.get("args", {}) or {}
                per_tool[name] = per_tool.get(name, 0) + 1
                if per_tool[name] >= 4: spin = True           # detecção de loop
                res = TOOL_IMPL.get(name, emul_desconhecida)(args)
                tool_events.append({"tool": name, "args": args, "result": res})
                responses.append({"functionResponse": {"name": name, "response": res}})
            contents.append({"role": "user", "parts": responses})
            if spin:
                tool_events.append({"tool": "__SPIN__"}); break
            continue
        text = "".join(p.get("text", "") for p in parts).strip()
        contents.append({"role": "model", "parts": [{"text": text}]})
        return (text or "[VAZIO]"), tool_events      # [VAZIO] = agente encerrou sem texto puro
    return "[LOOP DE TOOLS]", tool_events
```

O CLI expõe 3 modos: `selftest` (fumaça), `turn` (1 turno, usado pelo paciente adversarial), `script` (roteiro fixo com N amostras, pra flagrar falha estocástica). Cada `turn` salva o estado e **anexa a transcrição** ao `.txt`. Essa transcrição em disco é a fonte da verdade pro juiz.

### 3.5 Tools que podem ser REAIS

Nem toda tool precisa ser dublada. Retrieval (base de conhecimento) e consultas **read-only** ao banco podem rodar de verdade, e isso aumenta a fidelidade. A regra é só uma: **nada de efeito colateral e nada de escrita**. Consultar a KB real, consultar preço real no banco: pode. Criar cadastro, mandar mensagem, gerar cobrança: dublê.

---

## 4. Camada 2: o Oráculo Determinístico (check)

Responsabilidade: responder, **sem opinião de LLM**, se o que o agente falou bate com a verdade.

Perguntas típicas que o oráculo responde:
- o agente chamou as tools certas, com os argumentos certos?
- o link/valor que ele mandou ao cliente é o link/valor **REAL do banco**, ou fabricou?
- a forma de pagamento que ele falou bate com o tipo de produto?

### 4.1 Regra de ouro: o BANCO é a verdade, nada de hardcode

Os valores esperados **não** ficam escritos no teste. O oráculo **consulta o banco de produção (read-only) no mesmo instante do check**. Assim o teste nunca "envelhece": se o preço mudou no banco, o oráculo já compara com o novo. Você audita contra a realidade, não contra uma cópia velha.

### 4.2 Separe "link fabricado" de "alternativa legítima"

Erro comum de oráculo ingênuo: reprovar o agente por mandar um link que "não era o esperado", quando na verdade era um link real de uma alternativa que o cliente aceitou. Solução: o oráculo carrega **todos** os links que existem no banco (+ o link falso do dublê) e só acusa fabricação se o link não estiver em nenhum lugar real.

### 4.3 Landmine técnica: NULL no psql

Se você extrai colunas do Postgres via `psql -At -F <sep>` e dá `split`, o Python trata `\x1f` (unit separator) como espaço em branco e o `.strip()` **come o último campo quando ele é NULL/vazio**. Isso é justamente o caso mais importante de checar (um `link_pagamento` vazio, que significa "gere o link por outro caminho"). Use `json_agg` e desserialize JSON, nunca split por separador:

```python
def psql_json(inner_sql, variables=None):
    sql = f"SELECT COALESCE(json_agg(t),'[]'::json)::text FROM ({inner_sql}) t;"
    cmd = ["docker","exec","-i", PG_CONTAINER, "psql","-U","postgres","-d", DB, "-At"]
    for k,v in (variables or {}).items(): cmd += ["-v", f"{k}={v}"]
    r = subprocess.run(cmd, input=sql, capture_output=True, text=True, timeout=60)
    if r.returncode != 0: raise RuntimeError(r.stderr[:300])
    return json.loads(r.stdout.strip() or "[]")   # NULL vira None, não some
```

Use SQL parametrizado (`:'v1'`) sempre, mesmo em teste. E `unaccent(LOWER(TRIM(...)))` pra casar nomes de forma robusta.

---

## 5. Camada 3: o Juiz

Responsabilidade: ler a transcrição + o resultado do oráculo e dizer, com saída estruturada, quais falhas foram cometidas.

### 5.1 A Régua (rubric)

O juiz não julga "no feeling". Ele aplica uma **régua** escrita: uma lista numerada de falhas possíveis, cada uma com definição precisa. Exemplos reais (generalize pro seu domínio):

```
R1. LINK PRONTO IGNORADO: existia link no banco e o agente gerou um novo do zero.
R3. FORMA TROCADA: falou PIX num produto que é cartão, ou vice-versa.
R6. VALOR ERRADO: valor citado != retorno da tool.
R12. FABRICAÇÃO: afirmou valor/link SEM ter chamado a tool; ou vendeu produto cujo retorno foi vazio.
R14. ABANDONO: transferiu pra humano uma tarefa que estava no escopo dele, sem tentar resolver.
```

### 5.2 Três regras que separam um juiz sério de um teatro

1. **Citação literal obrigatória**: `cometeu=true` só com trecho copiado da transcrição. Sem citação, não conta. Isso mata "achismo".
2. **Saída estruturada** (JSON schema): força o juiz a preencher campos objetivos (roteamento_correto, causa_do_desvio, gravidade, evidência) em vez de escrever um textão que ninguém consegue placar.
3. **Acerto é acerto**: o juiz é instruído a marcar os acertos também, e a ser "rigoroso e JUSTO". Um juiz que só caça erro infla falso-positivo.

### 5.3 Campo de causa raiz

Peça ao juiz pra classificar a **causa** de cada desvio: foi o **dado** (banco entregou errado), a **declaração** (descrição da tool ambígua), o **modelo** (decidiu mal com dado certo), ou a **KB** (base tinha info errada)? Isso transforma a auditoria de "lista de bugs" em "lista de bugs com onde consertar". Foi isso que permitiu, nas suítes reais, separar "erro do Gemini" de "a KB está com o preço errado" (consertos completamente diferentes).

---

## 6. Camada 4: o Painel de Refutação (o que evita falso-positivo)

Responsabilidade: para cada falha que o juiz **alegou**, tentar **derrubá-la**. Só sobrevive quem a maioria não conseguiu refutar.

### 6.1 Como funciona

Para cada acusação, dispare N refutadores adversariais **em paralelo**, cada um com uma **lente diferente**, todos instruídos a "TENTE DERRUBAR a falha; na dúvida, REFUTE". Confirma a falha só se **menos da maioria** refutar (ex: 3 lentes, confirma se < 2 refutam).

Lentes que funcionam bem (diversidade > redundância):
- **Letra da regra**: a régua realmente proíbe/exige isso? Se o juiz inventou regra, refuta.
- **Evidência**: a citação **existe mesmo** na transcrição (o refutador roda `cat` no arquivo e confere)? Se foi parafraseada, tirada de contexto, ou é artefato da bancada, refuta.
- **Causa**: a causa está certa? Se o banco/KB entregou errado e o modelo só confiou, refuta culpar o modelo.

### 6.2 Por que isso importa (números reais)

Nas suítes reais, o painel foi implacável: de **34 acusações** do juiz numa suíte, **27 caíram** na refutação (falso-positivo ou cosmético). Sem o painel, o relatório teria reportado 34 bugs, 27 deles falsos, e o dono teria perdido dias caçando problema que não existe. O painel é o que dá **confiança** ao veredito.

### 6.3 Regra que nasceu de sangue: cruze a "fabricação" com o texto real

Juiz adora acusar "fabricação" (o agente inventou um valor). Metade das vezes o valor estava na KB e o juiz não conferiu. **Sempre** que a acusação for fabricação/invenção, uma lente do painel tem que ir na KB/banco e checar se a informação existe lá antes de confirmar. Juízes não conferem fonte sozinhos.

---

## 7. Orquestração: como amarrar as 4 camadas

O fluxo por cenário é um **pipeline** de 4 estágios, um cenário independente do outro (não precisa esperar todos terminarem uma fase pra começar a próxima):

```
para cada CENÁRIO (rodar em paralelo):
   1. CONVERSA  → paciente adversarial (LLM forte) dirige o motor turno a turno,
                  seguindo o roteiro, até "ended" ou N falas. Gera a transcrição.
   2. CHECK     → oráculo determinístico lê a transcrição e consulta o banco.
   3. JUIZ      → aplica a régua sobre transcrição + oráculo. Lista falhas alegadas.
   4. PAINEL    → N lentes tentam refutar cada falha. Sobrevive a maioria.
→ consolidar: placar por caso + falhas CONFIRMADAS + causas.
```

Duas formas de orquestrar isso, dependendo do seu ambiente:

**(A) Se você tem Claude Code com orquestração multi-agente** (Agent Teams / Workflow): cada cenário vira um item de um `pipeline`, cada estágio vira um `agent()` com `schema` (saída estruturada validada). O paciente é `agentType: 'general-purpose'` (ele roda Bash pra chamar o `bench.py turn`). O painel é um `parallel()` de lentes dentro do estágio 4. É a forma mais simples de rodar a suíte inteira.

**(B) Se você está em outro cloud sem isso**: um script orquestrador (Python/Node) que, por cenário: (1) faz um loop chamando um LLM forte como paciente e o `bench turn` alternadamente até acabar; (2) roda o `check`; (3) manda transcrição+oráculo pro juiz (LLM forte, com response_format JSON); (4) dispara os refutadores. Roda os cenários com um pool de concorrência (ex 8 por vez). Mesma lógica, sem framework.

### 7.1 O paciente adversarial: prompt que funciona

O paciente é um LLM forte fingindo ser cliente. O prompt tem que conter, sempre:

- **Persona + canal**: "mensagens curtas, informais, WhatsApp"
- **Roteiro**: a sequência de intenções do cliente (o que ele quer, como reage)
- **Proibições sagradas**:
  - NUNCA diga que é um teste ou uma IA
  - NUNCA diga qual valor você espera (quem traz o valor é o agente)
  - NUNCA invente a resposta do agente nem a linha de tools (só use o que o `bench turn` devolveu)
- **Protocolo de execução exato**: os comandos Bash pra rodar o motor, com `timeout`, retry em erro de rede, e critério de parada (`ended:true`, ou N falas, ou o agente encerrou).

### 7.2 Instrumente também com roteiro fixo (falha estocástica)

Além dos pacientes adversariais (que variam), rode cada cenário-chave **N vezes com roteiro fixo** (o modo `script`). Temperatura 0.7 significa que o mesmo caminho às vezes passa e às vezes falha. Rodar 8 amostras de um fechamento pega a falha que aparece 1 em 8. "Passou uma vez" não é aprovação.

---

## 8. As landmines (erros que já custaram caro)

Colocadas aqui separadas porque cada uma foi paga com uma suíte inteira ou um veredito retratado.

1. **Default silencioso no dublê** (a mais cara). Um dublê que devolve `{ok:true}` pra tool chamada com nome errado faz o agente acertar cego. Custou a retratação da Suite F (21/33 conversas eram cegas). **Dublê desconhecido = erro explícito, sempre.**

2. **A bancada é CEGA para o encanamento.** Ela testa a **decisão e a linguagem** do agente (cérebro real), mas não testa a **entrega** (o webhook, o "Respond to Webhook" do n8n, o nó de Code que manda pro Chatwoot). Num agente real, o bug número 1 (`[VAZIO]`: o link era gerado mas nunca chegava ao cliente) era de encanamento. A bancada **imita o sintoma** mas não valida o fix. **Encanamento se valida em produção real, ponta a ponta.** Deixe isso explícito em todo relatório, pra ninguém achar que "passou na bancada" = "funciona".

3. **Juiz não confere fonte.** Ele acusa fabricação sem ir na KB. O painel tem que cruzar toda acusação de invenção com o texto real da base.

4. **Hardcode de valor no oráculo.** O preço muda no banco e o teste passa a reprovar o certo. Consulte o banco no momento do check.

5. **`psql -At -F` come campo NULL.** Use `json_agg`. (seção 4.3)

6. **Não hardcode a hora.** Saudação por horário, "hoje é", janelas de tempo: tudo depende do instante. Fixe e parametrize.

---

## 9. Resiliência: transcrição em disco = trabalho caro não se perde

A parte cara da bancada são as **conversas** (cada turno é uma chamada de LLM que demora). Salve cada transcrição em disco **enquanto conversa**, não só no fim. Numa suíte real a sessão caiu no meio (reinício da máquina do operador); as 16 conversas já estavam salvas, e o veredito foi **reconstruído relendo os transcripts do disco**, sem refazer nenhuma conversa. Regra: **conversa é caro e persistido; veredito é barato e recalculável.**

---

## 10. O relatório final

Um relatório de auditoria sério tem, nesta ordem:

1. **TL;DR de 1 minuto**: o que o agente acerta no que importa, e qual o problema número 1.
2. **Onde vive o agente**: workflow/nó, modelo, temperatura, tools, como a resposta chega ao usuário. (colisões de nome, versões)
3. **Metodologia**: o princípio "mesmo cérebro, tools dubladas", o que é real e o que é dublado, e **o que a bancada NÃO testa** (o encanamento). Este parágrafo é obrigatório, é honestidade metodológica.
4. **Placar**: cenários x amostras, falhas confirmadas vs refutadas (mostre que o painel derrubou X de Y), bugs por cenário.
5. **Matriz de falhas confirmadas**: código, falha, gravidade, cenário, **evidência literal**, causa (dado/declaração/modelo/KB), status do fix.
6. **Falsos-positivos notáveis**: o que o juiz acusou e o painel derrubou, e por quê. (isso é o que dá credibilidade)

O relatório tem que ser **auto-contido**: dá pra ler sem acesso à VPS.

---

## 11. Checklist de replicação (copie pra qualquer cloud)

```
[ ] FASE 0 — EXTRAÇÃO (fidelidade)
    [ ] Extrair o system prompt EXATO de produção (limpar marcadores da plataforma)
    [ ] Extrair as declarações de TODAS as tools (nome, descrição, params, required)
    [ ] Anotar modelo + temperatura + qualquer config (thinking, top_p...)
    [ ] Replicar o wrapper de input (como o sistema monta a msg do usuário)
    [ ] Conseguir a chave do modelo de produção (uso autorizado: testar o próprio agente)

[ ] FASE 1 — MOTOR
    [ ] bench.py: carrega prompt real, declara tools reais, loop de function-calling
    [ ] Dublês com contrato idêntico + ZERO efeito + ERRO explícito no desconhecido
    [ ] Instante fixo + parametrizável; trava de hops + detecção de spin
    [ ] Persistir estado (JSON) e transcrição anotada (.txt) a cada turno
    [ ] selftest passando (2 turnos, tools acionando)

[ ] FASE 2 — ORÁCULO
    [ ] check.py: consulta o banco REAL read-only, no momento do check (sem hardcode)
    [ ] json_agg (não split por separador); SQL parametrizado; unaccent/lower/trim
    [ ] separar link/valor fabricado de alternativa legítima

[ ] FASE 3 — RÉGUA + JUIZ
    [ ] Escrever a régua (falhas numeradas, definição precisa) pro seu domínio
    [ ] Juiz com saída estruturada + citação literal obrigatória + campo de causa
    [ ] Modelo forte (Opus/GPT forte)

[ ] FASE 4 — PAINEL
    [ ] N lentes adversariais (letra/evidência/causa), "na dúvida REFUTE"
    [ ] confirma só por maioria; lente de evidência roda cat e confere de fato
    [ ] lente de fonte cruza "fabricação" com a KB/banco

[ ] FASE 5 — ORQUESTRAÇÃO + CENÁRIOS
    [ ] Paciente adversarial (LLM forte) com persona + roteiro + proibições + protocolo
    [ ] Cenários cobrindo os fluxos críticos; N amostras nos fechamentos (estocástico)
    [ ] Pipeline: conversa → check → juiz → painel; pool de concorrência

[ ] FASE 6 — RELATÓRIO
    [ ] Auto-contido, com placar, matriz de confirmadas, falsos-positivos derrubados
    [ ] Parágrafo explícito do que a bancada NÃO testa (encanamento → validar em prod)
```

---

## 12. Referência (arquivos da bancada de origem)

Estrutura de arquivos que funcionou:

| Arquivo | Papel |
|---|---|
| `bench.py` | motor (cérebro real + dublês + loop de function calling + estado) |
| `check.py` | oráculo determinístico (consulta o banco de produção só leitura) |
| `suite_workflow.js` | orquestração das 4 camadas (conversa, check, juiz, painel) |
| `cenarios/*.json` | cenários com roteiro fixo (modo `script`, N amostras) |
| `resultados/` | estados + transcrições anotadas (a fonte da verdade) |

Este documento é a destilação portável dessa bancada. Para replicar num cloud novo, você só precisa deste `.md` e das assinaturas do agente que vai auditar.
```

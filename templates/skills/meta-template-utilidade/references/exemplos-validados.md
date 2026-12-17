# Exemplos validados em teste real (Meta, 2026)

Estes templates foram submetidos à Meta na categoria Utilidade/Serviços E passaram pela revisão manual (não só a criação). O resultado FINAL de cada um está marcado. Use para calibrar — a diferença entre aprovado e reprovado é sutil e mais rígida do que parece.

Contexto: campanha de reativação de leads (pessoas que demonstraram interesse mas não fecharam) de uma rede de academias. Variável `{{1}}` = nome do lead.

IMPORTANTE: houve dois níveis de verificação. A tela de criação (classificador automático) deixou passar 6 mensagens. A revisão MANUAL depois derrubou 2 delas. Os 4 abaixo são os que sobreviveram à revisão manual — a régua que realmente vale.

## APROVADOS na revisão manual (os 4 que valem)

Todos SOLICITAM um dado ou uma ação específica. Esse é o fator decisivo.

### 1 — Registro de dados (o mais seguro de todos)
```
Olá, {{1}}! Para dar sequência ao seu atendimento, preciso de um registro rápido. Envie, por favor:
Nome completo:
CPF:
Data de nascimento:
```
Por que passou: pede dados concretos e específicos. É praticamente idêntico a um fluxo de conta existente. Formato mais seguro.

### 2 — Confirmar unidade
```
Olá, {{1}}! Para prosseguir com seu atendimento, me confirme: você prefere acesso a uma unidade específica ou a todas?
```
Por que passou: pede uma escolha específica (a unidade). A resposta natural do lead é fornecer uma informação, não só "sim/não".

### 3 — Agendar visita
```
Olá, {{1}}! Para dar sequência ao seu atendimento, podemos agendar uma visita à unidade? Me informe um dia e horário de sua preferência.
```
Por que passou: pede um dado concreto (dia e horário). O "me informe um dia e horário" é o que segura — é uma solicitação, não uma pergunta aberta.

### 4 — Atualização de cadastro
```
Olá, {{1}}! Estamos atualizando as informações do seu atendimento. Podemos continuar de onde paramos?
```
Por que passou: refere-se a um cadastro em andamento concreto. É o mais no limite dos quatro, mas passou porque pressupõe um processo cadastral já iniciado.

## REPROVADOS na revisão manual (passaram na criação, caíram na revisão)

A lição central: estes referenciam o atendimento, mas só fazem PERGUNTA ABERTA — não solicitam dado nem ação específica.

### Dúvida (pergunta aberta)
```
Olá, {{1}}! Ficou alguma dúvida sobre o atendimento que iniciamos?
```
Por que caiu: "ficou alguma dúvida?" é aberta. A resposta natural é "sim/não/nenhuma" — não pede nada tangível.

### Continuidade + "bom momento" (pergunta aberta disfarçada de âncora)
```
Olá, {{1}}! Gostaria de dar continuidade ao seu atendimento. É um bom momento para conversarmos?
```
Por que caiu: "é um bom momento?" PARECE uma âncora, mas é pergunta aberta — não solicita dado nem ação. Exemplo mais instrutivo: contextualizar não basta, tem que PEDIR algo concreto.

Como corrigir os dois: transformar a pergunta aberta em solicitação concreta. Em vez de "ficou alguma dúvida?", pedir a informação que falta. Em vez de "é um bom momento?", pedir o próximo dado do cadastro.

## REPROVADOS por serem marketing (irrecuperáveis)

Aqui o problema é o conteúdo, não a forma. Nenhuma reescrita salva. (Estes já reprovam na própria criação.)

### Oportunidade
```
Surgiu uma oportunidade que pode fazer total sentido pra ti aqui na academia. Me responde que te explico direitinho!
```
Por que reprova: "oportunidade" é linguagem de oferta. Zero referência a ação da pessoa. Gancho de venda.

### Follow-up frio com oferta
```
Talvez você não tenha visto minha mensagem anterior. Tenho uma oportunidade que pode te interessar, mas preciso falar com você primeiro.
```
Por que reprova: "oportunidade" (promocional) + reengajamento de quem não respondeu (follow-up frio = marketing).

Para os dois: se o objetivo é divulgar oferta, submeta como Marketing e pague a tarifa.

## O padrão que emerge (régua da revisão manual)

APROVA = "Olá, {{1}}!" + referência a atendimento em curso + SOLICITAÇÃO de um dado ou ação específica (a unidade, o horário, os dados cadastrais, a continuação do cadastro) + zero promoção.

REPROVA = pergunta aberta sem pedir nada tangível ("tem dúvida?", "é um bom momento?") OU promocional (oferta/oportunidade/urgência) OU destinatário errado.

Teste decisivo: a resposta natural do lead à mensagem é FORNECER UMA INFORMAÇÃO (a unidade, o horário, os dados)? Então aprova. Se a resposta natural for só "sim/não" ou "nenhuma", é aberta demais e cai na revisão manual.

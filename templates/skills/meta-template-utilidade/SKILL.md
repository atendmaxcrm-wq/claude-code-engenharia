---
name: meta-template-utilidade
description: Cria e audita templates de mensagem do WhatsApp Business API para aprovação na categoria Utilidade (Serviços) da Meta, evitando reclassificação para Marketing. Use SEMPRE que o usuário quiser criar um template de utilidade, submeter um template ao Meta, reescrever/reclassificar um template de marketing para utilidade, entender por que um template foi reprovado ou recebeu o aviso "a categoria não corresponde", ou quando mencionar template de WhatsApp, template Serviços, template utilidade, HSM, ou aprovação de modelo de mensagem no WhatsApp oficial. Ativa tanto para escrever templates novos quanto para auditar/consertar templates existentes que o usuário colar.
---

# Templates de Utilidade na Meta (WhatsApp Business API)

Esta skill cria e audita templates de mensagem do WhatsApp Business API para que sejam aprovados na categoria **Utilidade** (chamada de "Serviços" no painel em português de Portugal), que é mais barata que Marketing.

O objetivo NÃO é enganar a Meta. É reconhecer quando uma mensagem legitimamente qualifica como utilidade e escrevê-la da forma certa — e ser honesto quando ela é marketing por natureza, porque forçar leva a reclassificação automática e queda na qualidade do número.

## Contexto essencial

**Por que isso importa:** Marketing e Utilidade são categorias de cobrança diferentes. Utilidade é mais barata. Desde abril de 2025 a Meta fiscaliza com rigor: template que disfarça marketing de utilidade é reclassificado automaticamente para Marketing, e pode derrubar a qualidade do número. Ou seja, forçar não só falha como prejudica.

**Nomenclatura:** no painel em pt-PT, "Utilidade" aparece como **"Serviços"** (aba do meio, entre Marketing e Autenticação). É a mesma categoria de template — apenas tradução. Não confundir com o *tipo de conversa* "Serviço" (resposta livre dentro da janela de 24h, que é grátis e não usa template).

## O critério central (a régua de tudo)

**Um template só qualifica como Utilidade quando a mensagem se refere a uma AÇÃO CONCRETA que a pessoa já tomou.**

Ações que qualificam: preencheu formulário, solicitou informação/orçamento, iniciou um atendimento, fez compra/agendamento/cadastro, teve conversa anterior com o negócio.

Se a mensagem parte do nada, sem referência a nenhuma ação — é cold outreach = **Marketing**. Não tem reescrita que salve.

## A regra da solicitação concreta (aprendizado de revisão manual real)

Este é o ponto mais importante e o mais contra-intuitivo. Referenciar o atendimento NÃO basta. Fazer uma pergunta contextualizada NÃO basta. **A mensagem precisa SOLICITAR um dado ou uma ação específica da pessoa.**

O que a revisão MANUAL da Meta aprovou (todas pedem algo tangível):
- Confirmar uma escolha específica: "me confirme: você prefere acesso a uma unidade específica ou a todas?"
- Informar um dado: "me informe um dia e horário de sua preferência"
- Continuar um cadastro em andamento: "estamos atualizando as informações do seu atendimento. Podemos continuar de onde paramos?"
- Enviar dados concretos: "preciso de um registro rápido. Envie: nome completo, CPF, data de nascimento"

O que a revisão manual REPROVOU (perguntas abertas, mesmo ancoradas no atendimento):
- "Ficou alguma dúvida sobre o atendimento que iniciamos?" — aberta, não pede nada tangível
- "Gostaria de dar continuidade ao seu atendimento. É um bom momento para conversarmos?" — "é um bom momento?" parece uma âncora, mas é pergunta aberta: não solicita dado nem ação. REPROVOU.

**Atenção:** há dois níveis de verificação na Meta. A tela de criação usa um classificador automático (mais permissivo). A revisão manual (que vem depois) é mais rígida e é a que vale. Uma mensagem pode passar na criação e cair na revisão. Por isso a régua a seguir é a da revisão manual, não a da criação.

**Régua da revisão manual:** a mensagem tem que conter um pedido concreto — solicitar um dado (CPF, nome, dia/horário), confirmar uma escolha específica (qual unidade, qual plano), ou dar continuidade a um passo cadastral em andamento. Perguntas abertas do tipo "tem dúvida?", "é um bom momento?", "podemos continuar?" (sem pedir nada específico) NÃO sobrevivem à revisão.

Teste prático (mais rígido que o antigo): a mensagem PEDE explicitamente um dado ou uma ação específica da pessoa? Se a resposta natural do lead for só "sim/não" ou "nenhuma", a mensagem é aberta demais e vai cair na revisão. A resposta natural tem que ser fornecer uma informação (a unidade, o horário, os dados).

## O que reprova (marketing disfarçado)

Estes elementos fazem a Meta classificar como Marketing, não importa a formatação:

- Preço, desconto, oferta, promoção, condição especial
- Palavra "oportunidade" e sinônimos de oferta
- Linguagem persuasiva de venda ("aproveite", "não perca", "vagas limitadas")
- Urgência ou escassez artificial
- Convite promocional a quem não demonstrou interesse
- Follow-up de quem não respondeu, do tipo "não viu minha mensagem?" com oferta atrás
- Frase genérica sobre o negócio ("dúvidas sobre a [empresa]?") — abre pra "falar do negócio", que é a definição de marketing

Exemplos reais reprovados (irrecuperáveis como utilidade): "Surgiu uma oportunidade que pode fazer sentido pra ti" · "Talvez você não tenha visto minha mensagem. Tenho uma oportunidade que pode te interessar."

## Regras de forma

1. **"Olá" em vez de saudação por horário.** Template é estático; se disparar às 20h com "Bom dia" fica ruim. "Olá" cobre qualquer horário com um template só, em vez de exigir 3 (manhã/tarde/noite).

2. **Variável de nome.** Use `{{1}}` para o nome da pessoa. (Se o usuário quiser identificar o atendente e for sempre o mesmo, pode ir fixo no texto; se variar entre pessoas, use `{{2}}`. Confirme com o usuário — o default aqui é só `{{1}}`.)

3. **Emoji com parcimônia.** Permitido em utilidade, mas o risco é de dose. No máximo 1-2, nunca na frase que sustenta a categoria (a da âncora). Evite emoji de venda/energia (💪🔥🏋️); prefira os de atendimento (👋💛😊).

4. **A frase-âncora fica limpa.** É a que o revisor lê pra decidir. Nada promocional, nenhum emoji nela.

5. **Sem "Aqui é [nome]" como obrigação.** Identificar o atendente é boa prática de atendimento, mas não é requisito da Meta. Pode incluir ou não.

## Ressalva importante sobre o público

A categoria Utilidade da Meta é oficialmente para "mensagens sobre uma conta ou pedido EXISTENTE" — cliente que já comprou. **Lead que demonstrou interesse mas ainda não fechou é zona cinzenta.** A Meta pode insistir em Marketing mesmo com texto transacional, porque o destinatário não é cliente ativo.

Na prática, testes mostram que **dá para aprovar** para leads não-convertidos, desde que a mensagem seja fortemente transacional (ancorada num atendimento em curso). Mas avise o usuário: se a Meta reprovar mesmo a versão mais seca, o problema é o **destinatário**, não o texto — e aí a saída honesta é submeter como Marketing.

## Fluxo de trabalho

### Modo A — Criar template novo

1. Entenda o que o usuário quer comunicar e para quem (é cliente ativo ou lead? qual a ação que essa pessoa já tomou?).
2. Identifique a âncora concreta disponível (que dado/escolha/pergunta pode sustentar a utilidade).
3. Escreva no padrão: "Olá, {{1}}!" + frase-âncora limpa + no máximo 1-2 emojis.
4. Se o que o usuário quer comunicar for intrinsecamente promocional (oferta, preço), diga isso claramente e ofereça duas saídas: (a) uma versão utilidade-de-verdade sem o gancho promocional, ou (b) submeter como Marketing.

### Modo B — Auditar/consertar template existente

1. Para cada mensagem, dê um veredito: **aprova como utilidade** / **risco** / **reprova (é marketing)**.
2. Para os que aprovam ou têm risco: aponte o que precisa mudar e reescreva no padrão.
3. Para os que reprovam: explique por que nenhuma reescrita salva (o problema é conteúdo/destinatário, não forma) e recomende Marketing.
4. Seja específico sobre a palavra ou trecho que dispara o problema — a Meta quase sempre reprova por um elemento pontual (ex: "ou sobre a [empresa]", a palavra "oportunidade"), não pela mensagem toda.

## Formato de saída

Entregue os templates prontos para copiar, cada um com um cabeçalho curto do que é. Quando auditar, mostre o veredito de cada mensagem antes da versão reescrita. Quando um template for marketing irrecuperável, deixe isso explícito em vez de entregar uma versão maquiada.

Modelo de bloco:
```
## [número/nome] — [tema]
[Veredito, se for auditoria: aprova / risco / é marketing]
Olá, {{1}}! [corpo com âncora concreta]
```

## Se a Meta reprovar

O erro "a categoria não corresponde" (que aparece já na criação, antes de submeter) é a Meta avisando que vai classificar como Marketing. Quase sempre é um trecho específico. Olhe o motivo, identifique a palavra/frase promocional ou genérica, e corte. Se persistir mesmo na versão mais transacional, é o público (não-cliente) — aí é Marketing.

## Referências

- `references/exemplos-validados.md` — 6 templates aprovados e 2 reprovados pela Meta em teste real, com o porquê de cada um. Consulte para calibrar o tom certo.

## Regras completas

`references/regras-aprovacao.md`: guia de aprovação (o que reclassifica, palavras de risco, como recorrer). Categoria aprovada pode mudar sozinha depois: confira a categoria atual antes de cada disparo, não só na criação.

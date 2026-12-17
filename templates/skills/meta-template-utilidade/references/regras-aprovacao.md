# Regras para Aprovar Template como UTILIDADE na Meta

Guia prático pra criar templates de WhatsApp Business API que a Meta aprova na categoria **Utilidade** (mais barata que Marketing), sem cair em reclassificação.

---

## Por que isso importa

- **Marketing** e **Utilidade** são categorias de cobrança diferentes. Utilidade é mais barata.
- A Meta **apertou a fiscalização desde abril de 2025**: template que disfarça marketing de utilidade é **reclassificado automaticamente** para Marketing — e ainda pode **derrubar a qualidade do número**.
- Ou seja: forçar um conteúdo promocional como utilidade não só falha, como prejudica o número. Tem que ser utilidade de verdade.

> Nota de nomenclatura: no painel em pt-PT, "Utilidade" aparece como **"Serviços"** (aba do meio, entre Marketing e Autenticação). É a mesma categoria — só tradução. Não confundir com o *tipo de conversa* "Serviço" (resposta livre dentro da janela de 24h, que é grátis).

---

## O critério central

**Utilidade só é aprovada quando a mensagem se refere a uma ação que o lead JÁ tomou.**

Exemplos de ação prévia que qualificam:
- Preencheu um formulário
- Solicitou informação / orçamento
- Iniciou um contato
- Fez uma compra, agendamento ou cadastro
- Já teve uma conversa anterior com o negócio

Se a mensagem parte do nada (cold outreach), sem referência a nenhuma ação do lead, **é marketing** — não tem como ser utilidade legítima.

---

## Regras de conteúdo

**PODE (utilidade):**
- Referenciar explicitamente a ação que o lead tomou ("recebemos sua solicitação", "seu cadastro chegou até nós")
- Dar continuidade / próximo passo de algo que o lead iniciou
- Confirmar, atualizar status, lembrar de um compromisso
- Tom transacional, informativo

**NÃO PODE (vira marketing):**
- Preço, desconto, oferta, promoção
- Linguagem persuasiva de venda ("aproveite", "não perca", "vagas limitadas")
- Urgência artificial / escassez
- Convite promocional a quem não demonstrou interesse
- Chamada pra ação de compra

---

## Boas práticas de forma

1. **Duas variáveis, não uma.** Use `{{1}}` = nome do lead e `{{2}}` = nome do atendente. Assim um template serve todos os consultores, em vez de queimar um template por pessoa.

2. **"Olá" em vez de "Bom dia/Boa tarde".** Template é estático; se disparar às 20h com "Bom dia" fica ruim. "Olá" cobre qualquer horário com um template só (senão precisaria de 3).

3. **Emoji com parcimônia.** É permitido em utilidade, mas o risco é de dose. No máximo 1-2, e **nunca** na linha que sustenta a categoria (a frase de referência à ação). Evitar emoji de venda/energia (💪🔥🏋️) — usar os de atendimento (👋💛😊).

4. **A frase de referência é obrigatória.** É ela que sustenta a categoria. Sem "recebemos sua solicitação" / "seu cadastro chegou", vira cold outreach = marketing.

5. **A linha do meio fica limpa.** É a que o revisor lê pra decidir. Nada promocional ali.

---

## Modelos aprovados (referência)

### Template 1 — referência à solicitação
```
Olá, {{1}}! Aqui é a {{2}}, consultora da [empresa]. 👋

Recebi sua solicitação de informações e vou te atender a partir de agora.

Para dar andamento, me confirma: [pergunta de continuidade]? 😊
```

### Template 2 — referência ao cadastro
```
Olá, {{1}}! Sou a {{2}}, da [empresa]. 💛

Seu cadastro chegou até mim e vou acompanhar seu atendimento.

Para seguir, me conta: [pergunta de continuidade]? 😊
```

---

## Se for reprovado

A Meta quase sempre reprova por uma **palavra específica** que soou promocional, não pelo template todo. Olhar o motivo que ela dá e trocar essa palavra costuma resolver sem mudar o sentido. Emoji raramente é o motivo — é quase sempre a frase.

---

## Checklist antes de submeter

- [ ] A mensagem referencia uma ação que o lead já tomou?
- [ ] Zero preço, oferta, desconto ou urgência?
- [ ] A linha de referência está limpa (sem emoji, sem venda)?
- [ ] Usa `{{1}}` nome do lead + `{{2}}` nome do atendente?
- [ ] Abre com "Olá" (não saudação por horário)?
- [ ] No máximo 1-2 emojis, nenhum de venda?

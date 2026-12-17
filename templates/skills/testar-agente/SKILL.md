---
name: testar-agente
description: Testa um agente de IA nosso de ponta a ponta com persona simulado, leitura do resultado GRAVADO e juizes independentes contra gabarito. Use antes de considerar qualquer agente pronto, ao mudar prompt de agente, ou quando o dono perguntar "ta bom mesmo?", "veja se esta num nivel muito bom", "testa esse agente". Aplica a licao de que pedido no prompt nao e garantia: o que importa vira invariante de codigo.
---

# Testar um agente de IA nosso

Metodo completo (bancada com tools dubladas, adversario, juiz e refutadores, para qualquer stack e
qualquer modelo): `references/metodologia-auditoria.md`. Leia antes de montar bancada nova.

## Quando usar

- Antes de dizer que um agente esta pronto
- Depois de mexer no system prompt de qualquer agente
- Quando o dono pedir para avaliar qualidade ("esta num nivel bom?", "compara com o concorrente")
- Antes de mostrar um agente para cliente

## O ciclo

1. **Persona com a verdade em arquivo.** Dossie markdown com os dados da pessoa. O simulado nao pode
   inventar fora dele, e e isso que permite provar fabricacao depois.
2. **Conversa com o cerebro real:** mesmo modelo, mesma temperatura e mesmo prompt de producao. Tools
   com efeito no mundo (mandar mensagem, cobrar, cadastrar) sao DUBLADAS. Se precisar do endpoint
   real, use conta de teste; conta de cliente exige backup antes e restauracao conferida depois.
3. **Leia o que ficou GRAVADO, inteiro.** Nunca so o transcript: o agente mostra um resultado na tela
   e manda outro, menor, para a ferramenta de gravacao.
4. **Juizes independentes em paralelo**, um por dimensao: completude contra gabarito, fidelidade de
   voz, fabricacao, qualidade do entregavel, experiencia. Peca nota, veredito e evidencia literal.
   Confira a evidencia antes de corrigir: juiz erra.
5. **Corrija como invariante de codigo** quando o comportamento for essencial, e rode o ciclo de novo
   comparando as notas. Uma rodada so engana: repita cada cenario pelo menos 3 vezes.

## Invariantes que costumam valer a pena em codigo

O historico da conversa chega inteiro no servidor, entao da para PROVAR em vez de confiar na palavra
do modelo. Exemplos: o resumo foi mesmo apresentado antes de gravar? a frase atribuida ao cliente
existe no historico? quais temas obrigatorios nao foram perguntados? o agente despejou varias
perguntas de uma vez? o link enviado existe na tabela de links?

## Regras que valem sempre

- Campo de FATO nunca e obrigatorio no schema da tool: obrigar a preencher e convite a inventar.
  So campo de controle (lacunas, confianca, confirmacao) e obrigatorio.
- Campo vazio vira lacuna declarada pelo servidor, nao pela boa vontade do modelo.
- Escrita que sobrescreve conteudo humano precisa guardar a versao anterior.
- Teste toda regex de deteccao com o texto real que o modelo produz, nao com o que voce imagina.
- Bancada gasta da mesma chave da producao: confira o saldo antes e some no custo.

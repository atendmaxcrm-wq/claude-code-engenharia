# Correções do Chatwoot (opcional)

Dois initializers independentes, testados no Chatwoot 4.x self-hosted. O CCE não instala sozinho.

| Arquivo | Corrige |
|---|---|
| `zz_contato_9digito.rb` | Contato duplicado quando o WhatsApp manda o número brasileiro sem o 9º dígito |
| `zz_nome_anexo.rb` | PDF recebido pela API oficial que baixa com nome quebrado e não abre no Windows |

Ligar no Docker Swarm (troque os nomes dos serviços; precisa ser no app **e** no sidekiq):

```bash
docker config create chatwoot_contato_9digito_v1 zz_contato_9digito.rb
for s in chatwoot_chatwoot_sidekiq chatwoot_chatwoot_app; do
  docker service update --config-add source=chatwoot_contato_9digito_v1,target=/app/config/initializers/zz_contato_9digito.rb $s
done
```

No Compose: monte o arquivo como volume no mesmo `target`, nos dois serviços.
Voltar: `docker service update --config-rm chatwoot_contato_9digito_v1 <serviço>`.
Cada `service update` reinicia o serviço: faça fora do horário de atendimento e teste antes numa cópia.
Conferir: no log do sidekiq aparece `[contato_9digito] ativo` ou `[nome_anexo] ativo`.

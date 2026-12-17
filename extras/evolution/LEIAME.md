# Evolution API v2.3.4: contato `@lid` e mensagem de anúncio perdida (opcional)

**Só serve para a v2.3.4.** Corrige dois problemas na integração com o Chatwoot:

1. Contato novo nasce como `<número>@lid`, com telefone falso, ou duplica o que já existia.
2. Mensagem que vem de anúncio chega vazia e a cópia com o texto é descartada como duplicada: o cliente fica sem resposta.

```bash
C=$(docker ps -q -f name=evolution | head -1)
docker cp $C:/evolution/dist/main.js main.original.js
python3 -I corrigir_lid.py main.original.js main.js
node --check main.js
```

Monte o `main.js` gerado em `/evolution/dist/main.js` (somente leitura) no serviço da Evolution. No Swarm:

```bash
docker service update --mount-add type=bind,source=$PWD/main.js,target=/evolution/dist/main.js,readonly <serviço>
```

Voltar: `docker service update --mount-rm /evolution/dist/main.js <serviço>`.
**Ao trocar a versão da Evolution, tire o mount ANTES**: o `main.js` é da 2.3.4.
Conferir: no log aparece `Mensagem reenviada aceita: <id> <telefone>` quando o caso 2 acontece.

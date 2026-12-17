"""Corrige o dist/main.js da Evolution API v2.3.4 (veja LEIAME.md). Python 3, sem dependencias.
  python3 -I corrigir_lid.py <main.js original> <main.js corrigido>
So troca quando acha cada trecho exatamente UMA vez; em outra versao da Evolution para com erro e nao grava nada."""
import sys
ENTRADA, SAIDA = sys.argv[1], sys.argv[2]
s = open(ENTRADA, encoding='utf-8').read()
if 'PATCH-LID-1811' in s: sys.exit('Este main.js ja esta corrigido.')
TROCAS = [
    # 1) entrega ao Chatwoot uma copia da mensagem com o telefone real no lugar do @lid
    ('await this.chatwootService.eventWhatsapp("messages.upsert",{instanceName:this.instance.name,instanceId:this.instanceId},u);f?.id&&',
     'await this.chatwootService.eventWhatsapp("messages.upsert",{instanceName:this.instance.name,instanceId:this.instanceId},'
     '((x)=>{const k=x.key||{},n=(j)=>j.replace(/:\\d+@/,"@"),r={...k};let m=!1;k.remoteJid?.includes("@lid")&&k.remoteJidAlt?.includes("@s.whatsapp.net")&&(r.remoteJid=n(k.remoteJidAlt),m=!0);'
     'k.participant?.includes("@lid")&&k.participantAlt?.includes("@s.whatsapp.net")&&(r.participant=n(k.participantAlt),m=!0);return m?{...x,key:r}:x})(u));/*PATCH-LID-1811c*/f?.id&&'),
    # 2) so marca a mensagem como vista quando ela tem conteudo (a de anuncio chega vazia e e reenviada)
    ('if(await this.baileysCache.set(a,!0,300),t!=="notify"&&t!=="append"||r||',
     'if(n?.message||r?await this.baileysCache.set(a,!0,300):n?.key?.remoteJidAlt&&await this.baileysCache.set(a+"_vazia",{alt:n.key.remoteJidAlt,nome:n.pushName},900),t!=="notify"&&t!=="append"||r||'),
    # 3) na copia reenviada, que vem sem telefone, recupera o telefone da 1a copia ou do mapa do Baileys
    ('n.key.remoteJid.includes("@g.us")))continue;let l=await this.prismaRepository.chat.findFirst(',
     'n.key.remoteJid.includes("@g.us")))continue;/*PATCH-REENVIO-1712*/if(n.key.remoteJid?.includes("@lid")&&!n.key.remoteJidAlt&&!n.key.fromMe){'
     'let f=await this.baileysCache.get(a+"_vazia");if(o||f){let S=f?.alt;if(!S)try{S=await this.client?.signalRepository?.lidMapping?.getPNForLID(n.key.remoteJid)}catch{}'
     'S=S?.replace(/:\\d+@/,"@");if(S?.includes("@s.whatsapp.net")){let k={remoteJid:n.key.remoteJid,fromMe:!1,id:n.key.id,remoteJidAlt:S};n.key.participant&&(k.participant=n.key.participant);n.key=k;'
     'n.pushName||(n.pushName=f?.nome||S.split("@")[0])}this.logger.info(`Mensagem reenviada aceita: ${n.key.id} ${S||"sem telefone"}`)}}'
     'let l=await this.prismaRepository.chat.findFirst('),
]
for antes, depois in TROCAS:
    if s.count(antes) != 1: sys.exit(f'Trecho encontrado {s.count(antes)}x (esperado 1): esta nao e a Evolution v2.3.4. Nada foi gravado.')
    s = s.replace(antes, depois)
open(SAIDA, 'w', encoding='utf-8').write(s); print('ok', SAIDA)

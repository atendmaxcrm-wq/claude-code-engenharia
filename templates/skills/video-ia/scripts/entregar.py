"""Entrega por link (S3/MinIO) e, se quiser, WhatsApp (Evolution API).
python3 -I entregar.py <arquivo> <nome_no_bucket> [numero] [legenda]
Configuração: variáveis de ambiente ou o arquivo ~/.config/cce/entrega.env (permissão 600), uma por linha:
  S3_HOST=s3.seudominio.com   S3_BUCKET=entregas   S3_REGION=us-east-1   S3_ACCESS_KEY=...   S3_SECRET_KEY=...
  EVOLUTION_URL=https://evolution.seudominio.com   EVOLUTION_KEY=...   EVOLUTION_INSTANCE=NomeDaInstancia   (só para WhatsApp)
- Gera link assinado de 7 dias que baixa com o nome certo. Sem número: só imprime o link.
- Manda o VÍDEO pelo link no campo media: base64 de vídeo dá HTTP 500 na Evolution (imagem e áudio em base64 passam)."""
import sys, os, hmac, hashlib, datetime, urllib.parse, urllib.request, urllib.error, json, mimetypes
arq, nome = sys.argv[1], sys.argv[2]; num = sys.argv[3] if len(sys.argv) > 3 else None; leg = sys.argv[4] if len(sys.argv) > 4 else ''
cofre = os.path.expanduser('~/.config/cce/entrega.env')
cfg = {}
if os.path.exists(cofre):
    cfg = dict(l.strip().split('=', 1) for l in open(cofre) if '=' in l and not l.startswith('#'))
def v(k, padrao=None):
    r = os.environ.get(k) or cfg.get(k) or padrao
    if not r: sys.exit(f'Falta {k} (ambiente ou {cofre})')
    return r
HOST, BUCKET, REGIAO, AK, SK = v('S3_HOST'), v('S3_BUCKET', 'entregas'), v('S3_REGION', 'us-east-1'), v('S3_ACCESS_KEY'), v('S3_SECRET_KEY')
def assinar(metodo, path, expira, extra=None):
    t = datetime.datetime.now(datetime.timezone.utc); amz = t.strftime('%Y%m%dT%H%M%SZ'); d = t.strftime('%Y%m%d'); escopo = f'{d}/{REGIAO}/s3/aws4_request'
    q = {'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': f'{AK}/{escopo}', 'X-Amz-Date': amz, 'X-Amz-Expires': str(expira), 'X-Amz-SignedHeaders': 'host', **(extra or {})}
    qs = '&'.join(f"{urllib.parse.quote(k, safe='')}={urllib.parse.quote(x, safe='')}" for k, x in sorted(q.items()))
    canon = '\n'.join([metodo, urllib.parse.quote(path), qs, f'host:{HOST}\n', 'host', 'UNSIGNED-PAYLOAD'])
    sts = '\n'.join(['AWS4-HMAC-SHA256', amz, escopo, hashlib.sha256(canon.encode()).hexdigest()])
    k = ('AWS4' + SK).encode()
    for x in (d, REGIAO, 's3', 'aws4_request'): k = hmac.new(k, x.encode(), hashlib.sha256).digest()
    return f'https://{HOST}{urllib.parse.quote(path)}?{qs}&X-Amz-Signature={hmac.new(k, sts.encode(), hashlib.sha256).hexdigest()}'
def http(url, dados, cab, metodo):
    try: return urllib.request.urlopen(urllib.request.Request(url, dados, cab, method=metodo), timeout=300).read().decode()
    except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code}: {e.read()[:300].decode(errors="replace")}')
path = f'/{BUCKET}/{nome}'; mt = mimetypes.guess_type(nome)[0] or 'application/octet-stream'
http(assinar('PUT', path, 3600), open(arq, 'rb').read(), {'Content-Type': mt}, 'PUT')
link = assinar('GET', path, 604800, {'response-content-disposition': f'attachment; filename="{os.path.basename(nome)}"'}); print(link)
if num:
    tipo = mt.split('/')[0] if mt.split('/')[0] in ('video', 'image', 'audio') else 'document'
    corpo = {'number': num, 'mediatype': tipo, 'mimetype': mt, 'fileName': os.path.basename(nome), 'caption': leg, 'media': link}
    url = f"{v('EVOLUTION_URL').rstrip('/')}/message/sendMedia/{urllib.parse.quote(v('EVOLUTION_INSTANCE'))}"
    print('whatsapp:', http(url, json.dumps(corpo).encode(), {'Content-Type': 'application/json', 'apikey': v('EVOLUTION_KEY')}, 'POST')[:120])

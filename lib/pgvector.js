'use strict';
// Garante um Postgres com pgvector para a memoria. Ordem:
//   1. CCE_DB_* do ambiente (banco que voce ja tem)      2. credenciais do .mcp.json ja instalado
//   3. container do CCE ja criado nesta maquina           4. container pgvector existente com porta publicada
//   5. sobe um container novo, so em 127.0.0.1, com senha aleatoria e volume proprio
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const NOME = process.env.CCE_PG_CONTAINER || 'cce-pgvector';
const IMAGEM = process.env.CCE_PG_IMAGE || 'pgvector/pgvector:pg16';
const COFRE = path.join(os.homedir(), '.config', 'cce', `${NOME}.env`);

const docker = (...a) => execFileSync('docker', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const temDocker = () => { try { docker('info', '--format', '{{.ID}}'); return true; } catch { return false; } };
const lerEnv = (t) => Object.fromEntries(t.split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function pg(raiz) { return require(path.join(raiz, 'memory', 'node_modules', 'pg')); }

async function testar(raiz, c, banco = 'postgres') {
  const cli = new (pg(raiz).Client)({ host: c.dbHost, port: Number(c.dbPort), user: c.dbUser, password: c.dbPassword, database: banco, connectionTimeoutMillis: 4000 });
  cli.on('error', () => {});
  try {
    await cli.connect();
    const r = await cli.query("SELECT default_version v FROM pg_available_extensions WHERE name = 'vector'");
    return r.rows.length ? { ok: true, versao: r.rows[0].v } : { ok: false, erro: 'esse Postgres nao tem a extensao pgvector' };
  } catch (e) { return { ok: false, erro: e.message || e.code }; } finally { await cli.end().catch(() => {}); }
}

async function portaLivre() {
  for (let p = 5433; p < 5500; p++) {
    const livre = await new Promise((r) => { const s = net.createServer().once('error', () => r(false)).once('listening', () => s.close(() => r(true))).listen(p, '127.0.0.1'); });
    if (livre) return p;
  }
  throw new Error('nenhuma porta livre entre 5433 e 5499');
}

function portaDe(container) {
  const m = docker('port', container, '5432/tcp').match(/:(\d+)\s*$/m);
  return m ? m[1] : null;
}

async function esperarPronto(raiz, c) {
  let r; for (let i = 0; i < 45; i++) { r = await testar(raiz, c); if (r.ok) return r; await espera(2000); }
  throw new Error(`o container ${NOME} subiu mas o banco nao respondeu em 90 s (${r.erro}). Veja: docker logs ${NOME}`);
}

async function garantirPgvector(config) {
  const raiz = config.targetDir, usar = (c, origem) => ({ dbName: config.dbName || 'claude_memory', ...c, origem });
  if (process.env.CCE_DB_HOST || process.env.CCE_DB_PASSWORD) {
    const c = { dbHost: process.env.CCE_DB_HOST || 'localhost', dbPort: process.env.CCE_DB_PORT || '5432', dbUser: process.env.CCE_DB_USER || 'postgres', dbPassword: process.env.CCE_DB_PASSWORD || '', dbName: process.env.CCE_DB_NAME || 'claude_memory' };
    const r = await testar(raiz, c); if (!r.ok) throw new Error(`banco informado em CCE_DB_* nao serve: ${r.erro}`);
    return usar(c, 'CCE_DB_*');
  }
  let e = null;
  try { e = JSON.parse(fs.readFileSync(path.join(raiz, '.mcp.json'), 'utf8')).mcpServers['claude-code-memory'].env; } catch { /* primeira instalacao */ }
  const existe = temDocker() && docker('ps', '-a', '--filter', `name=^/?${NOME}$`, '--format', '{{.Names}}') === NOME;
  if (e && e.MEMORY_DB_HOST && process.env.CCE_PG_NOVO !== '1') {
    const c = { dbHost: e.MEMORY_DB_HOST, dbPort: e.MEMORY_DB_PORT || '5432', dbUser: e.MEMORY_DB_USER || 'postgres', dbPassword: e.MEMORY_DB_PASSWORD || '', dbName: e.MEMORY_DB_NAME || 'claude_memory' };
    let r = await testar(raiz, c);
    if (!r.ok && existe) { docker('start', NOME); for (let i = 0; i < 15 && !r.ok; i++) { await espera(2000); r = await testar(raiz, c); } }
    if (r.ok) return usar(c, 'o mesmo de antes (.mcp.json)');
    // Nunca trocar sozinho: um banco novo e vazio esconderia a memoria que ja existe.
    throw new Error(`o banco da memoria configurado no .mcp.json (${c.dbHost}:${c.dbPort}) nao respondeu: ${r.erro}. Suba esse banco e rode de novo. Para comecar com um banco novo e vazio: CCE_PG_NOVO=1.`);
  }

  if (!temDocker()) {
    throw new Error('sem acesso ao Docker e sem banco informado. Se o Docker ja esta instalado, seu usuario pode nao ter permissao (rode como root ou entre no grupo docker). Senao instale o Docker (curl -fsSL https://get.docker.com | sh) ou passe CCE_DB_HOST, CCE_DB_PORT, CCE_DB_USER e CCE_DB_PASSWORD de um Postgres com pgvector.');
  }
  if (existe) {
    if (!fs.existsSync(COFRE)) throw new Error(`o container ${NOME} existe mas a senha (${COFRE}) sumiu. Passe CCE_DB_PASSWORD ou use outro nome em CCE_PG_CONTAINER.`);
    docker('start', NOME);
    const c = { dbHost: '127.0.0.1', dbPort: portaDe(NOME), dbUser: 'postgres', dbPassword: lerEnv(fs.readFileSync(COFRE, 'utf8')).POSTGRES_PASSWORD };
    await esperarPronto(raiz, c); return usar(c, `container ${NOME} (ja existia)`);
  }
  if (process.env.CCE_PG_NOVO !== '1') {
    for (const linha of docker('ps', '--format', '{{.Names}}\t{{.Image}}').split('\n')) {
      const [nome, imagem] = linha.split('\t');
      if (!/pgvector/i.test(`${nome} ${imagem}`)) continue;
      try {
        const porta = portaDe(nome); if (!porta) continue;
        const e = lerEnv(docker('inspect', nome, '--format', '{{range .Config.Env}}{{println .}}{{end}}'));
        const c = { dbHost: '127.0.0.1', dbPort: porta, dbUser: e.POSTGRES_USER || 'postgres', dbPassword: e.POSTGRES_PASSWORD || '' };
        if ((await testar(raiz, c)).ok) return usar(c, `container ${nome} (ja existia)`);
      } catch { /* sem porta publicada: segue */ }
    }
  }
  const porta = await portaLivre(), senha = crypto.randomBytes(24).toString('hex');
  fs.mkdirSync(path.dirname(COFRE), { recursive: true, mode: 0o700 });
  fs.writeFileSync(COFRE, `POSTGRES_PASSWORD=${senha}\n`, { mode: 0o600 });
  console.log(`  Subindo ${IMAGEM} (container ${NOME}, 127.0.0.1:${porta})...`);
  docker('run', '-d', '--name', NOME, '--restart', 'unless-stopped', '--env-file', COFRE, '-p', `127.0.0.1:${porta}:5432`, '-v', `${NOME}-dados:/var/lib/postgresql/data`, IMAGEM);
  const c = { dbHost: '127.0.0.1', dbPort: String(porta), dbUser: 'postgres', dbPassword: senha };
  await esperarPronto(raiz, c); return usar(c, `container ${NOME} (novo)`);
}

// Cria o banco e roda as migrations (idempotente).
async function migrar(raiz, c) {
  if (!/^[A-Za-z0-9_]+$/.test(c.dbName)) throw new Error(`nome de banco invalido: ${c.dbName}`);
  const abrir = async (database) => { const x = new (pg(raiz).Client)({ host: c.dbHost, port: Number(c.dbPort), user: c.dbUser, password: c.dbPassword, database, connectionTimeoutMillis: 5000 }); await x.connect(); return x; };
  const adm = await abrir('postgres');
  try { if (!(await adm.query('SELECT 1 FROM pg_database WHERE datname = $1', [c.dbName])).rows.length) await adm.query(`CREATE DATABASE "${c.dbName}"`); } finally { await adm.end(); }
  const db = await abrir(c.dbName), dir = path.join(raiz, 'memory', 'migrations');
  try {
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
      try { await db.query(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { if (!/already exists/.test(e.message)) throw new Error(`${f}: ${e.message}`); }
    }
    const t = await db.query("SELECT count(*)::int n FROM information_schema.tables WHERE table_name IN ('memories','memory_sessions','memory_queries')");
    if (t.rows[0].n !== 3) throw new Error('as tabelas da memoria nao foram criadas');
  } finally { await db.end(); }
}

module.exports = { garantirPgvector, migrar };

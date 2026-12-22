#!/usr/bin/env node
'use strict';
// Confere se o CCE funciona NESTA maquina: roda os hooks de verdade, grava e busca uma memoria, sobe o MCP.
//   node scripts/verificar.js --dir <raiz>      (sai com 1 se algo essencial falhar)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const a = process.argv.slice(2);
const raiz = path.resolve(a.includes('--dir') ? a[a.indexOf('--dir') + 1] : process.cwd());
const ler = (f) => JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8'));
let falhas = 0;
const ok = (t) => console.log(`  ok      ${t}`), aviso = (t) => console.log(`  aviso   ${t}`), falha = (t) => { falhas++; console.log(`  FALHOU  ${t}`); };

async function main() {
  let versao; try { versao = ler('.claude/.cce-version'); } catch { falha(`CCE nao esta instalado em ${raiz}`); return; }
  const full = versao.module === 'full';
  ok(`CCE ${versao.version}, modulo ${versao.module}`);

  // hooks: executa o comando exato do settings.json, de OUTRA pasta
  let hooks = {}; try { hooks = ler('.claude/settings.json').hooks || {}; } catch (e) { falha(`settings.json: ${e.message}`); }
  const roda = (nome, entrada) => {
    const h = Object.values(hooks).flat().flatMap((g) => g.hooks || []).find((x) => (x.command || '').includes(nome));
    if (!h) return { status: 'ausente' };
    return spawnSync('sh', ['-c', h.command], { cwd: os.tmpdir(), input: JSON.stringify(entrada), encoding: 'utf8', timeout: 15000 });
  };
  const perigo = roda('block-destructive', { tool_input: { command: 'git push --force origin main' } }), normal = roda('block-destructive', { tool_input: { command: 'ls -la' } });
  perigo.status === 2 && normal.status === 0 ? ok('hook block-destructive bloqueia o perigoso e libera o normal') : falha(`hook block-destructive (perigoso=${perigo.status}, normal=${normal.status}) ${perigo.stderr || ''}`);
  for (const [n, e] of [['safari-guard', { tool_input: { file_path: 'a.tsx', content: 'x' } }], ['reinject-memory', {}]]) { const r = roda(n, e); r.status === 0 ? ok(`hook ${n}`) : falha(`hook ${n}: ${r.stderr || r.status}`); }

  if (full) await memoria(roda);

  const dir = path.join(raiz, '.claude', 'skills');
  if (versao.module !== 'core') { const n = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'SKILL.md'))).length : 0; n ? ok(`${n} skills`) : falha('nenhuma skill instalada'); }

  console.log('\n  Ferramentas que so algumas skills usam:');
  const cmd = (c, args = ['--version']) => { const r = spawnSync(c, args, { encoding: 'utf8', timeout: 20000 }); return !r.error && r.status === 0; };
  const lista = [
    ['claude', cmd('claude'), 'o proprio Claude Code', 'npm i -g @anthropic-ai/claude-code'],
    ['git', cmd('git'), 'commit, create-pr', 'apt install git'],
    ['python3', cmd('python3'), 'scraping, video-motion, video-ia', 'apt install python3 python3-pip'],
    ['ffmpeg', cmd('ffmpeg', ['-version']), 'video-motion, video-ia, site-elite-cinema e o estúdio de vídeo', 'apt install ffmpeg'],
    ['playwright (python)', cmd('python3', ['-c', 'import playwright']), 'clonar-site, clonar-design, scraping, video-motion', 'pip install playwright && playwright install --with-deps chromium'],
    ['numpy e scipy', cmd('python3', ['-c', 'import numpy, scipy']), 'som da video-motion e o estúdio de vídeo', 'pip install numpy scipy'],
    ['yt-dlp', cmd('yt-dlp'), 'yt-search, replicar-operador-trade', 'pip install yt-dlp'],
  ];
  for (const [n, tem, usa, como] of lista) tem ? ok(n) : aviso(`${n} nao instalado (${usa}): ${como}`);
}

async function memoria(roda) {
  let env; try { env = ler('.mcp.json').mcpServers['claude-code-memory'].env; } catch (e) { falha(`.mcp.json: ${e.message}`); return; }
  Object.assign(process.env, env);
  const M = path.join(raiz, 'memory'); let db, id;
  const marca = 'verificacaocce' + Date.now();
  try {
    db = require(path.join(M, 'db'));
    const h = await db.healthCheck(); if (!h.connected) throw new Error(h.error);
    ok(`pgvector ${h.pgvector} em ${env.MEMORY_DB_HOST}:${env.MEMORY_DB_PORT}`);
    const store = require(path.join(M, 'memory-store')), busca = require(path.join(M, 'search'));
    ({ id } = await store.createMemory({ memory_type: 'knowledge', title: marca, content: `Teste automatico do instalador ${marca}`, source: 'verificar' }));
    (await busca.searchFullText(marca)).matches.some((m) => m.id === id) ? ok('memoria: gravou e achou por palavra') : falha('memoria: gravou mas nao achou por palavra');
    const ctx = roda('contextual-memory', { prompt: `Teste automatico do instalador ${marca}`, session_id: marca });
    (ctx.stdout || '').includes(marca) ? ok('hook contextual-memory injeta a memoria na conversa') : falha(`hook contextual-memory: ${ctx.stderr || 'nao trouxe a memoria'}`);
    if (env.GEMINI_API_KEY || env.OPENAI_API_KEY) {
      try { (await busca.searchSimilar(`Teste automatico do instalador ${marca}`, { query_source: 'verificar' })).matches.some((m) => m.id === id) ? ok('memoria: busca por significado') : falha('memoria: busca por significado nao achou o teste'); } catch (e) { falha(`busca por significado: ${e.message.replace(/key=[^&\s]+/g, 'key=***')}`); }
    } else aviso('sem chave do Gemini/OpenAI: memoria funciona so com busca por palavra. Ponha GEMINI_API_KEY no .mcp.json');
  } catch (e) { falha(`memoria: ${e.message}`); } finally {
    if (db) { await db.query("DELETE FROM memories WHERE source = 'verificar' AND title = $1", [marca]).catch(() => {}); await db.close().catch(() => {}); }
    fs.rmSync(path.join('/tmp/claude-memory-sessions', `${marca}.json`), { force: true });
  }
  const msgs = [{ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'verificar', version: '1' } } }, { jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', id: 2, method: 'tools/list' }];
  const r = await mcp(path.join(M, 'mcp-memory', 'src', 'index.js'), msgs);
  r > 0 ? ok(`servidor MCP responde com ${r} ferramentas`) : falha('servidor MCP nao respondeu');
}

function mcp(arq, msgs) {
  return new Promise((res) => {
    const p = require('child_process').spawn('node', [arq], { env: process.env, stdio: ['pipe', 'pipe', 'ignore'] }); let s = '';
    const fim = (n) => { clearTimeout(t); p.kill(); res(n); }; const t = setTimeout(() => fim(0), 15000);
    p.on('error', () => fim(0)); p.on('exit', () => fim(0));
    p.stdout.on('data', (d) => { s += d; for (const l of s.split('\n')) { try { const j = JSON.parse(l); if (j.id === 2) return fim(j.result.tools.length); } catch { /* linha incompleta */ } } });
    p.stdin.write(msgs.map((m) => JSON.stringify(m)).join('\n') + '\n');
  });
}

main().catch((e) => falha(e.message)).finally(() => { console.log(falhas ? `\n  ${falhas} falha(s).` : '\n  Tudo certo.'); process.exit(falhas ? 1 : 0); });

#!/usr/bin/env node
'use strict';
// CCE: instala e atualiza (mesmo comando, pode rodar de novo quantas vezes quiser).
//   node install.js [--dir <raiz>] [--yes] [--module full|standard|core] [--dry-run] [--force]
// full (padrao) = skills + hooks + memoria pgvector. standard = sem banco. core = sem banco e sem skills.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { nodeOk, precisaSandbox } = require('./lib/validators');
const { montarConfig } = require('./lib/wizard');
const { planejar, executar, lerJson } = require('./lib/aplicar');
const { garantirPgvector, migrar } = require('./lib/pgvector');

const REPO = __dirname, VERSAO = require('./package.json').version;
const a = process.argv.slice(2), tem = (f) => a.includes(f), valor = (f) => (a.includes(f) ? a[a.indexOf(f) + 1] : null);

async function main() {
  if (tem('--help') || tem('-h')) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(3, 6).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); return; }
  if (!nodeOk()) throw new Error(`precisa de Node 18 ou mais novo (aqui: ${process.version})`);
  const targetDir = path.resolve(valor('--dir') || process.cwd());
  if (targetDir === REPO) throw new Error('voce esta dentro do clone do CCE. Passe --dir <pasta onde instalar>, ex.: --dir "$HOME"');
  const anterior = lerJson(path.join(targetDir, '.claude', '.cce-version'));
  const modulo = valor('--module') || (anterior && anterior.module) || 'full';
  if (!['full', 'standard', 'core'].includes(modulo)) throw new Error(`modulo desconhecido: ${modulo}`);
  console.log(`\nCCE ${VERSAO} | ${anterior ? `atualizando a versao ${anterior.version}` : 'instalacao nova'} | modulo ${modulo}\nraiz: ${targetDir}\n`);

  const config = await montarConfig({ targetDir, module: modulo, yes: tem('--yes') || tem('-y') || Boolean(anterior) });
  const force = tem('--force');
  const seco = tem('--dry-run');
  let plano = planejar(config, REPO, { force });
  const resumo = (p) => {
    console.log(`  criar ${p.criar.length} | trocar ${p.trocar.length} | apagar ${p.apagar.length} | ja iguais ${p.iguais} | mantidos porque voce editou ${p.manter.length}`);
    if (p.manter.length) console.log('  mantidos (use --force para trocar, com backup):\n' + p.manter.map((x) => '    ' + x).join('\n'));
  };
  if (seco) {
    for (const i of plano.criar) console.log('  [novo]   ' + i.rel);
    for (const i of plano.trocar) console.log('  [troca]  ' + i.rel);
    for (const r of plano.apagar) console.log('  [apaga]  ' + r);
    resumo(plano); console.log('\nPrevia: nada foi alterado.'); return;
  }
  fs.mkdirSync(targetDir, { recursive: true });

  if (modulo === 'full') {
    // O .mcp.json so e escrito depois que o banco existe: assim nunca fica com credencial vazia.
    console.log('[1/4] Arquivos');
    const mcp = plano.criar.find((i) => i.rel === '.mcp.json');
    plano.criar = plano.criar.filter((i) => i !== mcp);
    const bk = executar(config, plano); resumo(plano); if (bk) console.log(`  backup: ${bk}`);
    console.log('[2/4] Dependencias da memoria');
    const npm = (dir) => execFileSync('npm', ['ci', '--no-audit', '--no-fund', '--loglevel=error'], { env: { ...process.env, npm_config_update_notifier: 'false' }, cwd: path.join(targetDir, dir), stdio: ['ignore', 'ignore', 'inherit'] });
    npm('memory'); npm('memory/mcp-memory'); console.log('  ok');
    console.log('[3/4] Banco pgvector');
    const banco = await garantirPgvector(config); Object.assign(config, banco); await migrar(targetDir, banco);
    console.log(`  ok: ${banco.origem}, banco ${banco.dbName} em ${banco.dbHost}:${banco.dbPort}`);
    gravarMcp(targetDir, config);
  } else {
    console.log('[1/2] Arquivos');
    const bk = executar(config, plano); resumo(plano); if (bk) console.log(`  backup: ${bk}`);
  }
  let commit = null; try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* sem git */ }
  const agora = new Date().toISOString();
  fs.writeFileSync(path.join(targetDir, '.claude', '.cce-version'), JSON.stringify({ version: VERSAO, commit, module: modulo, installedAt: (anterior && anterior.installedAt) || agora, updatedAt: agora }, null, 2) + '\n');
  ajustarSandbox();

  console.log(modulo === 'full' ? '[4/4] Verificacao' : '[2/2] Verificacao');
  const v = spawnSync(process.execPath, [path.join(REPO, 'scripts', 'verificar.js'), '--dir', targetDir], { stdio: 'inherit' });
  if (v.status !== 0) throw new Error('a instalacao terminou mas a verificacao achou falha (acima).');
  console.log('\nPronto. Feche e abra o Claude Code em ' + targetDir + ' para carregar.');
  if (!anterior) console.log('Depois: complete o CLAUDE.md e memoria/sistema/*.md. No fim de cada sessao use /atualizar-memoria.');
  console.log('Skills de terceiros (opcional): bash ' + path.join(REPO, 'terceiros', 'instalar.sh') + ' ' + path.join(targetDir, '.claude', 'skills') + '\n');
}

// Cria ou completa o .mcp.json preservando os outros servidores MCP e o que ja estiver preenchido.
function gravarMcp(raiz, c) {
  const p = path.join(raiz, '.mcp.json');
  let j = {}; if (fs.existsSync(p)) { try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch { throw new Error(`${p} nao e um JSON valido. Corrija e rode de novo.`); } }
  const antes = JSON.stringify(j);
  j.mcpServers = j.mcpServers || {};
  const s = j.mcpServers['claude-code-memory'] = { command: 'node', args: [path.join(raiz, 'memory', 'mcp-memory', 'src', 'index.js')], ...(j.mcpServers['claude-code-memory'] || {}) };
  const velho = s.env || {}, g = c.geminiKey || velho.GEMINI_API_KEY || '', o = c.openaiKey || velho.OPENAI_API_KEY || '';
  s.env = { ...velho, MEMORY_DB_HOST: c.dbHost, MEMORY_DB_PORT: String(c.dbPort), MEMORY_DB_USER: c.dbUser, MEMORY_DB_PASSWORD: c.dbPassword, MEMORY_DB_NAME: c.dbName, EMBEDDING_PROVIDER: velho.EMBEDDING_PROVIDER && (velho.GEMINI_API_KEY || velho.OPENAI_API_KEY) ? velho.EMBEDDING_PROVIDER : (g || !o ? 'gemini' : 'openai'), GEMINI_API_KEY: g, OPENAI_API_KEY: o };
  if (JSON.stringify(j) !== antes) fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n', { mode: 0o600 });
  fs.chmodSync(p, 0o600);
}

function ajustarSandbox() {
  if (!precisaSandbox()) return;
  const rc = path.join(os.homedir(), '.bashrc'); const txt = fs.existsSync(rc) ? fs.readFileSync(rc, 'utf8') : '';
  if (txt.includes('IS_SANDBOX=1')) return;
  fs.appendFileSync(rc, `${txt && !txt.endsWith('\n') ? '\n' : ''}\n# CCE: permite abrir o Claude Code como root com defaultMode=bypassPermissions\nexport IS_SANDBOX=1\n`);
  console.log('  ~/.bashrc: adicionado IS_SANDBOX=1 (sem isso o Claude Code nao abre como root). Rode: source ~/.bashrc');
}

main().catch((e) => { console.error(`\nERRO: ${e.message}\n`); process.exit(1); });

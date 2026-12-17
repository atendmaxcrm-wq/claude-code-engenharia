'use strict';
// Lista de arquivos que o CCE instala (manifesto) e renderizacao dos .tmpl.
const fs = require('fs');
const path = require('path');

function renderTemplate(texto, vars) {
  return texto.replace(/\{\{(\w+)\}\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}

function walkDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (['node_modules', '.git', '__pycache__'].includes(e.name)) return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walkDir(p) : [p];
  });
}

/**
 * Cada item: { src, rel, tipo }. tipo:
 *   codigo    = do CCE, atualizado a cada versao
 *   usuario   = conteudo do usuario (CLAUDE.md, memoria/, .mcp.json): criado se faltar, NUNCA sobrescrito
 *   settings  = mesclado (so os hooks do CCE sao trocados)
 * Tudo e descoberto pelas pastas: skill, regra ou command novo entra sozinho, sem lista a mao.
 */
function buildManifest(config, repo) {
  const T = path.join(repo, 'templates');
  const full = config.module === 'full', skills = config.module !== 'core';
  const itens = [];
  const pasta = (src, dest, tipo, filtro = () => true) => {
    for (const f of walkDir(src)) {
      const r = path.relative(src, f);
      if (path.basename(f) !== '.gitkeep' && filtro(r)) itens.push({ src: f, rel: path.posix.join(dest, r.split(path.sep).join('/')), tipo });
    }
  };
  pasta(path.join(T, 'hooks'), '.claude/hooks', 'codigo', (r) => full || r !== 'contextual-memory.js');
  for (const d of ['rules', 'commands', 'agents']) pasta(path.join(T, d), `.claude/${d}`, 'codigo');
  pasta(path.join(T, 'memoria'), 'memoria', 'usuario');
  itens.push({ src: path.join(T, full ? 'settings-json.tmpl' : 'settings-json-core.tmpl'), rel: '.claude/settings.json', tipo: 'settings' });
  if (skills) {
    pasta(path.join(T, 'skills'), '.claude/skills', 'codigo');
    itens.push({ src: path.join(T, 'claude-md.tmpl'), rel: 'CLAUDE.md', tipo: 'usuario' });
  }
  if (full) {
    pasta(path.join(repo, 'memory'), 'memory', 'codigo');
    itens.push({ src: path.join(T, 'mcp-json.tmpl'), rel: '.mcp.json', tipo: 'usuario' });
  }
  return itens;
}

function variaveis(config) {
  const json = (s) => JSON.stringify(String(s ?? '')).slice(1, -1); // valor seguro dentro de aspas JSON
  return {
    project_name: config.projectName,
    project_description: config.projectDescription || 'Projeto de software',
    stack_description: config.stackDescription || '(Preencha com sua stack)',
    health_check_command: config.healthCheckCommand || 'curl http://localhost:3000/health',
    log_command: config.logCommand || '(Preencha com o comando de logs)',
    target_dir: json(config.targetDir),
    memory_mcp_path: json(path.join(config.targetDir, 'memory', 'mcp-memory', 'src', 'index.js')),
    db_host: json(config.dbHost || 'localhost'),
    db_port: json(config.dbPort || '5432'),
    db_user: json(config.dbUser || 'postgres'),
    db_password: json(config.dbPassword),
    db_name: json(config.dbName || 'claude_memory'),
    embedding_provider: config.geminiKey || !config.openaiKey ? 'gemini' : 'openai',
    gemini_api_key: json(config.geminiKey),
    openai_api_key: json(config.openaiKey),
  };
}

// Buffer sempre: ler fonte/imagem como utf-8 corrompe o arquivo.
function conteudo(item, vars) {
  const b = fs.readFileSync(item.src);
  return item.src.endsWith('.tmpl') ? Buffer.from(renderTemplate(b.toString('utf8'), vars)) : b;
}

module.exports = { buildManifest, renderTemplate, variaveis, conteudo, walkDir };

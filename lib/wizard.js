'use strict';
const readline = require('readline');
const path = require('path');

async function montarConfig(opts) {
  const e = process.env;
  const c = {
    targetDir: opts.targetDir, projectName: path.basename(opts.targetDir), module: opts.module || 'full',
    projectDescription: e.CCE_DESCRICAO || '', stackDescription: e.CCE_STACK || '', healthCheckCommand: e.CCE_HEALTH_CHECK || '', logCommand: e.CCE_LOG_COMMAND || '',
    dbName: e.CCE_DB_NAME || 'claude_memory', dbPassword: '',
    geminiKey: e.GEMINI_API_KEY || e.CCE_GEMINI_KEY || '', openaiKey: e.OPENAI_API_KEY || e.CCE_OPENAI_KEY || '',
  };
  if (opts.yes || !process.stdin.isTTY) return c;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const q = (t, d) => new Promise((r) => rl.question(`  ${t}${d ? ` [${d}]` : ''}: `, (a) => r(a.trim() || d || '')));
  try {
    c.projectName = await q('Nome do projeto', c.projectName);
    c.projectDescription = await q('Descricao breve', c.projectDescription || 'Projeto de software');
    c.stackDescription = await q('Stack principal (ex: Next.js + PostgreSQL)', c.stackDescription);
    c.healthCheckCommand = await q('Comando de health check', c.healthCheckCommand || 'curl http://localhost:3000/health');
    c.logCommand = await q('Comando de logs', c.logCommand);
    if (c.module === 'full' && !c.geminiKey && !c.openaiKey) c.geminiKey = await q('Chave do Gemini para a busca por significado (Enter = so busca por palavra)', '');
  } finally { rl.close(); }
  return c;
}
module.exports = { montarConfig };

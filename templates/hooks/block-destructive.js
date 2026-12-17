#!/usr/bin/env node
'use strict';
// Hook PreToolUse (Bash): bloqueia comando destrutivo. Exit 0 = permite, exit 2 = bloqueia e devolve o motivo ao Claude.
// Em Node (nao em bash + jq) de proposito: sem jq a versao antiga liberava tudo calada.
const PADROES = [
  [/\brm\s+(-\w+\s+)*-(\w*r\w*f|\w*f\w*r)\w*\b/i, 'rm -rf'],
  [/DROP\s+(TABLE|DATABASE)/i, 'DROP TABLE/DATABASE'],
  [/\bTRUNCATE\b/i, 'TRUNCATE'],
  [/DELETE\s+FROM\s+.*WHERE\s+1/i, 'DELETE sem filtro'],
  [/git\s+reset\s+--hard/i, 'git reset --hard'],
  [/git\s+push\b.*(--force|\s-f(\s|$))/i, 'git push --force'],
  [/git\s+clean\s+-\w*f/i, 'git clean -f'],
  [/git\s+(checkout|restore)\s+\.(\s|$)/i, 'git checkout/restore .'],
  [/git\s+branch\s+-D\s+(main|master)\b/i, 'git branch -D main'],
  [/>\s*\/dev\/sd[a-z]/i, 'escrita direta no disco'],
  [/\bmkfs\./i, 'mkfs'],
  [/\bdd\s+if=\/dev\/zero/i, 'dd if=/dev/zero'],
  [/:\(\)\s*\{\s*:\|:&\s*\};:/, 'fork bomb'],
  [/chmod\s+-R\s+777\s+\//i, 'chmod -R 777 /'],
  [/chown\s+-R\s+\S+\s+\/(\s|$)/i, 'chown -R /'],
];
let entrada = '';
process.stdin.on('data', (c) => { entrada += c; });
process.stdin.on('end', () => {
  let cmd;
  try { cmd = (JSON.parse(entrada).tool_input || {}).command || ''; } catch {
    process.stderr.write('BLOQUEADO: o hook block-destructive nao conseguiu ler o comando.\n'); process.exit(2);
  }
  const achou = PADROES.find(([re]) => re.test(cmd));
  if (achou) {
    process.stderr.write(`BLOQUEADO: comando destrutivo detectado (${achou[1]}). Confirme com o usuario antes de prosseguir.\n`);
    process.exit(2);
  }
  process.exit(0);
});

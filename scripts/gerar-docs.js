#!/usr/bin/env node
'use strict';
// Gera docs/SKILLS.md a partir do frontmatter das skills. Rode depois de criar ou mudar uma skill: node scripts/gerar-docs.js
const fs = require('fs');
const path = require('path');
const T = path.resolve(__dirname, '..', 'templates', 'skills');
const desc = (s) => {
  const fm = fs.readFileSync(path.join(T, s, 'SKILL.md'), 'utf8').split('\n---')[0].split('\n');
  const i = fm.findIndex((l) => l.startsWith('description:')); if (i < 0) return '';
  let t = fm[i].slice(12).trim(); if (/^[>|]-?$/.test(t)) t = fm.slice(i + 1).filter((l) => /^\s+\S/.test(l)).map((l) => l.trim()).join(' ');
  t = t.replace(/^["']|["']$/g, ''); const f = t.match(/^.{20,}?[.](?=\s|$)/); t = f ? f[0] : t;
  return (t.length > 220 ? t.slice(0, 217).replace(/\s+\S*$/, '') + '...' : t).replace(/\|/g, '\\|');
};
const nomes = fs.readdirSync(T).filter((s) => fs.existsSync(path.join(T, s, 'SKILL.md'))).sort();
fs.writeFileSync(path.join(T, '..', '..', 'docs', 'SKILLS.md'), `# Skills do CCE (${nomes.length})\n\nGerado por \`node scripts/gerar-docs.js\`. Não edite à mão.\n\n| Skill | O que faz |\n|---|---|\n${nomes.map((s) => `| \`${s}\` | ${desc(s)} |`).join('\n')}\n`);
console.log(`${nomes.length} skills`);

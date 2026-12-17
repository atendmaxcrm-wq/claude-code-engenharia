#!/usr/bin/env node
'use strict';
// Barra o que nao pode ir para um repo publico: chave, token, e-mail, telefone, IP, caminho fixo e nome de cliente.
//   node scripts/checar-publicacao.js        (roda sozinho antes de cada git push: git config core.hooksPath .githooks)
// Nomes de cliente ficam FORA do repo, um por linha, em ~/.config/cce/nomes-privados.txt (a lista em si ja seria vazamento).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '..');
const REGRAS = [
  ['chave ou token', /AIza[0-9A-Za-z_-]{30,}|\bsk-[A-Za-z0-9_-]{20,}|\bsk_[a-f0-9]{30,}|\bgh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,}|\bEAA[A-Za-z0-9]{40,}|apify_api_\w{20,}|\bxox[abp]-[\w-]{10,}|\bAKIA[0-9A-Z]{16}\b|eyJ[\w-]{15,}\.eyJ[\w-]{15,}/g],
  ['chave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['senha em URL', /\b(?:postgres(?:ql)?|mysql|mongodb|redis|https?):\/\/[^\s:/@<>{}$*]+:(?![*<${x]|senha|password|user)[^\s@<>{}$]+@[\w.-]+/gi],
  ['e-mail', /\b[\w.+-]+@(?!example\.|exemplo\.|seudominio\.|dominio\b|s\.whatsapp|users\.noreply|anthropic\.com)[a-z0-9-]+\.(?:com|net|org|io|dev|br|co|app)(?:\.br)?\b/gi],
  ['telefone', /(?:\+?55 ?)?\(?\b(?!00)[1-9]{2}\)? ?9[0-9]{4}[- ][0-9]{4}\b|\b55[1-9]{2}9?[6-9][0-9]{7}\b/g],
  ['IP publico', /\b(?!(?:0|10|127|169\.254|192\.168|172\.(?:1[6-9]|2\d|3[01])|255|8\.8\.8\.8|1\.1\.1\.1)(?:\.|\b))(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g],
  ['caminho fixo', /\/root\/(?!\.claude|\.cce|\.config\/cce)[\w.<$-]+|\/home\/(?!<)[a-z]\w+/g],
];
// Falsos positivos conhecidos: [arquivo, trecho]
const LIBERADOS = [[/package-lock\.json$/, /.*/], [/./, /Chrome\//]];
const privado = path.join(os.homedir(), '.config', 'cce', 'nomes-privados.txt');
const nomes = fs.existsSync(privado) ? fs.readFileSync(privado, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [];
if (nomes.length) REGRAS.push(['nome privado', new RegExp(`(?<![\\p{L}\\d])(?:${nomes.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\d])`, 'giu')]);

const arquivos = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8' }).split('\0').filter(Boolean);
let achados = 0;
for (const a of arquivos) {
  const p = path.join(REPO, a); if (!fs.existsSync(p)) continue;
  const b = fs.readFileSync(p); if (b.includes(0)) continue;
  b.toString('utf8').split('\n').forEach((linha, i) => {
    for (const [nome, re] of REGRAS) for (const m of linha.matchAll(re)) {
      const perto = linha.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20);
      if (LIBERADOS.some(([f, t]) => f.test(a) && t.test(nome === 'chave ou token' || nome === 'nome privado' ? '' : perto))) continue;
      achados++; console.log(`${a}:${i + 1}  ${nome}: ${nome.startsWith('chave') || nome.startsWith('senha') ? m[0].slice(0, 6) + '...' : m[0]}`);
    }
  });
}
if (!nomes.length) console.log(`aviso: sem lista de nomes de cliente em ${privado}`);
console.log(achados ? `\n${achados} achado(s). Corrija antes de publicar.` : `ok: ${arquivos.length} arquivos, nada sensivel encontrado.`);
process.exit(achados ? 1 : 0);

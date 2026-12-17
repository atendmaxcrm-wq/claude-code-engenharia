'use strict';
// Motor unico de instalar E atualizar. Regras:
//  - conteudo do usuario (CLAUDE.md, memoria/, .mcp.json) so e criado quando falta;
//  - arquivo do CCE que o usuario editou e mantido e listado (--force troca, com backup);
//  - antes de trocar ou apagar qualquer arquivo, backup .tar.gz em .claude/backups/.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { buildManifest, variaveis, conteudo } = require('./templates');

const MANIFESTO = '.claude/.cce-manifest.json';
const HOOKS_CCE = /(block-destructive|contextual-memory|reinject-memory|safari-guard)\.(c?js|sh)/;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const lerJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };

function mesclarSettings(atual, novo) {
  const r = { ...atual, env: { ...novo.env, ...(atual.env || {}) }, hooks: { ...(atual.hooks || {}) } };
  if (!r.permissions) r.permissions = novo.permissions;
  for (const ev of Object.keys(r.hooks)) {
    r.hooks[ev] = (r.hooks[ev] || [])
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !HOOKS_CCE.test(h.command || '')) }))
      .filter((g) => g.hooks.length);
    if (!r.hooks[ev].length) delete r.hooks[ev];
  }
  for (const [ev, grupos] of Object.entries(novo.hooks)) r.hooks[ev] = [...(r.hooks[ev] || []), ...grupos];
  return r;
}

function planejar(config, repo, { force = false } = {}) {
  const raiz = config.targetDir, vars = variaveis(config);
  const antigo = lerJson(path.join(raiz, MANIFESTO)) || {};
  const jaTinhaCCE = fs.existsSync(path.join(raiz, '.claude', '.cce-version'));
  const plano = { criar: [], trocar: [], manter: [], apagar: [], iguais: 0, hashes: {} };
  for (const item of buildManifest(config, repo)) {
    const dest = path.join(raiz, item.rel);
    const existe = fs.existsSync(dest);
    let buf = conteudo(item, vars);
    if (item.tipo === 'usuario') { if (!existe) plano.criar.push({ ...item, buf }); continue; }
    if (item.tipo === 'settings') {
      if (!existe) { plano.criar.push({ ...item, buf }); continue; }
      const txt = fs.readFileSync(dest, 'utf8'); let atual;
      try { atual = JSON.parse(txt); } catch { throw new Error(`${dest} nao e um JSON valido. Corrija e rode de novo (nada foi alterado).`); }
      buf = Buffer.from(JSON.stringify(mesclarSettings(atual, JSON.parse(buf)), null, 2) + '\n');
      if (JSON.stringify(atual) === JSON.stringify(JSON.parse(buf))) plano.iguais++; else plano.trocar.push({ ...item, buf });
      continue;
    }
    const h = sha(buf); plano.hashes[item.rel] = h;
    if (!existe) { plano.criar.push({ ...item, buf }); continue; }
    const atual = sha(fs.readFileSync(dest));
    if (atual === h) { plano.iguais++; continue; }
    const editado = antigo[item.rel] ? antigo[item.rel] !== atual : !jaTinhaCCE;
    if (editado && !force) { plano.manter.push(item.rel); plano.hashes[item.rel] = antigo[item.rel] || 'do-usuario'; } else plano.trocar.push({ ...item, buf });
  }
  // saiu do CCE e o usuario nunca mexeu: apaga (com backup)
  for (const [rel, h] of Object.entries(antigo)) {
    const p = path.join(raiz, rel);
    if (!(rel in plano.hashes) && fs.existsSync(p) && sha(fs.readFileSync(p)) === h) plano.apagar.push(rel);
  }
  return plano;
}

function executar(config, plano) {
  const raiz = config.targetDir; let backup = null;
  const mexidos = [...plano.trocar.map((i) => i.rel), ...plano.apagar];
  if (mexidos.length) {
    const dir = path.join(raiz, '.claude', 'backups');
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    backup = path.join(dir, `cce-antes-${new Date().toISOString().replace(/[:.]/g, '-')}.tar.gz`);
    const lista = backup + '.lista';
    fs.writeFileSync(lista, mexidos.join('\n') + '\n');
    execFileSync('tar', ['-czf', backup, '-C', raiz, '-T', lista]); // falhou = para aqui, sem trocar nada
    fs.unlinkSync(lista); fs.chmodSync(backup, 0o600);
  }
  for (const i of [...plano.criar, ...plano.trocar]) {
    const dest = path.join(raiz, i.rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, i.buf);
    fs.chmodSync(dest, i.rel === '.mcp.json' ? 0o600 : (fs.statSync(i.src).mode & 0o111 ? 0o755 : 0o644));
  }
  for (const rel of plano.apagar) fs.unlinkSync(path.join(raiz, rel));
  fs.writeFileSync(path.join(raiz, MANIFESTO), JSON.stringify(plano.hashes, null, 1) + '\n');
  return backup;
}

module.exports = { planejar, executar, mesclarSettings, lerJson };

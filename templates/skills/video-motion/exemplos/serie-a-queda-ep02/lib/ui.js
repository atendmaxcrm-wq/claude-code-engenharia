// ui.js: tempos da narração, legenda, HUD, ícones e cenas genéricas (mata, painel, close).
const OFF = .5, FR = window.FR;
FR.forEach(f => { f.s += OFF; f.e += OFF; f.p.forEach(w => { w[1] += OFF; w[2] += OFF; }); });
const FIM = FR[FR.length - 1].e, TOTAL = FIM + 5; window.TOTAL = TOTAL;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function F(i, w, n = 1) { const f = FR[i]; if (w === undefined) return f.s; if (typeof w === 'number') return f.p[w][1]; const alvo = norm(w); let k = 0; for (const p of f.p) if (norm(p[0]).startsWith(alvo)) { k++; if (k === n) return p[1]; } throw new Error('palavra não achada: frase ' + i + ' "' + w + '"'); }
const pop = (l, a = 0, dur = .45) => mola(pr(l, a, dur));
// ---------- legenda: 1 a 3 palavras por vez ----------
const CHUNK = [];
FR.forEach(f => { let cur = []; const fecha = () => { if (cur.length) { CHUNK.push({ s: cur[0][1], e: cur[cur.length - 1][2], w: cur }); cur = []; } };
  f.p.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x[0]).join(' '), gap = i < f.p.length - 1 ? f.p[i + 1][1] - w[2] : 9, prox = i < f.p.length - 1 ? f.p[i + 1][0] : ''; if (cur.length >= 3 || txt.length + prox.length > 17 || gap > .16) fecha(); }); fecha(); });
const AMAR = /^(trinta|noventa|cinco|tres|dois|duas|mil|oitocentos|seiscentos|sete|dez|quarenta|vinte|um|uma|primeir|segundo|terceiro|quarto|quinto|doze|semana|igarape|amazonia|breu|cipo|jirau|guariba|jararaca|tocandira|formiga|arraia|jacare|motosserra|castanh|inhambu|farinha|facao|lona|isqueiro|fumaca|garrafa|bolacha|macaco|sena|antonio|para$|colombia|estacione|sente|alimente|oriente|navegue|regra|aviao|resgate|agua|fogueiras|ovos|cacau|rio|rios|sol|parabens|sobreviveu|gente|familia)/;
const VERM = /^(morrer|matar|mata$|sede|fome|molhado|veneno|tiro|dor|perigo|perdid|nao|ninguem|nenhum|nada|bichos|onca|picadas|ferrao|cuidado|silencio|para$|cai$|caiu|medo|escuro|encharcad|sozinho|sem$|pior|parasita)/;
function legenda(t) {
  let c = null; for (let i = 0; i < CHUNK.length; i++) { const k = CHUNK[i], fim = Math.min(i + 1 < CHUNK.length ? CHUNK[i + 1].s - .02 : 1e9, k.e + .6); if (t >= k.s - .05 && t < fim) { c = k; break; } }
  if (!c) return;
  const tam = 76, esp = 22, ps = c.w.map(w => w[0].toUpperCase()); X.save(); X.font = `900 ${tam}px M`;
  const ls = ps.map(p => X.measureText(p).width), tot = ls.reduce((a, b) => a + b, 0) + esp * (ps.length - 1); let k = Math.min(1, 1500 / tot);
  const s = (.86 + .14 * eo(pr(t, c.s - .05, .12))) * k; X.translate(CX, 972); X.scale(s, s); let x = -tot / 2;
  ps.forEach((p, i) => { const n = norm(c.w[i][0]), ativo = t >= c.w[i][1] - .03; const cor = VERM.test(n) ? '#ff4d4d' : AMAR.test(n) ? C.amarelo : '#ffffff';
    X.textAlign = 'left'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 18; X.strokeStyle = '#0a1410'; X.strokeText(p, x, 0); X.fillStyle = ativo ? cor : 'rgba(255,255,255,.55)'; X.fillText(p, x, 0); x += ls[i] + esp; });
  X.restore();
}
// ---------- ícones (tela) ----------
function xis(x, y, r, p = 1, cor = C.verm, lw = 0) { lw = lw || r * .28; X.save(); X.lineCap = 'round'; X.strokeStyle = '#0a1410'; const a = cl(p * 2), b = cl(p * 2 - 1); [[lw + 10, '#0a1410'], [lw, cor]].forEach(([w, c]) => { X.strokeStyle = c; X.lineWidth = w; if (a > 0) { X.beginPath(); X.moveTo(x - r, y - r); X.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); X.stroke(); } if (b > 0) { X.beginPath(); X.moveTo(x + r, y - r); X.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); X.stroke(); } }); X.restore(); }
function okv(x, y, r, p = 1, cor = '#3fd07a') { if (p <= 0) return; X.save(); X.lineCap = 'round'; X.lineJoin = 'round'; const pts = [[x - r, y], [x - r * .3, y + r * .7], [x + r, y - r * .7]], u = cl(p); [[r * .3 + 10, '#0a1410'], [r * .3, cor]].forEach(([w, c]) => { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(...pts[0]); const a = cl(u * 2), b = cl(u * 2 - 1); X.lineTo(lerp(pts[0][0], pts[1][0], a), lerp(pts[0][1], pts[1][1], a)); if (b > 0) X.lineTo(lerp(pts[1][0], pts[2][0], b), lerp(pts[1][1], pts[2][1], b)); X.stroke(); }); X.restore(); }
function caveira(x, y, s = 1, cor = '#f3ecdc') { em(x, y, s, 0, () => { elip(0, -8, 44, 40, cor, C.tinta, 6); ret(-24, 18, 48, 28, 8, cor, C.tinta, 6); elip(-16, -8, 11, 13, C.tinta); elip(16, -8, 11, 13, C.tinta); poli([[0, 6], [-6, 18], [6, 18]], C.tinta); linha([[-10, 26], [-10, 44]], C.tinta, 4); linha([[0, 26], [0, 44]], C.tinta, 4); linha([[10, 26], [10, 44]], C.tinta, 4); }); }
function gota(x, y, s = 1, cor = '#3d9be0') { em(x, y, s, 0, () => { X.fillStyle = cor; X.strokeStyle = C.tinta; X.lineWidth = 6; X.beginPath(); X.moveTo(0, -56); X.bezierCurveTo(40, -6, 44, 44, 0, 48); X.bezierCurveTo(-44, 44, -40, -6, 0, -56); X.fill(); X.stroke(); A(.5); elip(-14, 12, 7, 14, '#fff'); A(1); }); }
function olho(x, y, s = 1, o = {}) { em(x, y, s, 0, () => { X.fillStyle = '#fff'; X.strokeStyle = C.tinta; X.lineWidth = 7; X.beginPath(); X.moveTo(-80, 0); X.quadraticCurveTo(0, -70, 80, 0); X.quadraticCurveTo(0, 70, -80, 0); X.fill(); X.stroke(); circ(o.dx || 0, 0, 30, o.iris || '#3a7a5a', C.tinta, 5); circ(o.dx || 0, 0, 13, '#000'); circ((o.dx || 0) - 10, -10, 6, '#fff'); }); }
function ondas(x, y, t, n = 3, r0 = 40, cor = '#ffffff', a0 = -.6, a1 = .6, lw = 8, passo = 46) { X.save(); X.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = (t * 1.6 + i / n) % 1; X.globalAlpha = (1 - u) * .9; X.strokeStyle = cor; X.lineWidth = lw; X.beginPath(); X.arc(x, y, r0 + (i + u) * passo, a0, a1); X.stroke(); } X.restore(); }
function relogio(x, y, r, ang, cor = '#f3ecdc') { circ(x, y, r, cor, C.tinta, 8); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; linha([[x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8], [x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92]], C.tinta, 5); } linha([[x, y], [x + Math.sin(ang) * r * .7, y - Math.cos(ang) * r * .7]], C.verm, 8); linha([[x, y], [x + Math.sin(ang / 12) * r * .45, y - Math.cos(ang / 12) * r * .45]], C.tinta, 10); circ(x, y, 9, C.tinta); }
function pessoa(x, y, s = 1, cor = '#f3ecdc') { em(x, y, s, 0, () => { circ(0, -74, 22, cor, C.tinta, 6); poli([[-26, -44], [26, -44], [20, 30], [34, 96], [10, 96], [0, 44], [-10, 96], [-34, 96], [-20, 30]], cor, C.tinta, 6); }); }
function seta(x0, y0, x1, y1, cor = '#fff', lw = 12, p = 1) { const x = lerp(x0, x1, cl(p)), y = lerp(y0, y1, cl(p)), a = Math.atan2(y1 - y0, x1 - x0); if (p <= 0) return; linha([[x0, y0], [x, y]], '#0a1410', lw + 10); linha([[x0, y0], [x, y]], cor, lw); em(x, y, 1, a, () => poli([[lw * 2.6, 0], [-lw * .6, -lw * 1.9], [-lw * .6, lw * 1.9]], cor, '#0a1410', 6)); }
function pilula(x, y, txt, p = 1, o = {}) { // etiqueta com ponto; o: cor (fundo), tam, ponto
  if (p <= 0) return; const tam = o.tam || 44, w = largura(txt, tam, 800) + tam * 1.7, hh = tam * 1.75; X.save(); X.translate(x, y); X.scale(mola(cl(p)), mola(cl(p)));
  ret(-w / 2, -hh / 2, w, hh, hh / 2, o.cor || '#ffb21a', '#0a1410', 6); circ(-w / 2 + hh * .5, 0, tam * .22, o.ponto || C.verm, '#0a1410', 4);
  texto(txt, tam * .32, 2, tam, o.txt || '#16110a', { peso: 800 }); X.restore();
}
function selo(x, y, txt, p, o = {}) { if (p <= 0) return; const s = lerp(3, 1, eo(cl(p))), tam = o.tam || 90, w = largura(txt, tam) + 90; X.save(); X.translate(x, y); X.rotate(o.rot === undefined ? -.09 : o.rot); X.scale(s, s); A(cl(p * 2)); ret(-w / 2, -tam * .8, w, tam * 1.6, 14, o.fundo || 'rgba(229,56,59,.12)', o.cor || C.verm, 12); texto(txt, 0, 4, tam, o.cor || C.verm); X.restore(); }
function numerao(txt, x, y, tam, p = 1, cor = C.amarelo) { if (p <= 0) return; X.save(); X.translate(x, y); const s = mola(cl(p)); X.scale(s, s); texto(txt, 0, 0, tam, cor, { contorno: '#0a1410', lw: tam * .14 }); X.restore(); }
function confete(t, t0, n = 120) { const u = t - t0; if (u < 0) return; for (let i = 0; i < n; i++) { const x = h(i) * W, v = 260 + h(i + 2) * 420, y = -60 + u * v - h(i + 5) * 500; if (y > H + 40 || y < -40) continue; X.save(); X.translate(x + Math.sin(u * 3 + i) * 40, y); X.rotate(u * (2 + h(i) * 5)); X.fillStyle = [C.amarelo, C.verm, '#3fd07a', '#3d9be0', '#fff', C.laranja][i % 6]; X.fillRect(-11, -6, 22, 12); X.restore(); } }
// ---------- cenas genéricas ----------
// mata: o.c=[x0,s0,x1,s1], o.d(t,l,d,u) desenho no mundo (atrás da água), o.rio (true/offset), o.f (na frente da água), o.s (tela), hr, seed, chuva, luz:[[wx,wy,r,f]], esc, trem, raio:[tempos]
function mata(t, l, d, o = {}) {
  const u = cl(l / Math.max(d, .01)), c = o.c || [960, 1.2];
  const x = lerp(c[0], c[2] === undefined ? c[0] + 24 : c[2], u), s = lerp(c[1], c[3] === undefined ? c[1] * 1.05 : c[3], u), tr = o.trem ? tremor(t, o.trem, 22, .7) : [0, 0];
  cam(x + tr[0], s, (o.chao || 830) + tr[1]); floresta(t, o);
  mundo(1, () => { if (o.d) o.d(t, l, d, u); if (o.rio) agua(t, G + (o.rio === true ? 80 : o.rio), o.aguaO || {}); if (o.f) o.f(t, l, d, u); });
  if (o.frente !== 0) frente(t, { seed: o.seed, baixo: o.rio ? 0 : 1 });
  const hr = o.hr === undefined ? 12 : o.hr; tinta(hr, o.tinta === undefined ? 1 : o.tinta);
  if (ehNoite(hr) || o.luz) breu(o.esc === undefined ? .4 : o.esc, (o.luz || []).map(([wx, wy, r, f, cor]) => { const [sx, sy] = tela(wx, wy); return [sx, sy, r * K.s, f === undefined ? 1 : f, cor]; }));
  if (o.chuva) chuva(t, o.chuva); if (o.raio) o.raio.forEach(r => raio(t, r));
  if (o.s) o.s(t, l, d, u); vinheta(o.vin === undefined ? .42 : o.vin);
}
function painel(t, l, d, o = {}) { // infográfico: fundo escuro com curvas de nível
  HUDON = false; const c = o.cor || '#0e2a23', c2 = o.cor2 || '#123a30'; X.fillStyle = c; X.fillRect(0, 0, W, H);
  X.save(); X.strokeStyle = c2; X.lineWidth = 5; for (let i = 0; i < 9; i++) { X.beginPath(); for (let x = -40; x <= W + 40; x += 40) { const y = 80 + i * 130 + Math.sin(x * .004 + i * 1.7 + t * .12) * 46 + Math.sin(x * .011 + i) * 14; x === -40 ? X.moveTo(x, y) : X.lineTo(x, y); } X.stroke(); } X.restore();
  const z = 1 + .03 * cl(l / Math.max(d, .01)); X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-CX, -CY);
  if (o.tit) { texto(o.tit, CX, 110, 46, '#8fd0a8', { peso: 800 }); linha([[CX - 240, 152], [CX + 240, 152]], '#2f6a54', 5); }
  if (o.d) o.d(t, l, d, cl(l / Math.max(d, .01))); X.restore(); vinheta(.5);
}
const FUNDO = {
  folhas: t => { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f9a5c'); g.addColorStop(1, '#174e38'); X.fillStyle = g; X.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { A(.16 + h(i) * .14); circ(h(i + 1) * W, h(i + 2) * H, 70 + h(i + 3) * 170, i % 3 ? '#8fdc7a' : '#0f3a2a'); } A(1); },
  chao: t => { X.fillStyle = '#3d2d1f'; X.fillRect(0, 0, W, H); for (let i = 0; i < 230; i++) { const c = ['#6b4a2b', '#8a6a3b', '#4a3a22', '#7a5a24', '#55602c', '#9a7a3e'][i % 6]; elip(h(i) * W, h(i + 7) * H, 46 + h(i + 2) * 40, 18 + h(i + 3) * 14, c, 'rgba(20,14,8,.5)', 3, h(i + 4) * 6); linha([[h(i) * W - 30, h(i + 7) * H], [h(i) * W + 30, h(i + 7) * H]], 'rgba(20,14,8,.25)', 2); } },
  casca: t => { X.fillStyle = C.casca; X.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { const x = h(i) * W, y = h(i + 3) * H; linha([[x, y], [x + (h(i + 5) - .5) * 40, y + 120 + h(i + 6) * 260]], C.casca2, 8 + h(i + 2) * 12); } for (let i = 0; i < 8; i++) { A(.7); elip(h(i + 40) * W, h(i + 50) * H, 80 + h(i) * 80, 50, C.musgo); A(1); } },
  agua: t => { X.fillStyle = '#1f6475'; X.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const y = h(i) * H, x = (h(i + 2) * 2400 + t * 60) % 2400 - 240; A(.35); linha([[x, y], [x + 120 + h(i + 4) * 160, y]], C.aguaCla, 6); A(1); } },
  aguaNoite: t => { X.fillStyle = '#04141c'; X.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { const y = h(i) * H, x = (h(i + 2) * 2400 + t * 40) % 2400 - 240; A(.18); linha([[x, y], [x + 120 + h(i + 4) * 160, y]], '#3f6f8a', 5); A(1); } },
  escuro: t => { const g = X.createRadialGradient(CX, CY, 80, CX, CY, 1100); g.addColorStop(0, '#12362c'); g.addColorStop(1, '#030d0c'); X.fillStyle = g; X.fillRect(0, 0, W, H); },
  fundoRio: t => { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b4f26'); g.addColorStop(.6, '#3a2a14'); g.addColorStop(1, '#241a0e'); X.fillStyle = g; X.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { const u = (t * .12 + h(i)) % 1; A(.25); circ(h(i + 1) * W + Math.sin(t + i) * 20, H - u * H, 3 + h(i + 2) * 5, '#c9a86a'); A(1); } X.fillStyle = '#b89a62'; X.beginPath(); X.moveTo(0, 860); for (let x = 0; x <= W; x += 60) X.lineTo(x, 860 + Math.sin(x * .012) * 16); X.lineTo(W, H); X.lineTo(0, H); X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 5; X.stroke(); },
  ceu: t => { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f8fd0'); g.addColorStop(1, '#bfe6f5'); X.fillStyle = g; X.fillRect(0, 0, W, H); },
};
function close(t, l, d, o = {}) { const u = cl(l / Math.max(d, .01)), z = lerp(o.z0 || 1, o.z1 || 1.06, u); X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-CX, -CY); FUNDO[o.fundo || 'folhas'](t); if (o.d) o.d(t, l, d, u); X.restore(); if (o.esc) breu(o.esc, o.luz || []); if (o.s) o.s(t, l, d, u); vinheta(o.vin === undefined ? .5 : o.vin); }

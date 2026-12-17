// planos.js: cenas especiais (céu, cabine, copa de cima, buraco na copa, corte da floresta, mapa de rios, cartas, fato real) e HUD.
let HUDON = true;
function nuvens(t, vel = 30, y0 = 80, n = 7) { for (let i = 0; i < n; i++) { const x = ((h(i) * 2600 - t * vel * (.6 + h(i + 1))) % 2600 + 2600) % 2600 - 340, y = y0 + h(i + 2) * 380, s = .7 + h(i + 3) * .9; A(.92); em(x, y, s, 0, () => { elip(0, 0, 130, 40, '#fff'); elip(-50, -24, 60, 44, '#fff'); elip(30, -34, 74, 54, '#fff'); elip(90, -8, 60, 34, '#fff'); }); A(1); } }
function horizonteCopa(t, y, vel = 60, esc = 1) { for (let k = 0; k < 3; k++) { const cor = ['#2f8a55', '#237547', '#195c39'][k], yy = y + k * 40 * esc, r = (70 + k * 26) * esc; X.fillStyle = cor; for (let i = -2; i < 26; i++) { const x = ((i * 96 * esc + h(i + k * 9) * 40 - t * vel * (1 + k * .5)) % (2500) + 2500) % 2500 - 280; X.beginPath(); X.arc(x, yy + h(i * 3 + k) * 26, r, 0, TAU); X.fill(); } X.fillRect(0, yy + 30 * esc, W, H); } }
function ceuCena(t, l, d, o = {}) { const u = cl(l / Math.max(d, .01)); FUNDO.ceu(t); nuvens(t, o.vel === undefined ? 40 : o.vel); if (o.hz !== 0) horizonteCopa(t, o.hz || 900, o.vel === undefined ? 70 : o.vel * 1.6); if (o.d) o.d(t, l, d, u); vinheta(.3); }
// cabine: o.alt (número), o.rpm 0..1, o.alerta, o.hz (y do horizonte), o.rol (inclinação), o.helice, o.maos (0..1 puxando)
function cabine(t, l, d, o = {}) {
  const tr = o.trem ? [Math.sin(t * 61) * o.trem, Math.cos(t * 73) * o.trem] : [0, 0];
  X.save(); X.translate(tr[0], tr[1]);
  X.save(); X.translate(CX, 420); X.rotate(o.rol || 0); X.translate(-CX, -420); FUNDO.ceu(t); nuvens(t, 60, 20, 5); horizonteCopa(t, o.hz === undefined ? 560 : o.hz, 240, o.zoomCopa || 1); X.restore();
  if (o.helice) { A(.22); elip(CX, 560, 420, 60, '#333'); A(1); } else { em(CX, 590, 1, .35, () => ret(-360, -16, 720, 32, 14, '#2b2b2b', '#000', 4)); }
  X.fillStyle = '#20262a'; X.strokeStyle = '#0a0d0f'; X.lineWidth = 8;
  poli([[0, 0], [150, 0], [330, 640], [0, 700]], '#20262a', '#0a0d0f', 8); poli([[W, 0], [W - 150, 0], [W - 330, 640], [W, 700]], '#20262a', '#0a0d0f', 8); X.fillRect(0, 0, W, 56);
  X.beginPath(); X.moveTo(0, 690); X.quadraticCurveTo(CX, 560, W, 690); X.lineTo(W, H); X.lineTo(0, H); X.closePath(); X.fillStyle = '#2a3136'; X.fill(); X.stroke();
  const med = (x, y, r, ang, rot, txt) => { circ(x, y, r, '#101416', '#5a646b', 8); for (let i = 0; i < 10; i++) { const a = -2.4 + i * .533; linha([[x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78], [x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92]], '#cfd6da', 4); } linha([[x, y], [x + Math.cos(ang) * r * .75, y + Math.sin(ang) * r * .75]], rot || '#fff', 7); circ(x, y, 9, '#cfd6da'); texto(txt, x, y + r * .5, 20, '#8fa0aa', { peso: 700 }); };
  med(650, 772, 96, -2.4 + (o.rpm === undefined ? 1 : o.rpm) * 3.6 + Math.sin(t * 40) * (o.treme || 0), C.verm, 'RPM');
  const alt = o.alt === undefined ? 1200 : o.alt; med(960, 762, 116, -Math.PI / 2 + alt / 1000 * TAU, '#fff', 'ALT');
  ret(885, 772, 150, 48, 6, '#000', '#5a646b', 3); texto(Math.round(alt) + ' m', 960, 797, 32, alt < 700 ? '#ff4d4d' : '#7dffb0', { peso: 800 });
  med(1270, 772, 96, -1.2, '#ffd23f', 'COMB');
  if (o.alerta) { const on = Math.sin(t * 14) > 0; ret(1420, 700, 250, 64, 10, on ? '#e5383b' : '#4a1516', '#000', 5); texto('MOTOR', 1545, 734, 36, on ? '#fff' : '#8a3a3a', { peso: 900 }); }
  const pux = o.maos || 0; em(960, 1085 - pux * 70, 1 + pux * .08, 0, () => { X.strokeStyle = '#0a0d0f'; X.lineWidth = 46; X.lineCap = 'round'; X.beginPath(); X.arc(0, 0, 150, Math.PI * 1.05, Math.PI * 1.95); X.stroke(); X.strokeStyle = '#3a4248'; X.lineWidth = 34; X.stroke(); ret(-24, -20, 48, 120, 8, '#3a4248', '#0a0d0f', 5); [[-142, -40], [142, -40]].forEach(([hx, hy]) => { linha([[hx, hy], [hx * 1.25, hy + 210]], '#f6f1e4', 36); linha([[hx, hy], [hx * 1.25, hy + 210]], '#141c18', 26); circ(hx, hy, 34, '#141c18', '#f6f1e4', 6); }); });
  X.restore(); vinheta(.5);
}
function copa(t, l, d, o = {}) { const u = cl(l / Math.max(d, .01)); copaCima(t, { z: lerp(o.z0 || 1, o.z1 || (o.z0 || 1), u), dx: (o.dx || 0) + (o.vx || 0) * l, dy: (o.dy || 0) + (o.vy || 0) * l, seed: o.seed }); if (o.hr) tinta(o.hr); if (o.d) o.d(t, l, d, u); if (o.esc) breu(o.esc, o.luz || []); vinheta(.45); }
function aviaoCima(x, y, s, rot, cor = '#f6f1e4') { em(x, y, s, rot, () => { ret(-110, -14, 220, 28, 14, cor, C.tinta, 5); ret(-10, -130, 44, 260, 12, cor, C.tinta, 5); ret(-112, -44, 26, 88, 8, cor, C.tinta, 5); poli([[100, -12], [128, 0], [100, 12]], C.verm, C.tinta, 4); }); }
// olhando para cima por um buraco na copa: o.ceu (cor), o.d (no céu), o.s (por cima)
function buraco(t, l, d, o = {}) {
  const u = cl(l / Math.max(d, .01)); const g = X.createRadialGradient(CX, CY, 40, CX, CY, 700); g.addColorStop(0, o.ceu || '#cfeeff'); g.addColorStop(1, o.ceu2 || '#7fbfe8'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (o.d) o.d(t, l, d, u);
  const R = o.r || 1, bal = Math.sin(t * .9) * 8;
  for (let k = 0; k < 3; k++) for (let i = 0; i < 34; i++) { const Rk = k === 2 ? 1 : R, a = i / 34 * TAU + k * .3, rx = (640 + k * 150 + h(i + k * 7) * 150) * Rk, ry = (400 + k * 130 + h(i + k * 5) * 110) * Rk; circ(CX + Math.cos(a) * rx + bal * (k + 1) * .3, CY + Math.sin(a) * ry, 170 + h(i * 3 + k) * 130, ['#1d6a44', '#16553a', '#0c3a28'][k]); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, x0 = CX + Math.cos(a) * 1300, y0 = CY + Math.sin(a) * 900, x1 = CX + Math.cos(a) * 560 * R, y1 = CY + Math.sin(a) * 340 * R; X.strokeStyle = '#0a2a1e'; X.lineWidth = 70; X.lineCap = 'round'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.lineWidth = 22; X.beginPath(); X.moveTo(x1, y1); X.lineTo(CX + Math.cos(a + .2) * 420 * R, CY + Math.sin(a + .2) * 250 * R); X.stroke(); }
  if (o.s) o.s(t, l, d, u); vinheta(.55);
}
// corte da floresta (diagrama): céu, copa fechada, troncos, chão. o.d por cima.
const YC0 = 270, YC1 = 470, YCH = 890;
function corteF(t, l, d, o = {}) {
  const u = cl(l / Math.max(d, .01)); const g = X.createLinearGradient(0, 0, 0, YC1); g.addColorStop(0, '#5fa8e0'); g.addColorStop(1, '#cdeeff'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.fillStyle = '#0e3327'; X.fillRect(0, YC0 + 60, W, H);
  for (let i = 0; i < 26; i++) { const x = i * 80 + h(i) * 40; X.fillStyle = '#0a271e'; X.fillRect(x, YC1 - 20, 10 + h(i + 2) * 16, YCH - YC1 + 20); }
  if (o.meio) o.meio(t, l, d, u);
  for (let k = 0; k < 3; k++) for (let i = -1; i < 22; i++) { const x = i * 96 + h(i + k * 4) * 50 + k * 30, y = YC0 + 40 + k * 60 + h(i * 2 + k) * 30; circ(x, y, 86 + h(i + k) * 30, ['#2f8f55', '#247849', '#1a603b'][k], k === 0 ? C.tinta : null, 5); }
  X.fillStyle = C.solo; X.fillRect(0, YCH, W, H - YCH); linha([[0, YCH], [W, YCH]], C.tinta, 6);
  if (o.d) o.d(t, l, d, u); vinheta(.4);
}
// mapa de rios: o.casas (0..1), o.fluxo, o.voce, o.d
const RIO_P = [[-40, 760], [300, 700], [620, 740], [940, 650], [1280, 690], [1600, 600], [1960, 560]];
const AFL = [[[180, 160], [260, 380], [240, 560], [300, 700]], [[560, 140], [600, 330], [700, 520], [620, 740]], [[900, 120], [860, 300], [980, 470], [940, 650]], [[1220, 180], [1300, 380], [1240, 540], [1280, 690]], [[1560, 150], [1500, 330], [1640, 470], [1600, 600]], [[420, 280], [520, 380], [600, 330]], [[1080, 250], [1000, 360], [980, 470]], [[1400, 990], [1340, 860], [1280, 690]], [[700, 1010], [660, 880], [620, 740]]];
function mapaRios(t, l, d, o = {}) {
  X.fillStyle = '#12382c'; X.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { A(.5); circ(h(i) * W, h(i + 3) * H, 30 + h(i + 5) * 40, i % 2 ? '#174634' : '#0f3026'); } A(1);
  const tra = (pts, w, cor) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.strokeStyle = cor; X.lineWidth = w; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); };
  AFL.forEach((a, i) => { tra(a, 22, '#0a1f18'); tra(a, 13, '#4fb3c8'); }); tra(RIO_P, 78, '#0a1f18'); tra(RIO_P, 62, '#4fb3c8'); tra(RIO_P, 20, '#8fdcea');
  if (o.fluxo) { const pontos = (pts, n, vel, r) => { for (let k = 0; k < n; k++) { const u = (t * vel + k / n) % 1, f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), p = f - i; circ(lerp(pts[i][0], pts[i + 1][0], p), lerp(pts[i][1], pts[i + 1][1], p), r, '#ffffff'); } }; AFL.forEach(a => pontos(a, 5, .35, 7)); pontos(RIO_P, 12, .2, 11); }
  if (o.casas) [[360, 640], [700, 800], [1010, 590], [1330, 750], [1660, 530], [1840, 640]].forEach(([x, y], i) => { const p = pop(l, (o.casasT || 0) + i * .22); if (p > 0) em(x, y, p * .8, 0, () => { poli([[-34, 0], [-34, -40], [0, -72], [34, -40], [34, 0]], '#f3d9a0', C.tinta, 6); poli([[-46, -38], [0, -84], [46, -38]], '#c9603a', C.tinta, 6); }); });
  if (o.voce) { const [x, y] = o.voce; A(.5 + .5 * Math.sin(t * 6)); circ(x, y, 34, 'rgba(229,56,59,.4)'); A(1); circ(x, y, 16, C.verm, '#fff', 5); }
  if (o.d) o.d(t, l, d, cl(l / Math.max(d, .01))); vinheta(.45);
}
function barraDias(n, y = 760, w = 1200) { const x0 = CX - w / 2, pw = w / 30; for (let i = 0; i < 30; i++) ret(x0 + i * pw + 4, y, pw - 8, 34, 6, i < n ? (i === n - 1 ? C.amarelo : '#d8ead9') : 'rgba(255,255,255,.14)', i === 29 ? C.verm : null, 4); texto('30', x0 + w + 46, y + 18, 34, C.verm, { peso: 800 }); }
function cartaDia(t, l, d, txt, n, noite) {
  HUDON = false; painel(t, l, d, noite ? { cor: '#0a1426', cor2: '#101f3a' } : { cor: '#0a211b', cor2: '#0f3027' });
  if (noite) { circ(1500, 250, 90, '#f3ecdc'); circ(1540, 226, 84, '#0a1426'); for (let i = 0; i < 40; i++) { A(.3 + .7 * Math.abs(Math.sin(t * 2 + i))); circ(h(i) * W, h(i + 9) * 520, 3, '#fff'); } A(1); }
  numerao(txt, CX, 470, 300, pop(l, 0, .5), noite ? '#cfe0ff' : C.amarelo); const p = pr(l, .25, .5); if (p > 0) { A(p); barraDias(n); A(1); }
}
const JEITOS = ['SEDE', 'MOLHADO', 'BICHOS', 'FOME', 'A CABEÇA'];
function cartaJeito(t, l, d, n) {
  HUDON = false; painel(t, l, d, { cor: '#240c0e', cor2: '#34141a' });
  numerao(n + 'º', 560, 430, 380, pop(l, 0, .5), C.verm); texto('JEITO DE MORRER', 560, 690, 54, '#f3ecdc', { peso: 800 });
  const p = pop(l, .3, .5); if (p > 0) { em(1300, 380, p, 0, () => caveira(0, 0, 2.2)); numerao(JEITOS[n - 1], 1300, 640, 130, p, '#fff'); }
  for (let i = 0; i < 5; i++) { const on = i < n; circ(1060 + i * 120, 860, 40, on ? C.verm : 'rgba(255,255,255,.1)', '#0a1410', 6); texto(String(i + 1), 1060 + i * 120, 863, 40, on ? '#fff' : 'rgba(255,255,255,.4)'); }
}
// fato real: papel de jornal. o.tit, o.sub, o.d (centro do papel = 0,0; área útil ±760 x ±300), o.entra
function fato(t, l, d, o = {}) {
  HUDON = false; X.fillStyle = '#1a1814'; X.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { A(.05); linha([[0, i * 28], [W, i * 28 + 30]], '#fff', 2); } A(1);
  const e = o.entra ? eo(pr(l, 0, .4)) : 1; X.save(); X.translate(CX, CY + 20 + (1 - e) * 900); X.rotate(-.025 + (1 - e) * .2); const z = 1 + .025 * cl(l / Math.max(d, .01)); X.scale(z, z);
  ret(-830 + 14, -440 + 18, 1660, 880, 8, 'rgba(0,0,0,.5)'); ret(-830, -440, 1660, 880, 8, '#efe6d0', '#0a1410', 6);
  ret(-790, -404, 300, 62, 6, C.verm); texto('FATO REAL', -640, -371, 40, '#fff'); texto(o.sub || '', 770, -372, 34, '#6b5f4a', { peso: 700, alinha: 'right' });
  linha([[-790, -322], [790, -322]], '#1a1814', 6); if (o.tit) texto(o.tit, 0, -262, 64, '#1a1814', { max: 1560 }); linha([[-790, -206], [790, -206]], '#1a1814', 3);
  X.translate(0, 60); if (o.d) o.d(t, l, d, cl(l / Math.max(d, .01))); X.restore(); vinheta(.5);
}
function piscar(p) { if (p <= 0) return; X.fillStyle = '#000'; X.fillRect(0, 0, W, H / 2 * p + 2); X.fillRect(0, H - H / 2 * p - 2, W, H / 2 * p + 4); }
function balao(x, y, w, hh, p, fn, cauda = [-1, 1]) { if (p <= 0) return; X.save(); X.translate(x, y); const s = mola(cl(p)); X.scale(s, s); circ(cauda[0] * (w * .42), cauda[1] * (hh * .62), 20, '#fff', C.tinta, 6); circ(cauda[0] * (w * .56), cauda[1] * (hh * .82), 11, '#fff', C.tinta, 5); ret(-w / 2, -hh / 2, w, hh, hh * .42, '#fff', C.tinta, 7); X.save(); X.beginPath(); X.roundRect(-w / 2 + 6, -hh / 2 + 6, w - 12, hh - 12, hh * .4); X.clip(); fn(); X.restore(); X.restore(); }
function palafita(t, x, y, s = 1, luz = 1) { em(x, y, s, 0, () => { [-120, -40, 40, 120].forEach(dx => ret(dx - 8, -110, 16, 120, 3, '#4a3520', C.tinta, 4)); ret(-170, -130, 340, 26, 4, '#6b4a2b', C.tinta, 5); ret(-140, -280, 280, 152, 4, '#8a6a3b', C.tinta, 6); poli([[-190, -272], [0, -400], [190, -272]], '#b89a52', C.tinta, 6); ret(-40, -240, 80, 80, 4, luz ? '#ffd27a' : '#2a2018', C.tinta, 5); if (luz) { A(.35 + .1 * Math.sin(t * 9)); circ(0, -200, 150, '#ffb84a'); A(1); chama(0, -176, .5, t); } linha([[80, -130], [130, 0]], '#4a3520', 8); linha([[110, -130], [160, 0]], '#4a3520', 8); }); }
function acampamento(t, x, y, s = 1, p = [1, 1, 1]) { em(x, y, s, 0, () => { if (p[0] > 0) em(-60, 0, p[0], 0, () => lonaAbrigo(0, 0, .9, { cor: '#2f7fd0', jirau: false })); if (p[1] > 0) em(-60, 0, p[1], 0, () => { ret(-232, -230, 18, 236, 4, '#5b4631', C.tinta, 5); ret(110, -230, 18, 236, 4, '#5b4631', C.tinta, 5); X.fillStyle = '#e9dcb4'; X.strokeStyle = C.tinta; X.lineWidth = 5; X.beginPath(); X.moveTo(-222, -200); X.quadraticCurveTo(-50, -40, 118, -200); X.quadraticCurveTo(-50, -110, -222, -200); X.fill(); X.stroke(); }); if (p[2] > 0) em(330, 0, p[2], 0, () => { [[0, -24], [56, -24], [28, -70], [-50, -22], [90, -20]].forEach(([dx, dy]) => em(dx, dy, .42, 0, () => ITEM.castanha())); }); }); }
// inventário: itens no chão de folhas, o n-ésimo estourando com etiqueta
const INV = [['garrafa', "GARRAFA D'ÁGUA", .95], ['isqueiro', 'ISQUEIRO', 1], ['facao', 'FACÃO', .8], ['lona', 'LONA', 1.05], ['bolacha', '2 BOLACHAS', .8], ['farinha', 'FARINHA', .95]];
function inventario(t, l, d, n) {
  HUDON = false; const pos = i => [420 + (i % 3) * 540, 330 + Math.floor(i / 3) * 360], [fx, fy] = pos(n), z = lerp(1.35, 1.12, eo(pr(l, 0, .9)));
  X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-lerp(fx, CX, .55), -lerp(fy, CY, .55)); FUNDO.chao(t);
  for (let i = 0; i <= n; i++) { const [x, y] = pos(i), p = i === n ? pop(l, 0, .5) : 1; A(.3); elip(x + 10, y + 96, 150, 30, '#000'); A(1); em(x, y, INV[i][2] * p, i === n ? (1 - p) * .5 : 0, () => { if (INV[i][0] === 'bolacha') { em(-20, -34, 1, -.12, ITEM.bolacha); em(20, 34, 1, .08, ITEM.bolacha); } else ITEM[INV[i][0]](t, { aceso: 0 }); }); if (i === n) pilula(x, y + 170, INV[i][1], pr(l, .15, .35), { tam: 40 }); else { A(.9); texto(INV[i][1], x, y + 160, 26, '#f3ecdc', { peso: 800, contorno: '#0a1410', lw: 8 }); A(1); } }
  X.restore(); vinheta(.5);
}
// ---------- HUD ----------
const HUD = { dias: [], agua: [], comida: [], forca: [], jeitos: [], ini: 0, fim: 1e9 };
function hud(t) {
  if (!HUDON || t < HUD.ini || t > HUD.fim) return; let dia = null, td = 0; for (const [a, txt] of HUD.dias) if (t >= a) { dia = txt; td = a; } if (!dia) return;
  const a = pr(t, HUD.ini, .5); X.save(); A(a);
  const pp = 1 + .18 * Math.exp(-Math.pow((t - td - .2) * 5, 2)); em(150, 78, pp, 0, () => { ret(-112, -40, 224, 80, 16, 'rgba(8,18,14,.86)', C.amarelo, 5); texto(dia, 0, 3, 46, C.amarelo); });
  [['ÁGUA', HUD.agua, '#3d9be0'], ['COMIDA', HUD.comida, '#ff9a2a'], ['FORÇA', HUD.forca, '#3fd07a']].forEach(([nome, K2, cor], i) => { const v = cl(keys(K2, t)), x = 296 + i * 214; ret(x, 46, 196, 64, 14, 'rgba(8,18,14,.86)', 'rgba(255,255,255,.25)', 3); texto(nome, x + 14, 64, 20, '#dfe9e2', { peso: 800, alinha: 'left' }); const baixo = v < .22, pis = baixo ? .55 + .45 * Math.sin(t * 10) : 1; ret(x + 14, 78, 168, 18, 6, 'rgba(255,255,255,.14)'); A(a * pis); ret(x + 14, 78, Math.max(4, 168 * v), 18, 6, baixo ? C.verm : cor); A(a); });
  let n = 0, tj = 0; HUD.jeitos.forEach(tt => { if (t >= tt) { n++; tj = tt; } });
  if (t >= HUD.jeitosIni) for (let i = 0; i < 5; i++) { const on = i < n, x = 1500 + i * 82, pj = on && i === n - 1 ? 1 + .4 * Math.exp(-Math.pow((t - tj - .25) * 4, 2)) : 1; em(x, 78, pj * pop(t - HUD.jeitosIni, i * .08, .4), 0, () => { circ(0, 0, 32, on ? C.verm : 'rgba(8,18,14,.86)', on ? '#fff' : 'rgba(255,255,255,.3)', 4); if (on) em(0, 2, .42, 0, () => caveira(0, 0, 1)); else texto(String(i + 1), 0, 3, 32, 'rgba(255,255,255,.5)'); }); }
  if (n > 0 && t < tj + 4) { A(a * pr(t, tj + .2, .3) * (1 - pr(t, tj + 3.5, .5))); texto(n + '/5 ' + JEITOS[n - 1], 1664, 142, 30, '#fff', { peso: 800, contorno: '#0a1410', lw: 9 }); }
  X.restore();
}

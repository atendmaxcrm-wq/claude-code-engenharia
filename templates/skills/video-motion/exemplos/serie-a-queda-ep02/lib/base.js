// base.js: utilitários, câmera, cores, céu/luz, chuva. Tela 1920x1080; mundo com chão em y=G.
const W = 1920, H = 1080, CX = 960, CY = 540, G = 800;
const CV = document.getElementById('c'); let X = CV.getContext('2d');
const mk = (w = W, hh = H) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
const BUF = mk(), BUF2 = mk();
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const pr = (t, a, d) => cl((t - a) / d);
const io = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const eo = p => 1 - Math.pow(1 - p, 3);
const mola = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-7 * p) * Math.cos(9 * p);
const h = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;
function keys(Kf, t) { if (t <= Kf[0][0]) return Kf[0][1]; for (let i = 1; i < Kf.length; i++) if (t < Kf[i][0]) { const a = Kf[i - 1], b = Kf[i]; return lerp(a[1], b[1], io((t - a[0]) / (b[0] - a[0]))); } return Kf[Kf.length - 1][1]; }
function hexRgb(c) { return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); }
function mixc(a, b, p) { const A = hexRgb(a), B = hexRgb(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], cl(p)))).join(',') + ')'; }
const C = { tinta: '#16211c', amarelo: '#ffd23f', verm: '#e5383b', laranja: '#ff7a1a', branco: '#f6f1e4', agua: '#2f7f8f', aguaCla: '#7fd0d8', cha: '#5a4424',
  solo: '#3a2c1f', solo2: '#2a2018', folha: '#2f8f4e', folha2: '#3fae5a', folha3: '#7ccf5a', folhaEsc: '#17503a', musgo: '#4f7f3a', casca: '#5b4631', casca2: '#3f2f21', pele: '#c98d5e' };
// ---------- câmera ----------
let K = { x: 960, y: 540, s: 1 };
function cam(x, s = 1, chao = 830) { K = { x, s, y: G - (chao - CY) / s }; }
function mundo(p, fn) { // desenha em coordenadas de mundo; p = paralaxe (1 = plano do personagem)
  const s = 1 + (K.s - 1) * (p > 1 ? p : .35 + .65 * p), x = 960 + (K.x - 960) * p, y = 540 + (K.y - 540) * (p > 1 ? 1 : .5 + .5 * p);
  X.save(); X.translate(CX, CY); X.scale(s, s); X.translate(-x, -y); fn(); X.restore();
}
const tela = (wx, wy) => [(wx - K.x) * K.s + CX, (wy - K.y) * K.s + CY];
// ---------- primitivas ----------
function poli(pts, fill, stroke, lw) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw || 5; X.lineJoin = 'round'; X.stroke(); } }
function linha(pts, cor, lw) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.strokeStyle = cor; X.lineWidth = lw; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); }
function circ(x, y, r, fill, stroke, lw) { X.beginPath(); X.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw || 5; X.stroke(); } }
function elip(x, y, rx, ry, fill, stroke, lw, rot = 0) { X.beginPath(); X.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw || 5; X.stroke(); } }
function ret(x, y, w, hh, r, fill, stroke, lw) { X.beginPath(); X.roundRect(x, y, w, hh, r || 0); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw || 5; X.stroke(); } }
function curva(p0, c1, c2, p1, cor, lw) { X.beginPath(); X.moveTo(...p0); X.bezierCurveTo(...c1, ...c2, ...p1); X.strokeStyle = cor; X.lineWidth = lw; X.lineCap = 'round'; X.stroke(); }
const A = v => { X.globalAlpha = cl(v); };
function em(x, y, s, rot, fn) { X.save(); X.translate(x, y); if (rot) X.rotate(rot); X.scale(s, s); fn(); X.restore(); }
function texto(s, x, y, tam, cor, o = {}) { // o: peso, alinha, contorno, lw, max
  X.save(); X.font = `${o.peso || 900} ${tam}px M`; X.textAlign = o.alinha || 'center'; X.textBaseline = o.base || 'middle';
  if (o.max) { const wd = X.measureText(s).width; if (wd > o.max) { X.translate(x, y); const k = o.max / wd; X.scale(k, k); x = 0; y = 0; } }
  if (o.contorno) { X.lineJoin = 'round'; X.lineWidth = o.lw || tam * .22; X.strokeStyle = o.contorno; X.strokeText(s, x, y); }
  X.fillStyle = cor; X.fillText(s, x, y); X.restore();
}
const largura = (s, tam, peso = 900) => { X.save(); X.font = `${peso} ${tam}px M`; const w = X.measureText(s).width; X.restore(); return w; };
// ---------- hora do dia (dentro da mata) ----------
// hr: 6..18 dia, 18..19.5 fim de tarde, 20..29 noite (use 22 para noite)
const HORA = [[0, '#16414a', '#1a4a46', '#5f7cb0'], [5, '#19464e', '#1e524c', '#6a88bc'], [6.2, '#e9c9a0', '#3c7a5a', '#ffd7b0'], [8, '#d9efb4', '#2f7d57', '#ffffff'], [12, '#e6f7c0', '#2c8259', '#ffffff'], [16, '#e8e2a6', '#2f7a50', '#fff3d6'], [17.6, '#f1b77a', '#2c5f48', '#ffc79a'], [18.6, '#7a5a7a', '#16383a', '#8f86b8'], [19.6, '#19464e', '#1a4a46', '#6480b4'], [24, '#16414a', '#1a4a46', '#5f7cb0']];
function horaCor(hr, k) { hr = ((hr % 24) + 24) % 24; for (let i = 1; i < HORA.length; i++) if (hr <= HORA[i][0]) return mixc(HORA[i - 1][k], HORA[i][k], (hr - HORA[i - 1][0]) / (HORA[i][0] - HORA[i - 1][0])); return HORA[0][k]; }
const ehNoite = hr => { hr = ((hr % 24) + 24) % 24; return hr < 5.6 || hr > 19; };
function tinta(hr, forca = 1) { const c = horaCor(hr, 3); if (c === 'rgb(255,255,255)') return; X.save(); X.globalCompositeOperation = 'multiply'; A(forca); X.fillStyle = c; X.fillRect(0, 0, W, H); X.restore(); }
// escuridão com focos de luz: luzes = [[xTela, yTela, raio, forca(0..1), cor]]
function breu(esc, luzes = []) {
  const b = BUF.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.fillStyle = `rgba(3,9,16,${esc})`; b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = 'destination-out';
  luzes.forEach(([x, y, r, f = 1]) => { const g = b.createRadialGradient(x, y, r * .08, x, y, r); g.addColorStop(0, `rgba(0,0,0,${f})`); g.addColorStop(.55, `rgba(0,0,0,${f * .55})`); g.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); });
  X.drawImage(BUF, 0, 0);
  X.save(); X.globalCompositeOperation = 'lighter'; luzes.forEach(([x, y, r, f = 1, cor = '255,150,60']) => { const g = X.createRadialGradient(x, y, 0, x, y, r * .8); g.addColorStop(0, `rgba(${cor},${.22 * f})`); g.addColorStop(1, `rgba(${cor},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); }); X.restore();
}
function chuva(t, f = 1, vento = .25) { // riscos na tela
  X.save(); X.lineCap = 'round';
  for (let i = 0; i < 150 * f; i++) { const v = 1500 + h(i) * 900, x = (h(i + 9) * 2300 - 200 + (t * v * vento) % 2300 + 2300) % 2300 - 190, y = (h(i + 3) * 1300 + t * v) % 1300 - 110, L = 40 + h(i + 5) * 60; X.strokeStyle = `rgba(200,230,255,${.18 + h(i + 7) * .3})`; X.lineWidth = 2 + h(i + 2) * 2.5; X.beginPath(); X.moveTo(x, y); X.lineTo(x + L * vento, y + L); X.stroke(); }
  X.restore();
}
function raio(t, t0) { const d = t - t0; if (d < 0 || d > .5) return; const a = d < .08 ? 1 : d < .16 ? .2 : d < .22 ? .8 : (1 - (d - .22) / .28) * .5; X.save(); A(a * .75); X.fillStyle = '#dfeeff'; X.fillRect(0, 0, W, H); X.restore(); }
function vinheta(f = .5) { const g = X.createRadialGradient(CX, CY, 500, CX, CY, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,10,8,${f})`); X.fillStyle = g; X.fillRect(0, 0, W, H); }
function tremor(t, t0, f = 18, d = .6) { const u = t - t0; if (u < 0 || u > d) return [0, 0]; const k = (1 - u / d) * f; return [Math.sin(u * 70) * k, Math.cos(u * 83) * k]; }

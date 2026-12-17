// mundo.js: floresta em camadas (paralaxe), água, objetos e bichos. Tudo em coordenadas de mundo (use dentro de mundo(p, fn)) salvo indicação.
function faixa(p) { const s = 1 + (K.s - 1) * (p > 1 ? p : .35 + .65 * p), x = 960 + (K.x - 960) * p; return [x - 1060 / s, x + 1060 / s]; }
function grade(p, passo, seed, fn) { const [a, b] = faixa(p); for (let i = Math.floor(a / passo) - 1; i <= Math.ceil(b / passo) + 1; i++) fn(i * passo + (h(i * 7.3 + seed) - .5) * passo * .7, i * 13.7 + seed, i); }
// fundo + troncos distantes + médios + chão + troncos próximos. o: seed, hr, raios(0..1), tr:[[x,w,seed]] troncos próximos (false = nenhum), dens
function floresta(t, o = {}) {
  const hr = o.hr === undefined ? 12 : o.hr, seed = o.seed || 1, noite = ehNoite(hr);
  const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, horaCor(hr, 1)); g.addColorStop(.75, horaCor(hr, 2)); g.addColorStop(1, mixc('#0c2a22', '#06161a', noite ? 1 : 0)); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (!noite) for (let i = 0; i < 7; i++) { A(.16); elip(h(i + seed) * W, 60 + h(i * 3 + seed) * 220, 260 + h(i * 5) * 200, 120 + h(i * 2) * 90, '#ffffff'); } A(1);
  const cTop = horaCor(hr, 1), cBot = horaCor(hr, 2);
  mundo(.18, () => { // troncos distantes, claros
    grade(.18, 70, seed, (x, s) => { const w = 9 + h(s) * 20; X.fillStyle = mixc(cTop, cBot, .5 + h(s + 1) * .25); X.fillRect(x, -900, w, 1640 + h(s + 2) * 40); });
    grade(.18, 210, seed + 5, (x, s) => { A(.5); elip(x, 150 + h(s) * 120, 190, 110, mixc(cTop, cBot, .62)); A(1); });
  });
  mundo(.45, () => { // troncos médios com cipós
    grade(.45, 200, seed + 11, (x, s) => {
      const w = 34 + h(s) * 44, cor = mixc(cBot, '#0f3a2c', .35 + h(s + 1) * .3), by = G - 30;
      X.fillStyle = cor; X.fillRect(x - w / 2, -900, w, 900 + by); poli([[x - w / 2, by - 150], [x - w * 1.5, by], [x + w * 1.5, by], [x + w / 2, by - 150]], cor);
      A(.25); X.fillStyle = cTop; X.fillRect(x + w * .2, -900, w * .16, 900 + by - 150); A(1);
      if (h(s + 3) > .35) { const x2 = x + 120 + h(s + 4) * 120, dy = 250 + h(s + 5) * 300; curva([x, -200], [x + 20, dy], [x2 - 20, dy + 80], [x2, -260], mixc(cBot, '#2f7a52', .45), 5 + h(s) * 4); }
      A(.9); elip(x + (h(s + 6) - .5) * 120, by + 6, 150, 46, mixc(cBot, '#0d3226', .55)); A(1);
    });
  });
  if (!noite && o.raios !== 0) { X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 250 + i * 390 + h(i + seed) * 160 - (K.x - 960) * .3, a = (.05 + h(i + seed * 2) * .06) * (o.raios || 1) * (.8 + .2 * Math.sin(t * .7 + i)); const gr = X.createLinearGradient(x, 0, x - 380, 900); gr.addColorStop(0, `rgba(255,244,190,${a})`); gr.addColorStop(1, 'rgba(255,244,190,0)'); X.fillStyle = gr; X.beginPath(); X.moveTo(x, -20); X.lineTo(x + 150 + h(i) * 90, -20); X.lineTo(x - 250, 920); X.lineTo(x - 470, 920); X.closePath(); X.fill(); } X.restore(); }
  mundo(1, () => {
    const [a, b] = faixa(1); const cs = o.chaoCor || C.solo;
    X.fillStyle = cs; X.beginPath(); X.moveTo(a - 50, G); for (let x = a - 50; x <= b + 50; x += 50) X.lineTo(x, G + Math.sin(x * .013 + seed) * 6); X.lineTo(b + 50, G + 700); X.lineTo(a - 50, G + 700); X.closePath(); X.fill();
    X.fillStyle = C.solo2; X.fillRect(a - 50, G + 120, b - a + 100, 600);
    grade(1, 46, seed + 31, (x, s) => { const cs2 = ['#6b4a2b', '#8a6a3b', '#4a3a22', '#7a5a24', '#55602c'][Math.floor(h(s) * 5)]; elip(x, G + 12 + h(s + 1) * 100, 15 + h(s + 2) * 12, 6 + h(s + 3) * 4, cs2, null, 0, h(s + 4) * 3); });
    if (o.tr !== false) (o.tr || autoTroncos(seed)).forEach(([x, w, s2]) => tronco(x, w, s2));
    grade(1, 330, seed + 57, (x, s) => { if (h(s) > .45) samambaia(x, G + 4, .8 + h(s + 1) * .6, s); });
  });
}
function autoTroncos(seed) { const r = []; grade(1, 640, seed + 71, (x, s) => r.push([x, 90 + h(s) * 70, s])); return r; }
function tronco(x, w, seed = 1, o = {}) { // tronco próximo com sapopemas (raízes em tábua), casca e musgo
  const by = G + 8, c1 = o.cor || C.casca, c2 = C.casca2;
  poli([[x - w * .5, -1000], [x - w * .5, by - 230], [x - w * 1.35, by], [x + w * 1.4, by], [x + w * .5, by - 250], [x + w * .5, -1000]], c1, C.tinta, 6);
  poli([[x - w * .1, by - 210], [x - w * .55, by], [x + w * .3, by]], c2, C.tinta, 5);
  for (let i = 0; i < 9; i++) { const yy = -300 + i * 120 + h(seed + i) * 60, xx = x - w * .35 + h(seed + i * 2) * w * .7; linha([[xx, yy], [xx + (h(seed + i * 3) - .5) * 14, yy + 50 + h(seed + i * 4) * 50]], c2, 5); }
  A(.85); elip(x - w * .28, by - 320 - h(seed) * 160, w * .2, 60, C.musgo); A(1);
  if (h(seed + 9) > .4) curva([x - w * .5, -300], [x + w * 1.1, -40], [x - w * 1.2, 250], [x + w * .5, 470], C.folhaEsc, 12);
}
function samambaia(x, y, s, seed = 1, cor) { em(x, y, s, 0, () => { for (let i = 0; i < 7; i++) { const a = -1.25 + i * .42 + (h(seed + i) - .5) * .2, L = 95 + h(seed + i * 2) * 50; X.save(); X.rotate(a); X.fillStyle = cor || (i % 2 ? C.folha : C.folha2); X.strokeStyle = C.tinta; X.lineWidth = 4; X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(22, -L * .55, 0, -L); X.quadraticCurveTo(-22, -L * .55, 0, 0); X.fill(); X.stroke(); X.restore(); } }); }
function folhao(x, y, s, rot = 0, cor = C.folha2) { em(x, y, s, rot, () => { X.fillStyle = cor; X.strokeStyle = C.tinta; X.lineWidth = 5; X.beginPath(); X.moveTo(0, 0); X.bezierCurveTo(70, -60, 80, -190, 0, -260); X.bezierCurveTo(-80, -190, -70, -60, 0, 0); X.fill(); X.stroke(); linha([[0, 0], [0, -240]], C.folhaEsc, 5); for (let i = 1; i < 6; i++) { linha([[0, -i * 40], [38, -i * 40 - 26]], C.folhaEsc, 3); linha([[0, -i * 40], [-38, -i * 40 - 26]], C.folhaEsc, 3); } }); }
function frente(t, o = {}) { // silhuetas escuras na frente da câmera (tela)
  const c = o.cor || '#05211b', seed = o.seed || 1, bal = Math.sin(t * .8) * 6;
  X.save(); X.fillStyle = c;
  [[-40, -30, .9, 2.2], [1960, -40, 1, -2.3], [200 + h(seed) * 200, -90, .7, 2.9], [1500 + h(seed + 1) * 200, -100, .75, -2.8]].forEach(([x, y, s, r], i) => { for (let j = 0; j < 4; j++) { X.save(); X.translate(x + bal * (i % 2 ? 1 : -1), y); X.rotate(r + (j - 1.5) * .34); X.scale(s, s); X.beginPath(); X.moveTo(0, 0); X.bezierCurveTo(80, -70, 90, -250, 0, -340); X.bezierCurveTo(-90, -250, -80, -70, 0, 0); X.fill(); X.restore(); } });
  if (o.baixo !== 0) [[-60, 1130, 1.1, .5], [1990, 1140, 1.2, -.5]].forEach(([x, y, s, r], i) => { for (let j = 0; j < 3; j++) { X.save(); X.translate(x, y); X.rotate(r + (j - 1) * .4 + bal * .004); X.scale(s, s); X.beginPath(); X.moveTo(0, 0); X.bezierCurveTo(80, -70, 90, -250, 0, -340); X.bezierCurveTo(-90, -250, -80, -70, 0, 0); X.fill(); X.restore(); } });
  X.restore();
}
// água em primeiro plano (mundo): faixa de y0 para baixo
function agua(t, y0 = G + 70, o = {}) {
  const [a, b] = faixa(1), c = o.cor || C.agua, c2 = o.cor2 || '#1d5866';
  X.fillStyle = c; X.beginPath(); X.moveTo(a - 60, y0); for (let x = a - 60; x <= b + 60; x += 40) X.lineTo(x, y0 + Math.sin(x * .02 + t * 1.6) * 5); X.lineTo(b + 60, y0 + 900); X.lineTo(a - 60, y0 + 900); X.closePath(); X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 5; X.stroke();
  X.fillStyle = c2; X.fillRect(a - 60, y0 + 90, b - a + 120, 800);
  grade(1, 150, 91, (x, s) => { const yy = y0 + 26 + h(s) * 140, dx = ((t * (30 + h(s + 1) * 30) * (o.corr || 1)) % 300); A(.5); linha([[x + dx - 150, yy], [x + dx - 90 - h(s + 2) * 40, yy]], o.brilho || C.aguaCla, 5); A(1); });
}
function fumaca(t, x, y, alt = 400, n = 12, cor = '225,225,215', esp = 1, teto = null) {
  for (let i = 0; i < n; i++) { const u = (t * .22 + i / n) % 1, xx = x + Math.sin(u * 5 + i) * 40 * esp + u * 70 * esp, yy = y - u * alt; let a = (1 - u) * .5; if (teto !== null && yy < teto + 120) a *= cl((yy - teto) / 120); if (a <= 0) continue; X.fillStyle = `rgba(${cor},${a})`; X.beginPath(); X.arc(xx, yy, (20 + u * 70) * esp, 0, TAU); X.fill(); }
}
function fogueira(t, x, y, s = 1, o = {}) {
  em(x, y, s, 0, () => { membroLenha(-46, 0, 80, .25); membroLenha(46, 0, 80, -.25); membroLenha(0, 4, 70, 0); if (o.apagada) return; chama(0, -8, 1.25, t, x); chama(-22, -4, .7, t + 1, x + 3); chama(24, -4, .8, t + 2, x + 5); for (let i = 0; i < 6; i++) { const u = (t * .9 + h(i + x)) % 1; A(1 - u); circ((h(i * 3 + x) - .5) * 80 + Math.sin(u * 8 + i) * 12, -60 - u * 190, 3.5, '#ffd27a'); } A(1); });
}
function membroLenha(x, y, L, rot) { em(x, y, 1, rot, () => { ret(-L / 2, -11, L, 22, 9, '#5b3d24', C.tinta, 4); circ(L / 2 - 6, 0, 7, '#8a6540'); }); }
// avião monomotor de asa alta (lado). o: helice (0 parada / vel), fumaca, cor
function aviao(t, x, y, s = 1, rot = 0, o = {}) {
  em(x, y, s, rot, () => {
    if (o.fumaca) fumaca(t, 150, -10, -10, 9, '60,60,60', .7);
    poli([[-210, -8], [-150, -34], [110, -40], [172, -18], [180, 6], [150, 30], [-60, 34], [-200, 8]], C.branco, C.tinta, 6); // fuselagem
    poli([[-200, -8], [-236, -88], [-196, -92], [-150, -34]], C.verm, C.tinta, 6); poli([[-214, -4], [-262, -12], [-262, 2], [-214, 8]], C.branco, C.tinta, 5); // cauda
    poli([[-190, 4], [150, 14], [150, 24], [-60, 30], [-196, 10]], C.verm); // faixa
    poli([[36, -38], [96, -38], [118, -10], [36, -10]], '#9fd8e8', C.tinta, 5); linha([[66, -38], [66, -10]], C.tinta, 4); // janelas
    ret(-70, -58, 250, 18, 8, C.branco, C.tinta, 6); linha([[30, -40], [60, -8]], C.tinta, 5); // asa alta e montante
    linha([[40, 30], [20, 62]], C.tinta, 8); circ(18, 66, 17, '#2b2b2b', C.tinta, 5); linha([[140, 28], [150, 54]], C.tinta, 7); circ(152, 58, 13, '#2b2b2b', C.tinta, 4);
    circ(182, -6, 12, '#444', C.tinta, 4);
    if (o.helice) { A(.45); elip(188, -6, 7, 62, '#ddd'); A(1); } else { em(188, -6, 1, o.pa || .5, () => { ret(-5, -58, 10, 116, 5, '#3a3a3a', C.tinta, 3); }); }
  });
}
function destroco(t, x, y, s = 1, o = {}) { // avião de nariz no igarapé, asa quebrada
  em(x, y, s, 0, () => {
    poli([[-330, -150], [-120, -250], [-70, -238], [-290, -128]], C.branco, C.tinta, 6); // asa caída atrás
    aviao(t, 0, -120, 1, .42, { pa: 1.3 });
    poli([[40, -70], [120, -150], [150, -120], [84, -44]], '#d8d2c0', C.tinta, 5);
    for (let i = 0; i < 4; i++) linha([[-260 + i * 60, 0], [-300 + i * 70 + h(i) * 30, -70 - h(i + 2) * 50]], C.casca2, 9);
    if (o.fumaca) fumaca(t, 120, -40, 420, 10, '70,70,70', .9);
  });
}
function lonaAbrigo(x, y, s = 1, o = {}) { // lona esticada entre 2 pontos + jirau (cama de varas)
  em(x, y, s, 0, () => {
    linha([[-250, -330], [250, -330]], '#d9c9a0', 5);
    poli([[-230, -330], [230, -330], [300, -150], [-300, -150]], o.cor || C.laranja, C.tinta, 6); linha([[-230, -330], [-260, -150]], 'rgba(0,0,0,.18)', 6); linha([[0, -330], [0, -150]], 'rgba(0,0,0,.14)', 5); linha([[230, -330], [262, -150]], 'rgba(0,0,0,.18)', 6);
    linha([[-300, -150], [-350, -40]], '#d9c9a0', 4); linha([[300, -150], [350, -40]], '#d9c9a0', 4);
    if (o.jirau !== false) { [-190, 190].forEach(xx => { ret(xx - 9, -70, 18, 76, 4, '#6b4a2b', C.tinta, 4); poli([[xx - 22, -86], [xx, -66], [xx + 22, -86], [xx + 12, -92], [xx, -80], [xx - 12, -92]], '#6b4a2b', C.tinta, 4); }); for (let i = 0; i < 6; i++) ret(-215, -84 + i * 0 - (i % 2) * 3, 430, 0, 0); ret(-220, -86, 440, 16, 7, '#8a6a3b', C.tinta, 4); ret(-212, -98, 424, 14, 7, '#a07c48', C.tinta, 4); }
  });
}
function cipo(t, x, y0, y1, w = 26, o = {}) { // cipó grosso; o.corte: 0..1 (escorre água entre yc e yc+gap)
  const mid = (y0 + y1) / 2, yc = o.yc || mid;
  const des = (a, b, dx) => { curva([x + dx, a], [x + dx + 26, lerp(a, b, .3)], [x + dx - 26, lerp(a, b, .7)], [x + dx, b], C.tinta, w + 8); curva([x + dx, a], [x + dx + 26, lerp(a, b, .3)], [x + dx - 26, lerp(a, b, .7)], [x + dx, b], '#6f5a35', w); curva([x + dx - w * .2, a], [x + dx + 26 - w * .2, lerp(a, b, .3)], [x + dx - 26 - w * .2, lerp(a, b, .7)], [x + dx - w * .2, b], '#8f7a4b', w * .25); };
  if (!o.corte) { des(y0, y1, 0); return; }
  des(y0, yc - 6, 0); des(yc + 70, y1, 12);
  elip(x, yc - 4, w * .55, 7, '#e9dcae', C.tinta, 4);
  const f = cl(o.corte); A(.9); for (let i = 0; i < 7; i++) { const u = (t * 2.2 + i / 7) % 1; elip(x + Math.sin(i) * 3, yc + 4 + u * 150 * f, 4.5, 10, '#aee6ff'); } X.fillStyle = 'rgba(160,225,255,.85)'; X.fillRect(x - 4, yc, 8, 40 * f); A(1);
}
// pedaço de cipó cortado, reto, de (x0,y0) a (x1,y1); as duas pontas mostram o miolo claro do corte
function cipoPedaco(x0, y0, x1, y1, w = 30) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  X.save(); X.lineCap = 'butt'; linha([[x0, y0], [x1, y1]], C.tinta, w + 8); linha([[x0, y0], [x1, y1]], '#6f5a35', w); linha([[x0 + nx * w * .2, y0 + ny * w * .2], [x1 + nx * w * .2, y1 + ny * w * .2]], '#8f7a4b', w * .25); X.restore();
  [[x0, y0], [x1, y1]].forEach(([x, y]) => elip(x, y, w * .22, w * .5 + 3, '#e9dcae', C.tinta, 4, a));
}
// ---- bichos ----
function jararaca(t, x, y, s = 1, o = {}) {
  em(x, y, s, 0, () => {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * 9.5, r = 120 - u * 92; pts.push([Math.cos(a) * r * 1.5, Math.sin(a) * r * .45 - u * 34]); }
    linha(pts, C.tinta, 46); linha(pts, o.cor || '#8a6a3f', 36);
    for (let i = 2; i < 38; i += 3) { const [px, py] = pts[i]; poli([[px - 15, py + 14], [px, py - 14], [px + 15, py + 14]], '#3f2e1a'); }
    const [hx, hy] = pts[40]; em(hx, hy - 8, 1, -.5 + Math.sin(t * 2) * .05, () => { poli([[-26, -18], [44, -10], [62, 4], [44, 16], [-26, 18]], '#8a6a3f', C.tinta, 5); linha([[-10, -2], [50, 4]], '#3f2e1a', 5); circ(30, -3, 5, '#ffd23f', C.tinta, 2); linha([[30, -8], [30, 2]], '#000', 2.5); if ((t * 1.3) % 1 < .35) linha([[62, 6], [92, 4], [102, -4], [92, 4], [102, 12]], '#e5383b', 3.5); });
  });
}
function tocandira(t, x, y, s = 1, rot = 0) {
  em(x, y, s, rot, () => { const c = '#17110e'; for (let i = 0; i < 3; i++) { const lx = -14 + i * 22, w = Math.sin(t * 16 + i * 2) * 5; linha([[lx, 0], [lx - 16, -34], [lx - 34 + w, -8]], c, 6); linha([[lx, 0], [lx - 12, 34], [lx - 30 - w, 54]], c, 6); }
    elip(-62, 0, 44, 27, c); A(.25); elip(-70, -8, 22, 9, '#fff'); A(1); elip(-8, 0, 24, 15, c); elip(40, 0, 27, 23, c); circ(52, -9, 4, '#7a1f1f'); linha([[58, -12], [92, -40], [112, -34]], c, 5); linha([[58, 10], [94, 30], [112, 22]], c, 5); linha([[64, -4], [88, -10], [80, 2]], c, 5); linha([[-104, 0], [-128, 4]], c, 6); });
}
function jacareOlhos(t, x, y, s = 1, f = 1) { em(x, y, s, 0, () => { [-20, 20].forEach(dx => { A(.35 * f); circ(dx, 0, 24, '#ff4a2a'); A(f); circ(dx, 0, 9, '#ff5a30'); circ(dx, 0, 4, '#ffe0b0'); }); A(.5 * f); linha([[-70, 18], [70, 18]], '#ff5a30', 3); A(1); }); }
function arraia(t, x, y, s = 1, o = {}) { em(x, y, s, o.rot || 0, () => { const b = Math.sin(t * 3) * 6; linha([[-90, 0], [-240, 20 + b]], C.tinta, 16); linha([[-90, 0], [-240, 20 + b]], '#b89a6a', 9); poli([[-190, 14 + b * .7], [-214, 2 + b * .8], [-206, 22 + b * .8]], '#fff', C.tinta, 3); elip(0, 0, 120, 92, '#b89a6a', C.tinta, 6); for (let i = 0; i < 14; i++) { const a = h(i) * TAU, r = 20 + h(i + 3) * 70; circ(Math.cos(a) * r, Math.sin(a) * r * .75, 9 + h(i + 5) * 6, '#3f2e1a'); circ(Math.cos(a) * r, Math.sin(a) * r * .75, 4, '#e9c98a'); } circ(60, -18, 7, '#000'); circ(60, 18, 7, '#000'); }); }
function onca(t, x, y, s = 1, dir = 1) { em(x, y, s, 0, () => { X.scale(dir, 1); const c = '#e0a83a', f = t * 5; curva([-150, -110], [-250, -150], [-260, -40], [-220, -70], C.tinta, 22); curva([-150, -110], [-250, -150], [-260, -40], [-220, -70], c, 14);
    [[-110, .3], [-70, -.3], [80, -.25], [120, .3]].forEach(([lx, ph]) => membro([lx, -70], Math.sin(f + ph * 6) * .4, 44, Math.sin(f + ph * 6) * .4 - .3, 40, c, 24, r => elip(r[0] + 6, r[1], 16, 9, c, C.tinta, 4)));
    elip(0, -105, 160, 58, c, C.tinta, 6); elip(170, -140, 52, 46, c, C.tinta, 6); poli([[140, -176], [150, -204], [166, -180]], c, C.tinta, 5); poli([[180, -182], [196, -206], [206, -176]], c, C.tinta, 5); elip(204, -128, 24, 18, '#f3dca0', C.tinta, 4); circ(184, -150, 5, '#000'); circ(222, -132, 5, '#000');
    for (let i = 0; i < 16; i++) { const px = -130 + h(i) * 260, py = -140 + h(i + 4) * 70; circ(px, py, 9, null, '#2a1c10', 5); } }); }
function mosquitos(t, x, y, n = 8, r = 90) { for (let i = 0; i < n; i++) { const a = t * (3 + h(i) * 3) + i * 2, rr = r * (.4 + h(i + 2) * .6); const mx = x + Math.cos(a) * rr, my = y + Math.sin(a * 1.3) * rr * .6; circ(mx, my, 4, '#111'); A(.5); elip(mx - 5, my - 5, 6, 3, '#fff'); elip(mx + 5, my - 5, 6, 3, '#fff'); A(1); } }
// ---- objetos (ícones grandes; origem no centro) ----
const ITEM = {
  garrafa: (t, o = {}) => { const n = o.nivel === undefined ? 1 : o.nivel; ret(-34, -92, 68, 190, 22, 'rgba(210,240,255,.92)', C.tinta, 6); if (n > 0) { X.save(); X.beginPath(); X.roundRect(-28, -86, 56, 178, 18); X.clip(); X.fillStyle = '#3d9be0'; X.fillRect(-30, 92 - 172 * n, 60, 172 * n); A(.4); X.fillStyle = '#fff'; X.fillRect(-18, 92 - 172 * n, 9, 172 * n); A(1); X.restore(); } ret(-20, -124, 40, 36, 7, '#2b6fb0', C.tinta, 6); },
  isqueiro: (t, o = {}) => { ret(-34, -46, 68, 124, 12, C.verm, C.tinta, 6); ret(-28, -84, 56, 42, 6, '#c3cace', C.tinta, 6); circ(-10, -64, 10, '#8b949a', C.tinta, 4); if (o.aceso !== 0) chama(8, -86, 1.1, t); },
  facao: () => { X.rotate(-.5); poli([[-150, 14], [-150, -14], [150, -34], [196, 0], [150, 16]], '#d7dee2', C.tinta, 6); linha([[-140, 8], [150, 10]], '#aeb8be', 4); ret(-232, -17, 90, 34, 12, '#3a2a1c', C.tinta, 6); circ(-206, 0, 4, '#c9a24a'); circ(-176, 0, 4, '#c9a24a'); },
  lona: () => { poli([[-120, -60], [110, -80], [130, 40], [-100, 70]], C.laranja, C.tinta, 6); poli([[-120, -60], [-40, -66], [-26, 62], [-100, 70]], '#ff9a45', C.tinta, 5); linha([[40, -74], [56, 52]], '#d85f08', 5); circ(-100, -44, 7, '#c9c9c9', C.tinta, 3); circ(108, -62, 7, '#c9c9c9', C.tinta, 3); },
  bolacha: () => { ret(-110, -50, 220, 100, 14, '#2f6fd0', C.tinta, 6); poli([[-110, -50], [-140, -30], [-140, 30], [-110, 50]], '#2a5fb5', C.tinta, 5); poli([[110, -50], [140, -30], [140, 30], [110, 50]], '#2a5fb5', C.tinta, 5); ret(-70, -30, 140, 60, 10, '#f3e3b0'); circ(-30, 0, 22, '#d9a95a', '#a87830', 4); circ(30, 0, 22, '#d9a95a', '#a87830', 4); },
  farinha: (t, o = {}) => { const n = o.nivel === undefined ? 1 : o.nivel; poli([[-96, 110], [-110, -40 - 50 * n], [-60, -70 - 60 * n], [60, -70 - 60 * n], [110, -40 - 50 * n], [96, 110]], '#e9dcb4', C.tinta, 6); poli([[-60, -70 - 60 * n], [-36, -110 - 60 * n], [36, -110 - 60 * n], [60, -70 - 60 * n]], '#d9c890', C.tinta, 6); linha([[-58, -72 - 60 * n], [58, -72 - 60 * n]], '#8a6a3b', 7); texto('FARINHA', 0, 30, 30, '#8a6a3b', { peso: 800 }); },
  ovos: () => { elip(0, 40, 170, 60, '#5b4631', C.tinta, 6); for (let i = 0; i < 16; i++) linha([[-160 + h(i) * 320, 30 + h(i + 2) * 30], [-140 + h(i + 4) * 300, 46 + h(i + 6) * 30]], '#8a6a3b', 5); [[-66, 0, -.2], [4, -12, .05], [72, 2, .25]].forEach(([x, y, r]) => { elip(x, y, 40, 52, '#2fb7c9', C.tinta, 6, r); A(.6); elip(x - 12, y - 18, 9, 16, '#d8fbff', null, 0, r - .3); A(1); }); },
  cacau: () => { linha([[0, -150], [0, -96]], '#4a3a22', 9); elip(0, 0, 62, 104, '#e8a32a', C.tinta, 6); [-34, -12, 12, 34].forEach(dx => curva([dx * .4, -98], [dx * 1.5, -40], [dx * 1.5, 40], [dx * .4, 98], '#b9741a', 4)); A(.5); elip(-22, -30, 8, 30, '#fff3c0'); A(1); },
  fruta: () => { circ(0, 0, 56, '#d23a3a', C.tinta, 6); linha([[0, -56], [10, -84]], '#3a5a20', 8); folhaP(18, -80, .5, .9); A(.5); elip(-20, -18, 10, 18, '#fff'); A(1); },
  bota: () => { poli([[-70, -120], [10, -120], [14, 20], [96, 34], [110, 80], [-76, 80]], '#5a3a22', C.tinta, 6); ret(-80, 76, 196, 18, 6, '#2a1c10', C.tinta, 5); for (let i = 0; i < 4; i++) linha([[-18, -90 + i * 28], [10, -96 + i * 28]], '#d9c9a0', 5); },
  motosserra: (t) => { const v = Math.sin(t * 60) * 2; X.translate(v, 0); ret(-120, -50, 150, 100, 14, '#f08a1a', C.tinta, 6); ret(-150, -80, 80, 30, 12, '#2a2a2a', C.tinta, 5); ret(20, -18, 230, 36, 16, '#c9cfd3', C.tinta, 6); for (let i = 0; i < 12; i++) { const u = ((i / 12 + t * 3) % 1); poli([[30 + u * 210, -18], [40 + u * 210, -30], [48 + u * 210, -18]], '#555'); } circ(-40, 0, 20, '#2a2a2a'); },
  castanha: () => { circ(0, 0, 70, '#5b3d24', C.tinta, 6); for (let i = 0; i < 9; i++) linha([[Math.cos(i * .7) * 60, Math.sin(i * .7) * 60], [Math.cos(i * .7 + .5) * 30, Math.sin(i * .7 + .5) * 30]], '#3f2a18', 5); circ(-6, -8, 16, '#2a1c10'); },
  celular: () => { ret(-52, -100, 104, 200, 16, '#1b1b1b', C.tinta, 6); ret(-42, -84, 84, 160, 6, '#28343a'); texto('SEM SINAL', 0, -20, 15, '#e5383b', { peso: 800 }); for (let i = 0; i < 4; i++) ret(-24 + i * 12, 30 - i * 8, 8, 10 + i * 8, 2, '#4a565c'); linha([[-34, 44], [34, -4]], C.verm, 6); },
  radio: () => { ret(-110, -70, 220, 140, 14, '#33383c', C.tinta, 6); ret(-90, -50, 110, 44, 6, '#0d1a14'); for (let i = 0; i < 3; i++) circ(-70 + i * 44, 30, 16, '#1e2225', C.tinta, 4); circ(64, -28, 26, '#1e2225', C.tinta, 4); linha([[-84, -28], [10, -28]], '#375a46', 3); },
};
function folhaP(x, y, s, rot) { em(x, y, s, rot, () => { X.fillStyle = C.folha2; X.strokeStyle = C.tinta; X.lineWidth = 6; X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(40, -30, 80, 0); X.quadraticCurveTo(40, 30, 0, 0); X.fill(); X.stroke(); }); }
function item(nome, t, x, y, s = 1, rot = 0, o) { em(x, y, s, rot, () => ITEM[nome](t, o)); }
// copa vista de cima (tela). o: dx, dy (deslocamento), z (zoom), seed, hr
function copaCima(t, o = {}) {
  const z = o.z || 1, dx = o.dx || 0, dy = o.dy || 0, seed = o.seed || 3, passo = 150 * z, cs = ['#1f6b43', '#2a8250', '#237547', '#318f58', '#1a5c3a'];
  X.fillStyle = '#123f2c'; X.fillRect(0, 0, W, H);
  for (let k = 0; k < 2; k++) for (let j = Math.floor(-dy / passo) - 2; j * passo + dy < H + passo * 2; j++) for (let i = Math.floor(-dx / passo) - 2; i * passo + dx < W + passo * 2; i++) {
    const s = i * 31.7 + j * 17.3 + seed + k * 99, x = i * passo + dx + (h(s) - .5) * passo * .9 + k * passo * .5, y = j * passo + dy + (h(s + 1) - .5) * passo * .9 + k * passo * .5, r = passo * (.5 + h(s + 2) * .32);
    circ(x + r * .12, y + r * .16, r, 'rgba(8,32,22,.55)'); circ(x, y, r, cs[Math.floor(h(s + 3) * 5)]); A(.22); circ(x - r * .28, y - r * .3, r * .5, '#9fe07a'); A(1);
  }
}

// pecas2.js: peças e atalhos do ep. 2 "A Voz" (v2, reencenado em 23/11 depois da revisão do dono).
// Regras que valem aqui (além das 8 do ep01/LEIAME.md):
//  - Rio abaixo = para a DIREITA da tela; rio acima = para a esquerda. Quem anda olha para onde anda.
//  - Boneco na água = noRio() em d (pés abaixo da linha d'água, a água opaca cobre as pernas) + marola() em f. Nunca em pé em cima da água.
//  - Tudo que aponta para algo do mundo (círculo, balão, seta) é desenhado no mundo ou ancorado com tela(wx, wy).
//  - O chão da cena (pés, água, contato) fica acima de y = 900 na tela: a legenda ocupa 930 a 1010.
window.EP = 2; window.EPN = 'A VOZ';
const ROCA = { bone: '#7a5a34', bone2: '#4a321c', palha: 1 };
const INK = '#141c18';
// ---------- índice por bloco (linha do narracao.txt) e frase dentro do bloco ----------
const I = (b, k = 0) => { let n = 0; for (let i = 0; i < FR.length; i++) if (FR[i].b === b) { if (n === k) return i; n++; } throw new Error('frase não achada: bloco ' + b + ' k ' + k); };
const Q = (b, k, fn) => q(I(b, k), fn);
const QW = (b, k, w, fn, n = 1) => q([I(b, k), w, n], fn);
const QT = (a, fn) => SH.push({ a, fn });                                  // cena com início em tempo livre
const TW = (b, k, w, n = 1) => F(I(b, k), w, n);                          // instante de uma palavra
const tw = (t, b, k, w, dur = .4, n = 1) => pr(t, TW(b, k, w, n), dur);  // progresso a partir de uma palavra
// ---------- mundos ----------
const CLA = M4d;                                                           // clareira das três fogueiras (última imagem do ep. 1), manhã do dia 3
const SITM = { ...SIT, hr: 10.5 };                                         // avião caído na beira do igarapé
const IGA = { seed: 61, hr: 11, rio: 40, tr: false };                      // igarapé em primeiro plano
const SUM = { seed: 77, hr: 11.5, rio: 120, tr: false };                   // a sumaúma na margem
const SUMT = { ...SUM, hr: 17.4 };                                         // fim de tarde
const NOI2 = { seed: 77, hr: 22.5, rio: 120, tr: false, esc: .34 };        // noite, mesmo lugar
const DIA4 = { seed: 88, hr: 8.5, tr: [[-260, 120, 3], [2260, 130, 6]] };
const TAR4 = { seed: 66, hr: 15, rio: 40, tr: false };                     // tarde do dia 4, igarapé acima
const nivel = M => G + M.rio;                                              // y da linha d'água de um mundo
// ---------- caixa nas costas (cintos de segurança como alças); entra no boneco pelos ganchos o.carga / o.alca do palito() ----------
const cargaCaixa = () => {
  ret(-58, -80, 44, 74, 6, '#7d8a96', INK, 4); ret(-58, -80, 13, 74, 5, '#97a4af', INK, 4);
  for (let i = 0; i < 3; i++) linha([[-38, -64 + i * 21], [-21, -64 + i * 21]], '#65717c', 3);
  [-63, -29].forEach(y => ret(-50, y, 9, 11, 2, '#e0b030', INK, 2.5));
  X.strokeStyle = INK; X.lineWidth = 4; X.beginPath(); X.arc(-58, -43, 9, Math.PI * .5, Math.PI * 1.5); X.stroke();
};
const alcaCaixa = () => { linha([[-14, -74], [7, -50], [-14, -10]], INK, 9); linha([[-14, -74], [7, -50], [-14, -10]], '#c9a24a', 5); };
const COM = { carga: cargaCaixa, alca: alcaCaixa };
const VB = (t, x, pose, dir = 1, o = {}) => V(t, x, pose, dir, Object.assign({}, COM, o));   // "você" com a caixa nas costas
// ---------- dentro da água ----------
const PROF = 122;                                                          // água na cintura (quadril a 126 px do pé com esc 1.5)
const noRio = (t, x, nv, pose, dir = 1, o = {}) => (o.semCaixa ? V : VB)(t, x, pose, dir, Object.assign({ y: nv + (o.prof === undefined ? PROF : o.prof), sombra: null }, o));
function marola(t, x, nv, o = {}) {                                        // anéis e esteira onde o corpo corta a água; desenhar DEPOIS da água (em f)
  const s = o.s || 1, dir = o.dir || 0;
  for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; A((1 - u) * .7); elip(x, nv + 8, (46 + u * 120) * s, (8 + u * 18) * s, null, '#e6f7fa', 5); }
  A(1); X.save(); X.strokeStyle = '#ffffff'; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.ellipse(x, nv + 4, 40 * s, 9 * s, 0, .15, Math.PI - .15); X.stroke(); X.restore();
  if (dir) for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i / 4) % 1; A((1 - u) * .8); linha([[x - dir * (70 + u * 180) * s, nv + 16 + i * 7], [x - dir * (120 + u * 220) * s, nv + 16 + i * 7]], '#e6f7fa', 5); } A(1);
}
const respingo = (x, y, p, n = 12, r = 260, cor = '#e6f7fa') => { if (p <= 0 || p >= 1) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (.12 + .76 * i / (n - 1)), v = .6 + h(i + 3) * .5; A(1 - p); circ(x + Math.cos(a) * r * v * p, y + Math.sin(a) * r * v * p + p * p * r * .7, 13 - p * 6, cor, C.tinta, 3); } A(1); };
function fumacaGrossa(t, x, y, alt = 1000, esp = 1) {   // coluna de fumaça densa (a isca): bolas claras e opacas que sobem e abrem, com um lado sombreado
  for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const u = (t * .16 + i / 16) % 1, xx = x + Math.sin(u * 4 + i * 1.3) * 46 * esp * (.4 + u) + u * 90 * esp, yy = y - u * alt, r = (34 + u * 120) * esp;
    X.fillStyle = k ? `rgba(240,240,232,${.92 - u * .5})` : `rgba(140,148,142,${.55 - u * .3})`; X.beginPath(); X.arc(xx + (k ? 0 : 16), yy + (k ? 0 : 14), r, 0, TAU); X.fill(); }
}
// ---------- rio ATRÁS com a margem de cá na frente (quem está em y = G pisa em terra firme) ----------
function rioFundo(t, o = {}) {
  const [a, b] = faixa(1), y0 = G - (o.alt || 210), y1 = G - 14;
  X.fillStyle = C.agua; X.beginPath(); X.moveTo(a - 60, y0); for (let x = a - 60; x <= b + 60; x += 40) X.lineTo(x, y0 + Math.sin(x * .02 + t * 1.2) * 4); X.lineTo(b + 60, y1); X.lineTo(a - 60, y1); X.closePath(); X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 5; X.stroke();
  X.fillStyle = '#256a7a'; X.fillRect(a - 60, y0 + 80, b - a + 120, y1 - y0 - 80);
  grade(1, 170, 33, (x, s) => { const yy = y0 + 18 + h(s) * (y1 - y0 - 50), dx = (t * (20 + h(s + 1) * 20)) % 240; A(.5); linha([[x + dx - 120, yy], [x + dx - 60 - h(s + 2) * 40, yy]], C.aguaCla, 5); A(1); });
  X.fillStyle = '#cdb98a'; X.beginPath(); X.moveTo(a - 60, y1 - 10); for (let x = a - 60; x <= b + 60; x += 60) X.lineTo(x, y1 - 10 + Math.sin(x * .017) * 5); X.lineTo(b + 60, G + 12); X.lineTo(a - 60, G + 12); X.closePath(); X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 5; X.stroke();
  grade(1, 90, 12, (x, s) => elip(x, G - 6 + h(s) * 10, 9 + h(s + 1) * 8, 4, '#b39a68'));
}
const hidroNoRio = (t, x, s = 1.1, o = {}) => { hidro(t, x, G - 150, s, 0, { helice: o.helice || 0 }); for (let i = 0; i < 3; i++) { A(.6); linha([[x - 150 * s + i * 30, G - 150 + (96 + i * 9) * s], [x + 200 * s - i * 30, G - 150 + (96 + i * 9) * s]], '#dff3f7', 4); } A(1); };
// ---------- os três homens (0 fuzil, 1 rastreador, 2 gaiola) ----------
const PROPS_H = [pFuzil, pRastreador, pGaiola];
const hm = (t, i, x, pose = {}, dir = 1, o = {}) => homem(t, x, o.y === undefined ? G : o.y, Object.assign({ cara: 'bravo', prop: PROPS_H[i] }, pose), Object.assign({ dir, semente: i * 1.7 + .3 }, o));
const bustoH = (t, i, ps, x = 1160, dir = -1, o = {}) => palito(t, x, 1420, Object.assign({ prop: PROPS_H[i] }, ps), dir, Object.assign({ esc: 4.2, sombra: null, cores: CAPANGA, semente: i * 1.7 + .3 }, o));
// ---------- sumaúma gigante com sapopemas (base no chão G, centro em SX) ----------
const SX = 1150;
function paredeRaiz(a, b, c, cor) {   // a = topo no tronco, b = ponta no chão, c = pé do tronco; aresta de cima côncava, como raiz em tábua
  X.beginPath(); X.moveTo(a[0], a[1]); X.quadraticCurveTo(lerp(a[0], b[0], .26), lerp(a[1], b[1], .8), b[0], b[1]); X.lineTo(c[0], c[1]); X.closePath(); X.fillStyle = cor; X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 8; X.lineJoin = 'round'; X.stroke();
  for (let i = 1; i < 4; i++) { const k = i / 4; X.beginPath(); X.moveTo(lerp(a[0], c[0], k * .2), lerp(a[1], c[1], k * .75)); X.quadraticCurveTo(lerp(a[0], b[0], .2 + k * .2), lerp(a[1], b[1], .82), lerp(c[0], b[0], k * .8), b[1] - 6); X.strokeStyle = 'rgba(0,0,0,.13)'; X.lineWidth = 7; X.stroke(); }
}
function sumaumaFundo(x0 = SX) {     // tronco + paredes do fundo (esquerda e direita)
  paredeRaiz([x0 - 150, G - 880], [x0 - 720, G + 8], [x0 - 150, G + 8], '#a5916f');
  paredeRaiz([x0 + 150, G - 820], [x0 + 660, G + 8], [x0 + 150, G + 8], '#9a876a');
  poli([[x0 - 168, -1400], [x0 - 168, G - 430], [x0 - 215, G + 8], [x0 + 215, G + 8], [x0 + 168, G - 430], [x0 + 168, -1400]], '#8f7d63', C.tinta, 8);
  for (let i = 0; i < 7; i++) linha([[x0 - 120 + i * 40, -1380], [x0 - 126 + i * 42 + (h(i) - .5) * 20, G - 60 - h(i + 3) * 200]], 'rgba(0,0,0,.12)', 8);
  A(.8); elip(x0 - 60, G - 620, 46, 90, C.musgo); elip(x0 + 90, G - 380, 36, 70, C.musgo); A(1);
  A(.5); poli([[x0 + 20, G - 600], [x0 + 150, G + 8], [x0 + 330, G + 8], [x0 + 150, G - 500]], '#1d1610'); A(1);   // sombra do vão entre as raízes
}
function sumaumaFrente(x0 = SX) {    // parede que vem para a câmera: separa quem chega pela esquerda do vão à direita
  paredeRaiz([x0 - 10, G - 730], [x0 - 215, G + 78], [x0 + 80, G + 78], '#7d6c55');
}
const VAO = SX + 235;                 // x do esconderijo (entre a parede da frente e a da direita)
function esconderijo(t, o = {}) {     // lona por cima do piloto agachado com a caixa no colo, camuflada com folhas; olhos na fresta virada para a esquerda
  const x = VAO;
  poli([[x - 150, G + 10], [x - 96, G - 150], [x + 6, G - 196], [x + 96, G - 150], [x + 150, G + 10]], C.laranja, C.tinta, 7);
  poli([[x - 150, G + 10], [x - 96, G - 150], [x - 36, G - 160], [x - 66, G + 10]], '#120e0a', C.tinta, 6);
  linha([[x + 6, G - 196], [x + 30, G + 6]], '#d85f08', 5); linha([[x + 96, G - 150], [x + 84, G + 6]], '#d85f08', 5);
  const nf = o.folhas === undefined ? 6 : Math.floor(6 * o.folhas + .01); [[-20, -186, .42, -.5, '#3f6a34'], [60, -168, .5, .5, '#55602c'], [110, -110, .46, 1.0, '#3f6a34'], [20, -150, .4, 1.6, '#6b5a2b'], [128, -40, .5, 1.3, '#55602c'], [70, -70, .4, 2.6, '#3f6a34']].forEach(([dx, dy, s, r, cor], i) => { if (i < nf) folhao(x + dx, G + dy, s, r, cor); });
  if (o.olhos !== 0) olhosEsc(x - 96, G - 86, .62, t, '#ffffff', 2);
}
// ---------- barranco (degrau de terra com raízes): desce de (xa, G - alt) até (xb, G) ----------
function barranco(xa, xb, alt = 340) {
  const fx = faixa(1), e = xa < xb ? fx[0] - 80 : fx[1] + 80, d = xa < xb ? 1 : -1;
  poli([[e, G - alt], [xa, G - alt], [xb, G + 6], [e, G + 6]], C.solo, C.tinta, 7);
  X.save(); X.strokeStyle = '#3f8f4e'; X.lineWidth = 16; X.lineCap = 'round'; X.beginPath(); X.moveTo(e, G - alt); X.lineTo(xa, G - alt); X.stroke(); X.restore();
  for (let i = 0; i < 16; i++) elip(lerp(e, xa, h(i)), G - alt + 40 + h(i + 4) * (alt - 60), 16 + h(i + 2) * 10, 6, ['#6b4a2b', '#4a3a22', '#7a5a24'][i % 3], null, 0, h(i + 6) * 3);
  for (let i = 0; i < 5; i++) { const k = .12 + i * .19, rx = lerp(xa, xb, k), ry = lerp(G - alt, G, k); curva([rx - d * 30, ry - 6], [rx + d * 30, ry + 10], [rx + d * 50, ry + 70], [rx + d * 20, ry + 120], C.tinta, 17); curva([rx - d * 30, ry - 6], [rx + d * 30, ry + 10], [rx + d * 50, ry + 70], [rx + d * 20, ry + 120], '#8a6a3b', 9); }
}
// ---------- bichos e objetos ----------
function picapau(t, x, y, s = 1, bate = 0, dir = 1) {     // agarrado num tronco que fica à ESQUERDA dele (dir = 1) ou à direita (dir = -1); bate 0..1 = bico no tronco
  em(x, y, s, 0, () => { X.scale(dir, 1);
    poli([[-6, 60], [34, 150], [-2, 150], [-26, 70]], '#141414', C.tinta, 5);
    elip(4, 0, 42, 84, '#151515', C.tinta, 6, -.12); elip(16, 10, 18, 56, '#f3ecdc', null, 0, -.12);
    linha([[-18, 40], [-52, 52]], C.tinta, 7); linha([[-14, 16], [-50, 22]], C.tinta, 7);
    em(-4 - bate * 26, -96, 1, -bate * .32, () => { circ(0, 0, 38, '#151515', C.tinta, 6); poli([[-6, -34], [30, -72], [34, -22]], '#d6202a', C.tinta, 5); linha([[-30, 10], [26, 22]], '#f3ecdc', 8); poli([[-34, -10], [-100, 2], [-34, 12]], '#d9cfae', C.tinta, 5); circ(-12, -8, 9, '#fff', C.tinta, 3); circ(-14, -8, 4, '#000'); });
  });
}
function rastreadorG(t, x, y, s = 1, o = {}) {
  em(x, y, s, o.rot || 0, () => {
    ret(-130, -80, 260, 160, 22, '#1b2024', '#f6f1e4', 8); ret(-104, -54, 130, 108, 10, '#0c1114', '#3a444b', 4);
    if (o.tela) { X.save(); X.beginPath(); X.rect(-100, -50, 122, 100); X.clip(); o.tela(); X.restore(); }
    if (o.fita) { A(.9); ret(-170, -24, 340, 48, 5, '#b9b4a4', C.tinta, 4); for (let i = 0; i < 6; i++) linha([[-150 + i * 60, -24], [-150 + i * 60, 24]], 'rgba(0,0,0,.12)', 3); A(1); }
    const on = Math.sin(t * 8) > 0; circ(84, -40, 18, on ? '#4dff7a' : '#1c5a30', C.tinta, 4); if (on) { A(.3); circ(84, -40, 60, '#4dff7a'); A(1); }
    ret(60, 6, 50, 14, 6, '#3a444b'); ret(60, 30, 50, 14, 6, '#3a444b');
    linha([[-96, -80], [-96, -146]], '#1b2024', 12); circ(-96, -150, 11, '#1b2024', '#f6f1e4', 4);
  });
}
function troncoBoia(t, x, y, s = 1, rast = 1) {
  em(x, y + Math.sin(t * 2) * 5, s, Math.sin(t * 1.3) * .025, () => {
    ret(-280, -46, 560, 92, 44, '#6b4a2b', C.tinta, 7); elip(258, 0, 22, 44, '#a07a4a', C.tinta, 5); elip(258, 0, 10, 22, '#6b4a2b');
    for (let i = 0; i < 5; i++) linha([[-230 + i * 100, -30 + (i % 2) * 14], [-180 + i * 100, -24 + (i % 2) * 14]], '#4a321c', 6);
    A(.8); elip(-150, -30, 50, 12, C.musgo); A(1);
    if (rast) { em(-10, -66, .32, -.06, () => rastreadorG(t, 0, 0, 1)); [-52, 28].forEach(dx => { linha([[dx, -44], [dx + 6, -96], [dx + 20, -44]], C.tinta, 11); linha([[dx, -44], [dx + 6, -96], [dx + 20, -44]], '#5f8a3a', 6); }); }
  });
}
function castanha(x, y, s = 1, rot = 0) { em(x, y, s, rot, () => { X.beginPath(); X.moveTo(-34, 20); X.quadraticCurveTo(-30, -30, 0, -34); X.quadraticCurveTo(34, -28, 36, 20); X.quadraticCurveTo(0, 34, -34, 20); X.closePath(); X.fillStyle = '#7a4a24'; X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 5; X.stroke(); linha([[-18, 14], [-6, -22], [16, 16]], '#5b3418', 4); A(.4); elip(-12, -12, 5, 10, '#d9a86a', null, 0, .5); A(1); }); }
function ourico(x, y, s = 1, aberto = 0, rot = 0) {      // fruto da castanheira; aberto 0..1 racha em duas metades com as castanhas dentro
  em(x, y, s, rot, () => {
    if (aberto <= 0) { circ(0, 0, 100, '#6b4a2b', C.tinta, 8); A(.5); elip(-34, -40, 30, 20, '#8a6540'); A(1); for (let i = 0; i < 14; i++) circ(Math.cos(i * 2.4) * (20 + 60 * h(i)), Math.sin(i * 2.4) * (20 + 60 * h(i)), 5, '#4a321c'); circ(8, -84, 15, '#2a1c10', C.tinta, 5); return; }
    [-1, 1].forEach(d => em(d * 58 * aberto, 12 * aberto, 1, d * .5 * aberto, () => { X.save(); X.beginPath(); X.rect(d < 0 ? -130 : 0, -130, 130, 260); X.clip(); circ(0, 0, 100, '#6b4a2b', C.tinta, 8); circ(0, 0, 76, '#e9dcae', '#4a321c', 5); X.restore(); linha([[0, -100], [0, 100]], C.tinta, 7); }));
    for (let i = 0; i < 5; i++) castanha(-34 + i * 17, 6 + (i % 2) * 22, .5, (i - 2) * .3);
  });
}
function cutia(t, x, y, s = 1, roe = 0, dir = 1) {
  em(x, y, s, 0, () => { X.scale(dir, 1);
    elip(-10, -6, 118, 70, '#a86a2a', C.tinta, 7); elip(-46, -20, 60, 36, '#c4823a');
    linha([[-70, 46], [-78, 96]], C.tinta, 15); linha([[-70, 46], [-78, 96]], '#8a5524', 8); linha([[40, 50], [56, 96]], C.tinta, 15); linha([[40, 50], [56, 96]], '#8a5524', 8);
    em(104, -44 + (roe ? Math.sin(t * 20) * 4 : 0), 1, .12, () => { elip(0, 0, 58, 44, '#a86a2a', C.tinta, 7); elip(-22, -40, 13, 20, '#8a5524', C.tinta, 4); circ(14, -10, 9, '#000'); circ(11, -13, 3, '#fff'); circ(54, 8, 9, '#2a1a10'); if (roe) { ret(42, 18, 8, 12, 2, '#fff', C.tinta, 2.5); ret(50, 18, 8, 12, 2, '#fff', C.tinta, 2.5); } linha([[44, 12], [70, 6]], C.tinta, 3); linha([[44, 16], [72, 18]], C.tinta, 3); });
  });
}
function papagaioSil(x, y, s = 1, cor = '#0d1418', borda = '#f6f1e4') {
  em(x, y, s, 0, () => {
    poli([[-30, 120], [-70, 330], [10, 330], [40, 130]], cor, borda, 8);
    elip(0, 30, 110, 150, cor, borda, 8, .15);
    circ(30, -130, 80, cor, borda, 8);
    X.beginPath(); X.moveTo(96, -150); X.quadraticCurveTo(170, -140, 150, -60); X.quadraticCurveTo(130, -100, 100, -96); X.closePath(); X.fillStyle = cor; X.fill(); X.strokeStyle = borda; X.lineWidth = 8; X.stroke();
    linha([[-20, 170], [-40, 210]], borda, 8); linha([[20, 170], [30, 214]], borda, 8);
  });
}
function olhosAve(t, x, y, s = 1, abre = 1) {
  em(x, y, s, 0, () => { const pisca = ((t * .6) % 3.1) < .1 ? .1 : 1;
    [-130, 130].forEach(dx => { circ(dx, 0, 74, '#f6f1e4'); X.save(); X.translate(dx, 0); X.scale(1, Math.max(.05, abre * pisca)); circ(0, 0, 60, '#f08a1c', C.tinta, 6); circ(0, 0, 26, '#000'); circ(-14, -16, 9, '#fff'); X.restore(); });
  });
}
function pedra(x, y, s = 1, rot = 0) { em(x, y, s, rot, () => { poli([[-70, 20], [-50, -40], [10, -60], [70, -20], [60, 40], [-20, 50]], '#7c7f80', C.tinta, 7); linha([[-30, -20], [10, -34], [40, -10]], '#9a9d9e', 6); }); }
function bolhas(t, x, y, n = 8, alt = 400, larg = 80) { for (let i = 0; i < n; i++) { const u = (t * .7 + h(i)) % 1; A(1 - u); circ(x + Math.sin(t * 3 + i) * 26 + (h(i + 3) - .5) * larg, y - u * alt, 9 + h(i) * 15, 'rgba(207,238,248,.18)', '#cfeef8', 4); A(1); } }
const vozDe = (x, y, txt, p, cor, o = {}) => balaoVoz(x, y, txt, p, Object.assign({ tam: 90, cor }, o));
const AZ = '#7fd0d8';                 // cor da voz do piloto (balões e ondas)
// fundo da caixa visto de perto (o lado de baixo, com rebites enferrujados e furos de respiro)
const fundoCx = (t, z, fn) => { X.fillStyle = '#12171a'; X.fillRect(0, 0, W, H); X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-CX, -CY); ret(160, 150, 1600, 760, 26, '#6f7a84', C.tinta, 10); A(.25); ret(190, 180, 1540, 40, 10, '#fff'); A(1);
  for (let i = 0; i < 9; i++) { const x = 260 + i * 175, y = 240 + (i % 2) * 590; A(.6); circ(x + 4, y + 10, 26, '#6b3a18'); A(1); circ(x, y, 19, '#8a4f24', C.tinta, 5); circ(x, y, 10, '#a8642e'); }
  [[420, 330], [1500, 760]].forEach(([x, y]) => { for (let k = 0; k < 6; k++) circ(x + (k % 3) * 44, y + Math.floor(k / 3) * 44, 13, '#0c0f11', '#4a545c', 4); });
  if (fn) fn(); X.restore(); vinheta(.55); };
// cartão final
const cartaoFim = (proximo) => SH.push({ a: FIM + .5, fn: (t, l, d) => { HUDON = false; X.fillStyle = '#07090a'; X.fillRect(0, 0, W, H); const p = eo(pr(l, .1, .5)); A(p); texto('CONTINUA', CX, 330, 190, '#f6f1e4'); ret(CX - 420 * p, 460, 840 * p, 14, 7, C.verm); A(pr(l, .5, .5)); texto(proximo, CX, 580, 90, C.amarelo, { max: 1700 }); em(CX, 820, 1 + .03 * Math.sin(t * 6), 0, () => { ret(-330, -80, 660, 160, 30, C.verm, '#f6f1e4', 8); texto('INSCREVA-SE', 0, 6, 80, '#fff'); }); A(1); } });

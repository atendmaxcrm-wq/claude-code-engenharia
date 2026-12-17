// comuns.js: ajudantes de cena trazidos do episódio anterior (ESAON, regra dos três, calendário, cipó, jacaré, fogueiras, fato real...).
const M13 = { seed: 90, hr: 14, tr: [[1010, 160, 5], [250, 110, 2], [1900, 120, 8]] };
const M14 = { seed: 95, hr: 10, tr: [[260, 120, 3], [1700, 130, 6]] };
const frutas = (t, l) => { for (let i = 0; i < 16; i++) { const x = 240 + h(i) * 1480, y = 120 + h(i + 6) * 380, p = pop(l, i * .07, .35); if (p <= 0) continue; linha([[x, y - 60], [x, y - 20]], '#3a5a20', 6); circ(x, y + Math.sin(t * 2 + i) * 4, 26 * p, ['#d23a3a', '#e8a32a', '#8a3ad2', '#e5d04a'][i % 4], C.tinta, 5); } };
const galho = () => { linha([[-50, 760], [700, 720], [1400, 780], [2000, 740]], C.tinta, 70); linha([[-50, 760], [700, 720], [1400, 780], [2000, 740]], C.casca, 56); folhao(300, 720, .9, -.6); folhao(1600, 760, 1, .7); };
const grito = (txt, wx, wy, p, cor = '#fff', tam = 70) => { if (p <= 0) return; const [x, y] = tela(wx, wy); X.save(); X.translate(x, y); X.rotate(-.1); X.scale(mola(cl(p)), mola(cl(p))); texto(txt, 0, 0, tam, cor, { contorno: '#0a1410', lw: tam * .24 }); X.restore(); };
const calend = (t, l, ate, o = {}) => { for (let i = 0; i < 30; i++) { const x = 400 + (i % 10) * 124, y = 300 + Math.floor(i / 10) * 150, p = pop(l, i * .02, .3); if (p <= 0) continue; const fim = i === 29; em(x, y, p, 0, () => { ret(-52, -60, 104, 120, 12, fim ? C.verm : i < ate ? '#d8ead9' : 'rgba(255,255,255,.1)', '#0a1410', 5); texto(String(i + 1), 0, 4, 50, fim ? '#fff' : i < ate ? '#16211c' : 'rgba(255,255,255,.55)'); if (i < ate && !fim && o.x) linha([[-34, -42], [34, 42]], C.verm, 7); }); } };
const ESAON = [['E', 'ESTACIONE', 'fique onde está'], ['S', 'SENTE-SE', 'acalme o coração'], ['A', 'ALIMENTE-SE', 'cabeça com fome decide mal'], ['O', 'ORIENTE-SE', 'descubra onde você está'], ['N', 'NAVEGUE', 'só então, ande']];
function esaon(t, l, d, n, tDesc) { HUDON = false; painel(t, l, d, { cor: '#1a2a18', cor2: '#22361e', tit: 'EXÉRCITO BRASILEIRO · SOBREVIVÊNCIA NA SELVA', d: () => { ESAON.forEach(([L, pal, desc], i) => { const y = 250 + i * 150, at = i === n, vis = i <= n, p = n < 0 ? pop(l, .4 + i * .18, .35) : 1; em(330, y, p, 0, () => { ret(-58, -58, 116, 116, 16, at ? C.amarelo : vis ? '#d8ead9' : 'rgba(255,255,255,.12)', '#0a1410', 6); texto(L, 0, 5, 84, at || vis ? '#16211c' : 'rgba(255,255,255,.6)'); }); if (vis) { const pp = at ? pop(l, 0, .35) : 1; A(at ? 1 : .6); X.save(); X.translate(430, y); X.scale(pp, pp); texto(pal, 0, 4, 86, at ? '#fff' : '#cfe0d2', { alinha: 'left' }); X.restore(); const pd = at ? pr(t, tDesc, .3) : 1; if (pd > 0) { A((at ? 1 : .55) * pd); texto(desc, 1090, y + 6, 42, at ? C.amarelo : '#9fb8a4', { alinha: 'left', peso: 700 }); } A(1); } }); } }); }
const R3 = [['3 MINUTOS', 'SEM AR', () => { circ(-40, 10, 56, '#dfeaf2', C.tinta, 6); circ(30, -10, 70, '#dfeaf2', C.tinta, 6); circ(80, 26, 46, '#dfeaf2', C.tinta, 6); }], ['3 DIAS', 'SEM ÁGUA', () => gota(0, 0, 1.6)], ['3 SEMANAS', 'SEM COMIDA', () => em(0, 0, .8, -.1, ITEM.bolacha)]];
function regra3(t, l, d, n) { HUDON = false; painel(t, l, d, { tit: 'REGRA DOS 3', d: () => { R3.forEach(([a, b, ic], i) => { if (i > n) return; const x = 380 + i * 580, at = i === n, p = at ? pop(l, 0, .45) : 1; em(x, 560, p, 0, () => { A(at ? 1 : .55); ret(-250, -330, 500, 660, 28, at ? '#17443a' : '#123229', at ? C.amarelo : '#0a1410', 8); em(0, -150, 1, 0, ic); texto(a, 0, 90, 76, at ? C.amarelo : '#fff', { max: 440 }); texto(b, 0, 190, 60, '#fff', { peso: 800 }); A(1); }); }); } }); }
const cipoArea = { seed: 21, hr: 11.5, tr: [[300, 120, 4], [1650, 110, 9]] };
const PREGO = { cor: '#7a5230', esc2: '#4d321a', barriga: '#d9b98a', rosto: '#ecd2ae' };   // macaco-prego (o que come a fruta)
// corte do cipó: alto = 1 (primeiro, em cima) ou 0 (depois, embaixo). A ponta do facão chega em (1020, yc) no fim do golpe.
const CORTE_ALTO = G - 320, CORTE_BAIXO = G - 88;
const corta = (alto, txt, fr, pal) => (t, l, d) => mata(t, l, d, { ...cipoArea, chao: 900, c: [900, 1.45, 910, 1.5], d: () => {
  const t0 = F(fr, pal), u = io(pr(t, t0, .22)), yc = alto ? CORTE_ALTO : CORTE_BAIXO;
  if (alto) cipo(t, 1020, -900, G - 60, 32); else { cipo(t, 1020, -900, CORTE_ALTO - 10, 32); cipo(t, 1020, CORTE_ALTO + 12, G - 60, 32); elip(1020, CORTE_ALTO - 10, 18, 6, '#e9dcae', C.tinta, 4); elip(1020, CORTE_ALTO + 12, 18, 6, '#e9dcae', C.tinta, 4); }
  const ps = alto ? { oF: lerp(1.8, 1.9, u), cF: lerp(.9, 0, u), inc: lerp(-.06, .04, u), propRot: lerp(-.1, .6, u), cab: -.3, olho: [2, -2] } : { alt: 16, qF: .5, jF: -.75, qT: -.1, jT: -.45, oF: lerp(2.2, .9, u), cF: lerp(.5, .2, u), inc: lerp(.1, .5, u), propRot: lerp(-.3, 1.25, u) };
  V(t, 880, Object.assign(ps, { cara: 'bravo', prop: pFacao }), 1);
  if (u > .9) { const p = pr(t, t0 + .2, .5); A(1 - p); linha([[984, yc + (alto ? 30 : -6)], [1060, yc + (alto ? -32 : 8)]], '#fff', 12); circ(1020, yc, 24 + p * 70, null, '#fff', 8); A(1); for (let i = 0; i < 5; i++) { const a = -2.4 + i * .9; A(1 - p); circ(1020 + Math.cos(a) * p * 90, yc + Math.sin(a) * p * 70 + p * p * 60, 6, '#e9dcae', C.tinta, 3); A(1); } }
}, s: () => pilula(1420, 330, txt, pr(t, F(fr, pal) + .15, .35), { tam: 56 }) });
const voceMini = (t, x = 960) => voce(t, x, YCH, POSE.acena(t), 1, { esc: .85 });
const M4 = { seed: 44, hr: 16.3, tr: [[120, 120, 3], [1830, 120, 5]] };
const fogos3 = (t, l, ac) => [560, 960, 1360].forEach((x, i) => { fogueira(t, x, G + 30, 1.25, { apagada: !ac(i) }); if (ac(i)) fumaca(t + i, x, G - 90, 900, 14, '205,205,195', 1.5); });
const TRES = [['FOGOS', (t) => chama(0, 50, 1.5, t)], ['APITOS', () => { ret(-70, -34, 120, 68, 30, '#ffd23f', C.tinta, 6); ret(40, -22, 70, 34, 6, '#ffd23f', C.tinta, 6); circ(-20, 0, 16, C.tinta); }], ['GRITOS', (t) => { poli([[-60, -24], [-10, -24], [50, -64], [50, 64], [-10, 24], [-60, 24]], '#f3ecdc', C.tinta, 6); ondas(60, 0, t, 2, 20, '#fff', -.7, .7, 7, 26); }]];
function tres(t, l, d, n) { painel(t, l, d, { tit: '3 = PEDIDO DE SOCORRO', d: () => TRES.forEach(([nome, ic], i) => { if (i > n) return; const y = 300 + i * 230, at = i === n; A(at ? 1 : .5); for (let k = 0; k < 3; k++) em(520 + k * 230, y, at ? pop(l, k * .12, .35) : 1, 0, () => ic(t + k)); X.save(); X.translate(1250, y); const p = at ? pop(l, .3, .4) : 1; X.scale(p, p); texto('3 ' + nome, 0, 0, 100, at ? C.amarelo : '#fff', { alinha: 'left' }); X.restore(); A(1); }) }); }
const tinta2 = '#1a1814';
const cincoDias = (t, l, enc) => { for (let i = 0; i < 5; i++) { const p = enc ? 1 : pop(l, .3 + i * .28, .3); if (p <= 0) continue; em(-560 + i * 280, 60, p, 0, () => { ret(-110, -130, 220, 260, 14, '#fff', tinta2, 6); ret(-110, -130, 220, 56, 14, C.verm, tinta2, 6); texto('DIA ' + (i + 1), 0, -100, 34, '#fff'); em(0, 30, .5, -.4, () => aviaoCima(0, 0, 1, 0, '#44525a')); }); } };
const M8 = { seed: 50, hr: 22.5, tr: [[560, 110, 3], [1380, 110, 7]], esc: .3 };
const M9 = { seed: 60, hr: 9.5, rio: 60 };
const setasRio = (t) => { for (let i = 0; i < 6; i++) { const x = ((i * 420 + t * 160) % 2600) - 300 + K.x - 960; A(.85); seta(x, G + 170, x + 120, G + 170, '#fff', 9, 1); A(1); } };
const N9 = { seed: 60, hr: 23, rio: 60, esc: .42 };
const olhosJ = (t, n, l) => { [[1100, 520, 1.6], [520, 700, 1.2], [1500, 760, 1], [820, 330, .8], [1380, 300, .7], [300, 420, .6]].forEach(([x, y, s], i) => { if (i < n) jacareOlhos(t, x, y + Math.sin(t * 1.5 + i) * 6, s, i === n - 1 || (n > 3 && i >= 3) ? cl(pop(l, (i >= 3 ? (i - 3) * .15 : 0), .3)) : 1); }); };
function jacare(t, x, y, s) { em(x, y, s, 0, () => {   // jacaré de perfil, focinho para a direita; a cena cobre a parte de baixo com a água
  const c = '#4f7a3f', c2 = '#2f4f2a', bar = '#c3cf94'; X.lineJoin = 'round';
  curva([-340, 6], [-470, 10], [-560, -60], [-650, -30], C.tinta, 62); curva([-340, 6], [-470, 10], [-560, -60], [-650, -30], c, 48);                                  // cauda
  X.fillStyle = c; X.strokeStyle = C.tinta; X.lineWidth = 8; X.beginPath(); X.moveTo(-380, 44); X.bezierCurveTo(-360, -70, -120, -92, 40, -70); X.bezierCurveTo(52, -112, 128, -116, 142, -66); X.bezierCurveTo(240, -58, 320, -50, 384, -44); X.bezierCurveTo(400, -66, 444, -62, 452, -34); X.bezierCurveTo(470, -20, 462, 2, 440, 6); X.lineTo(60, 44); X.closePath(); X.fill(); X.stroke();
  poli([[110, 10], [448, -8], [440, 20], [330, 38], [70, 46]], bar, C.tinta, 6);                                                                                    // queixo claro
  for (let i = 0; i < 9; i++) poli([[150 + i * 32, 5 - i * 1.6], [162 + i * 32, 24 - i * 1.6], [174 + i * 32, 4 - i * 1.6]], '#fff', C.tinta, 3);                  // dentes
  linha([[100, 8], [448, -9]], C.tinta, 6);
  for (let i = 0; i < 8; i++) poli([[-330 + i * 44, -60 - Math.sin(i * .5) * 14], [-308 + i * 44, -98 - Math.sin(i * .5) * 14], [-286 + i * 44, -62 - Math.sin((i + 1) * .5) * 14]], c2, C.tinta, 4);   // escamas
  circ(92, -84, 24, '#ffd23f', C.tinta, 6); elip(92, -84, 5, 18, '#000'); circ(86, -92, 5, '#fff'); linha([[62, -106], [124, -112]], C.tinta, 7);               // olho
  elip(420, -50, 7, 4, '#16261a'); for (let i = 0; i < 5; i++) circ(-260 + i * 90, -20 + (i % 2) * 14, 9, c2);
}); }
const M11 = { seed: 70, hr: 15, tr: [[150, 120, 4], [1780, 130, 8]] };

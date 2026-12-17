// gente.js: personagem articulado ("você", piloto de boné vermelho) + poses + outros seres em pé.
// Ângulos: 0 = para baixo, positivo = para frente. qF/jF quadril/joelho da frente, qT/jT de trás, oF/cF ombro/cotovelo frente, oT/cT trás.
const ROUPA = { pele: '#c98d5e', camisa: '#ece4cf', camisa2: '#cfc5aa', calca: '#34476b', calca2: '#273650', bota: '#5a3a22', bone: '#d6402f', bone2: '#a52c20', cabelo: '#2b1d14' };
const CAST = { pele: '#8f5a3a', camisa: '#3f7fbf', camisa2: '#2f659b', calca: '#6b5a3a', calca2: '#54462c', bota: '#3a2a1c', bone: '#d9b66a', bone2: '#b08d45', cabelo: '#1c140e', palha: 1 };
function membro(p, a1, l1, a2, l2, cor, w, fim) {
  const q = [p[0] + Math.sin(a1) * l1, p[1] + Math.cos(a1) * l1], r = [q[0] + Math.sin(a2) * l2, q[1] + Math.cos(a2) * l2];
  X.lineCap = 'round'; X.lineJoin = 'round';
  X.strokeStyle = C.tinta; X.lineWidth = w + 7; X.beginPath(); X.moveTo(...p); X.lineTo(...q); X.lineTo(...r); X.stroke();
  X.strokeStyle = cor; X.lineWidth = w; X.beginPath(); X.moveTo(...p); X.lineTo(...q); X.lineTo(...r); X.stroke();
  if (fim) fim(r, a2); return r;
}
function anda(fase, forca = 1) {
  const s = Math.sin(fase), c = Math.cos(fase);
  return { qF: .42 * s * forca, jF: -.75 * cl(Math.sin(fase + 1.2)) * forca, qT: -.42 * s * forca, jT: -.75 * cl(Math.sin(fase + 1.2 + Math.PI)) * forca, oF: -.45 * s * forca, cF: .35 * forca, oT: .45 * s * forca, cT: .35 * forca, bob: -Math.abs(c) * 5 * forca };
}
const POSE = {
  parado: () => ({}),
  anda: (f, k = 1) => anda(f, k),
  corre: f => Object.assign(anda(f, 1.5), { inc: .2, cF: 1.3, cT: 1.3, boca: 'aberta', sob: -1 }),
  cansado: f => Object.assign(anda(f, .55), { inc: .28, cab: .32, boca: 'triste', sob: 1, suor: .8 }),
  senta: () => ({ alt: 76, qF: 2.0, jF: -1.1, qT: 1.75, jT: -.56, oF: .7, cF: .7, oT: .4, cT: .7, inc: -.1 }),
  sentaTriste: () => ({ alt: 76, qF: 2.0, jF: -1.1, qT: 1.75, jT: -.56, oF: 1.0, cF: .9, oT: .8, cT: 1.0, inc: .2, cab: .4, boca: 'triste', sob: 1 }),
  agacha: () => ({ alt: 52, qF: 1.75, jF: -2.1, qT: 1.5, jT: -2.25, oF: .7, cF: .5, oT: .3, cT: .5, inc: .28 }),
  ajoelha: () => ({ alt: 40, qF: 1.45, jF: -1.45, qT: .25, jT: -2.15, oF: .5, cF: .3, oT: .2, cT: .3, inc: .3, cab: .2 }),
  acena: t => ({ oF: 2.75 + Math.sin(t * 11) * .35, cF: .25, oT: -2.75 - Math.sin(t * 11 + 1) * .35, cT: -.25, alt: -Math.abs(Math.sin(t * 7)) * 22, boca: 'aberta', sob: -1, cab: -.35, jF: -.25 * Math.abs(Math.cos(t * 7)), jT: -.25 * Math.abs(Math.cos(t * 7)) }),
  olhaCima: () => ({ cab: -.5, oF: .25, cF: .3, olho: [1, -2.5] }),
  maoTesta: () => ({ cab: -.42, oF: 2.2, cF: 1.9, olho: [1, -2.5] }),
  bebe: () => ({ oF: .6, cF: 2.3, cab: -.35 }),
  medo: () => ({ inc: -.14, oF: 1.2, cF: 1.4, oT: .9, cT: 1.5, boca: 'O', arregala: 1, sob: -1, qF: .25, qT: -.3 }),
  dor: t => ({ oF: .95, cF: 1.6, oT: .85, cT: 1.75, boca: 'careta', fecha: 1, inc: .18 + Math.sin(t * 9) * .03, cab: .2, suor: 1 }),
  apoia: () => ({ oF: 1.5, cF: .1, inc: .08 }),
  aponta: () => ({ oF: 1.45, cF: .05 }),
  pensa: () => ({ oF: 1.9, cF: 2.2, cab: -.1, sob: 1, olho: [2, -2] }),
  frio: t => ({ oF: .9, cF: 1.9, oT: .8, cT: 2.0, inc: .15 + Math.sin(t * 30) * .015, bob: Math.sin(t * 34) * 1.5, boca: 'careta', sob: 1 }),
  golpe: u => ({ oF: lerp(2.7, .7, io(cl(u))), cF: lerp(.9, .15, io(cl(u))), inc: lerp(-.1, .22, io(cl(u))), qF: .25, qT: -.25 }),
  deita: () => ({ oF: .25, cF: .2, oT: .1, cT: .2, qF: .08, qT: -.02 }),
  vitoria: t => ({ oF: 2.8 + Math.sin(t * 6) * .2, cF: .2, oT: -2.8 - Math.sin(t * 6) * .2, cT: -.2, alt: -Math.abs(Math.sin(t * 6)) * 26, boca: 'sorriso', sob: -1 }),
  vadeia: f => Object.assign(anda(f, .5), { oF: 1.2, cF: .9, oT: 1.0, cT: 1.0, sob: 1 }),
};
// o: esc, sombra (null = sem), barba 0..1, sujo 0..1, cores, rot (corpo inteiro), semBone
function voce(t, x, y, ps = {}, dir = 1, o = {}) {
  if (window.ESTILO === 'palito') return palito(t, x, y, ps, dir, o);
  const R = o.cores || ROUPA, k = o.esc || 1, sujo = o.sujo || 0;
  const camisa = mixc(R.camisa, '#9c9072', sujo * .8), camisa2 = mixc(R.camisa2, '#84795e', sujo * .8);
  if (o.sombra !== null) { X.save(); X.fillStyle = 'rgba(5,15,10,.28)'; X.beginPath(); X.ellipse(x, y + 3, 46 * k, 9 * k, 0, 0, TAU); X.fill(); X.restore(); }
  X.save(); X.translate(x, y); if (o.rot) X.rotate(o.rot); X.scale(k * dir, k);
  const p = Object.assign({ qF: .05, jF: 0, qT: -.05, jT: 0, oF: .15, cF: .2, oT: -.1, cT: .2, inc: 0, alt: 0, bob: 0, cab: 0 }, ps);
  const mao = r => { circ(r[0], r[1], 9, R.pele, C.tinta, 4); };
  const bota = r => { ret(r[0] - 10, r[1] - 9, 32, 17, 6, R.bota, C.tinta, 4); };
  const pe = o.descalco ? (r => { ret(r[0] - 8, r[1] - 7, 28, 13, 6, R.pele, C.tinta, 4); }) : bota;
  const quad = [0, -84 + (p.alt || 0) + (p.bob || 0)];
  membro(quad, p.qT, 42, p.qT + p.jT, 42, R.calca2, 19, pe);
  X.save(); X.translate(...quad); X.rotate(p.inc || 0);
  const omb = [0, -62];
  membro(omb, p.oT, 32, p.oT + p.cT, 30, camisa2, 15, mao);
  if (o.mochila) { ret(-44, -64, 26, 56, 9, '#4c6b3a', C.tinta, 5); ret(-40, -40, 18, 20, 4, '#3d5830'); }
  X.fillStyle = camisa; X.strokeStyle = C.tinta; X.lineWidth = 5; X.beginPath(); X.moveTo(-24, -66); X.quadraticCurveTo(0, -76, 24, -66); X.lineTo(28, 4); X.quadraticCurveTo(0, 10, -26, 4); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = 'rgba(255,255,255,.2)'; X.beginPath(); X.ellipse(-8, -40, 8, 22, 0, 0, TAU); X.fill();
  if (!R.palha) { ret(-22, -70, 16, 7, 2, '#2b3a55'); ret(8, -70, 16, 7, 2, '#2b3a55'); ret(6, -46, 16, 14, 2, null, 'rgba(40,40,40,.45)', 2.5); } // dragonas e bolso de piloto
  if (sujo > .1) { X.fillStyle = `rgba(90,70,40,${sujo * .5})`; circ(10, -22, 9, X.fillStyle); circ(-12, -8, 7, X.fillStyle); circ(-4, -50, 5, X.fillStyle); }
  ret(-27, -4, 56, 10, 2, '#2a2420'); ret(-5, -4, 13, 10, 2, '#d9b44a');
  // cabeça
  X.save(); X.translate(0, -82); X.rotate(p.cab || 0);
  X.fillStyle = R.pele; X.strokeStyle = C.tinta; X.lineWidth = 5; X.fillRect(-6, -6, 14, 12); X.beginPath(); X.ellipse(5, -21, 28, 30, 0, 0, TAU); X.fill(); X.stroke();
  if (o.barba) { X.save(); X.beginPath(); X.ellipse(5, -21, 26, 28, 0, 0, TAU); X.clip(); X.fillStyle = `rgba(43,29,20,${cl(o.barba) * .6})`; X.beginPath(); X.ellipse(10, 8, 30, 15, 0, 0, TAU); X.fill(); X.restore(); }
  X.fillStyle = 'rgba(220,90,70,.22)'; X.beginPath(); X.arc(15, -11, 6, 0, TAU); X.fill();
  elip(-14, -18, 6, 9, R.pele, C.tinta, 4); elip(27, -14, 6, 6, R.pele, C.tinta, 4);
  const pisca = ((t + (o.semente || 0)) % 3.3) < .12 || p.fecha;
  const [ox, oy] = p.olho || [1.5, 0];
  [[8, -24], [21, -24]].forEach(([ex, ey]) => {
    if (pisca) { linha([[ex - 5, ey], [ex + 5, ey]], C.tinta, 3); return; }
    elip(ex, ey, 5.5, p.arregala ? 8.5 : 6.5, '#fff', C.tinta, 2.5); circ(ex + ox, ey + oy, 2.8, C.tinta);
  });
  const sob = p.sob || 0; X.strokeStyle = R.cabelo; X.lineWidth = 4; X.lineCap = 'round';
  X.beginPath(); X.moveTo(3, -34 - sob * 3); X.lineTo(13, -33 + sob * 3); X.moveTo(17, -33 + sob * 3); X.lineTo(26, -34 - sob * 3); X.stroke();
  X.strokeStyle = C.tinta; X.lineWidth = 3.5; X.beginPath();
  const b = p.boca || 'neutra';
  if (b === 'sorriso') { X.arc(18, -2, 8, .3, Math.PI - .3); X.stroke(); }
  else if (b === 'O') { X.fillStyle = '#5a1f1f'; X.ellipse(18, 4, 5, 7, 0, 0, TAU); X.fill(); X.stroke(); }
  else if (b === 'aberta') { X.fillStyle = '#5a1f1f'; X.moveTo(9, 0); X.quadraticCurveTo(18, 16, 27, 0); X.closePath(); X.fill(); X.stroke(); }
  else if (b === 'careta') { X.moveTo(10, 3); X.lineTo(14, 0); X.lineTo(18, 3); X.lineTo(22, 0); X.lineTo(26, 3); X.stroke(); }
  else if (b === 'triste') { X.arc(18, 8, 7, Math.PI + .4, -.4); X.stroke(); }
  else { X.moveTo(12, 2); X.lineTo(25, 1); X.stroke(); }
  if (!o.semBone) {
    if (R.palha) { poli([[-46, -36], [56, -36], [38, -44], [-28, -44]], R.bone, C.tinta, 5); X.fillStyle = R.bone; X.strokeStyle = C.tinta; X.lineWidth = 5; X.beginPath(); X.ellipse(5, -44, 25, 22, 0, Math.PI, 0); X.closePath(); X.fill(); X.stroke(); ret(-20, -50, 50, 6, 2, R.bone2); }
    else { X.fillStyle = R.bone; X.strokeStyle = C.tinta; X.lineWidth = 5; X.beginPath(); X.ellipse(4, -36, 28, 22, 0, Math.PI, 0); X.closePath(); X.fill(); X.stroke(); X.beginPath(); X.moveTo(26, -38); X.quadraticCurveTo(52, -38, 58, -30); X.lineTo(26, -30); X.closePath(); X.fillStyle = R.bone2; X.fill(); X.stroke(); circ(4, -57, 4, R.bone2); }
  } else { X.fillStyle = R.cabelo; X.beginPath(); X.ellipse(2, -40, 27, 16, -.1, Math.PI, 0); X.fill(); }
  if (p.suor) for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; X.fillStyle = `rgba(140,205,255,${(1 - u) * p.suor})`; X.beginPath(); const dx = -18 + i * 16, dy = -30 + u * 50; X.moveTo(dx, dy - 8); X.quadraticCurveTo(dx + 5, dy, dx, dy + 5); X.quadraticCurveTo(dx - 5, dy, dx, dy - 8); X.fill(); }
  X.restore();
  const mF = membro(omb, p.oF, 32, p.oF + p.cF, 30, camisa, 15, mao);
  if (p.prop) { X.save(); X.translate(mF[0], mF[1]); X.rotate(p.propRot === undefined ? -(p.oF + p.cF) * .0 : p.propRot); p.prop(t); X.restore(); }
  X.restore();
  membro(quad, p.qF, 42, p.qF + p.jF, 42, R.calca, 19, pe);
  X.restore();
}
// props de mão (origem na mão)
const pFacao = () => { poli([[-2, 4], [6, 4], [10, -70], [2, -84], [-6, -66]], '#cfd6da', C.tinta, 3.5); ret(-5, -2, 12, 24, 4, '#3a2a1c', C.tinta, 3); };
const pGarrafa = nivel => () => { ret(-9, -40, 18, 46, 6, 'rgba(200,235,255,.9)', C.tinta, 3); if (nivel > 0) { X.fillStyle = '#3d9be0'; X.fillRect(-7, 4 - 42 * nivel, 14, 42 * nivel); } ret(-5, -48, 10, 9, 2, '#2b6fb0'); };
const pIsqueiro = t => { ret(-6, -18, 13, 22, 3, '#e5383b', C.tinta, 3); ret(-5, -24, 11, 7, 2, '#b9c0c4', C.tinta, 2.5); chama(1, -26, .5, t); };
const pLona = t => { const a = Math.sin(t * 9) * .25; X.save(); X.rotate(a); poli([[0, 0], [70, -30], [120, 10], [96, 60], [20, 50]], C.laranja, C.tinta, 4); linha([[20, 10], [90, 20]], '#d85f08', 4); X.restore(); };
const pFruta = () => { circ(4, -6, 13, '#e8a32a', C.tinta, 3.5); linha([[4, -19], [8, -27]], '#3a5a20', 4); };
function chama(x, y, s, t, seed = 0) { // fogo
  em(x, y, s, 0, () => { const f = (a, b, cor) => { X.fillStyle = cor; X.beginPath(); X.moveTo(-a, 0); X.quadraticCurveTo(-a * 1.2, -b * .5, Math.sin(t * 9 + seed) * a * .5, -b - Math.sin(t * 13 + seed) * b * .12); X.quadraticCurveTo(a * 1.2, -b * .5, a, 0); X.closePath(); X.fill(); }; f(26, 74, '#ff7a1a'); f(17, 50, '#ffb52e'); f(9, 28, '#fff2a8'); });
}
// guariba (bugio-ruivo) sentado num galho (origem = ponto onde senta). o: grita, come, cor, olho
function guariba(t, x, y, s, o = {}) {
  em(x, y, s, 0, () => {
    const cor = o.cor || '#b05a2a', esc = o.esc2 || '#7a3a18', barr = o.barriga || '#e0a064', rosto = o.rosto || '#3a2016', tb = o.rosto ? '#5a3018' : '#e9c9a8', g = o.grita ? Math.abs(Math.sin(t * 16)) : 0, bal = Math.sin(t * 1.6) * .03;
    X.lineCap = 'round'; X.lineJoin = 'round';
    const rabo = () => { X.beginPath(); X.moveTo(-34, -24); X.bezierCurveTo(-120, -20, -128, 74, -74, 92); X.bezierCurveTo(-30, 104, -22, 52, -54, 52); };
    rabo(); X.strokeStyle = C.tinta; X.lineWidth = 27; X.stroke(); rabo(); X.strokeStyle = cor; X.lineWidth = 16; X.stroke();
    membro([-24, -118], -.45, 46, .15, 44, esc, 20, r => elip(r[0], r[1] + 2, 15, 11, esc, C.tinta, 4));                 // braço de trás, apoiado no galho
    X.fillStyle = cor; X.strokeStyle = C.tinta; X.lineWidth = 6; X.beginPath(); X.moveTo(-46, -8); X.bezierCurveTo(-70, -92, -44, -156, 6, -156); X.bezierCurveTo(56, -156, 66, -84, 48, -8); X.closePath(); X.fill(); X.stroke();
    elip(8, -70, 27, 46, barr);
    elip(-4, -8, 48, 26, cor, C.tinta, 6, .15); elip(40, 2, 28, 12, esc, C.tinta, 5); elip(-14, 6, 26, 11, esc, C.tinta, 5);    // coxa e pés
    em(10, -176 - g * 5, 1, bal - g * .2 - (o.grita ? .18 : 0), () => {
      circ(-42, -4, 15, cor, C.tinta, 5); circ(-42, -4, 7, barr); circ(42, -4, 15, cor, C.tinta, 5); circ(42, -4, 7, barr);
      circ(0, 0, 48, cor, C.tinta, 6);
      X.fillStyle = rosto; X.beginPath(); X.moveTo(0, -22); X.bezierCurveTo(-14, -42, -40, -24, -32, 4); X.bezierCurveTo(-28, 30, -10, 38, 0, 38); X.bezierCurveTo(10, 38, 28, 30, 32, 4); X.bezierCurveTo(40, -24, 14, -42, 0, -22); X.fill();
      const ox = o.olho === undefined ? 1.5 : o.olho;
      [[-14, -4], [14, -4]].forEach(([ex, ey]) => { circ(ex, ey, 11, '#fff', C.tinta, 3); circ(ex + ox, ey + 1, 5, '#000'); circ(ex + ox - 1.6, ey - 1.6, 1.8, '#fff'); });
      if (o.grita) { linha([[-24, -18], [-6, -12]], '#000', 4); linha([[24, -18], [6, -12]], '#000', 4); }
      elip(0, 14, 8, 5, '#140a06');
      if (o.grita) { elip(0, 28 + g * 3, 13, 9 + g * 9, '#8a2020', '#000', 3); elip(0, 34 + g * 8, 7, 4, '#e07a7a'); }
      else if (o.come) { X.strokeStyle = tb; X.lineWidth = 3.5; X.beginPath(); X.arc(0, 24, 7 + Math.sin(t * 12) * 2, 0, TAU); X.stroke(); }
      else { X.strokeStyle = tb; X.lineWidth = 3.5; X.beginPath(); X.arc(0, 19, 10, .3, Math.PI - .3); X.stroke(); }
    });
    if (o.come) { const m = membro([30, -122], 1.7, 44, 2.7, 40, cor, 20, r => elip(r[0], r[1], 13, 12, esc, C.tinta, 4)); circ(m[0] - 6, m[1] - 16, 14, '#e8a32a', C.tinta, 4); linha([[m[0] - 6, m[1] - 30], [m[0] - 2, m[1] - 38]], '#3a5a20', 4); }
    else if (o.grita) membro([30, -122], 2.3, 46, 2.9, 42, cor, 20, r => elip(r[0], r[1], 13, 12, esc, C.tinta, 4));
    else membro([30, -122], .55, 46, 1.1, 42, cor, 20, r => elip(r[0], r[1], 13, 12, esc, C.tinta, 4));
  });
}
// ================= BONECO PALITO (estilo da série) =================
// Mesmas poses do voce() (qF/jF/qT/jT/oF/cF/oT/cT/inc/alt/cab/prop...). Rosto por ps.cara (nome em CARA) ou pelas chaves boca/sob/olhos/arregala/fecha/suor/lagrima.
// Marca do personagem: faixa vermelha na testa com as pontas soltas. o.cores.palha = chapéu de palha (outros personagens).
const CARA = {
  neutro: {}, feliz: { boca: 'sorriso', olhos: 'feliz', sob: -.4 }, medo: { boca: 'O', sob: -1.3, arregala: 1 }, bravo: { boca: 'reta', sob: 1.5 },
  triste: { boca: 'triste', sob: -1.4 }, dor: { boca: 'careta', olhos: 'dor', suor: 1, sob: 1 }, surpreso: { boca: 'O', arregala: 1, sob: -1.8 },
  pensando: { boca: 'torta', sob: -.3, olho: [2, -3], umaSob: 1 }, exausto: { boca: 'aberta', olhos: 'caido', suor: 1, sob: -1 },
  choro: { boca: 'triste', olhos: 'fechado', lagrima: 1, sob: -1.6 }, desconfiado: { boca: 'reta', olhos: 'semi', sob: 1, olho: [3, 0] }, alivio: { boca: 'sorriso', olhos: 'fechado', sob: -.6 },
};
function palito(t, x, y, ps = {}, dir = 1, o = {}) {
  const k = o.esc || 1, R = o.cores || ROUPA, ink = '#141c18', halo = 'rgba(246,241,228,.92)', pele = '#f6f1e4';
  const p = Object.assign({ qF: .05, jF: 0, qT: -.05, jT: 0, oF: .15, cF: .2, oT: -.1, cT: .2, inc: 0, alt: 0, bob: 0, cab: 0 }, CARA[ps.cara] || {}, ps);
  if (o.sombra !== null) { X.save(); X.fillStyle = 'rgba(5,15,10,.28)'; X.beginPath(); X.ellipse(x, y + 3, 44 * k, 8 * k, 0, 0, TAU); X.fill(); X.restore(); }
  X.save(); X.translate(x, y); if (o.rot) X.rotate(o.rot); X.scale(k * dir, k); X.lineCap = 'round'; X.lineJoin = 'round';
  const osso = (pts, w = 12) => { X.beginPath(); pts.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.strokeStyle = halo; X.lineWidth = w + 7; X.stroke(); X.strokeStyle = ink; X.lineWidth = w; X.stroke(); };
  const S = Math.sin, Co = Math.cos, quad = [0, -84 + (p.alt || 0) + (p.bob || 0)];
  const perna = (a1, a2) => { const q = [quad[0] + S(a1) * 44, quad[1] + Co(a1) * 44], r = [q[0] + S(a2) * 42, q[1] + Co(a2) * 42]; osso([quad, q, r, [r[0] + Co(a2) * 20, r[1] - S(a2) * 20 + 2]]); };
  const braco = (a1, a2) => { const om = [0, -58], q = [om[0] + S(a1) * 32, om[1] + Co(a1) * 32], r = [q[0] + S(a2) * 30, q[1] + Co(a2) * 30]; osso([om, q, r], 11); circ(r[0], r[1], 9, ink, halo, 3); return r; };
  perna(p.qT, p.qT + p.jT);
  X.save(); X.translate(...quad); X.rotate(p.inc || 0);
  braco(p.oT, p.oT + p.cT);
  if (o.mochila) { ret(-34, -62, 24, 46, 9, '#4c6b3a', ink, 4); linha([[-12, -56], [2, -40]], '#3d5830', 5); }
  if (o.carga) o.carga(t);                 // carga nas costas (quadro do tronco: origem no quadril, costas em -x)
  osso([[0, 0], [0, -66]], 13);
  if (o.alca) o.alca(t);                   // alças por cima do tronco
  // cabeça
  X.save(); X.translate(0, -66); X.rotate(p.cab || 0); const hx = 5, hy = -36, HR = 37;
  if (!R.palha && !o.semBone) { const b = Math.sin(t * 5 + x * .01) * 5; X.strokeStyle = ink; X.lineWidth = 15; X.beginPath(); X.moveTo(hx - 30, hy - 14); X.quadraticCurveTo(hx - 62, hy - 12 + b, hx - 80, hy + 6 + b * 1.5); X.moveTo(hx - 30, hy - 10); X.quadraticCurveTo(hx - 56, hy + 6 - b, hx - 66, hy + 28 - b); X.stroke(); X.strokeStyle = R.bone; X.lineWidth = 9; X.stroke(); }
  circ(hx, hy, HR, pele, ink, 6);
  X.save(); X.beginPath(); X.arc(hx, hy, HR - 3, 0, TAU); X.clip();
  if (o.barba > .25) { X.fillStyle = `rgba(60,60,60,${cl(o.barba) * .33})`; X.beginPath(); X.ellipse(hx + 8, hy + 30, 34, 20, 0, 0, TAU); X.fill(); }
  if (!R.palha && !o.semBone) { X.fillStyle = R.bone; X.fillRect(hx - 40, hy - 25, 80, 15); X.fillStyle = R.bone2; X.fillRect(hx - 40, hy - 12, 80, 3); }
  X.restore(); circ(hx, hy, HR, null, ink, 6);
  if (R.palha) { poli([[hx - 58, hy - 20], [hx + 62, hy - 20], [hx + 40, hy - 30], [hx - 36, hy - 30]], R.bone, ink, 5); X.fillStyle = R.bone; X.strokeStyle = ink; X.lineWidth = 5; X.beginPath(); X.ellipse(hx, hy - 30, 30, 24, 0, Math.PI, 0); X.closePath(); X.fill(); X.stroke(); ret(hx - 28, hy - 37, 56, 6, 2, R.bone2); }
  // rosto
  const [ox, oy] = p.olho || [1.5, 0], ey = hy + 6, olhos = p.olhos || 'ponto', pisca = ((t + (o.semente || 0)) % 3.7) < .11 || p.fecha;
  [hx + 6, hx + 23].forEach((ex, i) => {
    X.strokeStyle = ink; X.lineWidth = 4;
    if (olhos === 'feliz') { X.beginPath(); X.arc(ex, ey + 4, 7, Math.PI * 1.1, Math.PI * 1.9); X.stroke(); }
    else if (olhos === 'fechado' || pisca) { X.beginPath(); X.arc(ex, ey - 2, 7, Math.PI * .15, Math.PI * .85); X.stroke(); }
    else if (olhos === 'dor') { const s = i ? -1 : 1; linha([[ex - 6 * s, ey - 7], [ex + 5 * s, ey], [ex - 6 * s, ey + 7]], ink, 4); }
    else if (p.arregala) { elip(ex, ey, 9.5, 12, '#fff', ink, 3.5); circ(ex + ox, ey + oy, 4.2, ink); }
    else { elip(ex + ox * .6, ey + oy * .6, 5, 7.5, ink); if (olhos === 'caido' || olhos === 'semi') { X.fillStyle = pele; X.fillRect(ex - 9, ey - 10, 18, olhos === 'semi' ? 9 : 7); linha([[ex - 8, ey - (olhos === 'semi' ? 1 : 3)], [ex + 8, ey - (olhos === 'semi' ? 1 : 3)]], ink, 3.5); if (olhos === 'caido') { X.beginPath(); X.arc(ex, ey + 6, 8, Math.PI * .2, Math.PI * .8); X.lineWidth = 2.5; X.stroke(); } } }
    const s = p.sob || 0, inY = ey - 17 + 4.5 * s, outY = ey - 17 - 3 * s - (p.umaSob && i ? 7 : 0);
    if (olhos !== 'feliz' || s) linha(i ? [[ex - 7, inY - (p.umaSob ? 7 : 0)], [ex + 8, outY]] : [[ex - 8, outY], [ex + 7, inY]], ink, 4.5);
    if (p.lagrima) { const u = (t * 1.1 + i * .4) % 1; A(.9); X.fillStyle = '#6fc3ff'; X.fillRect(ex - 3, ey + 6, 6, 10 + u * 22); circ(ex, ey + 18 + u * 22, 5, '#6fc3ff'); A(1); }
  });
  if (o.oculos) { ret(hx - 5, ey - 10, 20, 17, 5, '#0d0f12', ink, 3); ret(hx + 17, ey - 10, 20, 17, 5, '#0d0f12', ink, 3); linha([[hx + 15, ey - 4], [hx + 17, ey - 4]], ink, 4); linha([[hx - 5, ey - 5], [hx - 30, ey - 9]], ink, 4); A(.5); linha([[hx - 1, ey - 5], [hx + 6, ey - 5]], '#fff', 2.5); A(1); }
  const mx = hx + 15, my = hy + 23, b = p.boca || 'neutra'; X.strokeStyle = ink; X.lineWidth = 4; X.beginPath();
  if (b === 'sorriso') { X.arc(mx, my - 6, 10, .25, Math.PI - .25); X.stroke(); }
  else if (b === 'O') { X.ellipse(mx, my, 6, 8.5, 0, 0, TAU); X.fillStyle = '#5a1f1f'; X.fill(); X.stroke(); }
  else if (b === 'aberta') { X.moveTo(mx - 11, my - 5); X.quadraticCurveTo(mx, my + 16, mx + 11, my - 5); X.closePath(); X.fillStyle = '#5a1f1f'; X.fill(); X.stroke(); }
  else if (b === 'careta') { X.moveTo(mx - 11, my); X.lineTo(mx - 6, my - 4); X.lineTo(mx - 1, my); X.lineTo(mx + 4, my - 4); X.lineTo(mx + 9, my); X.stroke(); }
  else if (b === 'triste') { X.arc(mx, my + 7, 9, Math.PI + .35, -.35); X.stroke(); }
  else if (b === 'torta') { X.moveTo(mx - 9, my + 2); X.quadraticCurveTo(mx, my - 5, mx + 9, my - 3); X.stroke(); }
  else if (b === 'reta') { X.moveTo(mx - 10, my); X.lineTo(mx + 10, my); X.stroke(); }
  else { X.moveTo(mx - 6, my); X.lineTo(mx + 6, my - 1); X.stroke(); }
  if (p.suor) for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; X.fillStyle = `rgba(110,195,255,${(1 - u) * p.suor})`; X.beginPath(); const dx = hx - 30 + i * 30, dy = hy - 30 + u * 46; X.moveTo(dx, dy - 9); X.quadraticCurveTo(dx + 6, dy, dx, dy + 6); X.quadraticCurveTo(dx - 6, dy, dx, dy - 9); X.fill(); }
  X.restore();
  const mF = braco(p.oF, p.oF + p.cF);
  if (p.prop) { X.save(); X.translate(mF[0], mF[1]); X.rotate(p.propRot === undefined ? 0 : p.propRot); p.prop(t); X.restore(); }
  X.restore();
  perna(p.qF, p.qF + p.jF);
  X.restore();
}

// Ponto do boneco palito em coordenadas de MUNDO, para alinhar água, batida, faísca ou objeto com a boca, a mão ou a cabeça.
// qual: 'boca' | 'mao' (da frente) | 'maoT' | 'cabeca' | 'olho'. Mesmos argumentos do palito().
function pontoPalito(qual, x, y, ps = {}, dir = 1, o = {}) {
  const k = o.esc || 1, p = Object.assign({ oF: .15, cF: .2, oT: -.1, cT: .2, inc: 0, alt: 0, bob: 0, cab: 0 }, CARA[ps.cara] || {}, ps);
  const R = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; let v;
  if (qual === 'mao' || qual === 'maoT') { const a1 = qual === 'mao' ? p.oF : p.oT, a2 = a1 + (qual === 'mao' ? p.cF : p.cT); v = [Math.sin(a1) * 32 + Math.sin(a2) * 30, -58 + Math.cos(a1) * 32 + Math.cos(a2) * 30]; }
  else { const d = qual === 'boca' ? [20, -13] : qual === 'olho' ? [20, -30] : [5, -36], hd = R(d, p.cab || 0); v = [hd[0], hd[1] - 66]; }
  v = R(v, p.inc || 0); const l = [v[0] * k * dir, (v[1] - 84 + (p.alt || 0) + (p.bob || 0)) * k], w = o.rot ? R(l, o.rot) : l; return [x + w[0], y + w[1]];
}

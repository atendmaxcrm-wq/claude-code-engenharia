// cenas0.js: ep. 2 "A Voz" (v2). Blocos 0 a 3: recapitulação, título, a mochila de cintos, a fumaça como isca.
// clareira: fogueira 1 acesa em x = 560 (as outras duas, 960 e 1360, ficaram por acender no fim do ep. 1)
const fogosCla = (t, aceso = 1, esp = 1.5) => [560, 960, 1360].forEach((x, i) => { if (i === 0 && aceso < 0) return; fogueira(t, x, G + 30, 1.25, { apagada: i > 0 || !aceso }); if (i === 0 && aceso) fumaca(t, x, G - 90, 900 + esp * 100, 14 + Math.round(esp * 3), '215,215,205', esp); });
const cla = (t, l, d, o = {}) => mata(t, l, d, Object.assign({ ...CLA, d: () => { fogosCla(t, o.aceso === undefined ? 1 : o.aceso, o.esp || 1.5); if (o.grossa) fumacaGrossa(t, 560, G - 60, 1000, 1.5); if (o.v) o.v(); } }, o.m || {}));
// ===== BLOCO 0: onde paramos =====
Q(0, 0, (t, l, d) => mata(t, l, d, { ...SIT, c: [1100, 1.15, 1130, 1.25], d: () => { sit(t, 1); caixa(t, 800, G + 6, .62); V(t, 600, { cara: 'triste', olho: [2, 1] }, 1); } }));
QW(0, 0, 'caixa', (t, l, d) => { X.fillStyle = ESC; X.fillRect(0, 0, W, H); caixa(t, CX, 900, 1.7, { brilho: .5, treme: tw(t, 0, 0, 'bate', .5) > 0 && tw(t, 0, 0, 'bate', .5) < 1 ? 3 : 0 }); [['BATE', 420, 'bate'], ['BEBE ÁGUA', 960, 'bebe'], ['FALA', 1500, 'fala']].forEach(([n, x, w], i) => pilula(x, 300 + (i % 2) * 90, n, tw(t, 0, 0, w, .3), { tam: 64 })); vinheta(.6); });
Q(0, 1, (t, l, d) => mata(t, l, d, { ...RIO3, c: [960, 1, 960, 1.06], d: (t2, l2, d2, u) => { const x = lerp(2300, 1150, eo(u)); naAgua(t, x, 1.2, 1); for (let i = 0; i < 7; i++) { A(.5 * (1 - u)); elip(x + 120 + i * 90, G - 66 - i * 12 * (1 - u), 40 + i * 12, 22, '#dff3f7', null); A(1); } }, s: () => pilula(CX, 170, 'DIA 3', pr(l, .1, .3), { tam: 70 }) }));
const RB = { seed: 80, hr: 9.5, tr: false };                                  // curva do rio vista da margem: rio atrás, homens em terra
const HX = [760, 980, 1200];                                                    // fuzil, rastreador, gaiola
const tresMargem = (t, o = {}) => { rioFundo(t); hidroNoRio(t, 1640, 1.1); HX.forEach((x, i) => { if (i >= (o.n === undefined ? 3 : o.n)) return; const xx = x - (o.dx || 0); hm(t, i, xx, Object.assign(o.anda ? POSE.anda(-xx / 22) : {}, i === 1 ? { oF: 1.3, cF: .3 } : {}), -1); }); };
Q(0, 2, (t, l, d) => mata(t, l, d, { ...RB, c: [1080, 1.2, 1090, 1.27], d: () => tresMargem(t, { n: 1 + Math.floor(l * 2.4) }), s: () => HX.forEach((x, i) => { const [sx, sy] = tela(x, G - 420); numerao(String(i + 1), sx, sy, 110, pop(l, .1 + i * .42, .25)); }) }));
const closeH = (i, nome, cor) => (t, l, d) => mata(t, l, d, { ...RB, chao: 900, c: [HX[i], 2.0, HX[i], 2.12], d: () => tresMargem(t), s: () => pilula(CX, 170, nome, pr(l, .08, .3), Object.assign({ tam: 68 }, cor || {})) });
QW(0, 2, 'fuzil', closeH(0, 'FUZIL', { cor: '#ff5a4d', txt: '#fff', ponto: '#fff' }));
QW(0, 2, 'aparelho', closeH(1, 'LUZ VERDE', { cor: '#4dff7a' }));
QW(0, 2, 'gaiola', closeH(2, 'GAIOLA VAZIA'));
Q(0, 3, (t, l, d) => mata(t, l, d, { ...RB, c: [1000 - l * 110, 1.25, 976 - l * 110, 1.25], d: () => tresMargem(t, { anda: 1, dx: l * 130 }) }));
QW(0, 3, 'fumaça', (t, l, d) => mata(t, l, d, { ...CLA, chao: 860, c: [700, 1, 700, .95], d: () => { fogosCla(t, 1, 1.6); fumacaGrossa(t, 560, G - 60, 1000, 1.3); }, s: () => { const [sx, sy] = tela(640, G - 470); seta(sx + 560, sy + 250, sx + 70, sy + 30, C.verm, 16, pr(l, .1, .45)); pilula(sx + 640, sy + 320, 'A SUA FUMAÇA', pr(l, .05, .3), { tam: 60 }); } }));
// ===== BLOCO 1: o que você vai descobrir hoje =====
Q(1, 0, (t, l, d) => painel(t, l, d, { cor: ESC, cor2: '#15202a', d: () => { const P = w => w === 'dez' ? pop(l, 0, .3) : pop(t - TW(1, 0, w), 0, .3); em(420, 480, P('dez'), 0, () => { circ(0, 0, 190, '#1a232b', C.verm, 14); texto('10:00', 0, 8, 110, '#fff'); }); em(960, 480, P('facão') * 1.2, .3, () => ITEM.facao()); if (P('mão') > 0) palma(1500, 500, .9 * P('mão'), 1, t); [['MINUTOS', 420, 'dez'], ['FACÃO', 960, 'facão'], ['MÃO CORTADA', 1500, 'mão']].forEach(([n, x, w]) => { A(cl(P(w))); texto(n, x, 820, 54, C.amarelo); A(1); }); } }));
Q(1, 1, (t, l, d) => { X.fillStyle = ESC; X.fillRect(0, 0, W, H); gaiola(CX - 330, 860, 3.2 * pop(l, 0, .4)); pilula(1380, 380, 'O QUE ELES VIERAM BUSCAR', pr(l, .2, .3), { tam: 46 }); numerao('?', 1380, 640, 300, pr(l, .5, .3), '#fff'); vinheta(.6); });
Q(1, 2, (t, l, d) => { X.fillStyle = ESC; X.fillRect(0, 0, W, H); caixa(t, 620, 900, 1.5, { brilho: .6 }); vozDe(1330, 430, 'A SUA VOZ', tw(t, 1, 2, 'imitar', .3), AZ, { tam: 100, cauda: [-380, 250] }); vinheta(.6); });
Q(1, 3, (t, l, d) => { pista(t, l, d, { c: [1100, 500, 2.3, 2.45], galpao: 0, d: () => capanga(t, 1150, 900, { cara: 'bravo', oF: 1.5, cF: .15, inc: .1 }, 2) }); sepia(); });
QW(1, 3, 'nunca', regra('NÃO ABRA'));
Q(2, 0, (t, l, d) => { X.fillStyle = '#080c10'; X.fillRect(0, 0, W, H); texto('HOJE', CX, 170, 80, '#9fb4c4', { peso: 800 }); const u = tw(t, 2, 0, 'abrir', .5); em(CX, 640, 4.2, 0, () => { X.save(); X.translate(22 * u, -30 * u); X.rotate(.5 * u); X.strokeStyle = C.tinta; X.lineWidth = 17; X.beginPath(); X.arc(0, -22, 22, Math.PI, 0); X.stroke(); X.strokeStyle = '#c3cace'; X.lineWidth = 9; X.stroke(); X.restore(); ret(-32, -22, 64, 56, 10, '#e0b030', C.tinta, 6); circ(0, 2, 8, C.tinta); ret(-3, 2, 6, 16, 2, C.tinta); }); vinheta(.6); });
QT(FR[I(2, 0)].e + .45, (t, l, d) => titulo(t, l));
// ===== BLOCO 3: a mochila =====
// clareira: fogueira 1 acesa em x = 560 (as outras duas, 960 e 1360, ficaram por acender no fim do ep. 1)
Q(3, 0, (t, l, d) => cla(t, l, d, { m: { c: [900, 1.45, 860, 1.6] }, v: () => { caixa(t, 760, G + 6, .62); V(t, 1130, { cara: 'bravo', olho: [3, 1] }, -1); } }));
// levantando a caixa: ela vai ANTES do boneco, na frente do peito; os braços (desenhados depois) abraçam a caixa
const carrega = (t, x, pernas, extra = {}) => { caixa(t, x + 96, G - 138 + (pernas.bob || 0) * 1.5, .5, { rot: .05 }); V(t, x, Object.assign({}, pernas, { oF: 1.0, cF: .7, oT: .85, cT: .8, inc: .12, cara: 'dor', suor: 1 }, extra), 1); };
Q(3, 1, (t, l, d) => cla(t, l, d, { m: { c: [900, 1.6, 910, 1.7], chao: 860, s: () => { const [sx, sy] = tela(1090, G - 200); numerao('8 KG', sx, sy, 130, tw(t, 3, 1, 'oito', .35)); } }, v: () => carrega(t, 800, { qF: .1, qT: -.1 }) }));
QW(3, 1, 'ninguém', (t, l, d) => cla(t, l, d, { m: { c: [960 + l * 40, 1.45, 970 + l * 40, 1.45], chao: 860, s: () => xis(CX, 430, 150, tw(t, 3, 1, 'braço', .3)) }, v: () => { const x = 760 + l * 90; carrega(t, x, anda(x / 16, .8), { inc: .3, boca: 'aberta' }); } }));
// dentro do avião caído (corte): arranca o cinto do banco
Q(3, 2, (t, l, d) => mata(t, l, d, { ...SITM, chao: 800, c: [1010, 1.5, 1020, 1.62], d: () => destrocoCorte(t, 1000, G + 30, 1.25, { dentro: () => {
  const u = io(pr(l, .25, .45)), ps = { oF: lerp(1.7, 1.0, u), cF: lerp(.1, 1.2, u), oT: .5, cT: .6, inc: lerp(.16, -.2, u), qF: .3, qT: -.3, cara: 'bravo' }, m = pontoPalito('mao', 60, -6, ps, 1, { esc: .9 });
  linha([[214, -128], m], C.tinta, 11); linha([[214, -128], m], '#c9a24a', 6); dP(t, 60, ps, 1);
  if (u > .9) { const p = pr(l, .66, .4); for (let i = 0; i < 6; i++) { A(1 - p); linha([[214 + Math.cos(i) * 14, -128 + Math.sin(i) * 14], [214 + Math.cos(i) * (30 + p * 40), -128 + Math.sin(i) * (30 + p * 40)]], C.amarelo, 6); } A(1); }
} }), s: () => pilula(CX, 150, 'CINTOS DE SEGURANÇA', pr(l, .15, .3), { tam: 52 }) }));
QW(3, 2, 'amarra', (t, l, d) => close(t, l, d, { fundo: 'chao', d: () => { caixa(t, CX, 900, 1.7); const u = eo(pr(l, .05, .9)); [-1, 1].forEach(s => { const x0 = CX + s * 150, pts = k => { X.beginPath(); X.moveTo(x0, 590); X.bezierCurveTo(x0 + s * 250 * u, 560, x0 + s * 250 * u, 880, x0 + s * 20, 884); }; pts(); X.strokeStyle = C.tinta; X.lineWidth = 40; X.lineCap = 'round'; X.stroke(); pts(); X.strokeStyle = '#c9a24a'; X.lineWidth = 28; X.stroke(); pts(); X.strokeStyle = '#a8843a'; X.lineWidth = 3; X.setLineDash([14, 12]); X.stroke(); X.setLineDash([]); ret(x0 - 26, 566, 52, 44, 8, '#b9c0c4', C.tinta, 6); }); pilula(CX, 170, 'UM EM CADA ALÇA', pr(l, .3, .3), { tam: 56 }); } }));
QW(3, 2, 'mochila', (t, l, d) => cla(t, l, d, { m: { c: [790, 1.75, 800, 1.9], chao: 880 }, v: () => VB(t, 780, { cara: 'bravo', oF: .5, cF: 1.4, oT: .3, cT: .5 }, 1) }));
// inventário: o que ele leva (mesmo desenho do ep. 1, na ordem em que a frase fala)
const INV2 = [['facao', 'FACÃO', .8], ['isqueiro', 'ISQUEIRO', 1], ['garrafa', "GARRAFA D'ÁGUA", .95], ['lona', 'LONA', 1.05]];
const inv2 = n => (t, l, d) => { HUDON = false; const pos = i => [400 + i * 385, 470], z = lerp(1.08, 1.02, eo(pr(l, 0, .9))); X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-CX, -CY); FUNDO.chao(t);
  for (let i = 0; i <= n; i++) { const [x, y] = pos(i), p = i === n ? pop(l, 0, .45) : 1; A(.3); elip(x + 10, y + 150, 170, 34, '#000'); A(1); em(x, y, INV2[i][2] * p * 1.3, i === n ? (1 - p) * .5 : 0, () => ITEM[INV2[i][0]](t, { aceso: 0 })); if (i === n) pilula(x, y + 250, INV2[i][1], pr(l, .1, .3), { tam: 44 }); else { A(.9); texto(INV2[i][1], x, y + 250, 38, '#f3ecdc', { peso: 800, contorno: '#0a1410', lw: 10 }); A(1); } }
  X.restore(); vinheta(.5); };
Q(3, 3, inv2(0)); QW(3, 3, 'isqueiro', inv2(1)); QW(3, 3, 'garrafa', inv2(2)); QW(3, 3, 'lona', inv2(3));
// folha verde na fogueira: as folhas saem da mão (pontoPalito) e caem no fogo em arco
Q(3, 4, (t, l, d) => cla(t, l, d, { m: { c: [660, 1.6, 650, 1.7], chao: 870 }, v: () => VB(t, 760, { cara: 'bravo', olho: [3, 2], oF: .4, cF: .4 }, -1) }));
QW(3, 4, 'joga', (t, l, d) => cla(t, l, d, { esp: 1.5 + pr(l, .5, 1.2) * 1.0, m: { c: [650, 1.7, 640, 1.75], chao: 870 }, v: () => {
  const ciclo = (l * 1.3) % 1, ps = { cara: 'bravo', olho: [3, 2], oF: lerp(.2, 1.5, io(cl(ciclo * 2))), cF: .3, inc: .08 }; VB(t, 760, ps, -1);
  const m = pontoPalito('mao', 760, G, { oF: 1.5, cF: .3, inc: .08 }, -1, { esc: 1.5 });
  for (let i = 0; i < 5; i++) { const u = pr(l, .1 + i * .35, .7); if (u <= 0 || u >= 1) continue; const x = lerp(m[0], 566, u), y = lerp(m[1], G - 20, u) - Math.sin(u * Math.PI) * 130; folhao(x, y, .3, u * 5 + i, i % 2 ? '#3fae5a' : '#2f8f4e'); }
} }));
const fumacao = (t, l, d, o = {}) => mata(t, l, d, Object.assign({ ...CLA, chao: 860, c: [760, 1, 760, .94], d: () => { fogosCla(t, 1, 1.6); fumacaGrossa(t, 560, G - 60, 1000, 1.5); if (o.v) o.v(); } }, o.m || {}));
QW(3, 4, 'fumaça', (t, l, d) => fumacao(t, l, d));
// a isca: o círculo e a etiqueta são ancorados na fogueira (tela(wx, wy)), não em ponto fixo da tela
const isca = (l, p, so) => { const [sx, sy] = tela(560, G - 60), [tx, ty] = tela(600, G - 560); X.save(); X.setLineDash([30, 22]); X.lineDashOffset = -l * 60; elip(sx, sy, 170 * p, 110 * p, null, C.amarelo, 12); X.restore(); if (so) return; pilula(tx + 330, ty + 150, 'ISCA', p, { tam: 90 }); seta(tx + 250, ty + 190, sx + 150, sy - 70, C.amarelo, 12, cl(p)); };
Q(3, 5, (t, l, d) => fumacao(t, l, d, { m: { s: () => isca(l, pop(t - TW(3, 5, 'fumaça'), 0, .35)) } }));
QW(3, 5, 'lugar', (t, l, d) => cla(t, l, d, { grossa: 1, m: { c: [980, 1.2, 1000, 1.2], chao: 860, s: () => isca(l, 1, 1) }, v: () => { const x = 900 + l * 190; VB(t, x, Object.assign(POSE.anda(x / 22), { cara: 'bravo' }), 1); } }));

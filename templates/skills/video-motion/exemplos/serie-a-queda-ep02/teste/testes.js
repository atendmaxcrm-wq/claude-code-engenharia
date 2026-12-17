// testes.js: cenas de teste das peças novas do ep. 2 (ver com: python3 teste/ver.py todos 1.0)
const TESTES = [
  (t, l, d) => mata(t, l, d, { ...CLA, c: [960, 1.5, 960, 1.5], d: () => { fogos3(t, l, i => i === 0); VB(t, 760, POSE.anda(t * 5), 1); VB(t, 1160, { cara: 'bravo' }, -1); } }),
  (t, l, d) => mata(t, l, d, { ...IGA, chao: 680, c: [960, 1.5, 960, 1.5], d: () => { noRio(t, 760, nivel(IGA), Object.assign(POSE.vadeia(t * 3), { cara: 'desconfiado' }), 1); noRio(t, 1250, nivel(IGA), Object.assign(POSE.vadeia(t * 3), { cara: 'bravo' }), -1); }, f: () => { marola(t, 760, nivel(IGA), { dir: 1 }); marola(t, 1250, nivel(IGA), { dir: -1 }); } }),
  (t, l, d) => mata(t, l, d, { ...SUM, c: [SX - 150, 1.0, SX - 150, 1.0], d: () => { sumaumaFundo(); V(t, VAO, Object.assign(POSE.agacha(), { cara: 'medo' }), -1); sumaumaFrente(); hm(t, 2, SX - 520, {}, 1); hm(t, 1, SX - 700, { oF: 1.3, cF: .3 }, 1); } }),
  (t, l, d) => mata(t, l, d, { ...SUM, chao: 860, c: [VAO - 80, 1.6, VAO - 80, 1.6], d: () => { sumaumaFundo(); esconderijo(t); sumaumaFrente(); } }),
  (t, l, d) => mata(t, l, d, { seed: 80, hr: 9.5, tr: false, c: [1000, 1.2, 1000, 1.2], d: () => { rioFundo(t); hidroNoRio(t, 1500, 1.1); [0, 1, 2].forEach(i => hm(t, i, 1000 - i * 190 - t * 40, POSE.anda(t * 6 + i), -1)); } }),
  (t, l, d) => mata(t, l, d, { ...IGA, rio: 70, c: [860, 1.25, 860, 1.25], d: () => { barranco(560, 1040, 340); const u = .5, x = lerp(590, 1010, u), y = lerp(G - 340, G, u); VB(t, x, { qF: .55, jF: -.7, qT: -.25, jT: -.5, oT: -2.3, cT: -.4, oF: .9, cF: .5, inc: -.22, cara: 'desconfiado' }, 1, { y }); } }),
  (t, l, d) => { FUNDO.casca(t); picapau(t, 420, 420, 2, Math.max(0, Math.sin(t * 20)), 1); picapau(t, 900, 420, 2, 0, -1); cutia(t, 1400, 420, 1.4, 1); ourico(380, 860, 1.2); ourico(760, 860, 1.2, 1); castanha(1050, 860, 2); pedra(1300, 860, 1.6); rastreadorG(t, 1620, 840, 1, { fita: 1 }); },
  (t, l, d) => { FUNDO.agua(t); troncoBoia(t, 700, 400, 1.4, 1); rastreadorG(t, 1400, 420, 1.6, { tela: () => { X.fillStyle = '#0c2a18'; X.fillRect(-100, -50, 122, 100); circ(-40 + Math.sin(t) * 20, 0, 9, '#4dff7a'); } }); papagaioSil(520, 820, .5); olhosAve(t, 1300, 860, .8, 1); },
];

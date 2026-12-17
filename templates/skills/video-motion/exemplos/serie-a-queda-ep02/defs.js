// defs.js: ajudantes de cena herdados do ep. 1 (gerado das cenas1-4.js do ep01, sem as cenas).
// cenas1.js: "A Queda", episódio 1. Abertura (frases 0 a 17) + cartão de título. q(frase | [frase, palavra], desenho(t, l, d)).
const SH = [];
function q(a, fn) { SH.push({ a: Array.isArray(a) ? F(a[0], a[1], a[2]) : F(a), fn }); }
const pw = (t, i, w, dur = .4, n = 1) => pr(t, F(i, w, n), dur);
const V = (t, x, pose, dir = 1, o = {}) => voce(t, x, o.y === undefined ? G : o.y, pose, dir, Object.assign({ esc: 1.5 }, o));
const olhosEsc = (x, y, s, t, cor = '#ffe27a', seed = 0) => { if (((t * .7 + seed) % 2.3) < .12) return; em(x, y, s, 0, () => { A(.35); circ(-16, 0, 16, cor); circ(16, 0, 16, cor); A(1); elip(-16, 0, 9, 6, cor); elip(16, 0, 9, 6, cor); elip(-16, 0, 2.5, 6, '#000'); elip(16, 0, 2.5, 6, '#000'); }); };
const SIT = { seed: 4, hr: 14.5, rio: 74, tr: [[230, 120, 3], [860, 100, 8], [1900, 130, 5]] };
const aviaoPista = t => aviao(t, 1250, 760, 1.5, 0, { helice: 0, pa: 0 });
// ===== a encomenda =====
const capanga = (t, x, y, ps, esc = 1.5) => palito(t, x, y, ps, -1, { esc, cores: CAPANGA, oculos: 1, semente: 1.3 });
const regra = (txt, x) => (t, l, d) => { pista(t, l, d, { c: [960, 620, 1.7, 1.75], galpao: 0, d: () => caixa(t, 960, 880, 1.25) }); X.fillStyle = 'rgba(0,0,0,.5)'; X.fillRect(0, 0, W, H); selo(CX, 480, txt, pr(l, 0, .28), { tam: 170, fundo: 'rgba(20,0,0,.7)' }); };
// ===== o motor =====
const tanque = (t, l, d, n, seco) => painel(t, l, d, { cor: '#101a22', cor2: '#162733', d: () => { em(CX, 520, 1, 0, () => { ret(-520, -170, 1040, 340, 150, '#0c1318', '#f6f1e4', 12); X.save(); X.beginPath(); X.roundRect(-506, -156, 1012, 312, 138); X.clip(); X.fillStyle = seco ? C.verm : '#3fd07a'; X.fillRect(-520, 160 - 320 * n, 1040, 320 * n); A(.25); X.fillStyle = '#fff'; X.fillRect(-520, 160 - 320 * n, 1040, 14); A(1); X.restore(); }); texto(seco ? 'AGORA' : 'NA DECOLAGEM', CX, 200, 60, '#9fb4c4', { peso: 800 }); numerao(seco ? 'SECO' : 'CHEIO', CX, 520, 190, pop(l, .1, .4), seco ? '#ff5a4d' : '#fff'); if (seco) for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4) % 1; A(1 - u); em(CX + 380, 700 + u * 220, .7, 0, () => gota(0, 0, 1, '#e8a32a')); A(1); } } });
// ===== as batidas =====
const TOCS = [[620, 330, -.12], [1330, 300, .1], [960, 820, -.05]];
// ===== o que vem =====

// cenas2.js: "A Queda" ep. 1, frases 18 a 64 (a queda, dia 1, o localizador, fato real, fogo com dinheiro, primeira noite).
const escuro = a => { A(a); X.fillStyle = '#04080f'; X.fillRect(0, 0, W, H); A(1); };
const busto = (t, ps, x = 760, o = {}) => palito(t, x, 1420, ps, 1, Object.assign({ esc: 4.2, sombra: null, semente: 2 }, o));
const sit = (t, fum) => destroco(t, 1400, G + 110, 1.55, { fumaca: fum });
const semX = (ic, txt) => (t, l, d) => painel(t, l, d, { d: () => { em(CX, 480, pop(l, 0, .35), 0, ic); xis(CX, 480, 230, pr(l, .2, .3)); texto(txt, CX, 170, 84, '#fff'); } });
// ===== BLOCO 3: a queda =====
// ===== BLOCO 4: dia 1 =====
const corre = (t, l) => mata(t, l, 9, { ...SIT, c: [860, 1.25, 980, 1.25], d: () => { sit(t, 1); V(t, 260 + l * 260, Object.assign(POSE.corre(l * 13), { cara: 'medo' }), 1); }, s: () => grito('SOCORRO!!', 440 + l * 260, G - 400, pr(l, .4, .3), '#fff', 84) });
// ===== BLOCO 5: o localizador =====
const semBat = (t, l, z) => close(t, l, 3, { fundo: 'escuro', z0: z, z1: z + .08, d: () => { ret(260, 200, 1400, 640, 30, '#c9cfd3', C.tinta, 10); X.save(); X.setLineDash([30, 20]); ret(620, 330, 680, 380, 20, '#1a1f23', '#ff5a4d', 9); X.restore(); curva([620, 430], [520, 440], [470, 520], [400, 500], C.tinta, 22); curva([620, 430], [520, 440], [470, 520], [400, 500], C.verm, 12); curva([620, 600], [520, 610], [480, 560], [410, 590], C.tinta, 22); curva([620, 600], [520, 610], [480, 560], [410, 590], '#222', 12); ret(380, 478, 60, 44, 6, '#e9dcb4', C.tinta, 5); ret(390, 568, 60, 44, 6, '#e9dcb4', C.tinta, 5); } });
// ===== BLOCO 6: fato real =====
// ===== BLOCO 7: fogo com dinheiro =====
const TARDE = { ...SIT, hr: 17.7 };
// ===== BLOCO 8: primeira noite =====
const NOI = { ...SIT, hr: 22.5 };
// primeira noite: DENTRO do avião caído, visto em corte (a caixa continua presa atrás do banco). dentro() desenha no espaço da cabine (piso y = 0).
const corteNoite = (t, l, d, dentro, o = {}) => mata(t, l, d, Object.assign({ ...NOI, esc: .4, chao: 800, c: [962, 1.3, 968, 1.38], luz: [[1000, G - 130, 700, 1]], d: () => destrocoCorte(t, 1000, G + 30, 1.25, { dentro: () => { caixaPresa(t, o.caixa || {}); dentro(); }, fora: o.fora }) }, o.m || {}));
const dP = (t, x, ps, dir = 1, o = {}) => palito(t, x, -6, ps, dir, Object.assign({ esc: .9, sombra: null, semente: 2 }, o));
const sentado = (t, extra = {}) => dP(t, 20, Object.assign(POSE.senta(), { cara: 'medo', oF: 1.5, cF: 1.2 }, extra), 1);
const assustado = (t, l, d, extra) => corteNoite(t, l, d, () => sentado(t), { m: { s: extra } });
const balOnca = (t, p, x) => { balao(1260, 330, 620, 380, p, () => { X.fillStyle = '#1b3a2c'; X.fillRect(-320, -200, 640, 400); em(-20, 130, 1.05, 0, () => onca(t, 0, 0, 1, 1)); }, [-1, 1]); if (x > 0) xis(1260, 330, 150, x); };
// (a versão 2 mostrava esta sequência do lado de fora do avião; o dono pediu DENTRO, como a narração diz)

const tocN = (t, l, n, cor, dt = .32) => { for (let i = 0; i < n; i++) { const x = 560 + (i % 5) * 200 + (n < 4 ? 200 : 0), y = 260 + Math.floor(i / 5) * 200 + (i % 2) * 40; toc(x, y, pr(l, i * dt, .16), (i % 2 ? .1 : -.1), 100); } };
const psBate = on => ({ alt: 14, qF: .5, jF: -1.0, qT: .3, jT: -.85, oT: 2.9, cT: on ? .15 : .7, oF: .3, cF: .5, cab: -.25, cara: 'desconfiado' });
const eco = (t, l, n) => painel(t, l, 3, { cor: '#0b1016', cor2: '#121a24', d: () => { texto('VOCÊ', 480, 250, 60, '#9fb4c4', { peso: 800 }); texto('A CAIXA', 1440, 250, 60, C.amarelo, { peso: 800 }); linha([[CX, 200], [CX, 860]], '#243240', 6); for (let i = 0; i < n; i++) { const x = (n > 3 ? 250 : 380) + i * (n > 3 ? 110 : 200), p1 = pop(l, i * .12, .2), p2 = pop(l, .7 + i * .12, .2); circ(x, 520, 40 * p1, '#f6f1e4', '#0a1410', 6); circ(x + 960, 520, 40 * p2, C.amarelo, '#0a1410', 6); } numerao(String(n), 480, 760, 150, pop(l, .1, .3), '#fff'); numerao(String(n), 1440, 760, 150, pop(l, .8, .3)); } });

// cenas3.js: "A Queda" ep. 1, frases 65 a 111 (dia 2: sede, fome, o tanque, tocandira, a caixa respira, jacaré; segunda noite: a voz).
const jeitoN = (n, nome) => (t, l, d) => painel(t, l, d, { cor: '#240c0e', cor2: '#34141a', d: () => { numerao(n + 'º', 560, 430, 380, pop(l, 0, .4), C.verm); texto('JEITO DE MORRER AQUI', 560, 690, 50, '#f3ecdc', { peso: 800 }); const p = pop(l, .25, .4); if (p > 0) { em(1300, 380, p, 0, () => caveira(0, 0, 2.2)); numerao(nome, 1300, 650, 140, p, '#fff'); } } });
const lente = (t, p) => { if (p <= 0) return; X.save(); X.translate(1300, 520); X.scale(mola(p), mola(p)); circ(0, 0, 250, '#2f7f8f', C.tinta, 14); X.save(); X.beginPath(); X.arc(0, 0, 240, 0, TAU); X.clip(); for (let i = 0; i < 9; i++) { const x = (h(i) - .5) * 380 + Math.sin(t * 2 + i) * 30, y = (h(i + 3) - .5) * 380 + Math.cos(t * 1.7 + i) * 30; X.save(); X.translate(x, y); X.rotate(t + i); elip(0, 0, 44, 20, i % 2 ? '#9fe07a' : '#e5d04a', C.tinta, 5); linha([[44, 0], [70, Math.sin(t * 9 + i) * 16], [96, 0]], C.tinta, 5); circ(-16, -4, 5, C.tinta); X.restore(); } X.restore(); linha([[176, 176], [330, 330]], C.tinta, 44); linha([[176, 176], [330, 330]], '#6b4a2b', 30); X.restore(); };
const D2 = { seed: 12, hr: 12.5, tr: [[380, 110, 2], [1500, 130, 6]] };
// ===== BLOCO 9: dia 2, sede =====
// bebendo: o pedaço cortado encosta na boca, inclinado para cima, e a água escorre da ponta de baixo (pontos calculados pelo boneco, não no olho)
// ===== BLOCO 10: fome =====
// ===== BLOCO 11: o tanque e o Bené =====
const asa = (t, marcas) => { FUNDO.folhas(t); poli([[-40, 300], [1960, 220], [1960, 640], [-40, 760]], C.branco, C.tinta, 10); poli([[-40, 660], [1960, 560], [1960, 640], [-40, 760]], C.verm, C.tinta, 8); circ(700, 460, 90, '#c9cfd3', C.tinta, 9); circ(700, 460, 56, '#8b949a', C.tinta, 7); linha([[660, 460], [740, 460]], C.tinta, 9); marcas(); vinheta(.5); };
const tresOk = (t, ate) => asa(t, () => { [['tampa', 700, 'TAMPA NO LUGAR'], ['furo', 1200, 'SEM FURO'], ['mancha', 1620, 'SEM VAZAMENTO']].forEach(([w, x, nome], i) => { const p = pr(t, F(76, w), .25); if (p <= 0) return; okv(x, 420, 60, p, '#1f9d55'); A(cl(p)); texto(nome, x, 200, 46, '#fff', { contorno: '#0a1410', lw: 10 }); A(1); }); });
const sepia = () => { A(.38); X.fillStyle = '#3a2008'; X.fillRect(0, 0, W, H); A(1); };
const bene = (t, x, y, ps, esc = 1.5, dir = -1) => palito(t, x, y, ps, dir, { esc, cores: BENE, semente: .7 });
// ===== BLOCO 12: tocandira =====
// ===== BLOCO 13: a caixa respira =====
const T2 = { ...SIT, hr: 15.5 };
const raioX = (t, l, mexe) => { X.fillStyle = '#0d1418'; X.fillRect(0, 0, W, H); em(CX, 600, 1, 0, () => { X.save(); X.setLineDash([30, 20]); ret(-520, -280, 1040, 560, 30, 'rgba(120,160,190,.08)', '#7fb0d0', 9); X.restore(); const x = Math.sin(t * (mexe ? 7 : 2.4)) * 280, y = Math.cos(t * (mexe ? 9 : 3.1)) * 60 + 80; A(.85); elip(x, y, 150, 120, '#000'); A(1); numerao('?', x, y, 170, 1, '#7fb0d0'); }); vinheta(.6); };
const fundoCaixa = (t, l, z, fn) => { X.fillStyle = '#12171a'; X.fillRect(0, 0, W, H); X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-CX, -CY); ret(160, 180, 1600, 700, 26, '#7d8a96', C.tinta, 10); for (let i = 0; i < 6; i++) linha([[300 + i * 265, 220], [300 + i * 265, 840]], '#6b7782', 10); for (let i = 0; i < 9; i++) circ(500 + i * 115, 760, 15, '#0a0d0f', '#58626b', 5); if (fn) fn(); X.restore(); vinheta(.55); };
const tracos = (t, l, n) => fundoCaixa(t, l, 1.25, () => { for (let i = 0; i < n; i++) { const x = 330 + (i % 21) * 62 + Math.floor((i % 21) / 5) * 14, y = 300 + Math.floor(i / 21) * 190; linha([[x, y], [x + 8, y + 130]], '#e9e2cf', 9); } });
// ===== BLOCO 14: jacaré =====
// ===== BLOCO 15: segunda noite, a voz =====
const ABR = { seed: 50, hr: 22.5, tr: [[560, 110, 3], [1380, 110, 7]], esc: .3 };
const abrigo = (t, extra, o = {}) => (l, d) => mata(t, l, d, Object.assign({ ...ABR, chuva: 1, c: [980, 1.3, 990, 1.36], luz: [[1080, G - 150, 560, .95]], d: () => { lonaAbrigo(970, G, 1.15); caixa(t, 1090, G - 116, .5, o.cx || {}); if (extra) extra(); } }, o.m || {}));
// ===== BLOCO 16 =====

// cenas4.js: "A Queda" ep. 1, frases 112 a 154 (dia 3: abrir a caixa, os números, a jararaca, a fumaça, o hidroavião, o gancho) + cartão final.
const D3 = { ...SIT, hr: 9 };
const M11d = { ...M11, hr: 10 }, M4d = { ...M4, hr: 10.5 };   // dia 3 inteiro com luz de manhã (antes pulava para luz de tarde e voltava)
const homem = (t, x, y, ps, o = {}) => palito(t, x, y, ps, o.dir === undefined ? -1 : o.dir, Object.assign({ esc: 1.5, cores: CAPANGA, semente: x * .01 }, o));
const ESC = '#0d1418';
const resina = (x, y0, L, w) => { elip(x, y0, 60, 32, C.casca2, C.tinta, 6); if (L < 20) return; X.beginPath(); X.moveTo(x - w * .5, y0); X.bezierCurveTo(x - w * .6, y0 + L * .55, x - w * 1.9, y0 + L * .8, x - w * 1.1, y0 + L); X.quadraticCurveTo(x, y0 + L + w * 1.1, x + w * 1.1, y0 + L); X.bezierCurveTo(x + w * 1.9, y0 + L * .8, x + w * .6, y0 + L * .55, x + w * .5, y0); X.closePath(); X.fillStyle = '#f4ecd0'; X.fill(); X.strokeStyle = C.tinta; X.lineWidth = 6; X.stroke(); A(.7); elip(x - w * .5, y0 + L * .82, w * .3, w * .7, '#fff'); A(1); };
// ===== BLOCO 17: dia 3, abrir a caixa =====
const golpeCad = (t, l) => { X.fillStyle = ESC; X.fillRect(0, 0, W, H); const tr = tremor(t, F(114, 'bate'), 20, .5); X.save(); X.translate(tr[0], tr[1]); ret(-40, 520, 2000, 600, 0, '#7d8a96', C.tinta, 9); cadeado(960, 760, 3.6, 0); const u = pr(t, F(114, 'bate') - .15, .15); em(lerp(1700, 1160, u), lerp(120, 560, u), 2.2, 2.3, () => ITEM.facao()); if (u >= 1) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, v = pr(t, F(114, 'bate'), .5); A(1 - v); linha([[1020 + Math.cos(a) * 60, 600 + Math.sin(a) * 60], [1020 + Math.cos(a) * (120 + v * 300), 600 + Math.sin(a) * (120 + v * 300)]], C.amarelo, 12); A(1); } X.restore(); vinheta(.55); };
const DIG = [['zero', '0'], ['quatro', '4'], ['um', '1'], ['dois', '2']];
const digitos = (t, f, fantasma) => { X.fillStyle = ESC; X.fillRect(0, 0, W, H); DIG.forEach(([w, n], i) => { const p = fantasma ? pop(t - F(f), i * .22, .3) : pop(t - F(118, w), 0, .3); if (p <= 0) return; em(420 + i * 360, 470, p, 0, () => { ret(-150, -210, 300, 420, 30, fantasma ? 'rgba(255,226,122,.12)' : '#1a232b', C.amarelo, 9); texto(n, 0, 12, 330, C.amarelo); }); }); vinheta(.55); };
// ===== BLOCO 18: o plano =====
// ===== BLOCO 19: a jararaca =====
// ===== BLOCO 20: a fumaça =====
// ===== BLOCO 21: o hidroavião =====
const RIO3 = { seed: 80, hr: 9.5, rio: -70, tr: false };
const naAgua = (t, x, s = 1.2, hel = 0) => hidro(t, x, G - 100, s, 0, { helice: hel });
const tresHomens = (t, o = {}) => { [[1040, {}], [1180, {}], [1320, {}]].forEach(([x, _], i) => { if (i < (o.n === undefined ? 3 : o.n)) homem(t, x + (o.dx || 0), G - 70, Object.assign(o.anda ? POSE.anda(t * 6 + i) : {}, { cara: 'bravo', prop: [pFuzil, pRastreador, pGaiola][i], oF: i === 1 ? 1.3 : .3, cF: i === 1 ? .3 : .2 }), { esc: o.esc || 1, dir: -1, sombra: null }); }); };
const closeHomem = (t, l, d, i, nome, cor) => { mata(t, l, d, { ...RIO3, c: [1040 + i * 140, 2.0, 1040 + i * 140, 2.12], chao: 900, d: () => { naAgua(t, 1650, 1.2); tresHomens(t); } }); pilula(CX, 180, nome, pr(l, .1, .3), Object.assign({ tam: 64 }, cor || {})); };
// ===== BLOCO 22: o gancho =====
const ladoQ = (t, l, esq, on) => { X.save(); X.beginPath(); X.rect(esq ? 0 : CX, 0, CX, H); X.clip(); X.translate(esq ? -480 : 480, 0); if (esq) mata(t, l, 9, { ...RIO3, c: [1000, 1.5], chao: 800, vin: 0, d: () => { caixa(t, 1010, G - 70, .5); V(t, 860, { oF: 2.9, cF: .1, oT: -2.9, cT: -.1, cara: 'triste' }, 1, { y: G - 70 }); homem(t, 1260, G - 70, { cara: 'bravo', prop: pFuzil }, { sombra: null }); } }); else mata(t, l, 9, { ...M11d, c: [900 + (on ? l * 120 : 0), 1.4], vin: 0, d: () => { const x = 820 + (on ? l * 150 : 0); em(x - 46, G - 250, .22, -.1, () => caixa(t, 0, 0, 1)); V(t, x, Object.assign(POSE.corre(x / 14), { cara: 'bravo' }), 1); } }); if (!on) { X.fillStyle = 'rgba(0,0,0,.72)'; X.fillRect(0, 0, 2400, H); } X.restore(); };
const escolha = (t, l, dir) => { ladoQ(t, l, 1, 1); ladoQ(t, l, 0, dir); linha([[CX, 0], [CX, H]], '#0a1410', 18); pilula(480, 150, 'ENTREGAR', 1, { tam: 84 }); if (dir) { pilula(1440, 150, 'SUMIR', pop(l, 0, .3), { tam: 84, cor: '#7fd0d8' }); circ(CX, 480, 90 * pop(l, .15, .3), C.verm, '#0a1410', 9); texto('OU', CX, 484, 80 * pop(l, .15, .3), '#fff'); } vinheta(.4); };
// cartão final


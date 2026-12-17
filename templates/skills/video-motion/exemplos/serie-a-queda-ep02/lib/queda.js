// queda.js: peças da série "A Queda" (boneco palito por padrão, caixa lacrada, pista de terra, mostradores, título).
window.ESTILO = 'palito';
const CAPANGA = { bone: '#22262b', bone2: '#0c0d10', palha: 1 };
function cadeado(x, y, s = 1, rot = 0) { em(x, y, s, rot, () => { X.strokeStyle = C.tinta; X.lineWidth = 17; X.beginPath(); X.arc(0, -22, 22, Math.PI, 0); X.stroke(); X.strokeStyle = '#c3cace'; X.lineWidth = 9; X.stroke(); ret(-32, -22, 64, 56, 10, '#e0b030', C.tinta, 6); circ(0, 2, 8, C.tinta); ret(-3, 2, 6, 16, 2, C.tinta); A(.4); ret(-24, -16, 10, 40, 4, '#fff'); A(1); }); }
// caixa de metal lacrada (origem na base). o: treme, rot, brilho
function caixa(t, x, y, s = 1, o = {}) {
  const tr = o.treme ? Math.sin(t * 55) * o.treme : 0;
  em(x + tr, y, s, (o.rot || 0) + tr * .004, () => {
    A(.3); elip(0, 8, 200, 22, '#000'); A(1);
    if (o.brilho) { A(.25 * o.brilho); circ(0, -100, 300, '#ffe27a'); A(1); }
    ret(-170, -190, 340, 190, 16, '#7d8a96', C.tinta, 7); ret(-170, -190, 340, 54, 16, '#97a4af', C.tinta, 7);
    for (let i = 0; i < 5; i++) linha([[-130 + i * 65, -124], [-130 + i * 65, -16]], '#65717c', 7);
    ret(-186, -196, 34, 202, 8, '#58626b', C.tinta, 6); ret(152, -196, 34, 202, 8, '#58626b', C.tinta, 6);
    X.strokeStyle = C.tinta; X.lineWidth = 11; X.beginPath(); X.arc(0, -196, 44, Math.PI, 0); X.stroke(); X.strokeStyle = '#3a4248'; X.lineWidth = 5; X.stroke();
    cadeado(-80, -126, .62, tr * .02); cadeado(80, -126, .62, -tr * .02); A(.35); ret(-150, -182, 190, 9, 4, '#fff'); A(1);
  });
}
function envelope(x, y, s = 1, aberto = 0, rot = -.08) { em(x, y, s, rot, () => { if (aberto) for (let i = 0; i < 5; i++) { ret(-118 + i * 10, -100 - aberto * 70 - i * 9, 230, 120, 6, i % 2 ? '#7dbb72' : '#6aa860', C.tinta, 5); circ(-3 + i * 10, -40 - aberto * 70 - i * 9, 26, null, '#3f7a3a', 5); } ret(-150, -90, 300, 180, 10, '#dcc48e', C.tinta, 7); poli([[-150, -90], [0, 12], [150, -90]], aberto ? '#b89a60' : '#c9ad72', C.tinta, 7); }); }
// pista de terra ao amanhecer. o.c = [fx, fy, z0, z1] (ponto de foco e zoom), o.d = desenho no chão (coordenadas de tela com zoom 1), o.hr = 6 (amanhecer) ou 12
function pista(t, l, d, o = {}) {
  const u = cl(l / Math.max(d, .01)), c = o.c || [960, 560, 1, 1.05], z = lerp(c[2], c[3] === undefined ? c[2] * 1.05 : c[3], u), dia = o.hr === 12;
  X.save(); X.translate(CX, CY); X.scale(z, z); X.translate(-c[0], -c[1]);
  const g = X.createLinearGradient(0, -200, 0, 660); if (dia) { g.addColorStop(0, '#3f8fd0'); g.addColorStop(1, '#cfeaf5'); } else { g.addColorStop(0, '#34407a'); g.addColorStop(.55, '#c9728a'); g.addColorStop(1, '#ffc98a'); } X.fillStyle = g; X.fillRect(-400, -300, 2800, 1000);
  if (!dia) { A(.5); circ(1380, 650, 230, '#ffe9b0'); A(1); circ(1380, 650, 120, '#fff3c8'); }
  for (let k = 0; k < 2; k++) { X.fillStyle = ['#27503f', '#16372b'][k]; for (let i = -6; i < 36; i++) { X.beginPath(); X.arc(i * 80 + h(i + k * 9) * 40, 610 + k * 26 + h(i * 3 + k) * 18, 60 + k * 10, 0, TAU); X.fill(); } X.fillRect(-400, 630 + k * 26, 2800, 60); }
  X.fillStyle = dia ? '#b98f5c' : '#8f6a4c'; X.fillRect(-400, 668, 2800, 800); poli([[-400, 760], [2400, 700], [2400, 800], [-400, 900]], dia ? '#caa06a' : '#a67c58');
  for (let i = 0; i < 40; i++) { A(.25); elip(h(i) * 2400 - 300, 690 + h(i + 5) * 380, 30 + h(i + 2) * 60, 5, '#5a3f2a'); A(1); }
  if (o.galpao !== 0) em(260, 690, 1, 0, () => { ret(-170, -190, 340, 190, 0, '#6b4a2b', C.tinta, 6); poli([[-200, -180], [0, -270], [200, -180]], '#8a8f94', C.tinta, 6); ret(-50, -120, 100, 120, 0, '#3a2a1c', C.tinta, 5); linha([[250, 0], [250, -260]], C.tinta, 8); poli([[250, -260], [340 + Math.sin(t * 3) * 10, -240 + Math.sin(t * 4) * 8], [250, -214]], C.laranja, C.tinta, 5); });
  if (o.d) o.d(t, l, d, u); X.restore(); vinheta(o.vin === undefined ? .45 : o.vin);
}
function mostrador(x, y, r, frac, o = {}) { // 0 = vazio (E), 1 = cheio (F)
  circ(x, y, r, '#101416', '#5a646b', r * .08); X.save(); X.lineCap = 'butt'; X.strokeStyle = C.verm; X.lineWidth = r * .12; X.beginPath(); X.arc(x, y, r * .78, Math.PI * 1.02, Math.PI * 1.22); X.stroke(); X.restore();
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; linha([[x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], [x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86]], '#cfd6da', r * .03); }
  texto('E', x - r * .52, y + r * .22, r * .24, '#ff5a4d'); texto('F', x + r * .52, y + r * .22, r * .24, '#fff'); texto(o.txt || 'COMBUSTÍVEL', x, y + r * .56, r * .12, '#8fa0aa', { peso: 700 });
  const a = Math.PI + cl(frac) * Math.PI + (o.treme || 0); linha([[x, y], [x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68]], '#fff', r * .05); circ(x, y, r * .08, '#cfd6da');
}
function toc(x, y, p, rot = 0, tam = 120) { if (p <= 0) return; X.save(); X.translate(x, y); X.rotate(rot); const s = mola(cl(p)); X.scale(s, s); for (let i = 0; i < 7; i++) { const a = -2.6 + i * .5; linha([[Math.cos(a) * tam * 1.15, Math.sin(a) * tam * .8], [Math.cos(a) * tam * 1.6, Math.sin(a) * tam * 1.15]], C.amarelo, 10); } texto('TOC', 0, 0, tam, '#fff', { contorno: '#0a1410', lw: tam * .22 }); X.restore(); }
// o.mata = avião já caído: a janela mostra a floresta (trincada), nunca céu com nuvens. o.noite = mata escura.
function janelaMata(noite) { const g = X.createLinearGradient(0, 120, 0, 590); g.addColorStop(0, noite ? '#1a4a52' : '#d9efb4'); g.addColorStop(1, noite ? '#0b2424' : '#2f7d57'); X.fillStyle = g; X.fillRect(980, 120, 760, 470); for (let i = 0; i < 7; i++) { X.fillStyle = noite ? '#081a1c' : (i % 2 ? '#1f5d45' : '#5fae7a'); X.fillRect(1000 + i * 112 + h(i) * 30, 120, 26 + h(i + 2) * 40, 470); } for (let i = 0; i < 7; i++) circ(1000 + h(i + 4) * 720, 570 - h(i) * 50, 76, noite ? '#0c2a22' : (i % 2 ? '#2f8f4e' : '#3fae5a')); for (let i = 0; i < 4; i++) circ(1020 + h(i + 9) * 700, 130 + h(i + 2) * 40, 70, noite ? '#0a2420' : '#1f6b43'); [[[1090, 120], [1170, 250], [1130, 330], [1230, 470]], [[1170, 250], [1320, 290], [1400, 250]], [[1130, 330], [1040, 400]]].forEach(p => linha(p, 'rgba(255,255,255,.75)', 5)); }
function interior(t, o = {}) { X.fillStyle = '#171c20'; X.fillRect(0, 0, W, H); X.save(); X.beginPath(); X.roundRect(980, 120, 760, 470, 60); X.clip(); if (o.mata) janelaMata(o.noite); else { FUNDO.ceu(t); nuvens(t, 90, 150, 5); } X.restore(); X.beginPath(); X.roundRect(980, 120, 760, 470, 60); X.strokeStyle = '#0a0d0f'; X.lineWidth = 22; X.stroke(); X.strokeStyle = '#2f373d'; X.lineWidth = 8; X.stroke(); for (let i = 0; i < 9; i++) { A(.25); linha([[0, 120 + i * 110], [W, 100 + i * 110]], '#222a30', 6); A(1); } ret(120, 300, 420, 900, 60, '#2a3238', '#0a0d0f', 10); ret(170, 250, 320, 190, 50, '#333c43', '#0a0d0f', 10); }
function titulo(t, l) { HUDON = false; X.fillStyle = '#07090a'; X.fillRect(0, 0, W, H); const p = eo(pr(l, .15, .5)); A(p); X.save(); X.translate(CX, 470); X.scale(1.1 - .1 * p, 1.1 - .1 * p); texto('A QUEDA', 0, 0, 300, '#f6f1e4'); X.restore(); ret(CX - 620 * p, 640, 1240 * p, 16, 8, C.verm); A(pr(l, .7, .5)); texto('EPISÓDIO ' + (window.EP || 1) + (window.EPN ? ' · ' + window.EPN : ''), CX, 740, 70, '#f6f1e4', { peso: 800 }); A(1); }
// ---------- peças do episódio 1 completo ----------
const BENE = { bone: '#2f6fb0', bone2: '#1f4f80', palha: 1 };
const pChave = () => { ret(-5, -74, 10, 80, 4, '#aab3b9', C.tinta, 3); X.strokeStyle = C.tinta; X.lineWidth = 12; X.beginPath(); X.arc(0, -82, 13, .6, Math.PI - .6, true); X.stroke(); X.strokeStyle = '#aab3b9'; X.lineWidth = 6; X.stroke(); };
const pFuzil = () => { X.save(); X.rotate(1.25); ret(-30, -8, 150, 13, 4, '#2a2a2a', '#f6f1e4', 3); ret(-64, -10, 40, 22, 4, '#5b3d24', '#f6f1e4', 3); ret(20, 4, 12, 30, 3, '#2a2a2a', '#f6f1e4', 3); X.restore(); };
const pRastreador = t => { ret(-12, -30, 26, 40, 5, '#22282c', '#f6f1e4', 3); const on = Math.sin(t * 12) > 0; circ(1, -18, 6, on ? '#4dff7a' : '#1c5a30'); if (on) { A(.35); circ(1, -18, 16, '#4dff7a'); A(1); } linha([[1, -30], [1, -46]], '#22282c', 3); };
function gaiola(x, y, s = 1) { em(x, y, s, 0, () => { X.strokeStyle = '#f6f1e4'; X.lineWidth = 13; X.beginPath(); X.ellipse(0, 0, 70, 16, 0, 0, TAU); X.stroke(); for (let i = -3; i <= 3; i++) { const bx = i * 21; X.beginPath(); X.moveTo(bx, 0); X.quadraticCurveTo(bx, -150, bx * .15, -190); X.stroke(); } X.strokeStyle = '#c9a24a'; X.lineWidth = 6; X.beginPath(); X.ellipse(0, 0, 70, 16, 0, 0, TAU); X.stroke(); for (let i = -3; i <= 3; i++) { const bx = i * 21; X.beginPath(); X.moveTo(bx, 0); X.quadraticCurveTo(bx, -150, bx * .15, -190); X.stroke(); } circ(0, -202, 12, null, '#c9a24a', 6); ret(-74, -2, 148, 20, 8, '#8a6a3b', C.tinta, 4); }); }
const pGaiola = () => em(4, 70, .42, 0, () => gaiola(0, 0, 1));
function hidro(t, x, y, s = 1, rot = 0, o = {}) { em(x, y, s, rot, () => { aviao(t, 0, 0, 1, 0, { helice: o.helice, pa: .2 }); linha([[30, 30], [10, 62]], C.tinta, 9); linha([[130, 26], [140, 60]], C.tinta, 9); linha([[-60, 30], [-70, 62]], C.tinta, 9); poli([[-150, 58], [190, 58], [226, 70], [200, 92], [-140, 92], [-162, 76]], '#e9eef2', C.tinta, 6); linha([[-130, 76], [196, 76]], '#b9c2c8', 4); if (o.fita !== 0) ret(-150, -16, 86, 26, 3, '#0d0f12', C.tinta, 3); }); }
function elt(x, y, s = 1, o = {}) { em(x, y, s, 0, () => { linha([[60, -60], [110, -190]], C.tinta, 9); linha([[60, -60], [110, -190]], '#c9cfd3', 4); ret(-110, -70, 220, 140, 14, '#ff8a1a', C.tinta, 7); ret(-90, -50, 110, 44, 6, '#fff3d6', C.tinta, 4); texto('ELT', -35, -26, 30, '#16211c'); const on = o.on && Math.sin(o.t * 10) > 0; circ(60, 20, 16, on ? '#ff3b3b' : '#5a1a1a', C.tinta, 5); if (on) { A(.35); circ(60, 20, 40, '#ff3b3b'); A(1); } }); }
function convite(x, y, s = 1, rot = -.06) { em(x, y, s, rot, () => { ret(-210, -140, 420, 280, 16, '#fff6e0', C.tinta, 7); circ(-130, -40, 44, '#ff6a8a', C.tinta, 6); linha([[-130, 4], [-140, 90]], C.tinta, 4); circ(-66, -70, 36, '#6ac7ff', C.tinta, 6); linha([[-66, -34], [-90, 90]], C.tinta, 4); texto('ANIVERSÁRIO', 70, -70, 34, '#d6402f'); texto('SÁBADO', 70, -10, 56, '#16211c'); texto('16 HORAS', 70, 50, 34, '#16211c', { peso: 800 }); }); }
function nota100(x, y, s = 1, rot = 0, fogo = 0, t = 0) { em(x, y, s, rot, () => { ret(-150, -70, 300, 140, 8, '#8fd08a', C.tinta, 6); ret(-134, -54, 268, 108, 4, null, '#3f7a3a', 4); circ(0, 0, 40, '#bfe8b8', '#3f7a3a', 4); texto('100', 0, 4, 44, '#2f5a2a'); if (fogo) { X.fillStyle = '#2a1a10'; X.beginPath(); X.moveTo(150, -70); X.lineTo(150 - 180 * fogo, -70); X.lineTo(150 - 120 * fogo, 70); X.lineTo(150, 70); X.fill(); chama(120 - 100 * fogo, -40, 1.1 + fogo * .5, t); chama(140 - 60 * fogo, 20, .8, t + 1); } }); }
function balaoVoz(x, y, txt, p, o = {}) { if (p <= 0) return; const tam = o.tam || 96, w = Math.min(1500, largura(txt, tam) + 150), hh = tam * 2.1; X.save(); X.translate(x, y); const s = mola(cl(p)); X.scale(s, s); X.rotate(o.rot || -.03); const pts = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = i % 2 ? 1.07 : .96; pts.push([Math.cos(a) * w / 2 * r, Math.sin(a) * hh / 2 * r]); } poli([[-60, hh * .4], [(o.cauda || [40, 250])[0], (o.cauda || [40, 250])[1]], [40, hh * .42]], '#0d0f12', '#f6f1e4', 8); poli(pts, '#0d0f12', '#f6f1e4', 8); texto(txt, 0, 4, tam, o.cor || '#f6f1e4', { max: w - 110 }); X.restore(); }
function palma(x, y, s = 1, corte = 0, t = 0) { em(x, y, s, 0, () => { const c = '#f6f1e4'; [[-66, -150, -.25], [-24, -176, -.08], [20, -176, .06], [62, -152, .22]].forEach(([fx, fy, r]) => em(fx, fy + 70, 1, r, () => ret(-19, -110, 38, 130, 19, c, C.tinta, 7))); em(-104, 0, 1, -.9, () => ret(-19, -80, 38, 100, 19, c, C.tinta, 7)); ret(-92, -90, 184, 190, 60, c, C.tinta, 7); linha([[0, 100], [0, 330]], '#f6f1e4', 60); linha([[0, 100], [0, 330]], '#141c18', 46); if (corte) { linha([[-50, -30], [-50 + 110 * corte, 30 * corte + 10]], '#b3151b', 12); if (corte >= 1) for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; em(40, 50 + u * 200, .5, 0, () => gota(0, 0, 1, '#d6202a')); } } }); }
function semana(x, y, hoje = 1, p = 1) { ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].forEach((d, i) => { const q2 = pop(p, i * .08, .3); if (q2 <= 0) return; em(x + i * 210, y, q2, 0, () => { const sab = i === 5, hj = i === hoje; ret(-92, -92, 184, 184, 18, sab ? '#ff6a8a' : hj ? C.amarelo : 'rgba(255,255,255,.1)', '#0a1410', 6); texto(d, 0, 4, 60, sab || hj ? '#16211c' : 'rgba(255,255,255,.6)'); if (hj) texto('HOJE', 0, -130, 34, C.amarelo); if (sab) texto('16H', 0, 130, 40, '#ff6a8a'); }); }); }
function luzVerde(x0, y0, x1, y1, t) { A(.25 + .15 * Math.sin(t * 12)); poli([[x0, y0], [x1, y1 - 80], [x1, y1 + 80]], '#4dff7a'); A(1); }
// Avião caído visto em CORTE (dá para ver dentro). Origem = ponto do piso no meio da cabine; nariz para a direita, afundado no igarapé.
// o.dentro(t): desenha DENTRO da cabine, em coordenadas locais (piso em y = 0, teto perto de y = -210, espaço livre de x = -120 a 130; caixa presa em x = -220, banco do piloto em 140..230).
// o.fora(t): desenha por cima, no mesmo sistema, sem o recorte (batidas, ondas de som). o.luz = cabine iluminada por fogo.
function destrocoCorte(t, x, y, s = 1, o = {}) {
  em(x, y, s, o.rot === undefined ? .12 : o.rot, () => {
    for (let i = 0; i < 4; i++) linha([[-420 + i * 90, 50], [-460 + i * 100 + h(i) * 30, -30 - h(i + 2) * 60]], C.casca2, 12);       // galhos quebrados
    poli([[-430, -150], [-530, -400], [-446, -414], [-330, -204]], C.verm, C.tinta, 8); poli([[-470, -112], [-580, -134], [-582, -102], [-470, -74]], C.branco, C.tinta, 7);   // cauda
    poli([[-60, -236], [200, -480], [286, -450], [50, -216]], C.branco, C.tinta, 8); linha([[110, -336], [196, -404]], '#b9b09a', 6);    // asa quebrada, apontando para cima
    poli([[-480, -120], [-360, -216], [250, -252], [400, -204], [474, -100], [424, 28], [-240, 54], [-470, -30]], C.branco, C.tinta, 9);   // casco
    poli([[-468, -46], [440, -36], [424, 28], [-240, 54], [-470, -30]], C.verm);
    const rec = [[-336, -196], [228, -228], [340, -188], [374, -100], [342, 0], [-296, 24]], caminho = () => { X.beginPath(); rec.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); };
    caminho(); X.fillStyle = o.luz ? '#4a4230' : '#34424f'; X.fill();
    X.save(); caminho(); X.clip();
    for (let i = 0; i < 7; i++) linha([[-330 + i * 110, -240], [-338 + i * 110, 30]], 'rgba(255,255,255,.07)', 8);                    // cavernas da fuselagem
    ret(-40, -180, 150, 76, 14, '#12303a', C.tinta, 5); linha([[-12, -180], [24, -146], [8, -116]], 'rgba(255,255,255,.7)', 3); linha([[24, -146], [70, -132]], 'rgba(255,255,255,.7)', 3);   // janela trincada
    X.fillStyle = '#3b454d'; X.fillRect(-400, 0, 900, 60); linha([[-400, 0], [420, 0]], C.tinta, 5);                                  // piso
    ret(206, -150, 26, 150, 9, '#4d5a63', C.tinta, 4); ret(140, -52, 96, 22, 9, '#4d5a63', C.tinta, 4);                              // banco do piloto
    poli([[278, -150], [352, -138], [362, -70], [286, -60]], '#161c20', C.tinta, 4); circ(318, -104, 15, '#0c1114', '#5a646b', 3);     // painel apagado
    linha([[-150, -214], [-158, -150], [-140, -128]], '#c9a24a', 4); linha([[120, -224], [128, -172]], '#8a949a', 4);                 // fios soltos
    if (o.dentro) o.dentro(t);
    X.restore();
    caminho(); X.strokeStyle = C.tinta; X.lineWidth = 8; X.stroke(); caminho(); X.strokeStyle = '#f6f1e4'; X.lineWidth = 3.5; X.setLineDash([18, 12]); X.stroke(); X.setLineDash([]);
    em(470, -40, 1, .9, () => ret(-9, -96, 18, 192, 9, '#3a3a3a', C.tinta, 4)); circ(470, -40, 17, '#444', C.tinta, 5);               // hélice torta
    if (o.fora) o.fora(t);
  });
}
// caixa presa por cintas atrás do banco, dentro do corte (coordenadas locais do corte)
function caixaPresa(t, o = {}) { caixa(t, -220, -2, .5, o); ret(-292, -100, 12, 100, 3, '#c9a24a', C.tinta, 3); ret(-160, -100, 12, 100, 3, '#c9a24a', C.tinta, 3); }
// Close DENTRO do avião caído: cabine inclinada, janela trincada com a mata do lado de fora (o.noite = mata escura). fn desenha o boneco.
function cabineCaida(t, fn, o = {}) {
  X.save(); X.translate(CX, CY); X.rotate(o.rot === undefined ? .09 : o.rot); X.scale(1.14, 1.14); X.translate(-CX, -CY); X.fillStyle = '#171c20'; X.fillRect(-500, -500, W + 1000, H + 1000);
  interior(t, { mata: 1, noite: o.noite }); if (fn) fn(); X.restore();
  if (o.noite) { A(o.esc === undefined ? .34 : o.esc); X.fillStyle = '#04080f'; X.fillRect(0, 0, W, H); A(1); } vinheta(.6);
}

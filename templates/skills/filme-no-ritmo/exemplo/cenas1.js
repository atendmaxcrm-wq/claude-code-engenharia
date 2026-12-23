// Exemplo, parte 1 (batidas 0 a 44): roleta de dias, linha que vibra, mascote, agenda-equalizador, pontos no rosto, alerta.
// Modelo de partida: troque textos e objetos pelo assunto do vídeo e guarde a gramática (uma coisa vira a outra, sem corte).
const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
const TX = VERT ? 68 : 76;                            // corpo do texto pequeno
const mod = (a, n) => ((a % n) + n) % n;

// ===== 0-8 roleta de dias; no fim a tela se espreme numa linha
function cRoleta(b) {
  const ap = P(b, 6.6, 7.95, E.in5), h = lerp(H, 3, ap);
  cheio(PRETO);
  com(() => {
    c.beginPath(); c.rect(-W / 2, -h / 2, W, h); c.clip(); liquido(b + 3);
    const pos = b < 3 ? lerp(-19, 0, P(b, -.35, 1.9, E.out4)) : lerp(0, 4, P(b, 4, 4.9, E.io));
    const i0 = Math.floor(pos + .5), wL = larg("Toda ", TX), esp = TX * 1.26;
    const wd = i => larg(DIAS[mod(i, 7)], TX), f = pos - Math.floor(pos), ww = lerp(wd(Math.floor(pos)), wd(Math.floor(pos) + 1), E.io3(f));
    const r1 = " a agenda lota.", r2 = " o caixa não bate.", pt = P(b, 4.1, 5, E.io3), wR = lerp(larg(r1, TX), larg(r2, TX), pt);
    const x0 = -(wL + ww + wR) / 2, xd = x0 + wL + ww / 2, n = VERT ? 14 : 8;
    for (let k = -n; k <= n; k++) {
      const i = i0 + k, y = (i - pos) * esp, d = Math.abs(i - pos), a = d < .5 ? 1 : lerp(.62, .05, cl((d - .5) / n));
      txt(DIAS[mod(i, 7)], xd, y, TX, { a: d < .5 ? lerp(1, .8, d * 2) : cl(a * (.72 + .55 * EQ(Math.abs(k)))) });
    }
    txt("Toda ", x0, 0, TX, { al: "l" });
    const xr = xd + ww / 2;
    if (b < 4.1) txt(r1, xr, 0, TX, { al: "l", in: P(b, .9, 2.3) });
    else { txt(r1, xr, 0, TX, { al: "l", out: P(b, 4.05, 4.6) }); txt(r2, xr, 0, TX, { al: "l", in: P(b, 4.45, 5.4) }); }
  });
}

// ===== 7.9-16 a linha: corda que vibra, texto no vão, pesa e pinga
const grLinha = (a = 1) => { const g = c.createLinearGradient(-W / 2, 0, W / 2, 0); g.addColorStop(0, `rgba(92,192,240,${a})`); g.addColorStop(.35, `rgba(126,137,230,${a})`); g.addColorStop(.5, `rgba(225,229,255,${a})`); g.addColorStop(.68, `rgba(124,83,232,${a})`); g.addColorStop(1, `rgba(66,87,245,${a})`); return g; };
function brilhoC(y, r, a, cor = "66,87,245") { if (a <= .003) return; const g = c.createRadialGradient(0, y, 0, 0, y, r); g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(.45, `rgba(${cor},${a * .38})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); }
function cLinha(b) {
  cheio(PRETO);
  const pul = [8, 9, 10, 12, 13.6].reduce((s, t) => s + (b >= t ? Math.exp(-(BN - N(t)) * 1.9) : 0), 0);
  const sobe = P(b, 15.4, 15.95, E.in2), yL = -sobe * H * .9;
  brilhoC(0, DIAG * .72, (.12 + .5 * pul + .22 * onda(RT)) * (1 - P(b, 15, 15.9)));
  const t1 = "Essa semana,", w1 = larg(t1, TX), w2 = larg("Essa semana, não.", TX), px = P(b, 11.75, 12.25, E.io3);
  const meio = lerp(w1, w2, px) / 2 + 34, vao = meio * P(b, 9.75, 10.2, E.out4) * (1 - P(b, 13.5, 13.95, E.io3));
  const D = lerp(0, 176, P(b, 13.9, 15.35, E.in3)), sg = lerp(300, 64, P(b, 13.9, 15.35, E.in2)), rec = b > 15.35 ? Math.exp(-(b - 15.35) * 6) * Math.cos((b - 15.35) * 26) : 1;
  const yy = (x, k) => {
    let y = 0; for (const [t, A] of [[8, 46], [9, 78], [10, 118], [12, 140], [13.6, 70]]) if (b >= t) {
      const d = BN - N(t), xc = vao + 40 + d * 520, u = (Math.abs(x) - xc) / 74, e = Math.exp(-d * 1.35) * Math.min(1, d * 9);
      y += -A * e * Math.exp(-u * u) * Math.cos(u * 2.6 + k * .75 + d * 5) * (1 - k * .16);
    }
    y += 62 * (1 - P(b, 13.6, 14.4)) * P(b, 7.95, 8.6) * onda(RT - Math.max(0, Math.abs(x) - vao) / 2600) * Math.sin(x * .021 - RT * 30 + k * .9) * (1 - k * .22) * Math.min(1, (Math.abs(x) - vao) / 60) * Math.exp(-Math.abs(x) / 900); if (b > 13.85) y += D * rec * Math.exp(-((x / sg) ** 2)) * (b > 15.35 ? .55 : 1); return y;
  };
  com(() => {
    c.strokeStyle = grLinha(); c.lineJoin = c.lineCap = "round";
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      c.globalAlpha = [1, .7, .45][k]; c.lineWidth = k ? 2.4 : 3.4; c.beginPath(); let ini = true;
      for (let x = vao; x <= W / 2 + 12; x += 6) { const y = yL + yy(x, k); ini ? c.moveTo(s * x, y) : c.lineTo(s * x, y); ini = false; } c.stroke();
    }
  });
  if (b > 9.8 && b < 14.2) { const xt = -lerp(w1, w2, px) / 2; txt([[t1 + " ", BRANCO]], xt, 0, TX, { al: "l", in: P(b, 9.95, 10.8), out: P(b, 13.45, 13.95) }); if (b > 11.9) txt("não.", xt + larg("Essa semana, ", TX), 0, TX, { al: "l", cor: CLARO, in: P(b, 12, 12.45), out: P(b, 13.55, 14) }); }
  // o pingo: cresce pendurado, solta, a câmera cai junto
  if (b > 14.2) {
    const cr = P(b, 14.2, 15.35, E.in2), R = lerp(4, 46, cr) * (1 + .15 * P(b, 15.4, 16)), yb = b < 15.35 ? D - 4 : lerp(172, 0, P(b, 15.35, 15.95, E.io3)), q = P(b, 15.35, 15.7);
    if (b > 15.35) com(() => { c.strokeStyle = "rgba(140,152,255,.5)"; c.lineWidth = 3; c.lineCap = "round"; for (let i = 0; i < 16; i++) { const x = (rnd(i) - .5) * W * .9, v = 1.5 + rnd(i + 40) * 1.6, y = H * .7 - (b - 15.35) * H * v - rnd(i + 80) * 200; c.globalAlpha = P(b, 15.4, 15.6) * .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 120 * v); c.stroke(); } });
    corpoGota(0, yb, R, { cor: "#E9ECFF", sq: -.05 - .16 * q, alt: lerp(1.5, 2.2, q) });
  }
}

// ===== 16-24 clarão, a gota abre os olhos, a câmera entra nela
const Z = { y0: VERT ? 40 : 34, R0: VERT ? 235 : 210, R1: VERT ? 610 : 640 };
function estadoZoom(b) {
  const p = P(b, 19.75, 20.85, E.io), cheia = P(b, 23.75, 24.5, E.in3), R = lerp(lerp(Z.R0, Z.R1, p), DIAG * 1.9, cheia), y = lerp(Z.y0, VERT ? 60 : 96, p);
  return { p, R, y, Ro: lerp(Z.R0, VERT ? 500 : 470, p), yo: lerp(Z.y0 - .08 * Z.R0, VERT ? -150 : -172, p) };
}
function cGota(b) {
  const d = b - 16, r = P(b, 16, 16.9, E.out4) * DIAG * 1.12;
  cheio(PRETO);
  com(() => { disco(0, 0, r); c.clip(); liquido(b, 1.05 * Math.exp(-d * 2.1), .95 * Math.exp(-d * 5)); });
  if (d < .9) com(() => { c.globalCompositeOperation = "lighter"; c.strokeStyle = `rgba(150,165,255,${.8 * (1 - d / .9)})`; const l = 30 * (1 - d) + 30, g = c.createRadialGradient(0, 0, Math.max(0, r - l), 0, 0, r + l), a0 = .8 * (1 - d / .9) * (1 - d * .5); for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; g.addColorStop(i / 10, `rgba(150,165,255,${a0 * Math.exp(-u * u * 4.5) * (Math.abs(u) === 1 ? 0 : 1)})`); } c.fillStyle = g; c.beginPath(); c.arc(0, 0, r + l, 0, 7); c.arc(0, 0, Math.max(0, r - l), 7, 0, true); c.fill(); });
  for (const [t, a] of [[17, .5], [17.12, .3]]) { const q = P(b, t, t + 1.3, E.out3); if (q > 0 && q < 1) com(() => { c.strokeStyle = BRANCO; c.globalAlpha = a * (1 - q); c.lineWidth = 16 * (1 - q) + 1; disco(0, Z.y0, Z.R0 * 1.1 + q * DIAG * .8); c.stroke(); }); }
  const s = estadoZoom(b), sq = .42 * Math.exp(-d * 3.6) * Math.cos(d * 11), res = Math.sin(BN * 1.6) * .012;
  const lx = K(b, [[17.3, 0], [17.6, -.95], [18.7, -.95], [19, .55], [19.55, .55], [19.85, 0], [20.6, -.42], [22, .42], [23, .42], [23.4, 0]]);
  const ly = K(b, [[20.3, 0], [20.7, .5], [22.6, .5], [23.2, 0]]), pk = Math.max(1 - P(b, 16.05, 16.4, E.out3), pisca(b, 18.15, 21.4, 23.05));
  const o = { sq: (sq + res) * (1 - s.p) + .055 * KK * (1 - s.p * .75), ponta: K(b, [[17.3, 0], [17.55, .5], [18.2, .12], [18.7, .12], [18.95, -.4], [19.6, -.05]]) + .1 * Math.sin(BN * 1.1) };
  corpoGota(0, s.y + sq * 60, s.R, o);
  if (b < 23.7) olhos(0, s.yo + sq * 40, s.Ro, { lx, ly, pisca: pk, sep: lerp(.3, .33, s.p), alt: .62 * (1 + .16 * SS), lar: .2 * (1 + .06 * KK) });
  txt(MARCA.frase, 0, VERT ? 175 : 168, TX, { in: P(b, 20.75, 22), out: P(b, 23.35, 23.85) });
}

// ===== 23.7-28.8 olhos viram blocos da agenda
const COLS = [[.62, .38], [.3, .42, .28], [.5, .5], [.36, .64], [1]], CORC = [BRANCO, LAV, BRANCO, VIVO, CLARO], ALTC = VERT ? [560, 480, 540, 380, 260] : [360, 300, 340, 236, 150];
function cAgenda(b) {
  if (b < 24.5) cGota(b); else cheio(PRETO);
  const p = P(b, 23.7, 25.1, E.io), jun = P(b, 28.3, 28.8, E.in3), LC = 50, passo = 64;
  const t1 = "Organiza a sua agenda.", larg0 = VERT ? 96 : larg(t1, TX) / 2 + 74;
  const eixo = P(b, 24.8, 25.6, E.out4) * (1 - P(b, 28.25, 28.6)), ext = larg0 + passo * 4 + 120;
  com(() => { c.strokeStyle = BRANCO; c.lineWidth = 3.5; c.lineCap = "round"; for (const s of [-1, 1]) { c.beginPath(); if (VERT) { c.moveTo(0, s * (larg0 - 26)); c.lineTo(0, s * lerp(larg0 - 26, ext, eixo)); } else { c.moveTo(s * (larg0 - 40), 0); c.lineTo(s * lerp(larg0 - 40, ext, eixo), 0); } if (eixo > 0) c.stroke(); } });
  const e0 = Math.sin(.33) * .96 * (VERT ? 500 : 470), yo = VERT ? -150 : -172, h0 = .62 * (VERT ? 500 : 470), l0 = .2 * Math.cos(.33) * (VERT ? 500 : 470);
  for (const s of [-1, 1]) for (let k = 4; k >= 0; k--) {
    const t = [0, 25.2, 25.5, 26.45, 27.2][k], q = k ? P(b, t, t + .55, E.expo) : 1; if (q <= 0) continue;
    const ac = [[1, 26.45], [2, 27.2]].find(z => z[0] === k), pulo = ac && b > ac[1] ? .16 * Math.exp(-(BN - N(ac[1])) * 5) : 0;
    let pos = (larg0 + k * passo + (1 - q) * 620) * (1 - jun), rot = VERT ? Math.PI / 2 : 0, x = VERT ? 0 : s * pos, y = VERT ? s * pos : 0, h = ALTC[k] * (1 - jun * .85) * (1 + pulo) * lerp(1, .62 + .62 * EQ(4 - k + (s > 0 ? 0 : 1)), P(b, 25.2, 26)), w = LC * (1 + pulo * .6);
    if (!k) { x = lerp(s * e0, x, p); y = lerp(yo, y, p); h = lerp(h0, h, p); w = lerp(l0, w, p); rot *= p; }
    const sp = k ? P(b, t + .2, t + .58, E.out4) : P(b, 25.6, 26, E.out4), fr = COLS[k];
    com(() => {
      c.translate(x, y); c.rotate(rot); let yy = -h / 2;
      fr.forEach((f, i) => { const hh = h * f - (i < fr.length - 1 ? 12 * sp : 0), ativo = ac && b >= ac[1] && i === (s > 0 ? 0 : fr.length - 1); c.fillStyle = ativo ? "#5CC0F0" : CORC[k]; c.beginPath(); const rr = lerp(w / 2, 15, sp); const top = i === 0 ? rr : lerp(0, 15, sp), bot = i === fr.length - 1 ? rr : lerp(0, 15, sp); c.roundRect(-w / 2, yy - (i ? .5 : 0), w, Math.max(2, hh) + .5, [top, top, bot, bot]); c.fill(); yy += h * f; });
    });
  }
  const its = [[t1, 24.75], [[["Limpeza de pele ", BRANCO], ["14h", CLARO]], 26.4], [[["Microagulhamento ", BRANCO], ["15h", CLARO]], 27.15]];
  if (b < 26.4) txt(t1, 0, 0, TX, { in: P(b, 24.75, 25.7) }); else for (let i = 1; i < 3; i++) if (b >= its[i][1] && (i === 2 || b < its[i + 1][1])) com(() => { c.globalAlpha = 1 - P(b, 28.25, 28.5); troca(its[i - 1][0], its[i][0], P(b, its[i][1], its[i][1] + .4), 0, 0, TX); });
}

// ===== 28.4-37 disco branco -> rosto -> pontos -> anel -> relógio
const RF = VERT ? 430 : 346, YF = VERT ? -100 : -74, KI = 1.62 * RF / 322;     // rosto-limpo 560x431, centro do rosto ~ (280,215)
const PTS = [[245, 118], [281, 106], [317, 118], [281, 176], [203, 205], [359, 205]].map(([x, y]) => [(x - 281) * KI, (y - 226) * KI]);
const RAN = VERT ? 356 : 336;
function rosto(x, y, R, o = {}) {
  com(() => { c.translate(x, y); c.rotate(o.rot || 0); c.globalAlpha *= o.a ?? 1; if (o.bl) borra(o.bl); const k = R / RF; c.scale(k, k); disco(0, 0, RF); c.fillStyle = "#E9EDF8"; c.fill(); c.save(); disco(0, 0, RF); c.clip(); c.imageSmoothingQuality = "high"; const w = 560 * KI, h = 431 * KI; c.drawImage(IMG.rosto, -281 * KI, -226 * KI, w, h); c.restore(); });
}
function cRosto(b) {
  const bb = b;
  if (b < 29.6) {                                      // discos concêntricos abrindo
    if (b < 29) cAgenda(b);
    for (const [cor, d] of [[LAV, 0], [PAPEL, .1], [VIVO, .26], [PAPEL, .4]]) { const r = P(b, 28.5 + d, 29.45 + d, E.io3) * DIAG * 1.1; if (r > 0) { disco(0, 0, r); c.fillStyle = cor; c.fill(); } }
  } else cheio(PAPEL);
  const e = P(b, 29, 30.1, E.expo), so = P(b, 33.2, 34.05, E.in3);
  if (b > 29 && b < 34.1) {
    const R = RF * lerp(.3, 1, e) * lerp(1, .62, so) * (1 + .012 * Math.sin(BN) + .022 * KK), yf = lerp(lerp(0, YF, e), 0, so);
    com(() => { c.globalAlpha = P(b, 29, 29.3) * (1 - so); rosto(0, yf, R, { rot: (1 - e) * -.5, bl: (1 - e) * 26 + so * 22 }); });
  }
  // pingos
  const an = i => -Math.PI / 2 + (i + .5) * Math.PI / 3, vo = P(b, 33.15, 34.05, E.io), arco = P(b, 33.8, 34.5, E.out4), fino = P(b, 34.95, 35.5, E.io3), RA = lerp(RAN - 40, RAN + 24, P(b, 34.95, 35.6, E.io3));
  let dose = 0; const pos = [];
  PTS.forEach(([px, py], i) => {
    const t = 30.5 + i * .5, q = P(b, t - .38, t, E.in2); if (b >= t) dose += 8; if (q <= 0) return;
    const x = lerp(px, Math.cos(an(i)) * RA, vo), y0 = lerp(py + YF, Math.sin(an(i)) * RA, vo), y = y0 - (1 - q) * 520, d = b < t ? -1 : BN - N(t); pos.push([x, y, i]);
    if (d < 0) corpoGota(x, y, 15, { cor: AZUL, sq: -.2, alt: 2.4, brilho: 0 });
    else if (arco < 1) {
      const r = 21 * (1 + .55 * Math.exp(-d * 7) * Math.cos(d * 20)) * lerp(1, .55, vo) * (1 + .34 * KK); disco(x, y, r); c.fillStyle = AZUL; c.fill();
      if (vo <= 0) { com(() => { c.strokeStyle = BRANCO; c.lineWidth = 3; c.stroke(); }); txt("8", x, y, 24, { peso: 700, a: cl(d * 6) }); }
      const w = P(d, 0, .8, E.out3); if (w < 1) com(() => { c.strokeStyle = VIVO; c.globalAlpha = 1 - w; c.lineWidth = 5 * (1 - w) + 1; c.beginPath(); c.ellipse(x, y, 22 + 62 * w, 22 + 62 * w, 0, 0, 7); c.stroke(); });
    }
  });
  if (b > 31 && b < 33.4) com(() => { c.strokeStyle = VIVO; c.lineWidth = 3; c.globalAlpha = .8 * (1 - P(b, 33.1, 33.4)); c.beginPath(); pos.filter(z => b >= 30.5 + z[2] * .5).forEach((z, i) => i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1])); c.globalCompositeOperation = "destination-over"; c.globalCompositeOperation = "source-over"; c.setLineDash([2, 10]); c.lineCap = "round"; c.stroke(); });
  if (arco > 0) {
    const pre = P(b, 36.75, 37.05, E.in2), abre = lerp(.02, Math.PI / 6 - .035, arco), g = lerp(abre, Math.PI / 6 + .004, fino), dest = P(b, 34.25, 34.6, E.out4) * (1 - fino);
    for (let i = 0; i < 6; i++) com(() => { c.strokeStyle = fino > .5 ? PRETO : [AZUL, LAV, VIVO, PRETO, CLARO, AZUL][i]; c.lineWidth = lerp(lerp(20, 24, arco) + (i === 1 || i === 4 ? 0 : 0) + (i === 0 ? 16 * dest : -8 * dest) + 13 * EQ(i + 1), 3.5 + 5 * KK, fino); c.lineCap = "butt"; c.beginPath(); c.arc(0, 0, RA, an(i) - g, an(i) + g); if (pre < 1) c.stroke(); });
  }
  const yt = lerp(YF + RF + (VERT ? 100 : 78), 0, P(b, 33.3, 34.05, E.io)), dz = v => [[`${v} U `, AZUL], ["de toxina", PRETO]];
  if (b < 32.1) txt("Marca cada ponto.", 0, yt, TX, { cor: PRETO, in: P(b, 29.5, 30.45) });
  else if (b < 34.2) troca([["Marca cada ponto.", PRETO]], dz(dose), P(b, 32.1, 32.4), 0, yt, TX);
  else if (b < 35.3) com(() => { c.globalAlpha = 1 - P(b, 34.95, 35.2); troca(dz(48), [["com lote ", PRETO], ["e validade", AZUL]], P(b, 34.2, 34.6), 0, 0, 60); });
  if (b > 35.2) txt("Paciente esperando?", 0, 0, 62, { cor: PRETO, in: P(b, 35.2, 36), out: P(b, 36.55, 36.95) });
}

// ===== 36.8-44 alarme vermelho -> fatias -> "Sem correria."
function cAlarme(b) {
  cheio(PAPEL); if (b < 37.1) { cRosto(b); }
  const RA = RAN + 24, e = P(b, 36.75, 37.2, E.out4), R = lerp(DIAG * 1.2, RA, e), abre = P(b, 40, 40.75, E.io3);
  const bat = [37, 38, 39].reduce((s, t) => s + (b >= t ? Math.exp(-(BN - N(t)) * 3) : 0), 0) * .7 + .55 * KK, tr = Math.sin(BN * 62) * .028 * bat;
  for (const t of [37, 37.25, 38, 38.25, 39, 39.25]) { const q = b < t ? 0 : P(BN - N(t), 0, 1.2, E.out3); if (q > 0 && q < 1) com(() => { c.strokeStyle = VERM; c.globalAlpha = .55 * (1 - q); c.lineWidth = 20 * (1 - q) + 1; disco(0, 0, RA + q * 420); c.stroke(); }); }
  const face = () => {
    disco(0, 0, R * (1 + .03 * bat)); c.fillStyle = VERM; c.globalAlpha = P(b, 36.75, 36.95); c.fill(); c.globalAlpha = 1;
    com(() => { c.rotate(tr); const s = Math.floor(1 + (b - 37) * 1.5); com(() => { c.globalAlpha = P(b, 37, 37.2); txt("PACIENTE AGUARDANDO", 0, -132, 37, { peso: 800 }); com(() => { const v = String(cl(s, 1, 9)); c.save(); const w = larg("00:0", 216, 700), wd = larg("0", 216, 700), x0 = -(w + wd) / 2; txt("00:0", x0, 16, 216, { peso: 700, al: "l" }); const f = cl(((b - 37) * 1.5 % 1) * 3.5); const ant = String(Math.max(1, s - 1)); troca(ant, v, s > 1 ? f : 1, x0 + w + wd / 2, 16, 216, { peso: 700 }); c.restore(); }); }); });
  };
  const ANG = [.42, 1.47, 2.52], bis = ANG.concat(ANG.map(a => a + Math.PI));
  if (abre <= 0) face(); else if (abre < 1) for (let i = 0; i < 6; i++) { const a0 = bis[i], a1 = i === 5 ? bis[0] + 2 * Math.PI : bis[i + 1], m = (a0 + a1) / 2; com(() => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, DIAG * 2, a0, a1); c.closePath(); c.clip(); c.translate(Math.cos(m) * abre * 420, Math.sin(m) * abre * 420); face(); }); }
  const g = lerp(6, DIAG * 1.5, P(b, 40, 40.8, E.in3)), L = DIAG * 2.4;
  if (b > 39) com(() => {
    c.beginPath(); ANG.forEach((a, i) => { const q = P(b, 39 + i * .35, 39.3 + i * .35, E.out3); if (q <= 0) return; const s = i % 2 ? -1 : 1, x = Math.cos(a), y = Math.sin(a), n = [-y * g / 2, x * g / 2], p0 = [-x * L / 2 * s, -y * L / 2 * s], p1 = [lerp(p0[0], x * L / 2 * s, q), lerp(p0[1], y * L / 2 * s, q)]; const pts = [[p0[0] + n[0], p0[1] + n[1]], [p1[0] + n[0], p1[1] + n[1]], [p1[0] - n[0], p1[1] - n[1]], [p0[0] - n[0], p0[1] - n[1]]]; if (s < 0) pts.reverse(); pts.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); });
    c.clip("nonzero"); liquido(b, .25 * Math.exp(-Math.max(0, b - 40.4) * 1.2));
  });
  if (b > 40.3) txt("A doutora já sabe.", 0, 0, TX, { in: P(b, 40.35, 41.1) });
}

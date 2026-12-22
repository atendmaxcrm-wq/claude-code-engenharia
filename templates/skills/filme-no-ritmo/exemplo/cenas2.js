// Exemplo, parte 2 (batidas 44 a 96): gravar a voz, ficha, palavra gigante, giro dos módulos e assinatura.

// ===== 44-60 a tela encolhe no botão de gravar; voz vira texto; texto vira ficha; vistos viram "Aprovar"
const PW = VERT ? 960 : 1260, PH = VERT ? 128 : 150, DX = PW / 2 - PH / 2, FALA = "Ela quer suavizar a testa", TF = VERT ? 54 : 66;
const voz = (x, s) => Math.abs(Math.sin(x * 1.9 + s * 7) * .5 + Math.sin(x * .73 - s * 11) * .35 + Math.sin(x * 3.1 + s * 5) * .25) * (.55 + .45 * Math.sin(x * .31 + s * 2.1) ** 2);
function visto(x, y, r, p) { if (p <= 0) return; const q = E.mola(p); com(() => { c.translate(x, y); c.scale(q, q); disco(0, 0, r); c.fillStyle = AZUL; c.fill(); const d = cl(p * 2.2 - .5); c.strokeStyle = BRANCO; c.lineWidth = r * .2; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(-r * .4, r * .02); c.lineTo(lerp(-r * .4, -r * .1, cl(d * 2)), lerp(r * .02, r * .32, cl(d * 2))); if (d > .5) c.lineTo(lerp(-r * .1, r * .42, d * 2 - 1), lerp(r * .32, -r * .3, d * 2 - 1)); c.stroke(); }); }
function mic(x, y, s, cor) { com(() => { c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = cor; c.lineWidth = .13; c.lineCap = "round"; pil(0, -.22, .42, .82); c.fill(); c.beginPath(); c.arc(0, -.08, .42, .12, Math.PI - .12); c.stroke(); c.beginPath(); c.moveTo(0, .36); c.lineTo(0, .62); c.stroke(); }); }
// objetos dos cartões da ficha
function objTesta(R) { com(() => { disco(0, 0, R); c.fillStyle = "#E9EDF8"; c.fill(); c.clip(); const k = R * 2 / 190; c.imageSmoothingQuality = "high"; c.drawImage(IMG.rosto, -281 * k, -150 * k, 560 * k, 431 * k); c.strokeStyle = AZUL; c.lineWidth = 5; c.lineCap = "round"; for (const [y, w] of [[-.42, .34], [-.27, .4], [-.12, .3]]) { c.beginPath(); c.ellipse(0, (y + .1) * R, w * R, .08 * R, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }); }
function objFrasco(R) {
  com(() => {
    c.shadowColor = "rgba(20,28,110,.25)"; c.shadowBlur = 30 * ESC; c.shadowOffsetY = 18 * ESC; const w = R * 1.02, h = R * 1.22, y = R * .3; const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#C9D1F4"); g.addColorStop(.16, "#F7F8FF"); g.addColorStop(.6, "#E3E8FB"); g.addColorStop(1, "#AEB8E8"); c.fillStyle = g; pil(0, y, w, h, R * .2); c.fill(); c.shadowColor = "transparent";
    com(() => { pil(0, y, w - 14, h - 14, R * .16); c.clip(); const l = c.createLinearGradient(-w / 2, 0, w / 2, 0); l.addColorStop(0, "#2537D5"); l.addColorStop(.3, "#7E89E6"); l.addColorStop(1, "#1A28B0"); c.fillStyle = l; c.fillRect(-w / 2, y - h * .02, w, h); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(0, y - h * .02, w / 2, R * .07, 0, 0, 7); c.fill(); });
    c.fillStyle = BRANCO; pil(0, y + R * .13, w * .84, h * .42, 10); c.fill(); c.fillStyle = PRETO; c.fillRect(-w * .32, y + R * .0, w * .42, 9); c.fillStyle = CINZA; c.fillRect(-w * .32, y + R * .12, w * .62, 6); c.fillRect(-w * .32, y + R * .22, w * .5, 6);
    const m = c.createLinearGradient(-w / 2, 0, w / 2, 0); m.addColorStop(0, "#6F7C92"); m.addColorStop(.25, "#F5F7FF"); m.addColorStop(.6, "#B9C3D6"); m.addColorStop(1, "#6F7C92"); c.fillStyle = m; pil(0, y - h / 2 - R * .06, w * .5, R * .16, 4); c.fill(); pil(0, y - h / 2 - R * .26, w * .68, R * .3, 9); c.fill(); c.fillStyle = AZUL; pil(0, y - h / 2 - R * .43, w * .6, R * .1, 6); c.fill();
    c.fillStyle = "rgba(255,255,255,.65)"; pil(-w * .4, y, R * .05, h * .74); c.fill();
  });
}
function objPontos(R, b) { com(() => { disco(0, 0, R); c.fillStyle = "#E9EDF8"; c.fill(); c.save(); c.clip(); const k = R * 2 / 372; c.imageSmoothingQuality = "high"; c.drawImage(IMG.rosto, -281 * k, -232 * k, 560 * k, 431 * k); c.restore(); [[245, 118], [281, 106], [317, 118], [281, 176], [203, 205], [359, 205]].forEach(([x, y], i) => { const r = 9 * (1 + .22 * Math.max(0, Math.sin(b * 6 - i))); disco((x - 281) * k, (y - 232) * k, r); c.fillStyle = AZUL; c.fill(); c.strokeStyle = BRANCO; c.lineWidth = 2.5; c.stroke(); }); }); }
function objCal(R) { com(() => { const w = R * 1.62, h = R * 1.66; c.shadowColor = "rgba(20,28,110,.25)"; c.shadowBlur = 34 * ESC; c.shadowOffsetY = 18 * ESC; c.fillStyle = BRANCO; pil(0, 0, w, h, 30); c.fill(); c.shadowColor = "transparent"; c.save(); pil(0, 0, w, h, 30); c.clip(); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, LAV); g.addColorStop(1, AZUL); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h * .27); c.restore(); txt("dias", 0, -h / 2 + h * .135, 30, { peso: 600 }); txt("15", 0, h * .13, R * .86, { peso: 700, cor: PRETO }); c.fillStyle = "#C9D1F4"; for (const s of [-1, 1]) { pil(s * w * .26, -h / 2, 12, 36); c.fill(); } }); }
const FICHA = [["Queixa principal", "linhas na testa", objTesta], ["Tratamentos anteriores", "toxina há 8 meses", objFrasco], ["Exame e achados", "rugas dinâmicas", objPontos], ["Orientações", "retorno em 15 dias", objCal]];
function cGravar(b) {
  const esc = P(b, 58.4, 58.62, E.io3); cheio(PAPEL);
  if (b < 45) com(() => { const q = P(b, 44, 44.85, E.io); disco(lerp(0, DX, P(b, 44.3, 44.95, E.io3)), 0, lerp(DIAG * 1.05, PH / 2 - 13, q)); if (b < 44) c.rect(-W / 2, -H / 2, W, H); c.clip(); if (b < 44.5) { liquido(b, .5 * P(b, 44, 44.4)); com(() => { c.globalAlpha = 1 - P(b, 43.7, 44.15); txt("A doutora já sabe.", 0, 0, TX); }); } else { liquido(b, .5); c.globalAlpha = P(b, 44.6, 44.95); cheio(AZUL); } });
  const ab = P(b, 44.75, 45.5, E.out5), pre = P(b, 50, 50.4, E.io3), enc = P(b, 50.4, 51, E.io3), wB = larg(FALA, TF * .8, 600) + 84;
  if (b > 44.75 && b < 53.6) {
    const wp = lerp(lerp(PH - 26, PW, ab), wB, enc), hp = lerp(lerp(PH - 26, PH, ab), 84, enc), xp = lerp((PW - wp) / 2 * (1 - ab), 0, enc) + (enc > 0 ? 0 : DX * (1 - ab) * 0), sai = P(b, 52.7, 53.4, E.in3), yp = lerp(0, -150, enc) - sai * 160, xc = enc > 0 ? 0 : (PW - wp) / 2;
    com(() => {
      c.globalAlpha = 1 - sai; borra(sai * 14);
      c.shadowColor = "rgba(20,28,110,.16)"; c.shadowBlur = 46 * ESC; c.shadowOffsetY = 18 * ESC; c.fillStyle = BRANCO; pil(xc, yp, wp, hp); c.fill(); c.shadowColor = "transparent";
      if (b < 50.5) com(() => {
        c.globalAlpha = 1 - P(b, 50.15, 50.4); pil(xc, yp, wp, hp); c.clip();
        const xt = -PW / 2 + 52, uso = PW - 52 - PH - 30, ph = P(b, 46.7, 49.7), gr2 = P(b, 46.2, 46.6);
        txt("Grave a consulta", xt, 0, TF, { al: "l", cor: CINZA, in: P(b, 45.2, 46), out: P(b, 46.2, 46.6) });
        const m = medidas(FALA, TF), xh = ph * (uso + 20), n = 58;
        for (let i = 0; i < n; i++) { const xx = i / n * uso, a = cl((xx - xh) / 60 + .4) * gr2 * P(b, 46.3 + i * .008, 46.7 + i * .008) * (1 - P(b, 49.8, 50)); if (a <= 0) continue; const hh = 8 + 78 * voz(i, BN * B) * (b > 46.5 ? 1 : .2); c.globalAlpha = a * (1 - P(b, 50.15, 50.4)); c.fillStyle = i % 5 === 2 ? VIVO : i % 2 ? LAV : AZUL; pil(xt + xx, 0, 8, hh); c.fill(); }
        c.globalAlpha = 1; fonte(TF, 500, "j"); for (let i = 0; i < FALA.length; i++) { const lx = m[i] / m[FALA.length] * uso * .93, q = cl((xh - lx) / 70); if (q <= 0) continue; com(() => { c.globalAlpha = q; borra((1 - q) * 8); c.fillStyle = PRETO; c.textBaseline = "alphabetic"; c.fillText(FALA[i], xt + m[i], TF * .34 - (1 - q) * 14); }); }
      });
      if (b < 50.6) com(() => { const am = b > 46.5 && b < 49.8 ? voz(3, BN * B) : 0, r = PH / 2 - 13, on = P(b, 46.2, 46.5, E.out3) * (1 - P(b, 49.8, 50)); c.globalAlpha = .22 * on; disco(DX, 0, r + 6 + 26 * am); c.fillStyle = VIVO; c.fill(); c.globalAlpha = 1 - P(b, 50, 50.35); disco(DX, 0, r * (1 - .1 * pisca(b, 46.2))); c.fillStyle = AZUL; c.fill(); com(() => { c.globalAlpha *= (1 - on) * P(b, 44.9, 45.3); mic(DX, 0, r * .92, BRANCO); }); com(() => { c.globalAlpha *= on; c.fillStyle = BRANCO; pil(DX, 0, r * .72, r * .72, 9); c.fill(); }); });
      if (pre > 0) com(() => { pil(xc, yp, wp, hp); c.clip(); c.fillStyle = PRETO; c.fillRect(xc + wp / 2 - wp * pre, yp - hp, wp, hp * 2); c.globalAlpha *= P(b, 50.2, 50.6); txt(FALA, 0, yp, lerp(TF, TF * .8, enc), { peso: 600 }); });
    });
  }
  // três pontos -> gota responde
  const xm = VERT ? -330 : -350, junta = P(b, 51.85, 52.15, E.in3);
  if (b > 51 && b < 52.2) for (let i = 0; i < 3; i++) { const q = P(b, 51 + i * .08, 51.3 + i * .08, E.mola); disco(lerp((i - 1) * 34, xm, junta), 10 - Math.max(0, Math.sin((b - 51) * 9 - i * 1.1)) * 26, 12 * q); c.fillStyle = VIVO; c.fill(); }
  const some = P(b, 57.9, 58.35, E.in3);
  if (b > 52) com(() => {
    const p = P(b, 52, 52.7, E.mola), sb = P(b, 52.9, 53.6, E.io), yg = lerp(10, VERT ? -640 : -330, sb), Rg = lerp(64, 50, sb) * p; c.globalAlpha = 1 - some; if (some > 0) { c.beginPath(); c.rect(xm - 190, yg - 190, VERT ? 860 : 900, 380); c.clip(); } borra(some * 18);
    const feliz = b > 56.7 && b < 57.8 ? 1 : 0; gota(xm + (VERT ? 0 : 20), yg + 14, Rg, { lx: K(b, [[52.2, 0], [52.5, .8], [53.4, .8], [53.7, .5], [56.5, .7], [56.8, 0]]), ly: K(b, [[53.2, 0], [53.7, .7], [56.4, .7], [56.7, 0]]), pisca: pisca(b, 53, 55.2), feliz, sq: .3 * Math.exp(-(b - 52) * 5) * Math.cos((b - 52) * 12), ponta: .3 * Math.sin(BN * 1.3), oy: -.06 });
    txt("Já virou ficha.", xm + (VERT ? 96 : 116), yg + 6, VERT ? 70 : 76, { al: "l", cor: PRETO, in: P(b, 52.35, 53.1) });
  });
  // cartões
  const TC = [53.3, 54, 54.7, 55.4], esp = VERT ? 480 : 455, cam = VERT ? 0 : K(b, [[53.3, -1.5 * esp], [53.95, -1.5 * esp], [54.55, -1 * esp], [54.65, -1 * esp], [55.25, -.5 * esp], [55.35, -.5 * esp], [56.05, 0]]);
  const jx = P(b, 58, 58.45, E.io), pos = i => VERT ? [(i % 2 ? .5 : -.5) * esp, i < 2 ? -330 : 250] : [(i - 1.5) * esp - cam, 46];
  const RO = VERT ? 170 : 164;
  FICHA.forEach(([a1, a2, f], i) => {
    const q = P(b, TC[i], TC[i] + .8, E.expo); if (q <= 0) return; const [x, y] = pos(i), xx = x + (1 - q) * 520;
    com(() => { c.globalAlpha = q * (1 - some); const bl = some * 20 + (1 - q) * 14; if (bl > .3) { const m = bl * 3 + 20, hw = RO * 1.55 + m; c.beginPath(); c.rect(xx - hw, y - 30 - RO * 1.5 - m, hw * 2, RO * 2.5 + 180 + 2 * m); c.clip(); } borra(bl); com(() => { c.translate(xx, y - 30 + Math.sin(BN * 1.3 + i) * 5 - 15 * (i % 2 ? SS : KK)); c.rotate((1 - q) * .2); c.scale(lerp(.7, 1, q), lerp(.7, 1, q)); if (bl > .3) cola(carimbo(f.name + (f === objPontos ? BN.toFixed(2) : ""), RO * 3.2, RO * 3.2, () => f(RO, BN))); else f(RO, BN); }); txt(a1, xx, y + RO + 34, 38, { peso: 600, cor: PRETO, a: cl(q * 1.3 - .3) }); if (b < 57.5) txt(a2, xx, y + RO + 86, 35, { cor: VIVO, a: cl(q * 1.5 - .5) * (1 - P(b, 56.55 + i * .25, 56.7 + i * .25)) }); });
  });
  if (b > 58.3) com(() => { disco(0, 0, P(b, 58.3, 58.75, E.io3) * DIAG * 1.1); c.fillStyle = PRETO; c.fill(); });
  if (b > 56.5 && b < 58.75) FICHA.forEach((z, i) => { const [x, y] = pos(i), t = 56.6 + i * .25, yv = y + RO + 86; const x2 = lerp(x, (i - 1.5) * lerp(92, 40, P(b, 58.3, 58.7)), jx), y2 = lerp(yv, 0, jx); if (jx > .7 && i < 3) com(() => { c.fillStyle = AZUL; c.fillRect(x2, -9 * P(b, 58.25, 58.4), 92, 18 * P(b, 58.25, 58.4)); }); visto(x2, y2, 27 * lerp(1, 1.15, jx), b < t ? 0 : P(BN - N(t), 0, .7)); });
  // botão
  if (b > 58.55) {
    const q = P(b, 58.55, 59, E.out5), ap = b > 59.6 ? 1 - .09 * Math.sin(Math.PI * P(b, 59.6, 59.95)) : 1, bw = lerp(190, VERT ? 380 : 350, q) * ap, bh = lerp(62, 112, q) * ap;
    brilhoC(0, 520, (.34 + .3 * LL) * q); com(() => { const g = c.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2); g.addColorStop(0, LAV); g.addColorStop(1, AZUL); c.fillStyle = g; pil(0, 0, bw, bh); c.fill(); }); txt("Aprovar", 0, 0, 52 * ap, { peso: 600, in: P(b, 58.7, 59.2) });
    const f = P(b, 59, 59.5, E.out4), fx = lerp(360, 72, f), fy = lerp(300, 26, f), fr = lerp(46, 30, f) * (b > 59.55 ? 1 - .28 * Math.sin(Math.PI * P(b, 59.55, 59.9)) : 1); com(() => { c.globalAlpha = f * .92; disco(fx, fy, fr); c.fillStyle = "rgba(255,255,255,.88)"; c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 18 * ESC; c.fill(); });
  }
}

// ===== 60-76 CLIC! Agenda. Ficha. Estoque. Caixa.
const TG = VERT ? 520 : 520, CLIC = MARCA.curto;
function letras(pal, tam, x, y) { const m = medidas(pal, tam, 400, "a"), w = m[pal.length]; return [...pal].map((ch, i) => ({ ch, x: x - w / 2 + (m[i] + m[i + 1]) / 2, y, w: m[i + 1] - m[i] })); }
const letra = (ch, tam, cor) => { c.save(); fonte(tam, 400, "a"); c.letterSpacing = "0px"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = cor; c.fillText(ch, 0, tam * .43); c.restore(); };
function anelTexto(R, tam, rot, cor, esp = 1, voltas = 6) { const s = (CLIC + " ").repeat(voltas), m = medidas(s, tam, 400, "a"), tot = m[s.length]; for (let i = 0; i < s.length; i++) { if (s[i] === " ") continue; const an = rot + (m[i] + m[i + 1]) / 2 / tot * Math.PI * 2; com(() => { c.rotate(an); c.translate(0, -R); c.scale(esp, esp); letra(s[i], tam, cor); }); } }
const ORB = [["calendario", 0, 250], ["whats", .8, 380], ["mes", 1.62, 350], ["faturamento", 2.36, 300], ["orcamentos", 3.14, 290], ["alerta", 3.95, 340], ["hoje", 4.75, 240], ["evento", 5.5, 170]];
const ORBV = { calendario: [270, -640, 330], whats: [-190, -800, 520], mes: [250, 560, 440], faturamento: [215, 810, 410], orcamentos: [-265, 640, 390], alerta: [-255, -500, 470], hoje: [-300, 380, 300], evento: [370, -400, 210] };
const YM = VERT ? 0 : 30, RM = VERT ? 200 : 168;
function gotaClic(b) {                               // posição da gota de 62 a 76
  const v1 = P(b, 61.95, 62.75, E.io3), v2 = P(b, 63.5, 64, E.io3), X = VERT ? 250 : 520, Y = VERT ? -430 : -170;
  let x = lerp(lerp(-W / 2 - 300, X, v1), 0, v2), y = lerp(lerp(-H * .42, Y, E.out3(v1)) + Math.sin(Math.PI * v1) * H * .3, YM, v2);
  let rot = lerp(lerp(-.9, .32, v1), 0, v2) + (b > 62.7 && b < 63.6 ? Math.sin((N(b) - N(62.7)) * 7) * .07 * Math.exp(-(N(b) - N(62.7)) * 1.6) : 0);
  return { x, y, rot };
}
function cClic(b, inv) {
  if (b < 64.6) {
    const d = b - 60, q = P(b, 60, 60.3, E.out4);
    if (q < 1) { cheio(PRETO); com(() => { pil(0, 0, lerp(350, W * 1.1, q), lerp(112, H * 1.1, q), lerp(56, 0, q)); c.clip(); liquido(b, 1.1 * Math.exp(-d * 2.4), .9 * Math.exp(-d * 5)); }); } else liquido(b, 1.1 * Math.exp(-d * 2.4) + (b > 61 ? .5 * Math.exp(-(b - 61) * 3) : 0), .9 * Math.exp(-d * 5));
    // CLIC -> CLIC CLIC -> a gota atropela
    if (b < 64) {
      const p2 = P(b, 61, 61.35, E.out5), t1 = TG * (VERT ? .95 : 1.15), t2 = VERT ? TG * .95 : TG * .8, tam = lerp(t1, t2, p2) * (1 + .55 * Math.exp(-d * 9) + .055 * KK), sep = VERT ? 0 : larg(CLIC, t2, 400, "a") / 2 + 62, sy = VERT ? 262 : 0;
      const gs = gotaClic(b); const lista = letras(CLIC, tam, -sep * p2, -sy * p2).map((l, i) => ({ ...l, i })).concat(p2 > 0 ? letras(CLIC, tam, sep + (1 - p2) * 500, sy + (VERT ? (1 - p2) * 400 : 0)).map((l, i) => ({ ...l, i: i + 4 })) : []);
      for (const l of lista) {
        const alvo = l.x, tt = 61.97 + .62 * cl((alvo + W / 2) / W) ** .75, u = b < tt ? 0 : BN - N(tt), fx = u * (900 + 700 * rnd(l.i)), fy = -u * (900 * rnd(l.i + 5) - 100) + u * u * 1500, r = u * (rnd(l.i + 9) - .3) * 7;
        com(() => { c.globalAlpha = l.i > 3 ? p2 : 1; c.translate(l.x + fx, l.y + fy); c.rotate(r); letra(l.ch, tam, BRANCO); });
      }
      txt("Agenda.", VERT ? 0 : -60, VERT ? 60 : 40, TX * 1.15, { in: P(b, 62.45, 63), out: P(b, 63.45, 63.8) });
    }
  } else if (b < 70) cheio(PAPEL); else liquido(b);
  // 64: papel abre de trás da gota, anel de texto
  if (b > 64 && b < 69.6) {
    const r = P(b, 64, 64.7, E.out4) * DIAG * 1.15; if (b < 64.7) { com(() => { c.fillStyle = PAPEL; disco(0, YM, r); c.fill(); }); }
    const g = P(b, 64.05, 64.8, E.out5), ex = P(b, 66, 66.6, E.in3), RA = lerp(RM * .5, VERT ? 385 : 372, g) * (1 + ex * 2.2 + .05 * KK), tam = lerp(40, VERT ? 150 : 146, g) * (1 + ex * 1.8);
    for (const t of [64.1, 66.1]) { const w = P(b, t, t + 1.2, E.out3); if (w > 0 && w < 1) com(() => { c.strokeStyle = VIVO; c.globalAlpha = .35 * (1 - w); c.lineWidth = 12 * (1 - w) + 1; disco(0, YM, RM + w * 760); c.stroke(); }); }
    if (ex < 1) com(() => { disco(0, YM, r); c.clip(); c.translate(0, YM); c.globalAlpha = 1 - E.in3(ex); anelTexto(RA, tam, lerp(-2.6, 0, P(b, 64, 65.2, E.out4)) + (LI - le(M_.li, U(64) * UU)) * .55 + ex * .5, AZUL); });
    const o1 = P(b, 66.15, 67, E.expo), o2 = P(b, 68.6, 69.1, E.in3); if (o1 > 0 && o2 < 1) for (const [k, a0, w] of ORB) { const an = a0 - .9 + (BN - N(66)) * .11 + (1 - o1) * -1.1, rx = (VERT ? 345 : 690), ry = (VERT ? 650 : 372), e = o1 * (1 + o2 * 1.3 + .05 * KK), n = a0 * 3; const wv = VERT ? ORBV[k][2] : w * 1.14, px = VERT ? ORBV[k][0] + Math.sin(BN * .7 + n) * 14 : Math.cos(an) * rx, py = VERT ? ORBV[k][1] + Math.cos(BN * .6 + n) * 16 : YM * .3 + Math.sin(an) * ry; com(() => { const bl = (1 - o1) * 16 + o2 * 14, rr = Math.sin(n * 2.3) * .09 + (1 - o1) * .6, al = cl(o1 * 1.6) * (1 - o2), yy = py * e + Math.sin(BN * 1.5 + n) * 7, r = k === "alerta" ? 44 : 22; if (bl <= .3) return cartao(k, px * e, yy, wv * lerp(.3, 1, o1), { rot: rr, a: al, r }); const s = lerp(.3, 1, o1), hc = wv * IMG[k].height / IMG[k].width, m = Math.hypot(wv, hc) * s * .55 + 60 + bl * 3; c.beginPath(); c.rect(px * e - m, yy - m, 2 * m, 2 * m); c.clip(); borra(bl); c.globalAlpha *= al; c.translate(px * e, yy); c.rotate(rr); c.scale(s, s); cola(carimbo("cartao" + k, wv + 160, hc + 160, () => cartao(k, 0, 0, wv, { r }))); }); }
  }
  // 69: líquido sobe com CLIC boiando
  const nv = lerp(H / 2 + 160, -H / 2 - 420, P(b, 69, 70.4, E.io3));
  if (b > 69 && b < 70.5) {
    const y = x => nv + Math.sin(x * .0052 + b * 5) * 36 + Math.sin(x * .011 - b * 7) * 16;
    letras(CLIC + " " + CLIC, VERT ? 210 : 330, 0, 0).forEach((l, i) => { if (l.ch === " ") return; const yy = y(l.x) - (VERT ? 80 : 120); com(() => { c.translate(l.x * (VERT ? 1 : 1.15), yy); c.rotate(Math.sin(l.x * .004 + b * 5.5) * .16); letra(l.ch, VERT ? 210 : 330, PRETO); }); });
    com(() => { c.beginPath(); c.moveTo(-W / 2, H / 2); for (let x = -W / 2; x <= W / 2; x += 20) c.lineTo(x, y(x)); c.lineTo(W / 2, H / 2); c.closePath(); c.clip(); liquido(b); c.beginPath(); c.lineWidth = 10; c.strokeStyle = "rgba(200,208,255,.7)"; for (let x = -W / 2; x <= W / 2; x += 20) c.lineTo(x, y(x)); c.stroke(); });
  }
  if (b > 69.3 && b < 73.6) com(() => { c.strokeStyle = "rgba(255,255,255,.65)"; for (let i = 0; i < 30; i++) { const s = 4 + rnd(i) * 16, y = H / 2 + 60 - ((BN - N(69.3)) * (200 + 260 * rnd(i + 3)) + rnd(i + 7) * H * .8 - H * .5); if (y < nv + 40 || y > H / 2 + 30) continue; c.lineWidth = 2 + rnd(i) * 2; c.globalAlpha = .75; disco((rnd(i + 11) - .5) * W + Math.sin(BN * 2 + i) * 14, y, s); c.stroke(); } });
  // a gota por cima de tudo
  const mg = b < 73.4 || inv === undefined ? gotaClic(b) : gotaClic(b);
  if (b > 61.9) {
    const bate = b > 64 ? .22 * Math.exp(-(b - 64) * 5) * Math.cos((b - 64) * 13) : 0, giro = b > 64 && b < 65.4 ? lerp(-3.6, 0, P(b, 64, 65.2, E.out4)) : 0, boia = P(b, 69.4, 70, E.sen) * Math.sin(BN * 2.4) * 12;
    const lx = giro + K(b, [[62.7, 0], [62.9, -.8], [63.5, -.8], [63.8, 0], [65.3, 0], [65.6, .55], [66, .55], [66.3, -.6], [67.2, -.6], [67.5, .6], [68.4, .6], [68.6, 0], [70.9, 0], [71.2, .7], [71.9, .7], [72.2, -.5], [72.8, 1]]);
    gota(mg.x, mg.y + boia, RM * (1 + .035 * KK), { rot: mg.rot, lx, oa: .62 * (1 + .16 * SS), sq: bate + .05 * KK, ponta: K(b, [[62, -1.1], [62.7, -.6], [62.95, .3], [63.5, 0], [63.8, .8], [64.1, -.2], [64.6, 0]]) + .12 * Math.sin(BN * 1.7), pisca: pisca(b, 63.2, 67.3, 70.6, 71.7), feliz: b > 68.75 && b < 69.7 ? 1 : 0, oy: -.24 });
    txt("Ficha.", mg.x, YM + RM * .52, 58, { in: P(b, 66.3, 66.8), out: P(b, 68.3, 68.7) }); txt("Estoque.", mg.x, YM + boia + RM * .52, 54, { in: P(b, 70.2, 70.8), out: P(b, 72.5, 72.85) });
  }
  // 72.8: faixa vertical troca pro negativo: Caixa, letras viram gráfico de barras
  if (b > 72.75) {
    const wx = lerp(W / 2 + 40, -W / 2 - 40, P(b, 72.8, 73.25, E.io3)); com(() => {
      c.beginPath(); c.rect(wx, -H / 2, W * 1.5, H); c.clip(); cheio(PRETO); brilhoC(H * .5, DIAG * .8, .22);
      const ch = H / 2, n = CLIC.length, wl = (VERT ? 1048 : 1600) / n, xs = i => (i - (n - 1) / 2) * wl, alt = [...CLIC].map((_, i) => .34 + .58 * i / Math.max(1, n - 1));
      const saiB = P(b, 75.5, 75.95, E.in3);
      [...CLIC].forEach((l, i) => { const q = P(b, 73 + i * .5, 73.75 + i * .5, E.mola), hh = (VERT ? 760 : 610) * alt[i] * q * (.86 + .26 * EQ(i * 2)); if (q <= 0) return; com(() => { c.translate(xs(i), ch + 14 + saiB * 700); c.scale((VERT ? 1.3 : 2.1) * (l === "I" ? 1.5 : 1), hh / (400 * .86)); c.save(); fonte(400, 400, "a"); c.letterSpacing = "0px"; c.textAlign = "center"; c.textBaseline = "alphabetic"; const g = c.createLinearGradient(0, -350, 0, 0); g.addColorStop(0, i === 3 ? CLARO : VIVO); g.addColorStop(1, AZUL); c.fillStyle = g; c.fillText(l, 0, 0); c.restore(); }); });
      const pula = K(b, [[73, 0], [73.5, -30], [74, -70], [74.5, -115], [75.2, -150]], E.out4), cz = P(b, 75.45, 76.1, E.in3), R = lerp(RM, DIAG * 1.9, cz), yg = (VERT ? -190 : -40) + pula;
      corpoGota(0, yg, R, { cor: BRANCO, sq: .12 * [73.5, 74, 74.5].reduce((s, t) => s + (b >= t ? Math.exp(-(BN - N(t)) * 6) * Math.cos((BN - N(t)) * 14) : 0), 0), ponta: .15 * Math.sin(BN * 2) });
      if (b < 75.8) com(() => { c.globalAlpha = 1 - P(b, 75.5, 75.8); olhos(0, yg - RM * .24, RM, { cor: PRETO, lx: K(b, [[73, 1], [73.3, -.7], [73.8, -.4], [74.3, 0], [74.8, .7], [75.4, 0]]), pisca: pisca(b, 74.2, 75.3) }); }); txt("Caixa.", 0, yg + RM * .52, 58, { cor: PRETO, in: P(b, 73.3, 73.8), out: P(b, 75.35, 75.7) });
    }); if (b < 73.3) com(() => { c.fillStyle = BRANCO; c.globalAlpha = .95; c.fillRect(wx - 8, -H / 2, 16, H); });
  }
}

// ===== 76-84 roleta de módulos por faixas de cor -> "Num fio só." -> linha do chão
const MODS = ["conversa", "agenda", "ficha", "orçamento", "caixa", "comissão"], YCH = VERT ? 210 : 196;
function cModulos(b) {
  const ESPM = VERT ? 170 : 150, pos = b < 76.4 ? lerp(-1.6, 0, P(b, 75.9, 76.45, E.out4)) : K(b, [[76.5, 0], [76.85, 1], [77, 1], [77.35, 2], [77.5, 2], [77.85, 3], [78, 3], [78.35, 4], [78.5, 4], [78.85, 5], [79.6, 5]], E.out4);
  if (b < 80.1) {
    const fx = i => (i - pos) * ESPM - ESPM / 2, yG = fx(2), yK = fx(4); cheio(PAPEL);
    com(() => { c.beginPath(); c.rect(-W / 2, yG, W, yK - yG); c.clip(); liquido(b); }); c.fillStyle = PRETO; c.fillRect(-W / 2, yK, W, H * 2);
    MODS.forEach((m, i) => { const y = (i - pos) * ESPM, d = Math.abs(i - pos), s = lerp(1, .62, cl(d)); if (Math.abs(y) > H / 2 + 80) return; txt(m, 0, y, (VERT ? 98 : 92), { peso: 600, cor: i < 2 ? PRETO : BRANCO, a: 0 }); com(() => { c.translate(0, y); c.scale(s * (1 + .07 * KK * (1 - cl(d))), s * (1 + .07 * KK * (1 - cl(d)))); txt(m, 0, 0, VERT ? 104 : 96, { peso: 600, cor: i < 2 ? PRETO : BRANCO, a: lerp(1, .38, cl(d)) }); }); });
    const x0 = W / 2 - (VERT ? 70 : 150); for (const s of [-1, 1]) for (let k = -60; k <= 60; k++) { const y = (k / 6 - (pos % 1)) * ESPM; if (Math.abs(y) > H / 2) continue; const g = Math.exp(-((y / 70) ** 2)), ym = y / ESPM + pos, w = 26 + 42 * g + 78 * EQ(Math.abs(Math.round(y / 38))) * (.35 + .65 * g); c.fillStyle = g > .35 ? (ym >= 1.5 && ym < 3.5 ? BRANCO : VIVO) : ym < 1.5 ? "rgba(5,6,15,.35)" : "rgba(255,255,255,.42)"; c.fillRect(s * x0 - (s > 0 ? w : 0), y - 2, w, 4); }
  } else cheio(PRETO);
  const bx = P(b, 79.55, 80.05, E.io3), ap = P(b, 81.75, 82.65, E.in5);
  if (bx > 0) com(() => { const h = lerp(H, 4, ap), yc = lerp(0, YCH, E.io3(P(b, 81.75, 82.65))); c.beginPath(); c.rect(-W / 2 + ap * W * .06, bx < 1 ? -H / 2 : yc - h / 2, W - ap * W * .12, bx < 1 ? H * bx : h); c.clip(); cheio(PAPEL); txt("Num fio só.", 0, yc, TX * 1.1, { cor: PRETO, in: P(b, 79.95, 80.8), out: P(b, 82, 82.4) }); });
  if (b > 82.64) { const s = P(b, 82.6, 84, E.in3); com(() => { c.globalAlpha = s; const g = c.createRadialGradient(0, YCH, 0, 0, YCH, DIAG * .8); g.addColorStop(0, "rgba(120,140,255,.85)"); g.addColorStop(.3, "rgba(66,87,245,.35)"); g.addColorStop(1, "rgba(37,55,213,0)"); c.fillStyle = g; c.translate(0, YCH); c.scale(1, .22 + s * .2); c.translate(0, -YCH); c.fillRect(-W, -H * 3, W * 2, H * 8); }); com(() => { c.shadowColor = VIVO; c.shadowBlur = (20 + 60 * s) * ESC; c.fillStyle = BRANCO; pil(0, YCH, W * .88 * (1 - .0 * s), 4 + 4 * s); c.fill(); }); }
}

// ===== 84-96 final: CLIC -> CLINIC -> a palavra final, raios, reflexo, gota em cima
const FIN = MARCA.nome, FA = VERT ? 1.25 : 1, TF1 = VERT ? 560 : 640, TF3 = VERT ? 292 : 520;
function layoutFin(b) {                              // devolve [{ch,x,tam,a}]
  const L = (mask, tam) => { let w = 0; const ws = [...FIN].map((ch, i) => mask[i] ? larg(ch, tam, 400, "a") + tam * .012 : 0); const tot = ws.reduce((a, z) => a + z, 0); let x = -tot / 2; return ws.map(v => { const r = x + v / 2; x += v; return r; }); };
  const [m1, m2] = MARCA.montagem, m3 = m1.map(() => 1), T2 = VERT ? 390 : 610;
  const cabe = (mask, tam) => { const w = [...FIN].reduce((q, ch, i) => q + (mask[i] ? larg(ch, 100, 400, "a") + 1.2 : 0), 0) / 100; return Math.min(tam, W * .88 / w); }, A1 = cabe(m1, TF1), A2 = cabe(m2, T2), A3 = cabe(m3, TF3);
  const p2 = P(b, 85.9, 86.3, E.out5), p3 = P(b, 88.45, 88.95, E.out5), a = L(m1, A1), z = L(m2, A2), f = L(m3, A3), ex = (b < 85 ? 1 + .22 * Math.exp(-(b - 84) * 9) : 1) * (1 + .022 * KK), tam = lerp(lerp(A1, A2, p2), A3, p3) * ex;
  return { tam, ls: [...FIN].map((ch, i) => ({ ch, x: ex * lerp(lerp(a[i], z[i], p2), f[i] - (i < 2 ? (1 - p3) * 260 : 0), p3), a: m1[i] ? 1 : m2[i] ? P(b, 85.95, 86.12) : P(b, 88.5, 88.7) })) };
}
const RW = VERT ? 270 : 480, RH = VERT ? 480 : 270, r1 = document.createElement("canvas"), r2 = document.createElement("canvas"); r1.width = r2.width = RW; r1.height = r2.height = RH; const r1x = r1.getContext("2d"), r2x = r2.getContext("2d");
const tl = document.createElement("canvas"); tl.width = cv.width; tl.height = cv.height; const tlx = tl.getContext("2d");
const rf = document.createElement("canvas"); rf.width = cv.width; rf.height = cv.height; const rfx = rf.getContext("2d"); const r3 = document.createElement("canvas"); r3.width = RW; r3.height = RH; const r3x = r3.getContext("2d"); let finChave = null;
function cFinal(b) {
  const { tam, ls } = layoutFin(b), base0 = YCH, cap = tam * .86;
  const clar = [[84, 1.25], [86, .85], [88.5, 1.35]].reduce((s, [t, a]) => s + (b >= t ? a * Math.exp(-(BN - N(t)) * 1.5) : 0), 0);
  const apaga = P(b, 87.4, 87.7, E.io3) * (1 - P(b, 88.45, 88.5)), pis = b > 87.35 && b < 87.9 ? (Math.sin(b * 90) > 0 ? .25 : 0) : 0, luz = (1 - apaga * .93) * 1 + pis;
  const am = luz * (.56 + .24 * LL + .22 * SS + clar * .75);
  const des = (x, cor) => { for (const l of ls) if (l.a > 0) { x.save(); x.globalAlpha = l.a; x.fillStyle = cor; x.font = `400 ${tam}px Anton`; x.letterSpacing = "0px"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(l.ch, l.x, base0); x.restore(); } };
  cheio("#03040C");
  // raios: máscara pequena somada em escalas crescentes a partir do pé das letras
  const ch = Math.floor(BN * B * T.fps + 1e-4); if (finChave !== ch) {
    finChave = ch; const s = RW / W; r1x.setTransform(1, 0, 0, 1, 0, 0); r1x.globalCompositeOperation = "source-over"; r1x.globalAlpha = 1; r1x.filter = "none"; r1x.fillStyle = "#000"; r1x.fillRect(0, 0, RW, RH); r1x.setTransform(s, 0, 0, s, RW / 2, RH / 2); des(r1x, "#fff");
    let A = r1, Bb = r2, ax = r1x, bx = r2x; const ox = RW / 2 + Math.sin(BN * .5) * RW * .05, oy = RH / 2 + (base0 - cap * .2) * s;
    for (let k = 0; k < 6; k++) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalCompositeOperation = "source-over"; bx.globalAlpha = 1; bx.drawImage(A, 0, 0); const e = 1 + .034 * 2 ** k * (1.1); bx.globalAlpha = .5; bx.setTransform(e, 0, 0, e, ox - ox * e, oy - oy * e); bx.drawImage(A, 0, 0); [A, Bb] = [Bb, A];[ax, bx] = [bx, ax]; }
    r3x.filter = `blur(${14 * RW / W}px)`; r3x.drawImage(A, 0, 0); r3x.filter = "none"; bxFinal = r3;
  }
  com(() => {                                          // cor do ar
    const g = c.createRadialGradient(0, base0 - cap * .45, 0, 0, base0 - cap * .45, DIAG * 1.02); g.addColorStop(0, "#8FA0FF"); g.addColorStop(.28, "#3B50F2"); g.addColorStop(.6, "#1722A8"); g.addColorStop(1, "#05071E");
    c.globalAlpha = cl(am * .8); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); c.globalAlpha = 1;
    c.globalCompositeOperation = "multiply"; c.fillStyle = "#000"; c.globalAlpha = .28; c.fillRect(-W / 2, base0, W, H); c.globalAlpha = 1;
    c.globalCompositeOperation = "lighter"; c.imageSmoothingQuality = "high"; c.globalAlpha = cl(am * .62); c.save(); c.beginPath(); c.rect(-W / 2, -H / 2, W, base0 + H / 2 + 2); c.clip(); c.drawImage(bxFinal, -W * .54, -H / 2 - H * .04, W * 1.08, H * 1.08); c.restore();
    c.globalAlpha = cl(am * .34); c.save(); c.beginPath(); c.rect(-W / 2, base0, W, H); c.clip(); c.translate(0, 2 * base0); c.scale(1, -1); c.drawImage(bxFinal, -W * .54, -H / 2 - H * .04, W * 1.08, H * 1.08); c.restore();
  });
  com(() => { c.globalCompositeOperation = "multiply"; c.globalAlpha = cl(1 - clar * .7); const g = c.createRadialGradient(0, base0 - cap * .4, 0, 0, base0 - cap * .4, DIAG); g.addColorStop(0, "#A9B4FF"); g.addColorStop(.35, "#8794FF"); g.addColorStop(.75, "#3344D8"); g.addColorStop(1, "#0C1255"); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); });
  // letras e reflexo
  tlx.setTransform(1, 0, 0, 1, 0, 0); tlx.clearRect(0, 0, tl.width, tl.height); tlx.setTransform(ESC, 0, 0, ESC, W / 2 * ESC, H / 2 * ESC); const gt = tlx.createLinearGradient(0, base0 - cap, 0, base0), lt = cl(luz + .1); const mix = (a, z) => { const f = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = f(a), Z2 = f(z); return `rgb(${A.map((v, i) => Math.round(lerp(v, Z2[i], lt))).join()})`; }; gt.addColorStop(0, mix("#26307E", "#FFFFFF")); gt.addColorStop(1, mix("#4A58D0", "#DDE2FF")); des(tlx, gt);
  com(() => { const n = 3, yb = Math.round((H / 2 + base0) * ESC), alt = Math.min(tl.height - yb, cap * .95 * ESC); rfx.setTransform(1, 0, 0, 1, 0, 0); rfx.globalCompositeOperation = "source-over"; rfx.clearRect(0, 0, rf.width, rf.height); for (let y = 0; y < alt; y += n) { const v = y / ESC, f = y / alt, dx = (Math.sin(v * .085 - BN * 3.1) * 7 + Math.sin(v * .031 + BN * 2.2) * 9) * f * 1.4 * ESC; for (let j = 0; j < n; j++) { const sy = yb - y - j - 1; if (sy >= 0) rfx.drawImage(tl, 0, sy, tl.width, 1, Math.round(dx), yb + y + j, tl.width, 1); } } rfx.globalCompositeOperation = "destination-in"; const gm = rfx.createLinearGradient(0, yb, 0, yb + alt); gm.addColorStop(0, `rgba(0,0,0,${.66 * cl(luz + .25)})`); gm.addColorStop(.5, `rgba(0,0,0,${.3 * cl(luz + .25)})`); gm.addColorStop(1, "rgba(0,0,0,0)"); rfx.fillStyle = gm; rfx.fillRect(0, 0, rf.width, rf.height); borra(1.2); c.drawImage(rf, -W / 2, -H / 2, W, H); });
  com(() => { c.globalAlpha = 1; if (clar > .05) { c.shadowColor = `rgba(170,185,255,${cl(clar)})`; c.shadowBlur = 90 * cl(clar) * ESC; } c.drawImage(tl, -W / 2, -H / 2, W, H); });
  com(() => { const g = c.createLinearGradient(-W / 2, 0, W / 2, 0); g.addColorStop(0, "rgba(150,165,255,0)"); g.addColorStop(.5, "rgba(230,234,255,.8)"); g.addColorStop(1, "rgba(150,165,255,0)"); c.fillStyle = g; c.globalAlpha = cl(.25 + clar * .6) * luz; c.fillRect(-W / 2, base0, W, 2.5); });
  // a gota cai em cima do último C
  if (b > 87.6) {
    const u = ls[ls.length - 1], Rg = VERT ? 78 : 92, yT = base0 - cap - Rg * .93, q = P(b, 87.75, 88.5, E.in2), d = b - 88.5, sq = d >= 0 ? .5 * Math.exp(-d * 3.4) * Math.cos(d * 10) : -.16; const y = lerp(-H / 2 - 260, base0 - cap - Rg * .93, q), yy = d >= 0 ? yT + sq * Rg * .95 : y;
    com(() => { c.shadowColor = "rgba(140,160,255,.9)"; c.shadowBlur = 40 * ESC * cl(luz); corpoGota(u.x, yy, Rg, { cor: "#04050E", sq, ponta: .22 * Math.sin(BN * 1.2) + (d > 0 ? .6 * Math.exp(-d * 3) * Math.sin(d * 9) : 0), brilho: 0 }); });
    olhos(u.x, yy - Rg * .06, Rg, { lx: K(b, [[88.9, -.05], [89.3, -.75], [91.6, -.75], [92, 0]]), ly: K(b, [[89.6, 0], [90, .6], [91.6, .6], [92, 0]]), pisca: Math.max(b < 88.7 ? .8 : 0, pisca(b, 90.3, 92.6)), feliz: b > 93.3 ? 1 : 0, cor: BRANCO });
    if (d > 0 && d < 4) com(() => { c.globalCompositeOperation = "lighter"; for (let i = 0; i < 64; i++) { const an = -Math.PI * rnd(i) * 1.1 + .15, v = 260 + 760 * rnd(i + 70), vida = .8 + 2.4 * rnd(i + 30), t = d / vida; if (t > 1) continue; const x = u.x + Math.cos(an) * v * (1 - Math.exp(-d * 1.8)) * .8, y = yT + Rg * .8 + Math.sin(an) * v * (1 - Math.exp(-d * 1.8)) * .6 + d * d * 60; c.globalAlpha = (1 - t) * .95; c.fillStyle = i % 3 ? "#C6CEFF" : "#fff"; disco(x, y, 1.4 + 2.8 * rnd(i + 5)); c.fill(); } });
  }
  // assinatura
  const y1 = base0 + (VERT ? 150 : 112); if (b > 89.8) { com(() => { const a = P(b, 89.8, 90.6); const g = c.createRadialGradient(0, y1 + 40, 0, 0, y1 + 40, 560); g.addColorStop(0, `rgba(4,6,30,${.62 * a})`); g.addColorStop(1, "rgba(4,6,30,0)"); c.fillStyle = g; c.save(); c.translate(0, y1 + 40); c.scale(1, .32); c.translate(0, -y1 - 40); c.fillRect(-W, -H * 3, W * 2, H * 8); c.restore(); }); txt(MARCA.frase, 0, y1, VERT ? 66 : 66, { in: P(b, 90, 91.1) }); }
  if (b > 91.3) { const t = MARCA.site, tm = 44, w = larg(t, tm, 600), p = P(b, 91.4, 92.3), ic = 52, y2 = y1 + (VERT ? 106 : 88); com(() => { const q = E.mola(P(b, 91.3, 91.9)); c.translate(-(w + ic + 16) / 2 + ic / 2, y2); c.scale(q, q); c.imageSmoothingQuality = "high"; c.drawImage(IMG.icone, -ic / 2, -ic / 2, ic, ic); }); txt(t, -(w + ic + 16) / 2 + ic + 16, y2, tm, { al: "l", peso: 600, cor: "#C9D1FF", in: p }); }
}
let bxFinal = null;

// ===== quem desenha cada trecho: [até a batida, cena]
const CENAS = [[7.9, cRoleta], [16, cLinha], [23.7, cGota], [28.45, cAgenda], [36.75, cRosto], [44, cAlarme], [60, cGravar], [76.05, cClic], [84, cModulos], [1e9, cFinal]];

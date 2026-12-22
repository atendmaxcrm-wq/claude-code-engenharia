// Núcleo do filme: canvas 2D, tempo puro (cada quadro depende só de t), texto por letra, gradiente líquido, mascote e
// a imagem lendo a música (musica.js). Cores, fontes e imagens vêm de marca.js. Não edite aqui para mudar a marca.
const Q = new URLSearchParams(location.search);
const VERT = Q.get("f") === "9x16", ESC = +(Q.get("k") || 1);
const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, DIAG = Math.hypot(W, H) / 2;
const B = 60 / 128, UU = 60 / T.bpm, ANC = T.ancoras;   // B: segundos por batida da coreografia; UU: por tempo da música
const interp = (x, i, j) => { let a = 0, z = ANC.length - 1; if (x <= ANC[0][i]) return ANC[0][j]; if (x >= ANC[z][i]) return ANC[z][j] + (x - ANC[z][i]) * (j ? 1.2 : 1 / 1.2); while (z - a > 1) { const m = (a + z) >> 1; ANC[m][i] <= x ? a = m : z = m; } return ANC[a][j] + (x - ANC[a][i]) / (ANC[z][i] - ANC[a][i]) * (ANC[z][j] - ANC[a][j]); };
const U = b => interp(b, 0, 1), inv = u => interp(u, 1, 0), N = b => U(b) * UU / B;   // N: relógio real, na régua antiga (o que é vivo não congela na pausa)
let CB = 0, BN = 0, RT = 0, KK = 0, SS = 0, LL = 0, EE = 0, LI = 0;   // golpe do grave, da caixa, corpo do grave, energia, grave acumulado
const M_ = window.MUS || { f: 120, k: [0], s: [0], l: [0], w: [0], e: [0], li: [0], eq: [[0]] };
const le = (a, t) => { const x = Math.max(0, t * M_.f), i = Math.min(a.length - 1, x | 0), j = Math.min(a.length - 1, i + 1); return a[i] + (a[j] - a[i]) * (x - (x | 0)); };
const EQ = q => le(M_.eq[((q % 8) + 8) % 8], RT), onda = t => t < 0 ? 0 : le(M_.w, t);
const relogio = b => { CB = b; BN = N(b); RT = U(b) * UU; KK = le(M_.k, RT); SS = le(M_.s, RT); LL = le(M_.l, RT); EE = le(M_.e, RT); LI = le(M_.li, RT); };
const cv = document.getElementById("cv"), acc = document.getElementById("acc");
cv.width = acc.width = W * ESC; cv.height = acc.height = H * ESC;
let c = cv.getContext("2d", { alpha: false });
const ca = acc.getContext("2d", { alpha: false });

const { PRETO, PAPEL, BRANCO, AZUL, VIVO, LAV, CLARO, VERM, CINZA } = MARCA.cores;   // AZUL = cor forte da marca, VIVO = a mais viva, LAV/CLARO = tons claros

// ---------- curvas
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  lin: p => p, in2: p => p * p, in3: p => p * p * p, in5: p => p ** 5, out3: p => 1 - (1 - p) ** 3, out4: p => 1 - (1 - p) ** 4,
  out5: p => 1 - (1 - p) ** 5, expo: p => p >= 1 ? 1 : 1 - 2 ** (-10 * p), io: p => p < .5 ? 8 * p ** 4 : 1 - 8 * (1 - p) ** 4,
  io3: p => p < .5 ? 4 * p ** 3 : 1 - 4 * (1 - p) ** 3, sen: p => .5 - .5 * Math.cos(Math.PI * p),
  mola: p => p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * Math.cos(9.5 * p)
};
const P = (b, a, z, e = E.lin) => e(cl((b - a) / (z - a)));
function K(b, ks, e = E.io3) {                      // chaves [[b, valor], ...]
  if (b <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (b < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], (ks[i][2] || e)((b - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- base
// deriva: a câmera chega devagar em cada plano e solta na passagem
const DER = T.planos;                                // [início, fim, quanto aproxima (.04 se omitir)] em batidas da coreografia
function deriva(b) { for (let i = 0; i < DER.length; i++) { const [a, z, A = .04] = DER[i], n = DER[i + 1]; if (b < a) return 1; if (b <= z) return 1 + A * (U(b) - U(a)) / (U(z) - U(a)); if (n && b < n[0]) return lerp(1.04, 1, E.sen((U(b) - U(z)) / (U(n[0]) - U(z)))); } return 1.018; }
// a câmera ouve a música: empurra no grave, treme na caixa quando a energia é alta
const base = (b = 0) => { const f = cl((EE - .35) / .5), z = ESC * (1.012 + .03 * KK * (.45 + .55 * f) + .010 * SS) * deriva(b), a = Math.floor(RT * 2.6667) * 2.4; c.setTransform(z, 0, 0, z, (W / 2 + Math.cos(a) * 7 * SS * f) * ESC, (H / 2 + Math.sin(a) * 7 * SS * f) * ESC); c.globalAlpha = 1; c.filter = "none"; c.globalCompositeOperation = "source-over"; };
const cheio = cor => { c.fillStyle = cor; c.fillRect(-W / 2, -H / 2, W, H); };
const com = f => { c.save(); f(); c.restore(); };
const borra = px => { c.filter = px > .3 ? `blur(${(px * ESC).toFixed(2)}px)` : "none"; };
const disco = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); };
const pil = (x, y, w, h, r = Math.min(w, h) / 2) => { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };

// ---------- gradiente líquido (campo pequeno, ampliado)
const GW = VERT ? 54 : 96, GH = VERT ? 96 : 54, gc = document.createElement("canvas"); gc.width = GW; gc.height = GH;
const gx = gc.getContext("2d"), gd = gx.createImageData(GW, GH);
const g2 = document.createElement("canvas"); g2.width = GW * 5; g2.height = GH * 5; const g2x = g2.getContext("2d"); g2x.imageSmoothingQuality = "high";
const RAMPA = MARCA.rampa;                           // [posição 0..1, r, g, b]: do mais escuro ao mais claro
const LUT = new Uint8Array(256 * 3);
for (let i = 0; i < 256; i++) { const v = i / 255; let k = 1; while (k < RAMPA.length - 1 && v > RAMPA[k][0]) k++; const a = RAMPA[k - 1], z = RAMPA[k], p = cl((v - a[0]) / (z[0] - a[0])); for (let j = 0; j < 3; j++) LUT[i * 3 + j] = lerp(a[j + 1], z[j + 1], p); }
let gChave = null;
function campo(b, calor = 0) {
  calor += .20 * KK + .07 * SS; const s = (BN * .72 + b - CB) * B + LI * .95, ch = s.toFixed(3) + "|" + calor.toFixed(2); if (ch === gChave) return; gChave = ch;
  const d = gd.data, as = GW / GH; let i = 0;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const u = (x / GW - .5) * 2 * Math.max(1, as * .9), w = (y / GH - .5) * 2 * Math.max(1, .9 / as);
    const q = Math.sin(w * 1.5 - s * .42 + 1.1 * Math.sin(u * .8 + s * .23)), r = Math.sin(u * 1.1 + s * .33 + 1.4 * q);
    const n1 = Math.sin(u * 1.25 + w * 1.0 + s * .55 + 1.25 * q), n2 = Math.sin(u * 1.9 - w * 1.5 - s * .47 + 1.3 * r);
    let v = .47 + .27 * n1 + .2 * n2 - .1 * Math.exp(-(u * u + w * w) * 1.6) + calor * .8 * Math.exp(-(u * u + w * w) * .7);
    const k = (cl(v) * 255 | 0) * 3; d[i++] = LUT[k]; d[i++] = LUT[k + 1]; d[i++] = LUT[k + 2]; d[i++] = 255;
  }
  gx.putImageData(gd, 0, 0); g2x.filter = "blur(4px)"; g2x.drawImage(gc, -4, -4, g2.width + 8, g2.height + 8); g2x.filter = "none";
}
function liquido(b, calor = 0, luz = 0) { campo(b, calor); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(g2, -W / 2, -H / 2, W, H); if (luz > 0) { c.save(); c.globalAlpha *= cl(luz); cheio(BRANCO); c.restore(); } }

// ---------- texto
const FAM = { j: "Jak", a: "Anton" };
const medC = new Map();
function fonte(tam, peso, fam) { c.font = `${peso} ${tam}px ${FAM[fam]}`; c.textRendering = "geometricPrecision"; c.letterSpacing = (fam === "j" ? -.032 * tam : -.005 * tam).toFixed(2) + "px"; }
function medidas(s, tam, peso = 500, fam = "j") {
  const k = s + "|" + tam + "|" + peso + "|" + fam; let m = medC.get(k); if (m) return m;
  c.save(); fonte(tam, peso, fam); m = []; for (let i = 0; i <= s.length; i++) m.push(c.measureText(s.slice(0, i)).width); c.restore(); medC.set(k, m); return m;
}
const larg = (s, tam, peso = 500, fam = "j") => medidas(s, tam, peso, fam)[s.length];
// s: texto ou [[texto, cor], ...]; o.in: 0..1 (entra letra a letra, borrado -> nítido); o.out: 0..1 (sai borrando)
function txt(s, x, y, tam, o = {}) {
  const { peso = 500, fam = "j", cor = BRANCO, al = "c", a = 1 } = o, pi = o.in ?? 1, po = o.out ?? 0;
  if (a <= 0 || pi <= 0 || po >= 1) return;
  const seg = Array.isArray(s) ? s : [[s, cor]], tudo = seg.map(q => q[0]).join(""), m = medidas(tudo, tam, peso, fam), n = tudo.length;
  const x0 = al === "c" ? x - m[n] / 2 : al === "r" ? x - m[n] : x;
  c.save(); fonte(tam, peso, fam); c.textBaseline = "alphabetic"; c.textAlign = "left"; const yb = y + tam * (fam === "j" ? .34 : .43), ga = c.globalAlpha * a;
  if (pi >= 1 && po <= 0) { c.globalAlpha = ga; let k = 0; for (const [q, co] of seg) { c.fillStyle = co; c.fillText(q, x0 + m[k], yb); k += q.length; } c.restore(); return; }
  let i = 0; for (const [q, co] of seg) for (const ch of q) {
    const f = n > 1 ? i / (n - 1) : 0, p = E.out3(cl(pi * 1.9 - f * .9)), z = E.in2(cl(po * 1.7 - f * .7));
    const al2 = p * (1 - z); if (ch !== " " && al2 > .01) { c.globalAlpha = ga * al2; const bl = (1 - p) * tam * .16 + z * tam * .22, xl = x0 + m[i] - (1 - p) * tam * .28 + z * tam * .35; c.fillStyle = co; if (bl > .3) { const r = bl * 3 + 4; c.save(); c.beginPath(); c.rect(xl - r - tam * .1, yb - tam * 1.1 - r, m[i + 1] - m[i] + tam * .2 + 2 * r, tam * 1.5 + 2 * r); c.clip(); borra(bl); c.fillText(ch, xl, yb); c.restore(); } else c.fillText(ch, xl, yb); }
    i++;
  }
  c.restore();
}
function troca(s1, s2, p, x, y, tam, o = {}) {      // rola: a velha sobe e some, a nova vem de baixo
  if (p <= 0) return txt(s1, x, y, tam, o); if (p >= 1) return txt(s2, x, y, tam, o);
  const e = E.io3(p), h = tam * 1.05; com(() => { borra(Math.sin(Math.PI * p) * tam * .06); txt(s1, x, y - h * e, tam, { ...o, a: cl(1 - e * 1.6) }); txt(s2, x, y + h * (1 - e), tam, { ...o, a: cl(e * 1.6 - .6) }); });
}
function gigante(s, x, y, tam, o = {}) { txt(s, x, y, tam, { fam: "a", peso: 400, ...o }); }

// ---------- a gota
function corpoGota(x, y, R, o = {}) {
  const { cor = PRETO, rot = 0, sq = 0, ponta = 0, alt = 1.72 } = o;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(1 + sq, 1 - sq); c.scale(R, R);
  const a = .42, ax = Math.cos(a), ay = -Math.sin(a), tx = ponta * .55, ty = -alt;
  c.beginPath(); c.moveTo(tx, ty + .05);
  c.bezierCurveTo(tx + .1 + ponta * -.1, ty + .42, ax - Math.sin(a) * .62, ay - Math.cos(a) * .62, ax, ay);
  c.arc(0, 0, 1, -a, Math.PI + a);
  c.bezierCurveTo(-ax + Math.sin(a) * .62, ay - Math.cos(a) * .62, tx - .1 + ponta * -.1, ty + .42, tx, ty + .05); c.closePath();
  c.fillStyle = cor; c.strokeStyle = cor; c.lineWidth = .1; c.lineJoin = "round"; c.fill(); c.stroke();
  if (o.brilho !== 0 && cor === PRETO) { const g = c.createRadialGradient(-.35, -.45, .05, -.2, -.2, 1.25); g.addColorStop(0, "rgba(120,135,255,.20)"); g.addColorStop(1, "rgba(120,135,255,0)"); c.fillStyle = c.strokeStyle = g; c.fill(); }
  c.restore();
}
function olhos(x, y, R, o = {}) {                   // R = raio do corpo; olhar lx/ly em -1..1 (passa de 1 = vira de costas)
  const { cor = BRANCO, rot = 0, lx = 0, ly = 0, pisca = 0, feliz = 0, sep = .31, alt = .62, lar = .2, bravo = 0 } = o;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(R, R); c.fillStyle = c.strokeStyle = cor; c.lineCap = "round";
  for (const s of [-1, 1]) {
    const an = s * sep + lx * .95, co = Math.cos(an); if (co <= .06) continue;
    const ex = Math.sin(an) * .96, w = lar * co, h = Math.max(.05, alt * (1 - pisca) * (1 - bravo * .45)), ey = ly * .22;
    if (feliz > .5) { c.lineWidth = .1; c.beginPath(); c.ellipse(ex, ey + .06, w * .95, .17, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
    else { c.beginPath(); c.roundRect(ex - w / 2, ey - h / 2, w, h, Math.min(w, h) / 2); c.fill(); }
  }
  c.restore();
}
function gota(x, y, R, o = {}) {
  corpoGota(x, y, R, o); const s = Math.sin(o.rot || 0), k = Math.cos(o.rot || 0), oy = (o.oy ?? -.08) * R * (1 - (o.sq || 0));
  olhos(x - s * oy, y + k * oy, R, { ...o, alt: o.oa ?? .62, cor: o.olho || BRANCO });
}
const pisca = (b, ...ts) => Math.max(0, ...ts.map(t => { const d = (N(b) - N(t)) / .3; return d < 0 || d > 1 ? 0 : Math.sin(Math.PI * d) ** .6; }));

// ---------- imagens
// MARCA.imagens = { nome: [arquivo, largura, altura] }. Sem o arquivo, entra um desenho provisório: o filme roda, mas avisa no console.
const IMG = {}; const carrega = l => Promise.all(Object.entries(l).map(([k, [u, w, h]]) => new Promise(ok => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => { IMG[k] = provisoria(k, w, h); console.log("provisoria: " + k); ok(); }; if (u) i.src = u; else i.onerror(); })));
function provisoria(k, w, h) {
  const t = document.createElement("canvas"); t.width = w; t.height = h; const x = t.getContext("2d");
  if (k === "rosto") { x.translate(w / 2, h * .5); x.fillStyle = "#D9CFC4"; x.beginPath(); x.ellipse(0, -h * .06, w * .19, h * .4, 0, 0, 7); x.fill(); x.fillRect(-w * .08, h * .28, w * .16, h * .3); x.fillStyle = "#A99C8E"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * w * .075, -h * .03, w * .035, h * .016, 0, 0, 7); x.fill(); } x.beginPath(); x.ellipse(0, h * .17, w * .045, h * .014, 0, 0, 7); x.fill(); return t; }
  if (k === "icone") { x.fillStyle = AZUL; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = BRANCO; x.beginPath(); x.arc(w / 2, h / 2, w * .2, 0, 7); x.fill(); return t; }
  x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = AZUL; x.fillRect(w * .07, h * .1, w * .34, h * .07); x.fillStyle = "#C9D1F4"; for (let i = 0; i < 4; i++) { x.fillRect(w * .07, h * (.28 + i * .16), w * (.5 + .1 * (i % 3)), h * .055); x.fillStyle = i % 2 ? "#C9D1F4" : LAV; x.fillRect(w * .76, h * (.28 + i * .16), w * .16, h * .055); } return t;
}
function cartao(k, x, y, w, o = {}) {
  const i = IMG[k], h = w * i.height / i.width, r = (o.r ?? 22) * w / i.width;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.globalAlpha *= o.a ?? 1;
  c.shadowColor = "rgba(20,28,110,.22)"; c.shadowBlur = 40 * ESC; c.shadowOffsetY = 16 * ESC; c.fillStyle = "#fff"; pil(0, 0, w, h, r); c.fill(); c.shadowColor = "transparent";
  pil(0, 0, w, h, r); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(i, -w / 2, -h / 2, w, h); c.restore();
}

// desenho pronto numa tela pequena: o desfoque passa uma vez só no resultado, e não em cada traço
const SPR = new Map();
function carimbo(chave, w, h, f) { let s = SPR.get(chave); if (s) return s; const e = ESC * 1.04, t = document.createElement("canvas"); t.width = Math.ceil(w * e); t.height = Math.ceil(h * e); const v = c; c = t.getContext("2d"); c.setTransform(e, 0, 0, e, t.width / 2, t.height / 2); f(); c = v; s = { t, w: t.width / e, h: t.height / e }; if (SPR.size > 40) SPR.clear(); SPR.set(chave, s); return s; }
const cola = s => { c.imageSmoothingQuality = "high"; c.drawImage(s.t, -s.w / 2, -s.h / 2, s.w, s.h); };

// ---------- grão (tira a faixa do gradiente)
const gr = document.createElement("canvas"); gr.width = gr.height = 256; { const x = gr.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = rnd(i * .731) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }
function grao(q) { ca.save(); ca.globalAlpha = .028; ca.globalCompositeOperation = "overlay"; const p = ca.createPattern(gr, "repeat"); ca.translate(-(rnd(q) * 256 | 0), -(rnd(q + 9) * 256 | 0)); ca.fillStyle = p; ca.fillRect(0, 0, acc.width + 256, acc.height + 256); ca.restore(); }

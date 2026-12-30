'use strict';
/* The brass lunetier: drawn from the brass sculpture that stands on the counter
   at Lunettes Art Lab. Everything is painted live on one canvas.
   Scene units: x = 0 is the middle of the bench, y = 0 is the bottom edge, up is negative. */
const Stage = (() => {
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- paint ---------- */
  const B = { hi: '#f3dc98', lt: '#dfb95c', md: '#c0913a', dk: '#8d6223', dp: '#553811' };

  // dry gouache strokes, laid over every painted shape
  const brush = (() => { const c = canvas(512, 512), x = c.getContext('2d'); x.lineCap = 'round';
    for (let i = 0; i < 1500; i++) { const px = rnd() * 512, py = rnd() * 512, l = 14 + rnd() * 60; x.strokeStyle = rnd() > .5 ? `rgba(255,244,214,${.03 + rnd() * .11})` : `rgba(40,22,4,${.03 + rnd() * .1})`; x.lineWidth = .6 + rnd() * 2.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + l * .25, py + l); x.stroke(); } return c; })();
  const grain = (() => { const c = canvas(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = rnd() > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = rnd() * 15; } x.putImageData(d, 0, 0); return c; })();
  const brushPat = g.createPattern(brush, 'repeat'), grainPat = g.createPattern(grain, 'repeat');

  // acetate sheets
  const TEX = {};
  function acetate(k) {
    if (TEX[k]) return TEX[k]; const c = canvas(400, 300), x = c.getContext('2d'); seed = 91;
    const base = { tortoise: ['#c97a22', '#8a4413'], amber: ['#e9a93c', '#b96a14'], green: ['#2f6a4c', '#143b2b'], navy: ['#2e5688', '#152c4d'] }[k];
    const gr = x.createLinearGradient(0, 0, 400, 300); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); x.fillStyle = gr; x.fillRect(0, 0, 400, 300);
    if (k === 'tortoise') for (let i = 0; i < 70; i++) { const px = rnd() * 400, py = rnd() * 300, r = 8 + rnd() * 22; x.fillStyle = `rgba(${36 + rnd() * 20 | 0},16,6,${.55 + rnd() * .4})`; x.beginPath(); for (let a = 0; a <= 12; a++) { const q = a / 12 * TAU, rr = r * (.55 + rnd() * .7); x.lineTo(px + Math.cos(q) * rr * 1.25 + Math.sin(q) * rr * .5, py + Math.sin(q) * rr); } x.fill(); }
    else for (let i = 0; i < 90; i++) { const px = rnd() * 460 - 60, py = rnd() * 300, l = 50 + rnd() * 130; x.strokeStyle = rnd() > .5 ? `rgba(255,255,235,${.04 + rnd() * .15})` : `rgba(0,0,10,${.05 + rnd() * .17})`; x.lineWidth = 2 + rnd() * 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l * .5, py - l * .1, px + l, py - l * .55); x.stroke(); }
    return TEX[k] = c;
  }

  /* ---------- frame geometry, shared with the option icons ---------- */
  const SHAPES = {
    round: { a: 43, b: 43, n: 2 }, panto: { a: 46, b: 42, n: 2.5, chin: .16 },
    square: { a: 50, b: 37, n: 4.6, chin: .05 }, cat: { a: 50, b: 35, n: 2.7, chin: .1, lift: 15 },
  };
  const CX = 58;
  function lens(shape, side, grow) {           // side: -1 left, 1 right
    const s = SHAPES[shape], pts = [];
    for (let i = 0; i < 72; i++) {
      const t = i / 72 * TAU - Math.PI / 2, c = Math.cos(t), n = Math.sin(t);
      let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / s.n) * (s.a + grow), y = Math.sign(n) * Math.pow(Math.abs(n), 2 / s.n) * (s.b + grow);
      if (s.chin && y > 0) x *= 1 - s.chin * y / s.b;
      if (s.lift) { const o = clamp(x / s.a); y -= s.lift * o * o * clamp(.6 - y / s.b * .6); }
      pts.push([side * (x + CX), y]);
    } return pts;
  }
  const poly = (x, p, close = true) => { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (close) x.closePath(); };
  function framePath(x, shape) {
    const s = SHAPES[shape], ex = CX + s.a, ty = -s.b * .42 - (s.lift || 0) * .75;
    poly(x, lens(shape, -1, 9)); poly(x, lens(shape, 1, 9).reverse());
    const w = CX - s.a + 4; x.moveTo(-w, -18); x.quadraticCurveTo(0, -31, w, -18); x.lineTo(w, -3); x.quadraticCurveTo(0, -18, -w, -3); x.closePath();
    for (const d of [-1, 1]) { const q = [[ex - 8, ty - 9], [ex + 18, ty - 10], [ex + 18, ty + 7], [ex - 4, ty + 9]].map(p => [d * p[0], p[1]]); poly(x, d < 0 ? q : q.reverse()); }
    return { ex, ty };
  }
  const FR = {};
  function frame(shape, tex) {                 // finished front, 3 px per unit
    const key = shape + tex; if (FR[key]) return FR[key];
    const K = 3, c = canvas(270 * K, 130 * K), x = c.getContext('2d'); x.scale(K, K); x.translate(135, 68);
    x.beginPath(); const { ex, ty } = framePath(x, shape); x.save(); x.clip();
    if (tex === 'own') { x.fillStyle = '#16304c'; x.fillRect(-140, -80, 280, 160); } else x.drawImage(acetate(tex), -135, -72, 270, 150);
    const lg = x.createLinearGradient(0, -60, 0, 60); lg.addColorStop(0, 'rgba(255,255,255,.28)'); lg.addColorStop(.45, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = lg; x.fillRect(-140, -80, 280, 160); x.restore();
    for (const d of [-1, 1]) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); poly(x, lens(shape, d, 0)); x.fill(); x.globalCompositeOperation = 'source-over';
      x.lineWidth = 1.4; x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); poly(x, lens(shape, d, 7)); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.beginPath(); poly(x, lens(shape, d, 1)); x.stroke();
      for (const k of [2, 9]) { x.fillStyle = B.hi; x.beginPath(); x.arc(d * (ex + k), ty - 1, 2.1, 0, TAU); x.fill(); } }
    return FR[key] = c;
  }
  const putFrame = (x, shape, tex) => x.drawImage(frame(shape, tex), -135, -68, 270, 130);
  function iconPath(shape) { const d = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', s = SHAPES[shape], w = CX - s.a - 2, e = CX + s.a + 4, y = -s.b * .42 - (s.lift || 0) * .75;
    return d(lens(shape, -1, 4)) + d(lens(shape, 1, 4)) + `M${-w} -14Q0 -26 ${w} -14M${-e} ${y}h-14M${e} ${y}h14`; }

  /* ---------- state ---------- */
  let W = 0, H = 0, D = 1, S = 1, T = 0, last = 0;
  const st = { step: 0, shape: 'panto', tex: null, wear: false };
  const p = { grid: 0, dims: 0, line: 0, fill: 0, glass: 0, wear: 0 };         // progress of the pair, 0..1
  const h = { yaw: -.25, pitch: .05, roll: 0, ex: 0, ey: 0, glow: 0, blink: 0, brow: 0, bob: 0 }, to = { yaw: 0, pitch: 0, ex: 0, ey: 0, glow: 0, brow: 0 };
  const tip = { x: 0, y: -176 };
  const hand = { L: { x: -168, y: -168 }, R: { x: 168, y: -168 } };
  let waveT = 0, nodT = 0, joyT = 0, panel = false, mouse = null, nextBlink = 2, dust = [], swing = 0;

  /* ---------- brass parts ---------- */
  function paint(fill, path) { g.beginPath(); path(); g.fillStyle = fill; g.fill(); g.fillStyle = brushPat; g.fill(); }
  function rod(x1, y1, x2, y2, w) {
    const l = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1));
    paint(B.md, () => g.rect(0, -w / 2, l, w)); const lit = Math.cos(Math.atan2(y2 - y1, x2 - x1) + .6) > 0 ? -1 : 1;
    g.fillStyle = B.lt; g.globalAlpha = .9; g.fillRect(0, lit < 0 ? -w / 2 : w * .16, l, w * .34); g.fillStyle = B.dk; g.fillRect(0, lit < 0 ? w * .2 : -w / 2, l, w * .3); g.globalAlpha = 1;
    g.fillStyle = brushPat; g.fillRect(0, -w / 2, l, w); g.restore();
  }
  function nut(x, y, r, a, hole = .42) {
    g.save(); g.translate(x, y); g.rotate(a); const v = i => [Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r];
    paint(B.md, () => poly(g, [0, 1, 2, 3, 4, 5].map(v))); 
    for (let i = 0; i < 6; i++) { const m = Math.sin((i + .5) * TAU / 6 + a - .5); g.beginPath(); poly(g, [v(i), v(i + 1), v(i + 1).map(q => q * .74), v(i).map(q => q * .74)]); g.globalAlpha = .75; g.fillStyle = m < -.3 ? B.hi : m < .35 ? B.lt : B.dk; g.fill(); } g.globalAlpha = 1;
    if (hole) { g.fillStyle = B.dp; g.beginPath(); g.arc(0, 0, r * hole, 0, TAU); g.fill(); g.strokeStyle = B.dk; g.lineWidth = 1.5; g.beginPath(); g.arc(1, 1.5, r * hole * .7, 0, TAU); g.stroke(); }
    g.restore();
  }
  function arm(side, tgt, tool) {
    const sx = side * 84, sy = -352, L1 = 112, L2 = 112; let dx = tgt.x - sx, dy = tgt.y - sy, d = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 2); const base = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), a = [base - k, base + k].sort((m, n) => side * (Math.cos(n) - Math.cos(m)))[0];   // elbows always point outward
    const ex = sx + Math.cos(a) * L1, ey = sy + Math.sin(a) * L1, hx = sx + Math.cos(base) * d, hy = sy + Math.sin(base) * d, fa = Math.atan2(hy - ey, hx - ex);
    if (tool === 'pencil') { const q = tip; g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(hy - q.y, hx - q.x)); g.fillStyle = '#1c3752'; g.beginPath(); g.moveTo(0, 0); g.lineTo(6, -2); g.lineTo(6, 2); g.fill(); g.fillStyle = '#ead7b4'; g.beginPath(); g.moveTo(5, -2); g.lineTo(18, -5.5); g.lineTo(18, 5.5); g.lineTo(5, 2); g.fill(); g.fillStyle = '#a5482c'; g.fillRect(18, -5.5, 92, 11); g.fillStyle = 'rgba(255,240,205,.4)'; g.fillRect(18, -5.5, 92, 3.5); g.fillStyle = B.lt; g.fillRect(104, -5.5, 9, 11); g.restore(); }
    if (tool === 'saw') { g.save(); g.translate(tip.x, hy); g.strokeStyle = B.dp; g.lineWidth = 9; g.lineJoin = 'round'; const U = () => { g.beginPath(); g.moveTo(0, -8); g.lineTo(62, -8); g.lineTo(62, -138); g.lineTo(0, -138); g.stroke(); }; U(); g.strokeStyle = B.lt; g.lineWidth = 5.5; U(); g.strokeStyle = '#f5efe4'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -138); g.stroke(); g.fillStyle = '#1c3752'; g.beginPath(); g.roundRect(-8, -8, 16, 46, 6); g.fill(); g.restore(); }
    rod(sx, sy, ex, ey, 21); rod(ex, ey, hx, hy, 19); nut(ex, ey, 15, a, .3); nut(sx, sy, 25, .3 * side, .36);
    g.save(); g.translate(hx, hy); g.rotate(fa);                                  // hand: a nut with an open jaw, like a spanner
    paint(B.md, () => poly(g, [[-14, -13], [2, -20], [22, -17], [29, -8], [15, -5], [12, 0], [15, 5], [29, 8], [22, 17], [2, 20], [-14, 13]]));
    g.strokeStyle = B.hi; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-13, -12); g.lineTo(2, -19); g.lineTo(21, -16); g.stroke(); g.strokeStyle = B.dk; g.beginPath(); g.moveTo(-13, 12); g.lineTo(2, 19); g.lineTo(21, 16); g.stroke(); g.restore();
  }

  /* ---------- the head: a hex nut turned in 3D ---------- */
  function head() {
    const R = 98, DEP = 34, cyw = Math.cos(h.yaw), syw = Math.sin(h.yaw), cp = Math.cos(h.pitch), sp = Math.sin(h.pitch);
    const P = (x, y, z) => { const X = x * cyw + z * syw, Z = -x * syw + z * cyw; return [X, y * cp + Z * sp, -y * sp + Z * cp]; };
    g.save(); g.translate(0, -486 + h.bob); g.rotate(h.roll);
    const V = [0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6 + .12; return [Math.cos(a) * R, Math.sin(a) * R]; }), F = V.map(v => P(v[0], v[1], DEP)), K = V.map(v => P(v[0], v[1], -DEP - 14));
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, a = (i + .5) * TAU / 6 + .12, n = P(Math.cos(a), Math.sin(a), 0); if (n[2] <= .001) continue; const l = -n[1] * .75 - n[0] * .35; paint(l > .45 ? B.hi : l > 0 ? B.lt : l > -.4 ? B.dk : '#6f4a18', () => poly(g, [F[i], F[j], K[j], K[i]])); }
    const fg = g.createLinearGradient(-80, -90, 70, 95); fg.addColorStop(0, '#efd083'); fg.addColorStop(.5, B.md); fg.addColorStop(1, '#94682a'); paint(fg, () => poly(g, F));
    const ring = (r, z) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const q = P(Math.cos(i / 48 * TAU) * r, Math.sin(i / 48 * TAU) * r, z); g.lineTo(q[0], q[1]); } };
    ring(86, DEP); g.strokeStyle = 'rgba(255,240,196,.5)'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(85,56,17,.35)'; g.lineWidth = 1.5; ring(83, DEP); g.stroke();
    g.strokeStyle = 'rgba(255,240,196,.8)'; g.lineWidth = 2; g.beginPath(); poly(g, [F[3], F[4], F[5]], false); g.stroke();
    // threaded hole, with a lamp inside that brightens as he talks
    const hr = 51; g.save(); g.translate(0, 0); ring(hr, DEP); g.fillStyle = '#2d1c08'; g.fill(); g.clip();
    for (let k = 6; k >= 0; k--) { const z = DEP - k * 11; ring(hr - 3 - k * .6, z); g.strokeStyle = k % 2 ? '#a57a32' : '#6a4717'; g.lineWidth = 5.5; g.stroke(); }
    ring(hr - 9, -DEP - 14); const c0 = P(0, 10, -DEP), gl = g.createRadialGradient(c0[0], c0[1], 2, c0[0], c0[1], 46); gl.addColorStop(0, `rgba(255,222,140,${.25 + h.glow * .75})`); gl.addColorStop(1, 'rgba(120,70,14,.15)'); g.fillStyle = '#3a240b'; g.fill(); g.fillStyle = gl; g.fill();
    ring(hr, DEP); g.strokeStyle = 'rgba(40,22,4,.55)'; g.lineWidth = 7; g.stroke(); g.restore(); ring(hr + 1, DEP); g.strokeStyle = B.hi; g.lineWidth = 1.6; g.stroke();
    // eyes and glasses sit in front of the hole
    const w = ease(p.wear), c = P(0, -20, DEP + 16), shape = p.wear > .5 ? st.shape : 'panto';
    g.save(); g.translate(c[0], c[1]); g.scale(cyw, cp); const q = .66;
    for (const d of [-1, 1]) {
      g.save(); g.scale(q, q); g.beginPath(); poly(g, lens(shape, d, 2)); g.fillStyle = '#fdf6e6'; g.fill(); g.clip();
      const X = d * CX + h.ex * 15 - d * 2, Y = 2 + h.ey * 12; g.fillStyle = '#1c3752'; g.beginPath(); g.ellipse(X, Y, 12.5, 14.5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X - 4, Y - 5.5, 4, 0, TAU); g.fill();
      const lid = h.blink; if (lid > .01) { g.fillStyle = B.lt; g.fillRect(d * CX - 70, -70, 140, 25 + lid * 95); g.fillStyle = brushPat; g.fillRect(d * CX - 70, -70, 140, 25 + lid * 95); g.fillStyle = B.dp; g.fillRect(d * CX - 70, -47 + lid * 95, 140, 3); }
      if (joyT > 0) { g.fillStyle = B.lt; g.beginPath(); g.ellipse(d * CX, 52, 58, 40, 0, 0, TAU); g.fill(); g.strokeStyle = B.dp; g.lineWidth = 3; g.stroke(); }
      g.restore();
    }
    if (w < 1) { g.save(); g.globalAlpha = 1 - w; g.translate(0, -w * 60); g.scale(q, q); putFrame(g, 'panto', 'own'); g.restore(); }
    if (p.wear >= 1 && st.tex) { g.save(); g.scale(q, q); putFrame(g, st.shape, st.tex); g.restore(); }
    // brows: two bent wires
    for (const d of [-1, 1]) { g.save(); g.translate(d * 38, -43 - h.brow * 9); g.rotate(d * (.1 - h.brow * .06)); g.lineCap = 'round'; g.strokeStyle = B.dp; g.lineWidth = 7; g.beginPath(); g.moveTo(-19, 3); g.quadraticCurveTo(0, -8, 19, 3); g.stroke(); g.strokeStyle = B.hi; g.lineWidth = 3; g.stroke(); g.restore(); }
    g.restore(); g.restore(); return c;
  }

  /* ---------- the card on the bench, where the pair gets drafted ---------- */
  const CARD = { x: 0, y: -176, w: 292, h: 150 };
  function cardArt() {
    g.save(); g.translate(CARD.x, CARD.y); g.rotate(-.012);
    g.fillStyle = 'rgba(30,16,4,.35)'; g.fillRect(-CARD.w / 2 + 7, -CARD.h / 2 + 9, CARD.w, CARD.h);
    g.fillStyle = '#fffdf8'; g.fillRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h); g.strokeStyle = '#e6dfd2'; g.lineWidth = 1; g.strokeRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h);
    g.strokeStyle = 'rgba(205,185,138,.32)'; g.beginPath(); for (let x = -140; x <= 140; x += 20) { g.moveTo(x, -75); g.lineTo(x, 75); } for (let y = -70; y <= 70; y += 20) { g.moveTo(-146, y); g.lineTo(146, y); } g.stroke();
    const line = (x1, y1, x2, y2, t) => { if (t <= 0) return; t = clamp(t); g.beginPath(); g.moveTo(x1, y1); g.lineTo(lerp(x1, x2, t), lerp(y1, y2, t)); g.stroke(); }, s = SHAPES[st.shape];
    g.translate(0, 2); g.strokeStyle = '#1c3752'; g.lineWidth = 1.1; const G = p.grid * 4;
    line(-134, 0, 134, 0, G); line(-CX, -58, -CX, 58, G - 1); line(CX, -58, CX, 58, G - 2); g.setLineDash([4, 4]); line(0, -62, 0, 62, G - 3); g.setLineDash([]);
    if (p.dims > 0) { const M = p.dims * 3; g.strokeStyle = '#8a6a1f'; g.lineWidth = 1.3; line(-CX, 62, CX, 62, M); for (const d of [-1, 1]) if (M > 1) { line(d * CX, 57, d * CX, 67, M - 1); g.beginPath(); g.arc(d * CX, 0, 5, 0, TAU * clamp(M - 1)); g.stroke(); } if (M > 2) { g.globalAlpha = clamp(M - 2); g.fillStyle = '#fffdf8'; g.fillRect(-14, 55, 28, 14); g.fillStyle = '#8a6a1f'; g.font = '700 11px Lato, sans-serif'; g.textAlign = 'center'; g.fillText('PD', 0, 66); g.globalAlpha = 1; } }
    if (p.line > 0 && p.wear < .02) {
      if (p.fill < 1) { g.lineWidth = 2.2; g.strokeStyle = '#1c3752'; g.setLineDash([340 * p.line, 999]); for (const d of [-1, 1]) for (const k of [0, 9]) { g.beginPath(); poly(g, lens(st.shape, d, k)); g.stroke(); } g.setLineDash([]); if (p.line > .7) { g.globalAlpha = (p.line - .7) / .3; const w = CX - s.a - 7; g.beginPath(); g.moveTo(-w, -18); g.quadraticCurveTo(0, -31, w, -18); g.moveTo(-w, -3); g.quadraticCurveTo(0, -18, w, -3); g.stroke(); g.globalAlpha = 1; } }
      if (p.glass > 0) for (const d of [-1, 1]) { g.save(); g.beginPath(); poly(g, lens(st.shape, d, 1)); g.clip(); g.globalAlpha = p.glass; g.fillStyle = 'rgba(170,205,222,.42)'; g.fillRect(-140, -80, 280, 160); g.fillStyle = 'rgba(255,255,255,.75)'; const X = lerp(-230, 260, (T * .22) % 1); g.beginPath(); poly(g, [[X, 70], [X + 16, 70], [X + 76, -70], [X + 60, -70]]); g.fill(); g.restore(); }
      if (p.fill > 0 && st.tex) { g.save(); g.beginPath(); g.rect(-140, -80, 280 * p.fill, 160); g.clip(); putFrame(g, st.shape, st.tex); g.restore(); }
    } else if (p.wear > .02) { g.lineWidth = 1.6; g.strokeStyle = 'rgba(28,55,82,.55)'; for (const d of [-1, 1]) for (const k of [0, 9]) { g.beginPath(); poly(g, lens(st.shape, d, k)); g.stroke(); } }
    g.restore();
  }

  /* ---------- room ---------- */
  const SHEETS = [['tortoise', -218], ['amber', -128], ['green', 128], ['navy', 218]];
  const RAIL = -622;
  function room(l, r, top) {
    const wall = g.createRadialGradient(0, -470, 30, 0, -440, 560); wall.addColorStop(0, '#34587a'); wall.addColorStop(.45, '#234362'); wall.addColorStop(1, '#1c3752'); g.fillStyle = wall; g.fillRect(l, top, r - l, -top); g.fillStyle = brushPat; g.globalAlpha = .22; g.fillRect(l, top, r - l, -top); g.globalAlpha = 1;
    rod(l - 10, RAIL, r + 10, RAIL, 9);
    SHEETS.forEach(([k, x], i) => { const gone = st.tex === k ? clamp(p.fill * 3) : 0, a = (CALM ? 0 : Math.sin(T * 1.1 + i * 1.7) * .012) + swing * Math.sin(T * 7 + i) * .1;
      g.save(); g.translate(x, RAIL); g.rotate(a); nut(0, 0, 9, .5, 0); if (gone < 1) { g.translate(0, gone * 190); g.globalAlpha = 1 - gone; g.fillStyle = 'rgba(6,18,32,.35)'; g.fillRect(-32, 15, 74, 100); g.drawImage(acetate(k), 0, 0, 200, 270, -37, 9, 74, 100); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); poly(g, [[-37, 9], [-10, 9], [-37, 70]]); g.fill(); g.fillStyle = B.lt; g.fillRect(-7, -4, 14, 22); } g.restore(); });
  }
  function bench(l, r) {
    const y = -128, w = g.createLinearGradient(0, y, 0, 0); w.addColorStop(0, '#d9b684'); w.addColorStop(.32, '#c69c64'); w.addColorStop(.33, '#96683a'); w.addColorStop(1, '#6d4823'); g.fillStyle = w; g.fillRect(l, y, r - l, -y + 40); g.fillStyle = brushPat; g.save(); g.rotate(-Math.PI / 2 + .24); g.restore(); g.fillRect(l, y, r - l, -y + 40);
    g.strokeStyle = 'rgba(80,46,14,.22)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(l, y + 7 + i * 7); g.bezierCurveTo(l / 2, y + 3 + i * 8, r / 2, y + 12 + i * 6, r, y + 6 + i * 7); g.stroke(); } g.fillStyle = 'rgba(255,240,205,.55)'; g.fillRect(l, y, r - l, 2);
  }
  function props() {
    // tool cup, left; lens stack, right
    g.save(); g.translate(-232, -104); [[-13, -.16, '#e2c26a'], [2, .02, '#f5efe4'], [14, .2, '#a5482c']].forEach(([x, a, c]) => { g.save(); g.translate(x, -40); g.rotate(a); rod(0, 0, 0, -44, 6); g.fillStyle = c; g.beginPath(); g.roundRect(-6, -78, 12, 38, 5); g.fill(); g.restore(); }); paint(B.md, () => g.rect(-27, -48, 54, 58)); g.fillStyle = B.hi; g.globalAlpha = .6; g.fillRect(-20, -48, 9, 58); g.globalAlpha = .5; g.fillStyle = B.dp; g.fillRect(14, -48, 13, 58); g.globalAlpha = 1; g.fillStyle = B.hi; g.fillRect(-29, -51, 58, 5); g.restore();
    g.save(); g.translate(236, -100); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(200,226,236,.5)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-(i % 2) * 5, -i * 9, 31, 10, 0, 0, TAU); g.fill(); g.stroke(); } g.restore();
  }
  function body() {
    rod(0, -345, 0, -400, 34); for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? B.dk : B.hi; g.lineWidth = 3; g.beginPath(); g.moveTo(-17, -396 + i * 9); g.lineTo(17, -392 + i * 9); g.stroke(); }
    paint(B.md, () => poly(g, [[-70, -372], [70, -372], [84, -352], [66, -200], [60, -90], [-60, -90], [-66, -200], [-84, -352]])); g.fillStyle = B.lt; g.globalAlpha = .7; g.beginPath(); poly(g, [[-70, -372], [70, -372], [78, -360], [-78, -360]]); g.fill(); g.globalAlpha = 1;
    const ap = g.createLinearGradient(-80, 0, 90, 0); ap.addColorStop(0, '#4a749c'); ap.addColorStop(.5, '#36608a'); ap.addColorStop(1, '#244868'); g.strokeStyle = '#36608a'; g.lineWidth = 13; g.beginPath(); g.moveTo(-42, -325); g.quadraticCurveTo(-40, -372, -22, -386); g.moveTo(42, -325); g.quadraticCurveTo(40, -372, 22, -386); g.stroke();
    paint(ap, () => { g.moveTo(-50, -332); g.quadraticCurveTo(0, -322, 50, -332); g.lineTo(60, -286); g.quadraticCurveTo(92, -262, 94, -220); g.lineTo(100, -90); g.lineTo(-100, -90); g.lineTo(-94, -220); g.quadraticCurveTo(-92, -262, -60, -286); g.closePath(); });
    g.setLineDash([5, 4]); g.strokeStyle = 'rgba(226,194,106,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-45, -324); g.quadraticCurveTo(0, -315, 45, -324); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#e2c26a'; g.lineWidth = 2.4; g.beginPath(); g.arc(-13, -292, 10, 0, TAU); g.moveTo(23, -292); g.arc(13, -292, 10, 0, TAU); g.moveTo(-3, -294); g.quadraticCurveTo(0, -298, 3, -294); g.moveTo(-23, -293); g.lineTo(-34, -293); g.moveTo(23, -293); g.lineTo(34, -293); g.stroke();
  }

  /* ---------- time ---------- */
  function update(dt) {
    const want = { grid: st.step >= 1, dims: st.step >= 2, line: st.step >= 3, fill: st.step >= 4 && st.tex, glass: st.step >= 5, wear: st.wear }, dur = { grid: 1.4, dims: 1.1, line: 1.5, fill: 1.5, glass: .9, wear: 1.5 };
    for (const k in p) p[k] = CALM ? +!!want[k] : clamp(p[k] + dt / dur[k] * (want[k] ? 1 : -3));
    const f = (a, b, r) => lerp(a, b, 1 - Math.exp(-dt * r)); T += dt;
    to.ex = panel ? .85 : mouse ? mouse.x : 0; to.ey = panel ? .1 : mouse ? mouse.y : 0; const drafting = busy();
    if (drafting) { to.ex = .1; to.ey = .9; }
    to.yaw = to.ex * .42; to.pitch = to.ey * .24 + (nodT > 0 ? Math.sin(nodT * 14) * .2 : 0);
    h.yaw = f(h.yaw, to.yaw + (CALM ? 0 : Math.sin(T * .6) * .05), 5); h.pitch = f(h.pitch, -to.pitch * -1, 7); h.ex = f(h.ex, to.ex, 10); h.ey = f(h.ey, to.ey, 10); h.glow = f(h.glow, to.glow, 24); h.brow = f(h.brow, joyT > 0 ? 1 : to.brow, 9);
    h.roll = f(h.roll, joyT > 0 ? .07 : 0, 5); h.bob = CALM ? 0 : Math.sin(T * 1.7) * 2.2 - h.glow * 3;
    nextBlink -= dt; if (nextBlink < 0) nextBlink = 2.2 + Math.random() * 3; h.blink = nextBlink < .16 ? 1 - Math.abs(nextBlink - .08) / .08 : 0;
    waveT -= dt; nodT -= dt; joyT -= dt; swing *= Math.exp(-dt * 1.4);
    let L = { x: -166, y: -166 }, R = { x: 166, y: -166 };
    if (drafting === 'pencil') { const t = p.line > 0 && p.line < 1 ? p.line : p.dims > 0 && p.dims < 1 ? p.dims : p.grid, a = t * TAU * 2; const q = p.line > 0 && p.line < 1 ? { x: CX + Math.cos(a) * 46, y: -174 + Math.sin(a) * 40 } : { x: lerp(-90, 120, t), y: -174 + Math.sin(a) * 24 }; tip.x = q.x; tip.y = q.y; R = { x: q.x + 62, y: q.y - 34 }; }
    if (drafting === 'saw') { tip.x = -140 + 280 * p.fill; R = { x: tip.x + 6, y: -92 + Math.sin(T * 24) * 9 }; }
    if (p.wear > .02 && p.wear < 1) { const e = ease(p.wear); L = { x: lerp(-130, -98, e), y: lerp(-190, -500, e) }; R = { x: lerp(130, 98, e), y: lerp(-190, -500, e) }; }
    if (waveT > 0) R = { x: 196 + Math.sin(T * 11) * 20, y: -474 };
    for (const [a, b] of [[hand.L, L], [hand.R, R]]) { a.x = f(a.x, b.x, 11); a.y = f(a.y, b.y, 11); }
    if (drafting === 'saw' && Math.random() < .7) dust.push({ x: -140 + 280 * p.fill, y: -176 + (Math.random() - .5) * 90, vx: (Math.random() - .3) * 70, vy: -40 - Math.random() * 50, t: 1 });
    dust = dust.filter(d => (d.t -= dt * 1.1) > 0); dust.forEach(d => { d.vy += 260 * dt; d.x += d.vx * dt; d.y += d.vy * dt; });
  }
  const busy = () => p.wear > .02 ? '' : p.fill > 0 && p.fill < 1 ? 'saw' : (p.line > 0 && p.line < 1) || (p.dims > 0 && p.dims < 1) || (p.grid > 0 && p.grid < 1) ? 'pencil' : '';
  function draw() {
    const small = W < 520 || H < 520, base = small ? 58 : 0; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    S = small ? Math.min(W / 480, (H - 94) / 540) : Math.min(W / 580, (H - 118) / 640); g.translate(W / 2, H + base * S); g.scale(S, S);
    const l = -W / 2 / S - 4, r = -l, top = -(H / S) - base - 4;
    room(l, r, top); body(); const c = head(); bench(l, r); props(); cardArt();
    if (st.tex && p.wear > .02 && p.wear < 1) { const e = ease(p.wear); g.save(); g.translate(lerp(0, c[0], e), lerp(CARD.y, -486 + h.bob + c[1], e)); const z = lerp(1, .66, e) * (1 + Math.sin(e * Math.PI) * .12); g.scale(z, z); putFrame(g, st.shape, st.tex); g.restore(); }
    arm(-1, hand.L); arm(1, hand.R, busy());
    dust.forEach(d => { g.globalAlpha = d.t; g.fillStyle = st.tex === 'green' ? '#5d9a7a' : st.tex === 'navy' ? '#6f97c6' : '#e9a93c'; g.fillRect(d.x, d.y, 3, 3); }); g.globalAlpha = 1;
    g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = grainPat; g.fillRect(0, 0, W, H);
  }
  function resize() { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; draw(); }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!document.hidden && W) { update(dt); draw(); } requestAnimationFrame(loop); }
  new ResizeObserver(resize).observe(cv);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); mouse = { x: clamp((e.clientX - r.left - r.width / 2) / (r.width * .7), -1, 1), y: clamp((e.clientY - r.top - r.height * .4) / (r.height * .6), -1, 1) }; });
  requestAnimationFrame(loop);
  return { CALM, iconPath, swatch: k => acetate(k).toDataURL('image/jpeg', .8),
    set(o) { if (o.tex && o.tex !== st.tex) { p.fill = 0; swing = 1; } if (o.shape && o.shape !== st.shape) p.line = 0; Object.assign(st, o); },
    talk: v => { to.glow = v; }, wave: () => { waveT = 1.7; }, nod: () => { nodT = .9; }, joy: (t = 1.5) => { joyT = t; }, look: v => { panel = v; }, brow: v => { to.brow = v; } };
})();

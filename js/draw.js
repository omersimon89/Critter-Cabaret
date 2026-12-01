// ===== Critter Cabaret — drawing helpers, hero art, backgrounds, projectile art, HUD =====
'use strict';
function shape(fn, fill, lw = 5, stroke = INK) {
  ctx.beginPath(); fn();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
const ell = (x, y, rx, ry, fill, lw = 5, rot = 0) => shape(() => ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU), fill, lw);
const rrect = (x, y, w, h, r, fill, lw = 5) => shape(() => ctx.roundRect(x, y, w, h, r), fill, lw);
function shine(x, y, rx, ry, a = 0.45, rot = -0.5) { ctx.save(); ctx.globalAlpha = a; ell(x, y, rx, ry, '#fff', 0, rot); ctx.restore(); }
function hose(x1, y1, cx, cy, x2, y2, w = 8, col = INK) {
  ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
}
function glove(x, y, r = 9, rot = 0, point = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (point) { rrect(0, -4, r + 9, 8, 4, '#fff', 3); }
  rrect(-r * 1.5, -r * 0.66, r * 0.75, r * 1.32, 3, '#fff', 3); // the rolled cuff
  ctx.strokeStyle = 'rgba(27,18,9,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 1.12, -r * 0.5); ctx.lineTo(-r * 1.12, r * 0.5); ctx.stroke();
  ell(0, 0, r, r * 0.9, '#fff', 3.5);
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(-r * 0.6, r * 0.4); ctx.stroke();
  ctx.restore();
}
// classic 1930s "pie-cut" eye
function pieEye(x, y, rx, ry, lx, ly, o = {}) {
  ell(x, y, rx, ry, o.white || '#fffaf0', o.lw ?? 4);
  if (o.closed) { ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.quadraticCurveTo(x, y + ry * 0.5, x + rx, y); ctx.stroke(); return; }
  const px = x + clamp(lx, -1, 1) * rx * 0.35, py = y + clamp(ly, -1, 1) * ry * 0.3 + ry * 0.1;
  const pr = rx * (o.pupil || 0.55), pry = ry * (o.pupil || 0.55) * 1.05;
  ell(px, py, pr, pry, o.pcol || INK, 0);
  ctx.fillStyle = o.white || '#fffaf0';
  ctx.beginPath(); ctx.moveTo(px, py); ctx.ellipse(px, py, pr + 1, pry + 1, 0, -1.25, -0.55); ctx.closePath(); ctx.fill();
}
function brow(x, y, len, ang, w = 7) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.quadraticCurveTo(0, -w, len / 2, 0); ctx.stroke(); ctx.restore();
}

// ---------- the hero: Wick, a living matchstick ----------
function drawWick(p, t, opts = {}) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.inv > 0 && !p.superT && Math.floor(p.inv * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  const f = p.facing || 1;
  ctx.scale(f, 1);
  const sq = p.sq || 0;
  let sx = 1 - sq * 0.6, sy = 1 + sq;
  if (p.dashT > 0) { sx *= 1.2; sy *= 0.88; ctx.rotate(0.18); }
  if (p.parryT > 0) ctx.rotate((0.22 - p.parryT) * 28);
  ctx.scale(sx, sy);
  const air = !p.onGround && !opts.idle, run = Math.abs(p.vx) > 5 && p.onGround && p.dashT <= 0;
  const duck = p.duck, ph = (p.runT || 0) * 13;
  const bob = run ? Math.abs(Math.sin(ph)) * -4 : Math.sin(t * 5) * 1.5;
  const bodyTop = duck ? -50 : -78 + bob, bodyBot = duck ? -16 : -30 + bob;
  // legs
  const shoe = '#7a2a1c';
  let fA, fB;
  if (air) { fA = [-12, -14]; fB = [12, -22]; }
  else if (duck) { fA = [-16, 0]; fB = [16, 0]; }
  else if (run) { fA = [Math.sin(ph) * 20, -Math.max(0, Math.cos(ph)) * 12]; fB = [-Math.sin(ph) * 20, -Math.max(0, -Math.cos(ph)) * 12]; }
  else { fA = [-9, 0]; fB = [9, 0]; }
  for (const [fx, fy] of [fA, fB]) {
    hose(fx > 0 ? 4 : -4, bodyBot + 2, fx * 0.4 + 6, (bodyBot + fy) / 2, fx, fy - 6, 7);
    ell(fx + 5, fy - 5, 13, 7.5, shoe, 3.5); shine(fx + 8, fy - 8, 5, 2, 0.35, 0);
  }
  // back arm
  const sh = bodyTop + 12;
  const swing = run ? Math.sin(ph) * 14 : 0;
  hose(-6, sh, -16, sh + 10, -18 - swing, sh + 22, 7);
  glove(-18 - swing, sh + 24, 8);
  // body (the matchstick)
  rrect(-12, bodyTop, 24, bodyBot - bodyTop + 4, 9, '#e8c27f', 4.5);
  ctx.strokeStyle = 'rgba(140,90,40,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, bodyTop + 10); ctx.lineTo(-3, bodyBot - 4); ctx.moveTo(4, bodyTop + 16); ctx.lineTo(5, bodyBot - 2); ctx.stroke();
  // bow tie
  shape(() => { ctx.moveTo(0, bodyTop + 2); ctx.lineTo(-11, bodyTop - 5); ctx.lineTo(-11, bodyTop + 9); ctx.closePath(); ctx.moveTo(0, bodyTop + 2); ctx.lineTo(11, bodyTop - 5); ctx.lineTo(11, bodyTop + 9); ctx.closePath(); }, '#2f5e9e', 3);
  ell(0, bodyTop + 2, 3.5, 3.5, '#2f5e9e', 3);
  // head (match head)
  const hy = bodyTop - 24;
  const hg = ctx.createRadialGradient(-8, hy - 10, 4, 0, hy, 30);
  hg.addColorStop(0, '#ef6a55'); hg.addColorStop(1, '#a8202c');
  ell(0, hy, 25, 27, hg, 5);
  // flame
  drawFlame(0, hy - 24, p.hp <= 1 ? 0.7 : 1, t, -(p.vx || 0) / 430);
  // face
  if (p.dead) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (const ex of [4, 16]) { ctx.beginPath(); ctx.moveTo(ex - 5, hy - 9); ctx.lineTo(ex + 5, hy + 1); ctx.moveTo(ex + 5, hy - 9); ctx.lineTo(ex - 5, hy + 1); ctx.stroke(); }
  } else {
    const blink = (Math.floor(t * 10) % 37) === 0;
    pieEye(5, hy - 4, 6.5, 10, 0.8, p.aimY || 0, { lw: 3, closed: blink });
    pieEye(17, hy - 4, 6.5, 10, 0.8, p.aimY || 0, { lw: 3, closed: blink });
    ell(23, hy + 6, 4, 3.5, '#7d1520', 2.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath();
    if (p.hurtFace > 0) { ctx.moveTo(4, hy + 15); ctx.quadraticCurveTo(12, hy + 9, 20, hy + 15); }
    else { ctx.moveTo(2, hy + 10); ctx.quadraticCurveTo(12, hy + 20, 21, hy + 11); }
    ctx.stroke();
  }
  // gun arm
  let ax = p.aimX ?? 1, ay = p.aimY ?? 0;
  if (opts.idle) { ax = 0.6; ay = 0.4; }
  const lax = ax * f;
  const hx = 8 + lax * 30, hy2 = sh + 4 + ay * 30;
  hose(6, sh, 8 + lax * 14, sh + 8 + ay * 10, hx, hy2, 7);
  glove(hx, hy2, 9, Math.atan2(ay, lax), true);
  if (p.shootT > 0) { ctx.save(); ctx.translate(hx + lax * 22, hy2 + ay * 22); ctx.rotate(t * 30); star4(0, 0, 13, '#ffe066'); ctx.restore(); }
  ctx.restore();
  // dash speed lines
  if (p.dashT > 0) {
    ctx.save(); ctx.strokeStyle = 'rgba(27,18,9,.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const yy = p.y - 20 - i * 22; ctx.beginPath(); ctx.moveTo(p.x - f * 40, yy); ctx.lineTo(p.x - f * (90 + i * 15), yy); ctx.stroke(); }
    ctx.restore();
  }
  if (p.parryT > 0) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = PINK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y - 60, 58, 0, TAU); ctx.stroke(); ctx.restore(); }
}
function drawFlame(x, y, s, t, lean) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = Math.sin(t * 23) * 3 + Math.sin(t * 37) * 2, tip = -34 - fl;
  const lx = clamp(lean, -1, 1) * 10;
  shape(() => { ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-18, -14, lx, tip); ctx.quadraticCurveTo(18, -14, 14, 4); ctx.quadraticCurveTo(0, 12, -14, 4); }, '#ff9a1f', 3);
  shape(() => { ctx.moveTo(-7, 3); ctx.quadraticCurveTo(-9, -8, lx * 0.6, tip * 0.6); ctx.quadraticCurveTo(9, -8, 7, 3); ctx.quadraticCurveTo(0, 8, -7, 3); }, '#ffe066', 0);
  ctx.restore();
}

// ---------- backgrounds (static layer pre-rendered, animated layer live) ----------
const BG = {};
function makeCanvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function withCtx(c, fn) { const saved = ctx; const g = c.getContext('2d'); window.__ctx = g; fn(g); }
function buildBackgrounds() {
  // Act I — The Velvet Lantern jazz club
  BG.gramophone = makeCanvas(); {
    const g = BG.gramophone.getContext('2d');
    let gr = g.createLinearGradient(0, 0, 0, FLOOR);
    gr.addColorStop(0, '#3b1a14'); gr.addColorStop(1, '#7c3a22'); g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    // wallpaper stripes
    g.globalAlpha = 0.12; g.fillStyle = '#f3c27a';
    for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 18, FLOOR);
    g.globalAlpha = 1;
    // back stage arch
    g.fillStyle = '#2a120d'; g.beginPath(); g.ellipse(W / 2, FLOOR, 560, 520, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = '#d9a441'; g.lineWidth = 14; g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    // bulbs on arch
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(W / 2 + Math.cos(a) * 560, FLOOR + Math.sin(a) * 520, 7, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    // curtains
    for (const side of [0, 1]) {
      g.save(); if (side) { g.translate(W, 0); g.scale(-1, 1); }
      const cg = g.createLinearGradient(0, 0, 200, 0); cg.addColorStop(0, '#5a0e14'); cg.addColorStop(1, '#a31d27');
      g.fillStyle = cg; g.beginPath(); g.moveTo(0, 0); g.lineTo(210, 0); g.quadraticCurveTo(120, 300, 150, FLOOR); g.lineTo(0, FLOOR); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(30,0,0,.5)'; g.lineWidth = 4;
      for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(i * 38, 0); g.quadraticCurveTo(i * 26, 300, i * 30, FLOOR); g.stroke(); }
      g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(150, 330, 28, 14, 0.4, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.restore();
    }
    // valance
    g.fillStyle = '#8e1820'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 60);
    for (let x = W; x >= 0; x -= 80) g.quadraticCurveTo(x - 40, 100, x - 80, 60);
    g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    // stage floor planks
    gr = g.createLinearGradient(0, FLOOR, 0, H); gr.addColorStop(0, '#9a6136'); gr.addColorStop(1, '#5a3418');
    g.fillStyle = gr; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = 'rgba(40,20,5,.6)'; g.lineWidth = 2;
    for (let y = FLOOR + 18; y < H; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 40; i++) { const y = FLOOR + 18 + Math.floor(Math.random() * 5) * 22, x = Math.random() * W; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
    // footlights
    for (let x = 60; x < W; x += 140) { g.fillStyle = '#3a2614'; g.beginPath(); g.ellipse(x, FLOOR + 8, 26, 9, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  }
  // Act II — Clocktower loft
  BG.clock = makeCanvas(); {
    const g = BG.clock.getContext('2d');
    let gr = g.createLinearGradient(0, 0, 0, FLOOR);
    gr.addColorStop(0, '#2c3340'); gr.addColorStop(1, '#5d5a52'); g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    // big back-lit clock window
    const cx = 470, cy = 270;
    const wg = g.createRadialGradient(cx, cy, 20, cx, cy, 250); wg.addColorStop(0, '#ffe7b0'); wg.addColorStop(1, '#d98f4a');
    g.fillStyle = wg; g.beginPath(); g.arc(cx, cy, 240, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 16; g.stroke();
    g.strokeStyle = '#3b2a1a'; g.lineWidth = 10;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); g.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240); g.stroke(); }
    g.beginPath(); g.arc(cx, cy, 60, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 160, 0, TAU); g.stroke();
    g.font = `40px ${FONT_D}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3b2a1a';
    ['XII', 'III', 'VI', 'IX'].forEach((s, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; g.fillText(s, cx + Math.cos(a) * 200, cy + Math.sin(a) * 200); });
    // beams
    g.fillStyle = '#3d2817';
    g.fillRect(0, 40, W, 34); g.fillRect(60, 0, 40, FLOOR); g.fillRect(W - 340, 0, 40, FLOOR);
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 40, W, 34); g.strokeRect(60, 0, 40, FLOOR); g.strokeRect(W - 340, 0, 40, FLOOR);
    // floor
    gr = g.createLinearGradient(0, FLOOR, 0, H); gr.addColorStop(0, '#6f5a43'); gr.addColorStop(1, '#3a2c1e');
    g.fillStyle = gr; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = 'rgba(20,10,0,.5)'; g.lineWidth = 2;
    for (let x = 0; x < W; x += 90) { g.beginPath(); g.moveTo(x, FLOOR); g.lineTo(x - 40, H); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
  // Act III — The Galley Table (kitchen)
  BG.kettle = makeCanvas(); {
    const g = BG.kettle.getContext('2d');
    g.fillStyle = '#e7d3a6'; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = 'rgba(70,110,140,.25)';
    for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 26, FLOOR);
    // porthole windows (ship galley)
    for (const wx of [200, 560]) {
      const sg = g.createLinearGradient(0, 120, 0, 300); sg.addColorStop(0, '#8fc3d6'); sg.addColorStop(1, '#d8eef0');
      g.fillStyle = sg; g.beginPath(); g.arc(wx, 210, 90, 0, TAU); g.fill();
      g.fillStyle = '#3e7c99'; g.beginPath(); g.moveTo(wx - 90, 250);
      for (let x = -90; x <= 90; x += 20) g.quadraticCurveTo(wx + x + 10, 238, wx + x + 20, 250);
      g.lineTo(wx + 90, 300); g.lineTo(wx - 90, 300); g.fill();
      g.strokeStyle = '#b07a35'; g.lineWidth = 20; g.beginPath(); g.arc(wx, 210, 96, 0, TAU); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(wx, 210, 106, 0, TAU); g.stroke(); g.beginPath(); g.arc(wx, 210, 86, 0, TAU); g.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillStyle = '#e0b060'; g.beginPath(); g.arc(wx + Math.cos(a) * 96, 210 + Math.sin(a) * 96, 5, 0, TAU); g.fill(); g.stroke(); }
    }
    // shelf with jars
    g.fillStyle = '#7a4a26'; g.fillRect(820, 110, 440, 18); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(820, 110, 440, 18);
    [['#c9583b', 860], ['#e8b84a', 940], ['#7aa36b', 1020], ['#9c7bb5', 1110], ['#c9583b', 1190]].forEach(([c, x]) => {
      g.fillStyle = c; g.beginPath(); g.roundRect(x, 50, 56, 60, 10); g.fill(); g.stroke();
      g.fillStyle = '#e9dcc0'; g.fillRect(x + 6, 40, 44, 12); g.strokeRect(x + 6, 40, 44, 12);
    });
    // checkered tablecloth floor
    for (let row = 0; row < 6; row++) {
      const y0 = FLOOR + row * 20;
      for (let col = -2; col < 34; col++) {
        const skew = (row - 0) * 6;
        g.fillStyle = (row + col) % 2 ? '#c8323a' : '#f6ecd8';
        g.beginPath(); g.moveTo(col * 40 - skew, y0); g.lineTo(col * 40 + 40 - skew, y0); g.lineTo(col * 40 + 40 - skew - 6, y0 + 20); g.lineTo(col * 40 - skew - 6, y0 + 20); g.fill();
      }
    }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
}
function drawBgLive(type, t) {
  if (typeof drawBgLive2 === 'function') drawBgLive2(type, t);
  if (typeof drawBgLive3 === 'function') drawBgLive3(type, t);
  if (type === 'gramophone') {
    // swaying spotlights
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x0, ph] of [[300, 0], [980, 2]]) {
      const a = Math.sin(t * 0.7 + ph) * 0.35;
      const tx = x0 + Math.sin(a) * 600;
      const gr = ctx.createLinearGradient(x0, 0, tx, FLOOR);
      gr.addColorStop(0, 'rgba(255,230,160,.18)'); gr.addColorStop(1, 'rgba(255,230,160,.02)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0 - 20, 60); ctx.lineTo(x0 + 20, 60); ctx.lineTo(tx + 160, FLOOR); ctx.lineTo(tx - 160, FLOOR); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // audience silhouettes bobbing to the beat
    ctx.fillStyle = '#140a05';
    for (let i = 0; i < 16; i++) {
      const x = i * 86 + 20, b = Math.abs(Math.sin(t * 4.8 + i * 1.3)) * 6;
      ctx.beginPath(); ctx.ellipse(x, H - 10 - b, 34, 34, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, H - 50 - b, 18, 22, 0, 0, TAU); ctx.fill();
      if (i % 3 === 0) { ctx.fillRect(x - 22, H - 72 - b, 44, 6); ctx.fillRect(x - 14, H - 92 - b, 28, 20); }
    }
  } else if (type === 'clock') {
    // turning background gears
    const gears = [[1000, 120, 90, 14, 0.4], [1130, 260, 60, 10, -0.6], [180, 470, 110, 16, 0.25], [880, 470, 70, 12, -0.35]];
    for (const [x, y, r, n, sp] of gears) drawGear(x, y, r, n, t * sp, 'rgba(60,48,38,.85)', 4);
  } else if (type === 'kettle') {
    // gentle ship sway of the hanging lamp
    const a = Math.sin(t * 1.2) * 0.15;
    ctx.save(); ctx.translate(400, 0); ctx.rotate(a);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke();
    shape(() => { ctx.moveTo(-30, 100); ctx.lineTo(-18, 70); ctx.lineTo(18, 70); ctx.lineTo(30, 100); ctx.closePath(); }, '#b07a35', 4);
    ell(0, 104, 10, 8, '#ffe9a8', 3);
    ctx.restore();
  }
}
function drawGear(x, y, r, n, ang, fill, lw = 5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU, a1 = (i + 0.5) / n * TAU, tw = 0.5 / n * TAU * 0.5;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a0 + tw * 0.3) * (r + r * 0.18), Math.sin(a0 + tw * 0.3) * (r + r * 0.18));
    ctx.lineTo(Math.cos(a1 - tw * 0.3) * (r + r * 0.18), Math.sin(a1 - tw * 0.3) * (r + r * 0.18));
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

// ---------- projectile art ----------
function drawHz(o, t) {
  const custom = o.drw || (typeof DRW !== 'undefined' && DRW[o.kind]);
  if (custom) { custom(o, t); return; }
  ctx.save();
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  const col = o.pink ? PINK : null;
  switch (o.kind) {
    case 'note': {
      ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 8) * 0.25);
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(10, -34); ctx.quadraticCurveTo(24, -26, 26, -12); ctx.stroke();
      ctx.strokeStyle = col || '#2b1d12'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(10, -34); ctx.quadraticCurveTo(24, -26, 26, -12); ctx.stroke();
      ell(0, 4, 15, 11, col || '#2b1d12', 4, -0.4); shine(-4, 0, 5, 3, 0.5);
      break;
    }
    case 'record': {
      ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
      ell(0, 0, o.r, o.r, col || '#1d1712', 4);
      ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1.5;
      for (let rr = o.r * 0.45; rr < o.r - 3; rr += 5) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); }
      ell(0, 0, o.r * 0.35, o.r * 0.35, o.pink ? '#fff' : '#c8323a', 3); ell(0, 0, 3, 3, INK, 0);
      ctx.fillStyle = '#fff'; ctx.fillRect(o.r * 0.12, -2, o.r * 0.18, 4);
      break;
    }
    case 'needle': {
      if (o.harmless) {
        ctx.globalAlpha = 0.35 + Math.sin(o.t * 30) * 0.15;
        ell(o.x + o.w / 2, FLOOR + 4, 36, 9, INK, 0);
        ctx.globalAlpha = 1;
      }
      ctx.translate(o.x + o.w / 2, o.y);
      rrect(-o.w / 2, 0, o.w, o.h - 30, 6, '#c9c9c9', 4);
      shape(() => { ctx.moveTo(-o.w / 2, o.h - 30); ctx.lineTo(0, o.h); ctx.lineTo(o.w / 2, o.h - 30); ctx.closePath(); }, '#e9e2d0', 4);
      shine(-5, 30, 3, 25, 0.5, 0);
      break;
    }
    case 'wave': {
      const n = 4;
      for (let i = 0; i < n; i++) {
        ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round';
        const x = o.x + i * 16, cy = o.y + o.h / 2, ry = o.h / 2;
        ctx.beginPath(); ctx.ellipse(x + 30, cy, 30, ry, 0, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#e0b13a' : '#f3e3c3'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(x + 30, cy, 30, ry, 0, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();
      }
      break;
    }
    case 'cuckoo': {
      ctx.translate(o.x, o.y); ctx.scale(-1, 1);
      const flap = Math.sin(o.t * 22) * 0.8;
      const body = col || '#e7a33e';
      ctx.save(); ctx.rotate(-0.4 + flap * 0.5); ell(-6, -10, 18, 9, body, 3.5); ctx.restore();
      ell(0, 0, 22, 17, body, 4);
      ell(16, -10, 13, 12, body, 4);
      shape(() => { ctx.moveTo(26, -12); ctx.lineTo(40, -8); ctx.lineTo(26, -4); ctx.closePath(); }, '#f1c94a', 3);
      pieEye(18, -13, 5, 6.5, 1, 0, { lw: 2.5 });
      shape(() => { ctx.moveTo(-20, -4); ctx.lineTo(-34, -12); ctx.lineTo(-32, 4); ctx.closePath(); }, body, 3);
      break;
    }
    case 'gear': {
      drawGear(o.x, o.y, o.r * 0.82, 10, o.rot || 0, col || '#9c8a6a', 4);
      break;
    }
    case 'alarm': {
      ctx.translate(o.x, o.y);
      const ringing = o.ringing, shake = ringing ? Math.sin(o.t * 80) * 4 : 0;
      ctx.translate(shake, 0);
      const wk = Math.sin(o.t * 14);
      if (o.grounded) for (const s of [-1, 1]) { hose(s * 12, 18, s * 16, 26, s * 14 + wk * 6 * s, 30, 6); ell(s * 14 + wk * 6 * s + 4, 30, 9, 5, '#7a2a1c', 3); }
      for (const s of [-1, 1]) ell(s * 18, -30, 13, 11, '#c9b27a', 4);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -30); ctx.stroke();
      ell(0, 0, 30, 30, ringing ? '#ff7043' : '#d55b3a', 4.5);
      ell(0, 0, 22, 22, '#fff7e6', 3);
      pieEye(-8, -4, 5, 7, 0, 0, { lw: 2 }); pieEye(8, -4, 5, 7, 0, 0, { lw: 2 });
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 8, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      if (ringing) { ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 18, -30, 24, s > 0 ? -1.2 : Math.PI + 0.2, s > 0 ? -0.2 : Math.PI + 1.2); ctx.stroke(); } }
      break;
    }
    case 'blast': {
      const k = o.t / o.life;
      ctx.globalAlpha = 1 - k;
      ell(o.x, o.y, o.r, o.r, '#ffb347', 6); ell(o.x, o.y, o.r * 0.6, o.r * 0.6, '#ffe9a8', 0);
      break;
    }
    case 'pendulum': {
      ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(o.px, o.py); ctx.lineTo(o.x, o.y); ctx.stroke();
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(o.px, o.py); ctx.lineTo(o.x, o.y); ctx.stroke();
      if (o.harmless) ctx.globalAlpha = 0.7;
      const gg = ctx.createRadialGradient(o.x - 18, o.y - 18, 5, o.x, o.y, o.r);
      gg.addColorStop(0, '#fff0a8'); gg.addColorStop(1, '#b8872a');
      ell(o.x, o.y, o.r, o.r, gg, 6);
      ell(o.x, o.y, o.r * 0.6, o.r * 0.6, null, 3);
      break;
    }
    case 'dart': {
      ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx));
      shape(() => { ctx.moveTo(-18, -3); ctx.lineTo(8, -3); ctx.lineTo(8, -8); ctx.lineTo(20, 0); ctx.lineTo(8, 8); ctx.lineTo(8, 3); ctx.lineTo(-18, 3); ctx.closePath(); }, col || '#2b1d12', 2.5);
      if (!o.pink) { ctx.globalAlpha = 0.6; ell(-14, 0, 5, 5, '#e0b13a', 2); }
      break;
    }
    case 'cup': {
      ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(20, -2, 10, -1.2, 1.2); ctx.stroke();
      ctx.strokeStyle = '#f6ecd8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(20, -2, 10, -1.2, 1.2); ctx.stroke();
      shape(() => { ctx.moveTo(-22, -14); ctx.lineTo(22, -14); ctx.quadraticCurveTo(20, 16, 0, 16); ctx.quadraticCurveTo(-20, 16, -22, -14); }, '#f6ecd8', 4);
      ctx.strokeStyle = '#3e7c99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-19, -6); ctx.lineTo(19, -6); ctx.stroke();
      ell(0, -14, 22, 5, '#8a4b20', 3);
      break;
    }
    case 'sugar': {
      ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
      rrect(-17, -17, 34, 34, 5, PINK, 4);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 6; i++) ctx.fillRect(-12 + (i * 7) % 22, -12 + (i * 11) % 22, 3, 3);
      break;
    }
    case 'shard': {
      ctx.translate(o.x, o.y); ctx.rotate(o.t * 14 * Math.sign(o.vx));
      shape(() => { ctx.moveTo(-12, -6); ctx.lineTo(12, -2); ctx.lineTo(-4, 10); ctx.closePath(); }, '#f6ecd8', 3);
      break;
    }
    case 'vent': {
      const cx = o.x + o.w / 2;
      if (!o.on) {
        // bubbling telegraph
        ell(cx, FLOOR + 3, 40, 8, '#3a2614', 3);
        for (let i = 0; i < 4; i++) { const yy = FLOOR - ((o.t * 120 + i * 25) % 70), xx = cx + Math.sin(o.t * 9 + i * 2) * 18; ctx.globalAlpha = 0.8; ell(xx, yy, 7 + i * 2, 7 + i * 2, '#f3ede0', 3); }
      } else {
        const k = clamp((o.t - o.onAt) / 0.12, 0, 1), hgt = o.h * k;
        for (let i = 0; i < 9; i++) {
          const yy = FLOOR - (i / 8) * hgt, wob = Math.sin(o.t * 14 + i) * 10;
          ell(cx + wob, yy, o.w / 2 + 10 + Math.sin(i * 2 + o.t * 8) * 8, 32, i % 2 ? '#f3ede0' : '#ffffff', 4);
        }
      }
      break;
    }
    case 'drop': {
      ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx) - Math.PI / 2);
      shape(() => { ctx.moveTo(0, -o.r * 1.8); ctx.quadraticCurveTo(o.r * 1.2, 0, 0, o.r); ctx.quadraticCurveTo(-o.r * 1.2, 0, 0, -o.r * 1.8); }, col || '#a0632a', 3.5);
      shine(-4, -2, 3, 6, 0.5, 0);
      break;
    }
    case 'steamblast': {
      for (let i = 0; i < 6; i++) {
        const xx = o.x + i * (o.w / 6) + 12, yy = o.y + o.h / 2 + Math.sin(o.t * 20 + i) * 6;
        ell(xx, yy, o.w / 7 + 6, o.h / 2, i % 2 ? '#fffdf6' : '#ece4d2', 4);
      }
      break;
    }
    default: ell(o.x, o.y, o.r || 10, o.r || 10, col || '#333', 3);
  }
  ctx.restore();
}

// ---------- player bullets ----------
function drawBullet(b, t) {
  if (typeof drawNewBullet === 'function' && drawNewBullet(b, t)) return;
  if (typeof drawAltBullet === 'function' && drawAltBullet(b, t)) return;
  if (typeof drawKitBullet === 'function' && drawKitBullet(b, t)) return;
  ctx.save(); ctx.translate(b.x, b.y);
  const a = Math.atan2(b.vy, b.vx);
  ctx.rotate(a);
  const tint = b.tint || ['#ffe066', '#ff9a1f'];
  if (b.kind === 'spark') {
    ctx.globalAlpha = 0.5; ctx.fillStyle = tint[1]; ctx.beginPath(); ctx.ellipse(-14, 0, 22, 6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ell(0, 0, 13, 8, tint[0], 3); ell(2, 0, 6, 4, '#fff', 0);
  } else if (b.kind === 'fan') {
    ctx.globalAlpha = 1 - b.t / b.life * 0.6;
    ell(0, 0, 10, 7, tint[1], 3); ell(1, 0, 4, 3, tint[0], 0);
  } else if (b.kind === 'firefly') {
    ctx.rotate(-a);
    ell(0, 0, 9, 9, '#c8ff6a', 3); ctx.fillStyle = 'rgba(200,255,106,.35)'; ctx.beginPath(); ctx.arc(0, 0, 18 + Math.sin(t * 30) * 3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-6, -8, 6, 3, -0.5, 0, TAU); ctx.ellipse(6, -8, 6, 3, 0.5, 0, TAU); ctx.fill();
  } else if (b.kind === 'bomb') {
    ctx.rotate(-a + t * 8); drawFlameBall(b.r);
  } else if (b.kind === 'wild') {
    const k = b.t / b.life; ctx.globalAlpha = 1 - k * 0.7;
    ell(0, 0, b.r * (0.6 + k), b.r * (0.5 + k * 0.8), k < 0.4 ? tint[0] : tint[1], 2.5);
  } else if (b.kind === 'sparkler') {
    ctx.rotate(-a + t * 25); star4(0, 0, b.r, tint[0]); star4(0, 0, b.r * 0.5, '#fff');
  } else { // EX projectiles
    ctx.rotate(t * 10);
    ctx.fillStyle = 'rgba(255,120,30,.35)'; ctx.beginPath(); ctx.arc(0, 0, b.r * 1.5, 0, TAU); ctx.fill();
    drawFlameBall(b.r);
  }
  ctx.restore();
}
function drawFlameBall(r) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = i % 2 ? r * 0.75 : r * 1.1; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#ff7a1a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ell(0, 0, r * 0.55, r * 0.55, '#ffe066', 0);
}

// ---------- HUD ----------
function drawHUD(g, t) {
  if (g.pvp && typeof drawPvpHud === 'function') { drawPvpHud(g, t); return; }
  g.players.forEach((p, i) => {
    // P1 bottom-left, P2 bottom-right (mirrored), P3 bottom-centre
    const right = i === 1;
    ctx.save();
    if (right) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    if (i === 2) ctx.translate(W / 2 - 160, 0);
    drawHUDOne(p, t, right, g.players.length > 1);
    ctx.restore();
  });
}
function drawHUDOne(p, t, mirrored, tag) {
  // text drawn inside a mirrored HUD must be un-mirrored around its own x
  const txt = (s, x, y, size, col, align) => { ctx.save(); if (mirrored) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); } outlinedText(s, x, y, size, col, mirrored ? (align === 'left' ? 'right' : align) : align, FONT_D, 4); ctx.restore(); };
  const hx = 24, hy = H - 62;
  if (tag) txt('P' + (p.idx + 1) + ' · ' + CHARS[p.char].name, hx, hy - 16, 16, CHARS[p.char].shot[0], 'left');
  if (p.swapT > 0 && typeof attackName === 'function') txt(attackName(p.char, p.attack), 136, H - 82, 20, '#ffe066', 'left');
  const low = p.hp <= 1 && !p.dead;
  ctx.save();
  if (low && Math.floor(t * 4) % 2) ctx.translate(rnd(-1, 1), 0);
  rrect(hx, hy, 92, 40, 6, p.hp <= 0 ? '#555' : low ? (Math.floor(t * 4) % 2 ? '#c8323a' : PAPER) : PAPER, 4);
  txt(p.hp <= 0 ? 'DEAD' : 'HP. ' + p.hp, hx + 46, hy + 21, 24, p.hp <= 0 ? '#999' : low && Math.floor(t * 4) % 2 ? PAPER : CHARS[p.char].hud, 'center');
  ctx.restore();
  // super meter cards
  for (let i = 0; i < 5; i++) {
    const cx = 136 + i * 30, cy = H - 60, fill = clamp(p.meter - i, 0, 1);
    rrect(cx, cy, 24, 36, 3, '#3a2a1a', 3);
    if (fill > 0) {
      if (fill >= 1) {
        const flip = Math.sin(t * 3 + i * 0.6);
        ctx.save(); ctx.translate(cx + 12, cy + 18); ctx.scale(Math.abs(flip) * 0.3 + 0.7, 1);
        rrect(-12, -18, 24, 36, 3, p.meter >= 5 ? '#ffe066' : PAPER, 3);
        shape(() => { ctx.moveTo(0, -9); ctx.quadraticCurveTo(10, 2, 0, 9); ctx.quadraticCurveTo(-10, 2, 0, -9); }, '#c8323a', 2);
        ctx.restore();
      } else {
        ctx.fillStyle = PAPER; ctx.fillRect(cx + 2, cy + 34 - 32 * fill, 20, 32 * fill);
      }
    }
  }

}

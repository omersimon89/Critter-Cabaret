// ===== Critter Cabaret — FINALE: Baron Von Drizzle, the storm cloud who wants to rain out the show =====
'use strict';
function drawRaindrop(o) {
  ctx.save(); ctx.translate(o.x, o.y);
  shape(() => { ctx.moveTo(0, -o.r * 2); ctx.quadraticCurveTo(o.r * 1.1, 0, 0, o.r); ctx.quadraticCurveTo(-o.r * 1.1, 0, 0, -o.r * 2); }, o.pink ? PINK : '#7ec8ff', 3);
  shine(-3, -2, 2, 4, 0.6, 0);
  ctx.restore();
}
function drawUmbrella(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 2 + o.ph) * 0.3);
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 34); ctx.arc(-7, 34, 7, 0, Math.PI); ctx.stroke();
  const col = o.pink ? PINK : '#3e4a6b';
  shape(() => { ctx.moveTo(-40, -6); ctx.quadraticCurveTo(-36, -44, 0, -46); ctx.quadraticCurveTo(36, -44, 40, -6); for (let i = 3; i >= -3; i--) ctx.quadraticCurveTo(i * 13 + 6.5, -14, i * 13 - 6.5 + 0.01, -6); }, col, 4);
  if (!o.pink) { pieEye(-12, -26, 5, 7, 0, 0.6, { lw: 2 }); pieEye(12, -26, 5, 7, 0, 0.6, { lw: 2 }); }
  ctx.restore();
}
function drawBolt(o) {
  ctx.save();
  const cx = o.x + o.w / 2;
  if (o.harmless) {
    ctx.globalAlpha = 0.35 + Math.sin(o.t * 50) * 0.25; ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, FLOOR); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.5; ell(cx, FLOOR + 3, 40, 9, '#fff6c8', 0);
  } else {
    ctx.lineJoin = 'miter';
    const pts = []; for (let y = 0, i = 0; y <= FLOOR; y += 60, i++) pts.push([cx + (i % 2 ? 1 : -1) * (14 + Math.sin(o.t * 70 + i) * 8), y]);
    for (const [w, c] of [[o.w * 0.8, INK], [o.w * 0.6, '#ffe066'], [o.w * 0.25, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  }
  ctx.restore();
}
function drawFrog(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.vx > 0 ? -1 : 1, 1);
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  ell(0, -14, 26, 16, '#6aa14d', 4);
  for (const ex of [-12, 6]) { ell(ex, -30, 9, 9, '#6aa14d', 3.5); pieEye(ex, -31, 5, 6, -1, 0, { lw: 2 }); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, -10); ctx.quadraticCurveTo(-8, -2, 8, -10); ctx.stroke();
  if (!o.grounded) { hose(14, -8, 30, 0, 34, 10, 6); hose(-14, -8, -26, 4, -30, 12, 6); }
  ctx.restore();
}
function drawHail(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 6); shape(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); } ctx.closePath(); }, o.pink ? PINK : '#e8f7ff', 3); ctx.restore(); }

function bossStorm(rm) {
  const b = baseBoss({ type: 'storm', name: 'Baron Von Drizzle', x: 930, y: 280, rm, umbN: 0, frown: 0, puff: 0, bolting: 0, windT: 0, windDir: -1 });
  b.hurt = () => [{ x: b.x, y: b.y, r: 150 }, { x: b.x - 150, y: b.y + 30, r: 90 }, { x: b.x + 140, y: b.y + 20, r: 100 }, { x: b.x, y: b.y + 110, r: 110 }];
  b.contact = () => [];
  const rain = () => {
    b.puff = 1;
    const dir = Math.random() < 0.5 ? 1 : -1, n = 18;
    for (let i = 0; i < n; i++) later(b, i * 0.09 / rm, () => {
      const k = i / (n - 1), x = dir > 0 ? lerp(80, 900, k) : lerp(900, 80, k);
      for (const off of [0, 260]) { const xx = x + off * dir * -1; if (xx < 40 || xx > 920) continue; addHz({ kind: 'raindrop', x: xx, y: b.y + 90, vx: 0, vy: 650 * rm, r: 9, pink: i === 9 && off === 0, upd(o) { if (o.y > FLOOR - 8) { o.dead = true; puff(o.x, FLOOR, 1, '#a8d8ff', 8); } } }); }
    });
  };
  const umbrellas = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.5, () => {
      const pink = ++b.umbN % 3 === 0;
      addHz({ kind: 'umbrella', x: rnd(80, 800), y: -60, vx: 0, vy: 0, r: 30, pink, shootHp: pink ? 0 : 6, ph: rnd(0, 6), keep: true,
        upd(o, dt) { const p = targetP(); o.vy = 110 * rm; o.vx = clamp((p.x - o.x) * 0.8, -110, 110) + Math.sin(o.t * 2 + o.ph) * 60; if (o.y > FLOOR - 40) o.dead = true; } });
    });
  };
  const bolts = (xs, gap) => {
    b.bolting = xs.length * gap + 1.2;
    xs.forEach((x, i) => later(b, i * gap, () => {
      addHz({ kind: 'bolt', shape: 'rect', x: clamp(x, 40, 900) - 35, y: 0, w: 70, h: FLOOR, noMove: true, keep: true, harmless: true,
        upd(o) { const at = 0.8 / rm; if (o.harmless && o.t > at) { o.harmless = false; game.shake = 10; game.flashT = Math.max(game.flashT, 0.12); sfx.boom(); } if (o.t > at + 0.35) o.dead = true; } });
    }));
  };
  const frogs = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.7 / rm, () => {
      addHz({ kind: 'frog', x: 960, y: FLOOR - 4, vx: -200, vy: -500, g: 1700, r: 24, shootHp: 10, grounded: false,
        upd(o) { o.grounded = false; if (o.y > FLOOR - 4) { o.y = FLOOR - 4; o.grounded = true; o.vy = -rnd(550, 750); o.vx = Math.sign(targetP().x - o.x || -1) * 230 * rm; sfx.land(); } } });
    });
  };
  const wind = (dur) => { b.windT = dur; b.windDir = Math.random() < 0.5 ? -1 : 1; sfx.steam(); };
  const hail = () => {
    for (let w = 0; w < 4; w++) later(b, w * 0.5 / rm, () => {
      const n = 12, gap = rint(0, n - 1);
      for (let i = 0; i < n; i++) {
        if (i === gap) continue;
        const a = Math.PI * 0.08 + (i / (n - 1)) * Math.PI * 0.84 + (w % 2) * 0.08;
        addHz({ kind: 'hail', x: b.x, y: b.y + 60, vx: Math.cos(a) * 300 * rm, vy: Math.sin(a) * 300 * rm, r: 12, pink: i === (gap + 5) % n });
      }
      sfx.shatter();
    });
  };
  b.attack = () => {
    const c = b.cycle, p = targetP();
    if (b.phase === 1) {
      if (c % 2) { rain(); b.next = 2.6 / rm; } else { umbrellas(3); b.next = 2.4 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { bolts([p.x, rnd(80, 900), rnd(80, 900)], 0.35); b.next = 2.6 / rm; }
      else if (k === 2) { wind(2.8); rain(); b.next = 3.2 / rm; }
      else { frogs(2); umbrellas(2); b.next = 2.8 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { const dir = Math.random() < 0.5; const xs = [0, 1, 2, 3, 4, 5].map(i => dir ? 880 - i * 160 : 80 + i * 160); bolts(xs, 0.3 / rm); b.next = 3.2 / rm; }
      else if (k === 2) { hail(); b.next = 3.0 / rm; }
      else { wind(3); umbrellas(3); later(b, 1.0, () => bolts([targetP().x], 0)); b.next = 3.4 / rm; }
    }
  };
  b.onPhase = n => { b.frown = 1; if (n === 3) { game.flashT = 0.3; } };
  b.upd = dt => {
    b.puff = Math.max(0, b.puff - dt * 2); b.bolting = Math.max(0, b.bolting - dt);
    b.windT = Math.max(0, b.windT - dt);
    if (game) game.wind = b.windT > 0 && b.alive ? b.windDir * 230 : 0;
    if (game && b.windT > 0 && Math.random() < 0.5) part({ type: 'line', x: b.windDir > 0 ? 0 : W, y: rnd(100, FLOOR), vx: b.windDir * 1400, vy: 0, color: 'rgba(255,255,255,.5)', life: 0.6 });
    if (b.alive) b.y = (b.phase === 3 ? 300 : 280) + Math.sin(b.t * 1.3) * 14;
  };
  b.draw = t => drawStorm(b, t);
  return b;
}
function cloudPuffs(cx, cy, s, col, lw) {
  const P = [[-150, 30, 85], [-80, -30, 100], [10, -55, 115], [110, -25, 100], [170, 30, 80], [80, 55, 90], [-40, 60, 95]];
  ctx.beginPath(); for (const [x, y, r] of P) { ctx.moveTo(cx + x * s + r * s, cy + y * s); ctx.arc(cx + x * s, cy + y * s, r * s, 0, TAU); }
  ctx.strokeStyle = INK; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
}
function drawStorm(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  const X = b.x + (b.alive ? 0 : Math.sin(t * 60) * 5), Y = b.y + (b.alive ? 0 : b.dying * 60);
  const s = 1 + Math.sin(t * 2) * 0.02 + b.puff * 0.05;
  const body = b.phase === 3 ? '#4a5168' : b.phase === 2 ? '#6b7390' : '#8b93ad';
  // umbrella cane he leans on
  ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(X + 190, Y + 40); ctx.lineTo(X + 230, FLOOR - 10); ctx.stroke();
  ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 8; ctx.stroke();
  hose(X + 150, Y + 40, X + 200, Y + 30, X + 196, Y + 70, 11); glove(X + 196, Y + 72, 15, 0.3);
  hose(X - 160, Y + 40, X - 230, Y + 20 + Math.sin(t * 3) * 20, X - 240, Y - 20 + Math.sin(t * 3) * 30, 11); glove(X - 242, Y - 24 + Math.sin(t * 3) * 30, 15, 0);
  cloudPuffs(X, Y, s, body, 3);
  ctx.save(); ctx.globalAlpha = 0.35; cloudPuffs(X - 20, Y - 20, s * 0.7, '#c9cfe0', 0); ctx.restore();
  // top hat
  ctx.save(); ctx.translate(X + 20, Y - 120 * s); ctx.rotate(0.1);
  ell(0, 0, 80, 14, '#1b1b26', 4); rrect(-50, -100, 100, 100, 8, '#1b1b26', 4);
  ctx.fillStyle = '#7ec8ff'; ctx.fillRect(-50, -34, 100, 14); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-50, -34, 100, 14);
  ctx.restore();
  // face
  const lx = (p.x - X) / 500, ly = (p.y - 60 - Y) / 300;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 7; for (const ex of [-45, 45]) { ctx.beginPath(); ctx.moveTo(X + ex - 18, Y - 30); ctx.lineTo(X + ex + 18, Y + 4); ctx.moveTo(X + ex + 18, Y - 30); ctx.lineTo(X + ex - 18, Y + 4); ctx.stroke(); } }
  else { pieEye(X - 45, Y - 14, 28, 36, lx, ly, { pcol: b.phase === 3 ? '#7a0d10' : INK }); pieEye(X + 45, Y - 14, 28, 36, lx, ly, { pcol: b.phase === 3 ? '#7a0d10' : INK }); }
  // lightning-bolt eyebrows
  for (const sx of [-1, 1]) shape(() => { const bx = X + sx * 45, by = Y - 62 - (b.phase >= 2 ? 0 : 6); ctx.moveTo(bx - 32 * sx, by - 10); ctx.lineTo(bx, by + 4 * (b.phase >= 2 ? 1 : -1)); ctx.lineTo(bx - 6 * sx, by - 6); ctx.lineTo(bx + 30 * sx, by + 10 * (b.phase >= 2 ? 1 : 0)); ctx.lineTo(bx + 2 * sx, by - 14); ctx.closePath(); }, '#ffe066', 3);
  // waxed moustache + mouth
  const mo = 8 + b.puff * 26 + b.bolting * 4;
  ell(X, Y + 60, 34, Math.min(36, mo), '#2a1f3a', 4);
  shape(() => { ctx.moveTo(X, Y + 36); ctx.quadraticCurveTo(X - 40, Y + 22, X - 80, Y + 44); ctx.quadraticCurveTo(X - 100, Y + 30, X - 86, Y + 20); ctx.quadraticCurveTo(X - 40, Y + 50, X, Y + 44); ctx.quadraticCurveTo(X + 40, Y + 50, X + 86, Y + 20); ctx.quadraticCurveTo(X + 100, Y + 30, X + 80, Y + 44); ctx.quadraticCurveTo(X + 40, Y + 22, X, Y + 36); }, '#2a1f3a', 3);
  // sparks crackling around him in the finale
  if (b.phase === 3 && b.alive && Math.random() < 0.3) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; const a = rnd(0, TAU), r0 = 150; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0 * 0.6); ctx.lineTo(X + Math.cos(a) * (r0 + 30) + rnd(-15, 15), Y + Math.sin(a) * (r0 + 30) * 0.6); ctx.lineTo(X + Math.cos(a) * (r0 + 60), Y + Math.sin(a) * (r0 + 60) * 0.6); ctx.stroke(); }
  ctx.restore();
}
function buildBackgrounds3() {
  BG.storm = makeCanvas(); {
    const g = BG.storm.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, '#1d2233'); gr.addColorStop(1, '#4a5168');
    g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = '#2c3346';
    g.beginPath(); g.moveTo(0, FLOOR); for (let x = 0; x <= W; x += 160) g.lineTo(x + 80, FLOOR - 160 - (x * 7 % 120)), g.lineTo(x + 160, FLOOR - 40); g.lineTo(W, FLOOR); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#6f6a62'); fg.addColorStop(1, '#3a3631');
    g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(Math.random() * W, FLOOR + 20 + Math.random() * 90, rnd(20, 50), rnd(6, 12), 0, 0, TAU); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
}
function drawBgLive3(type, t) {
  if (type !== 'storm') return;
  ctx.save(); ctx.strokeStyle = 'rgba(180,210,255,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 300) % (W + 100) - 50, y = (i * 173 + t * 900) % FLOOR; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 26); ctx.stroke(); }
  if (Math.sin(t * 0.9) > 0.995) { ctx.fillStyle = 'rgba(255,255,240,.25)'; ctx.fillRect(0, 0, W, FLOOR); }
  ctx.restore();
}
BOSSES.storm = { make: bossStorm, act: 'Semi-Final', venue: 'Storm Peak', par: 190, quote: 'This whole show is about to be... RAINED OUT!', music: 'storm', color: '#4a5168' };
SONGS.storm = { bpm: 184, root: 50, style: 'march', lead: 'sawtooth', seed: 999, dens: 0.82, drums: true,
  prog: [[0, 'min7'], [0, 'min6'], [3, 'maj7'], [10, 'dom7'], [8, 'maj7'], [7, 'dom7'], [1, 'dom7'], [7, 'dom7']] };
SONGS.ending = { bpm: 120, root: 60, style: 'stride', lead: 'triangle', seed: 7, dens: 0.6,
  prog: [[0, 'maj6'], [9, 'min7'], [2, 'min7'], [7, 'dom7'], [0, 'maj7'], [5, 'maj6'], [7, 'dom7'], [0, 'maj6']] };
// every custom-drawn hazard kind, so a networked guest can redraw what the host sends
const DRW = { cherry: drawCherry, frost: drawFrosting, puddle: drawPuddle, flame: drawCandleFlame, sprinkle: drawSprinkle, cflame: drawFlameBallHz,
  card: drawCard, rabbit: drawRabbit, dove: drawDove, beam: drawWandBeam, hat: drawHat, wisp: drawWisp,
  raindrop: drawRaindrop, umbrella: drawUmbrella, bolt: drawBolt, frog: drawFrog, hail: drawHail };

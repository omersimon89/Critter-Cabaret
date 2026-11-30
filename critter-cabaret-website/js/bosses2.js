// ===== Critter Cabaret — Acts IV & V: two more original bosses =====
'use strict';
// small art helpers for custom hazards (each hazard may carry its own drw)
function drawCherry(o) {
  ctx.save(); ctx.translate(o.x, o.y);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -o.r * 0.8); ctx.quadraticCurveTo(6, -o.r * 1.6, 14, -o.r * 1.9); ctx.stroke();
  ctx.strokeStyle = '#4d7a32'; ctx.lineWidth = 3; ctx.stroke();
  ell(0, 0, o.r, o.r * 0.95, o.pink ? PINK : '#c8323a', 4); shine(-o.r * 0.35, -o.r * 0.35, o.r * 0.3, o.r * 0.18);
  ctx.restore();
}
function drawFrosting(o) {
  ctx.save(); ctx.translate(o.x, o.y);
  shape(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, rr = o.r * (i % 2 ? 0.8 : 1.1); ctx.lineTo(Math.cos(a + o.t * 3) * rr, Math.sin(a + o.t * 3) * rr); } ctx.closePath(); }, '#fbf3e0', 4);
  ell(-4, -4, o.r * 0.35, o.r * 0.25, '#ffffff', 0);
  ctx.restore();
}
function drawPuddle(o) {
  const k = o.t < 0.15 ? o.t / 0.15 : o.t > o.life - 0.4 ? (o.life - o.t) / 0.4 : 1;
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
  ell(o.x + o.w / 2, FLOOR - 4, o.w / 2, 13, '#fbf3e0', 4);
  for (let i = 0; i < 3; i++) ell(o.x + 20 + i * (o.w - 40) / 2, FLOOR - 12 - Math.abs(Math.sin(o.t * 4 + i)) * 8, 8, 8, '#ffffff', 3);
  ctx.restore();
}
function drawCandleFlame(o) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.4 + Math.sin(o.t * 30) * 0.2; ell(o.x, FLOOR + 3, 30, 8, '#ff9a1f', 0); ctx.globalAlpha = 1; }
  drawFlame(o.x, o.y + 14, 1.1, o.t, 0);
  ctx.restore();
}
function drawSprinkle(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 10 + o.ph);
  rrect(-10, -4, 20, 8, 4, o.pink ? PINK : o.col, 2.5);
  ctx.restore();
}
function drawCard(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 12); ctx.scale(1, Math.abs(Math.cos(o.t * 6)) * 0.6 + 0.4);
  rrect(-14, -20, 28, 40, 4, o.pink ? PINK : '#fffaf0', 3);
  if (!o.pink) { ctx.fillStyle = o.suit; ctx.font = `20px ${FONT_B}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.glyph, 0, 1); }
  ctx.restore();
}
function drawRabbit(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.vx > 0 ? -1 : 1, 1);
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  const stretch = o.grounded ? 1 : 1.15;
  ctx.scale(1 / stretch, stretch);
  for (const ex of [-6, 6]) ell(ex, -42, 6, 18, '#fbf7ee', 3, ex * 0.04);
  ell(0, -8, 24, 20, '#fbf7ee', 4);
  ell(-10, -22, 15, 14, '#fbf7ee', 4);
  pieEye(-14, -25, 4, 6, -1, 0, { lw: 2 });
  ell(-23, -19, 3, 3, PINK === '#ff5fa8' ? '#e37a8e' : '#e37a8e', 0);
  ell(20, -4, 7, 7, '#fbf7ee', 3);
  ctx.restore();
}
function drawDove(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(-1, 1);
  const flap = Math.sin(o.t * 18);
  ctx.save(); ctx.rotate(-0.3 + flap * 0.6); ell(-4, -12, 22, 9, o.pink ? PINK : '#fbf7ee', 3.5); ctx.restore();
  ell(0, 0, 24, 13, o.pink ? PINK : '#fbf7ee', 4);
  ell(20, -8, 11, 10, o.pink ? PINK : '#fbf7ee', 4);
  shape(() => { ctx.moveTo(29, -9); ctx.lineTo(38, -6); ctx.lineTo(29, -3); ctx.closePath(); }, '#f1c94a', 2.5);
  pieEye(21, -11, 3.5, 5, 1, 0, { lw: 2 });
  ctx.restore();
}
function drawWandBeam(o) {
  ctx.save();
  if (o.harmless) {
    ctx.globalAlpha = 0.5 + Math.sin(o.t * 40) * 0.3; ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.h / 2); ctx.lineTo(o.x + o.w, o.y + o.h / 2); ctx.stroke();
  } else {
    const gr = ctx.createLinearGradient(0, o.y, 0, o.y + o.h);
    gr.addColorStop(0, '#9b6bff'); gr.addColorStop(0.5, '#fff6c8'); gr.addColorStop(1, '#9b6bff');
    ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeRect(o.x, o.y, o.w, o.h);
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(o.x + ((o.t * 1200 + i * 150) % o.w), o.y + o.h / 2 + Math.sin(i * 3) * o.h * 0.25); ctx.rotate(o.t * 9); star4(0, 0, 10, '#ffe066'); ctx.restore(); }
  }
  ctx.restore();
}
function drawHat(o) {
  ctx.save();
  if (o.y < FLOOR - 200) { ctx.globalAlpha = 0.45; ell(o.x, FLOOR + 4, 40, 9, INK, 0); ctx.globalAlpha = 1; }
  ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 6) * 0.2);
  ell(0, 20, 44, 10, '#1b1b26', 4);
  rrect(-28, -30, 56, 50, 6, '#1b1b26', 4);
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-28, 4, 56, 9);
  ctx.restore();
}

// =================================================================
// ACT IV — MARZIPAN MARGE (a three-tier diva of a cake)
// =================================================================
function bossCake(rm) {
  const b = baseBoss({ type: 'cake', name: 'Marzipan Marge', x: 1020, rm, cherryN: 0, arm: 0, spin: 0, topOff: false });
  b.hurt = () => [{ x: b.x, y: FLOOR - 105, r: 150 }, { x: b.x, y: FLOOR - 285, r: 115 }].concat(b.topOff ? [] : [{ x: b.x, y: FLOOR - 410, r: 70 }]);
  b.contact = () => [{ x: b.x, y: FLOOR - 100, r: 135 }];
  const TOP = () => ({ x: b.x, y: FLOOR - (b.topOff ? 360 : 470) });
  const cherries = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => {
      const p = targetP(), pink = ++b.cherryN % 3 === 0, s = TOP();
      b.mouth = 1; sfx.toot();
      const T = 0.95, tx = clamp(p.x + rnd(-60, 60), 60, 820);
      addHz({ kind: 'cherry', drw: drawCherry, x: s.x - 40, y: s.y, vx: (tx - s.x + 40) / T, vy: ((FLOOR - 24) - s.y - 0.5 * 1700 * T * T) / T, g: 1700, r: 22, pink, bounces: 0,
        upd(o) { if (o.y > FLOOR - o.r) { o.y = FLOOR - o.r; o.bounces++; o.vy = o.bounces < 3 ? -Math.abs(o.vy) * 0.6 : 0; if (o.bounces >= 3) { o.g = 0; o.vx = -Math.abs(o.vx) - 150; } } } });
    });
  };
  const candles = n => {
    const xs = []; for (let i = 0; i < n; i++) xs.push(60 + (i + 0.5) * (780 / n) + rnd(-40, 40));
    if (Math.random() < 0.7) xs[Math.floor(rnd(0, n))] = clamp(targetP().x, 60, 820);
    xs.forEach((x, i) => later(b, i * 0.15, () => addHz({ kind: 'flame', drw: drawCandleFlame, x, y: -60, vx: 0, vy: 0, r: 20, harmless: true, keep: true,
      upd(o, dt) { if (o.t > 0.75 / rm) { o.harmless = false; o.vy = 1000 * rm; } if (o.y > FLOOR - 10) { o.dead = true; puff(o.x, FLOOR, 3, '#ffcf7a', 12); } } })));
  };
  const frosting = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.55 / rm, () => {
      const p = targetP(), s = TOP(), T = 1.0, tx = clamp(p.x + rnd(-40, 40), 70, 800);
      b.arm = 1; sfx.toot();
      addHz({ kind: 'frost', drw: drawFrosting, x: s.x + 90, y: s.y + 40, vx: (tx - s.x - 90) / T, vy: ((FLOOR - 20) - s.y - 40 - 0.5 * 1600 * T * T) / T, g: 1600, r: 22,
        upd(o) { if (o.y > FLOOR - 20) { o.dead = true; sfx.thud(); addHz({ kind: 'puddle', drw: drawPuddle, shape: 'rect', x: o.x - 65, y: FLOOR - 16, w: 130, h: 16, noMove: true, keep: true, life: 2.6 / Math.sqrt(rm) }); } } });
    });
  };
  const sprinkles = () => {
    const cols = ['#3e7c99', '#f1c94a', '#7aa36b', '#9c7bb5', '#c8323a'];
    for (let i = 0; i < 14; i++) later(b, i * 0.07 / rm, () => {
      const s = TOP(), a = Math.PI + rnd(-0.9, 0.35), sp = rnd(350, 520) * rm;
      addHz({ kind: 'sprinkle', drw: drawSprinkle, x: s.x - 30, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 500, r: 10, col: pick(cols), ph: rnd(0, 6), pink: i === 9,
        upd(o) { if (o.y > FLOOR - 8) o.dead = true; } });
    });
  };
  const ring = () => {
    b.spin = 1.2; sfx.whistle();
    for (let w = 0; w < 3; w++) later(b, w * 0.55 / rm, () => {
      const gap = rint(0, 13), c = { x: b.x, y: FLOOR - 285 };
      for (let i = 0; i < 14; i++) {
        if (i === gap || i === (gap + 1) % 14) continue;
        const a = i / 14 * TAU + w * 0.2;
        addHz({ kind: 'cflame', drw: o => drawFlameBallHz(o), x: c.x + Math.cos(a) * 120, y: c.y + Math.sin(a) * 120, vx: Math.cos(a) * 260 * rm, vy: Math.sin(a) * 260 * rm, r: 14, pink: i === (gap + 7) % 14 });
      }
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) { if (c % 2) { cherries(3); b.next = 2.4 / rm; } else { candles(4); b.next = 2.2 / rm; } }
    else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { frosting(3); b.next = 2.8 / rm; } else if (k === 2) { sprinkles(); later(b, 0.8, () => candles(3)); b.next = 2.6 / rm; } else { cherries(2); frosting(1); b.next = 2.6 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { ring(); b.next = 2.8 / rm; } else if (k === 2) { frosting(2); candles(4); b.next = 2.8 / rm; } else { ring(); later(b, 1.2, sprinkles); b.next = 3.2 / rm; }
    }
  };
  b.onPhase = n => { if (n === 3) { b.topOff = true; burst(b.x, FLOOR - 420, 20, '#9fd8b8', 450, 'shard', 12); } };
  b.upd = dt => { b.arm = Math.max(0, b.arm - dt * 2); b.spin = Math.max(0, b.spin - dt); };
  b.draw = t => drawCake(b, t);
  return b;
}
function drawFlameBallHz(o) {
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.pink) { ell(0, 0, o.r, o.r, PINK, 3.5); } else drawFlameBall(o.r);
  ctx.restore();
}
function frostEdge(x0, x1, y, depth, t) {
  shape(() => {
    ctx.moveTo(x0, y - 8); ctx.lineTo(x1, y - 8); ctx.lineTo(x1, y + 6);
    const n = Math.round((x1 - x0) / 34);
    for (let i = n; i > 0; i--) { const xa = x0 + (i / n) * (x1 - x0), xb = x0 + ((i - 1) / n) * (x1 - x0), d = depth * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7))); ctx.quadraticCurveTo((xa + xb) / 2, y + d + 10, xb, y + 6); }
    ctx.closePath();
  }, '#fbf3e0', 4);
}
function drawCake(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  ell(X, FLOOR + 6, 200, 16, 'rgba(0,0,0,.35)', 0);
  if (b.flash > 0) ctx.filter = 'brightness(1.6)';
  ctx.translate(X + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  const wob = Math.sin(t * 4) * 0.02 + b.squash;
  // plate
  ell(0, -8, 210, 18, '#fbf7ee', 5); ctx.strokeStyle = '#3e7c99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -8, 196, 12, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  // tier 1 chocolate
  ctx.save(); ctx.scale(1 + wob, 1 - wob);
  rrect(-170, -200, 340, 190, 14, '#6b3b22', 5);
  ctx.strokeStyle = 'rgba(30,10,0,.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-160, -100); ctx.lineTo(160, -100); ctx.stroke();
  frostEdge(-172, 172, -200, 26, t);
  // waving arm with piping bag
  const armY = -150 - b.arm * 60;
  hose(160, -140, 230, -150, 235, armY, 11);
  ctx.save(); ctx.translate(235, armY); ctx.rotate(-0.8 - b.arm * 0.6);
  shape(() => { ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(0, -60); ctx.closePath(); }, '#e9dcc0', 4);
  ctx.restore(); glove(235, armY, 14, 0.3);
  hose(-160, -140, -220, -120 + Math.sin(t * 3) * 10, -230, -90 + Math.sin(t * 3) * 14, 11); glove(-232, -86 + Math.sin(t * 3) * 14, 14, 0);
  ctx.restore();
  // tier 2 vanilla with face
  ctx.save(); ctx.translate(0, -200); if (b.spin > 0) ctx.rotate(Math.sin(t * 30) * 0.04); ctx.scale(1 - wob, 1 + wob); ctx.translate(0, 200);
  rrect(-125, -360, 250, 165, 14, '#f4e2b8', 5);
  frostEdge(-127, 127, -360, 22, t);
  for (let i = -2; i <= 2; i++) ell(i * 48, -205, 9, 9, '#c8323a', 3);
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 290)) / 300;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-42, 42]) { ctx.beginPath(); ctx.moveTo(ex - 14, -306); ctx.lineTo(ex + 14, -278); ctx.moveTo(ex + 14, -306); ctx.lineTo(ex - 14, -278); ctx.stroke(); } }
  else { pieEye(-42, -292, 22, 30, lx, ly); pieEye(42, -292, 22, 30, lx, ly); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  for (const ex of [-42, 42]) for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex + k * 12, -320); ctx.lineTo(ex + k * 16, -334); ctx.stroke(); }
  if (b.phase >= 2) { brow(-42, -334, 36, 0.35, 6); brow(42, -334, 36, -0.35, 6); }
  ell(0, -240, 22, 8 + b.mouth * 16, '#a3161f', 4);
  ell(-90, -255, 14, 8, 'rgba(230,110,90,.45)', 0); ell(90, -255, 14, 8, 'rgba(230,110,90,.45)', 0);
  // tier 3 mint + candles
  if (!b.topOff) {
    rrect(-80, -460, 160, 102, 12, '#9fd8b8', 5);
    frostEdge(-82, 82, -460, 18, t);
    for (const cx of [-45, 0, 45]) { rrect(cx - 7, -505, 14, 46, 4, '#f6ecd8', 3); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 7, -495); ctx.lineTo(cx + 7, -485); ctx.moveTo(cx - 7, -480); ctx.lineTo(cx + 7, -470); ctx.stroke(); drawFlame(cx, -508, 0.55, t + cx, 0); }
  } else {
    for (const cx of [-70, -20, 30, 80]) { rrect(cx - 7, -400, 14, 42, 4, '#f6ecd8', 3); drawFlame(cx, -403, 0.8, t + cx, 0); }
  }
  ctx.restore();
  ctx.restore();
}

// =================================================================
// ACT V — THE GREAT SOCKINI (a sock-puppet stage magician)
// =================================================================
function bossMagic(rm) {
  const b = baseBoss({ type: 'magic', name: 'The Great Sockini', x: 1030, rm, cardN: 0, wand: 0, hatLift: 0, sway: 0 });
  const HEAD = () => ({ x: b.x - 40, y: FLOOR - 430 });
  const WAND = () => ({ x: b.x - 170, y: FLOOR - 330 - b.wand * 40 });
  b.hurt = () => [{ x: b.x - 20, y: FLOOR - 400, r: 95 }, { x: b.x, y: FLOOR - 250, r: 70 }, { x: b.x, y: FLOOR - 80, r: 120 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 80, r: 115 }];
  const SUITS = [['♠', INK], ['♥', '#c8323a'], ['♣', INK], ['♦', '#c8323a']];
  const cards = n => {
    b.wand = 1; sfx.toot();
    const p = targetP(), s = HEAD(), a0 = Math.atan2(p.y - 60 - s.y, p.x - s.x);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * 0.16, su = pick(SUITS), pink = ++b.cardN % 6 === 0;
      addHz({ kind: 'card', drw: drawCard, x: s.x - 60, y: s.y + 30, vx: Math.cos(a) * 430 * rm, vy: Math.sin(a) * 430 * rm, r: 16, pink, glyph: su[0], suit: su[1] });
    }
  };
  const rabbits = n => {
    b.hatLift = 1;
    for (let i = 0; i < n; i++) later(b, i * 0.5 / rm, () => {
      const s = HEAD(); sfx.jump();
      addHz({ kind: 'rabbit', drw: drawRabbit, x: s.x, y: s.y - 60, vx: -rnd(200, 320), vy: -500, g: 1800, r: 24, shootHp: 10, grounded: false,
        upd(o) { o.grounded = false; if (o.y > FLOOR - 4) { o.y = FLOOR - 4; o.grounded = true; o.vy = -rnd(520, 700); const tx = targetP().x; o.vx = Math.sign(tx - o.x || -1) * 240 * rm; } } });
    });
  };
  const doves = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.3 / rm, () => {
      const base = rnd(260, 470);
      sfx.cuckoo();
      addHz({ kind: 'dove', drw: drawDove, noMove: true, x: W + 40, y: base, bx: W + 40, by: base, r: 22, pink: i === n - 1, ph: rnd(0, 6), sp: 380 * rm,
        upd(o, dt) { o.bx -= o.sp * dt; o.x = o.bx; o.y = o.by + Math.sin(o.t * 4 + o.ph) * 70; } });
    });
  };
  const beam = low => {
    b.wand = 1; sfx.ring();
    const y = low ? FLOOR - 64 : FLOOR - 330, h = low ? 64 : 274;
    addHz({ kind: 'beam', drw: drawWandBeam, shape: 'rect', x: 0, y, w: b.x - 160, h, noMove: true, keep: true, harmless: true,
      upd(o) { if (o.t > 0.75 / rm && o.harmless) { o.harmless = false; game.shake = 8; sfx.sup(); } if (o.t > 0.75 / rm + 0.45) o.dead = true; } });
  };
  const hats = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.35 / rm, () => {
      const x = i === 0 ? clamp(targetP().x, 60, 820) : rnd(60, 820);
      addHz({ kind: 'hat', drw: drawHat, x, y: -260, vx: 0, vy: 0, g: 0, r: 34, keep: true,
        upd(o, dt) { if (o.t > 0.7 / rm) o.vy = 900 * rm; if (o.y > FLOOR - 30) { o.dead = true; puff(o.x, FLOOR - 20, 5, '#d9c7ff', 16); sfx.thud();
          if (Math.random() < 0.5) addHz({ kind: 'rabbit', drw: drawRabbit, x: o.x, y: FLOOR - 10, vx: 0, vy: -600, g: 1800, r: 24, shootHp: 8, grounded: false,
            upd(q) { q.grounded = false; if (q.y > FLOOR - 4) { q.y = FLOOR - 4; q.grounded = true; q.vy = -rnd(500, 650); q.vx = Math.sign(targetP().x - q.x || -1) * 220 * rm; } } }); } } });
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { cards(5); later(b, 0.9 / rm, () => cards(5)); b.next = 2.4 / rm; } else { rabbits(2); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { doves(5); b.next = 2.6 / rm; } else if (k === 2) { beam(Math.random() < 0.5); later(b, 1.5 / rm, () => beam(Math.random() < 0.5)); b.next = 3.0 / rm; } else { cards(5); rabbits(1); b.next = 2.4 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { hats(5); b.next = 2.8 / rm; } else if (k === 2) { beam(Math.random() < 0.5); later(b, 0.4, () => doves(3)); b.next = 3.0 / rm; } else { cards(7); later(b, 0.7 / rm, () => cards(7)); b.next = 2.6 / rm; }
    }
  };
  b.upd = dt => { b.wand = Math.max(0, b.wand - dt * 2); b.hatLift = Math.max(0, b.hatLift - dt * 1.5); b.sway += dt; };
  b.draw = t => drawSockini(b, t);
  return b;
}
function drawSockini(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  ell(X, FLOOR + 6, 160, 15, 'rgba(0,0,0,.35)', 0);
  if (b.flash > 0) ctx.filter = 'brightness(1.6)';
  ctx.translate(X + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  // magic box
  const bx = ctx.createLinearGradient(0, -160, 0, 0); bx.addColorStop(0, '#2c2f6b'); bx.addColorStop(1, '#151738');
  rrect(-135, -160, 270, 155, 10, bx, 5);
  rrect(-135, -170, 270, 22, 6, '#d9ad45', 4);
  for (const [sx, sy, r] of [[-80, -90, 14], [10, -60, 10], [80, -110, 12], [-20, -125, 8], [100, -40, 9]]) star4(sx, sy, r, '#f1c94a');
  // sock body
  const sw = Math.sin(b.sway * 2.2) * 0.06;
  ctx.save(); ctx.translate(0, -165); ctx.rotate(sw);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-58, -270, 116, 280, 54); ctx.clip();
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-60, -275, 120, 290);
  ctx.fillStyle = '#fbf7ee'; for (let y = -250; y < 10; y += 46) ctx.fillRect(-60, y, 120, 18);
  ctx.restore();
  rrect(-58, -270, 116, 280, 54, null, 5);
  // head (the toe of the sock, folded forward)
  ctx.translate(-40, -265);
  ell(0, 0, 92, 62, '#c8323a', 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 90, 60, 0, 0, TAU); ctx.clip(); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-100, 30, 200, 16); ctx.restore();
  // mouth
  const mo = 6 + b.wand * 18 + b.mouth * 10;
  shape(() => { ctx.moveTo(-92, 12); ctx.quadraticCurveTo(-30, 18 + mo * 1.6, 30, 12); ctx.quadraticCurveTo(-30, 18, -92, 12); }, '#5b0f12', 4);
  // button eyes
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 430)) / 300;
  for (const [ex, r] of [[-45, 20], [10, 24]]) {
    ell(ex, -20, r, r, '#fbf7ee', 4);
    if (b.alive) { const px = ex + clamp(lx, -1, 1) * 6, py = -20 + clamp(ly, -1, 1) * 5; ell(px, py, r * 0.55, r * 0.55, INK, 0); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(px - 2, py - r * 0.4, 4, r * 0.8); ctx.fillRect(px - r * 0.4, py - 2, r * 0.8, 4); }
    else { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex - 10, -30); ctx.lineTo(ex + 10, -10); ctx.moveTo(ex + 10, -30); ctx.lineTo(ex - 10, -10); ctx.stroke(); }
  }
  // monocle
  ctx.strokeStyle = '#d9ad45'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(10, -20, 30, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(38, -10); ctx.quadraticCurveTo(50, 30, 40, 60); ctx.stroke();
  if (b.phase >= 2) { brow(-45, -50, 30, 0.35, 6); brow(10, -56, 36, -0.35, 6); }
  // top hat
  ctx.save(); ctx.translate(-10, -56 - b.hatLift * 50); ctx.rotate(-0.12);
  ell(0, 0, 66, 13, '#1b1b26', 4);
  rrect(-40, -84, 80, 84, 8, '#1b1b26', 4);
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-40, -26, 80, 13); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-40, -26, 80, 13);
  ctx.restore();
  ctx.restore();
  // wand arm
  const wy = -330 - b.wand * 40;
  hose(-50, -230, -120, -250, -150, wy + 10, 11);
  ctx.save(); ctx.translate(-150, wy + 10); ctx.rotate(-0.5 - b.wand * 0.5);
  rrect(-50, -5, 60, 10, 3, INK, 0); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-56, -5, 12, 10);
  ctx.restore();
  glove(-150, wy + 10, 15, 0.2);
  if (b.wand > 0.2) { ctx.save(); ctx.translate(-195, wy - 15); ctx.rotate(t * 8); star4(0, 0, 16, '#ffe066'); ctx.restore(); }
  ctx.restore();
}

// ---------- backgrounds for the new acts ----------
function buildBackgrounds2() {
  BG.cake = makeCanvas(); {
    const g = BG.cake.getContext('2d');
    g.fillStyle = '#f2dcc0'; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = 'rgba(159,216,184,.35)'; for (let x = 0; x < W; x += 80) g.fillRect(x, 0, 40, FLOOR);
    // scalloped awning
    g.fillStyle = '#3e7c99'; g.fillRect(0, 0, W, 50);
    for (let x = 0; x < W; x += 80) { g.fillStyle = (x / 80) % 2 ? '#3e7c99' : '#fbf7ee'; g.beginPath(); g.moveTo(x, 50); g.arc(x + 40, 50, 40, Math.PI, 0, true); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
    // display shelves with pastries
    for (const sy of [230, 380]) {
      g.fillStyle = '#7a4a26'; g.fillRect(60, sy, 700, 16); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(60, sy, 700, 16);
      for (let i = 0; i < 7; i++) {
        const x = 100 + i * 95, kind = (i + sy) % 3;
        g.fillStyle = ['#c98a4b', '#f4e2b8', '#6b3b22'][kind];
        g.beginPath(); if (kind === 0) g.ellipse(x, sy - 22, 34, 22, 0, 0, TAU); else g.roundRect(x - 30, sy - 50, 60, 50, 10);
        g.fill(); g.stroke();
        g.fillStyle = '#c8323a'; g.beginPath(); g.arc(x, sy - (kind ? 54 : 44), 7, 0, TAU); g.fill(); g.stroke();
      }
    }
    // floor tiles
    for (let row = 0; row < 6; row++) for (let col = -1; col < 34; col++) { g.fillStyle = (row + col) % 2 ? '#3e7c99' : '#fbf7ee'; g.fillRect(col * 40 - row * 6, FLOOR + row * 20, 40, 20); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
  BG.magic = makeCanvas(); {
    const g = BG.magic.getContext('2d');
    const gr = g.createRadialGradient(W * 0.6, 260, 40, W * 0.6, 260, 800);
    gr.addColorStop(0, '#3a3f8f'); gr.addColorStop(1, '#0f1030');
    g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    for (let i = 0; i < 70; i++) { const x = Math.random() * W, y = Math.random() * (FLOOR - 120), r = rnd(1, 3); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    // crescent moon backdrop
    g.fillStyle = '#f1c94a'; g.beginPath(); g.arc(300, 200, 90, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#23266a'; g.beginPath(); g.arc(340, 180, 80, 0, TAU); g.fill();
    // side curtains
    for (const side of [0, 1]) {
      g.save(); if (side) { g.translate(W, 0); g.scale(-1, 1); }
      g.fillStyle = '#4b1f6b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(170, 0); g.quadraticCurveTo(90, 320, 120, FLOOR); g.lineTo(0, FLOOR); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      g.restore();
    }
    const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#5a3418'); fg.addColorStop(1, '#2e1a0b');
    g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; for (let y = FLOOR + 22; y < H; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
}
function drawBgLive2(type, t) {
  if (type === 'magic') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x = (i * 230 + t * 30) % W, y = 120 + Math.sin(t + i) * 40; ctx.globalAlpha = 0.5 + Math.sin(t * 3 + i) * 0.3; ctx.translate(x, y); ctx.rotate(t + i); star4(0, 0, 8, '#fff6c8'); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.restore();
  } else if (type === 'cake') {
    for (let i = 0; i < 5; i++) { const x = 120 + i * 170, y = 120 + Math.sin(t * 2 + i) * 6; ctx.save(); ctx.globalAlpha = 0.35; ell(x, y, 16, 16, '#fff', 0); ctx.restore(); }
  }
}
Object.assign(BOSSES, {
  cake: { make: bossCake, act: 'Act IV', venue: 'The Sugarplum Bakery', par: 140, quote: 'Darling, you simply must stay for dessert.', music: 'cake', color: '#3e7c99' },
  magic: { make: bossMagic, act: 'Act V', venue: 'The Moonlit Big Top', par: 160, quote: 'For my next trick... you vanish!', music: 'magic', color: '#2c2f6b' }
});
Object.assign(SONGS, {
  cake: { bpm: 150, root: 62, style: 'stride', lead: 'triangle', seed: 131, dens: 0.75, drums: true,
    prog: [[0, 'maj7'], [9, 'min7'], [2, 'min7'], [7, 'dom7'], [4, 'min7'], [9, 'dom7'], [2, 'min7'], [7, 'dom7']] },
  magic: { bpm: 170, root: 52, style: 'march', lead: 'square', seed: 202, dens: 0.75, drums: true,
    prog: [[0, 'min6'], [0, 'min6'], [5, 'min7'], [7, 'dom7'], [8, 'maj7'], [1, 'dom7'], [7, 'dom7'], [0, 'min6']] },
  world: { bpm: 104, root: 60, style: 'stride', lead: 'triangle', seed: 303, dens: 0.5,
    prog: [[0, 'maj6'], [9, 'min7'], [5, 'maj6'], [7, 'dom7'], [0, 'maj6'], [4, 'dom7'], [9, 'min7'], [2, 'dom7'], [5, 'maj6'], [5, 'min6'], [0, 'maj6'], [9, 'dom7'], [2, 'min7'], [7, 'dom7'], [0, 'maj6'], [7, 'dom7']] }
});

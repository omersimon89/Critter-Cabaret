// ===== Critter Cabaret — Acts VI-VIII: three more original bosses =====
'use strict';
// ---------- shared hazard art ----------
function drawCoal(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 5); shape(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = o.r * (i % 2 ? 0.75 : 1.05); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }, '#2a2626', 3.5); ell(-o.r * 0.2, -o.r * 0.2, o.r * 0.3, o.r * 0.2, '#ff7a1a', 0); ctx.restore(); }
function drawEmberHz(o) { ctx.save(); ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r, '#ff9a1f', 2.5); ell(0, 0, o.r * 0.5, o.r * 0.5, '#ffe066', 0); ctx.restore(); }
function drawSmokeRing(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, 0, o.r, o.r * 0.7, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = o.pink ? PINK : '#d9d2c2'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
function drawHandcar(o) {
  ctx.save(); ctx.translate(o.x, o.y);
  rrect(-40, -30, 80, 26, 5, '#a8622e', 4);
  for (const wx of [-24, 24]) { ctx.save(); ctx.translate(wx, 2); ctx.rotate(-o.t * 14); ell(0, 0, 14, 14, '#c8323a', 4); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -52); ctx.moveTo(-24, -52 + Math.sin(o.t * 12) * 8); ctx.lineTo(24, -52 - Math.sin(o.t * 12) * 8); ctx.stroke();
  ctx.restore();
}
function drawCrate(o) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.45 + Math.sin(o.t * 30) * 0.2; ell(o.x, FLOOR + 4, 46, 10, INK, 0); ctx.globalAlpha = 1; }
  ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 3) * 0.1);
  rrect(-36, -36, 72, 72, 4, '#c98a4b', 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-36, -36); ctx.lineTo(36, 36); ctx.moveTo(36, -36); ctx.lineTo(-36, 36); ctx.stroke();
  ctx.restore();
}
function drawSeed(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 3) * 0.3);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; ctx.strokeStyle = o.pink ? PINK : '#fbf7ee'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); ctx.stroke(); }
  ell(0, 24, 4, 6, '#7a4a26', 2);
  ctx.restore();
}
function drawThorn(o) {
  const cx = o.x + o.w / 2;
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.6; for (let i = 0; i < 4; i++) ell(cx + rnd(-20, 20), FLOOR - 4, 8, 5, '#6b4424', 0); ctx.restore(); return; }
  const k = clamp((o.t - o.onAt) / 0.15, 0, 1), h = o.h * k;
  shape(() => { ctx.moveTo(cx - 20, FLOOR); ctx.quadraticCurveTo(cx - 26, FLOOR - h * 0.5, cx, FLOOR - h); ctx.quadraticCurveTo(cx + 26, FLOOR - h * 0.5, cx + 20, FLOOR); ctx.closePath(); }, '#4f8f3a', 4);
  for (let y = 30; y < h - 20; y += 40) { shape(() => { ctx.moveTo(cx + 10, FLOOR - y); ctx.lineTo(cx + 28, FLOOR - y - 8); ctx.lineTo(cx + 12, FLOOR - y - 14); }, '#e0d6a0', 2); shape(() => { ctx.moveTo(cx - 10, FLOOR - y - 20); ctx.lineTo(cx - 28, FLOOR - y - 28); ctx.lineTo(cx - 12, FLOOR - y - 34); }, '#e0d6a0', 2); }
  ctx.restore();
}
function drawBee(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.vx > 0 ? -1 : 1, 1);
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  const f = Math.sin(o.t * 40) * 0.5;
  ctx.globalAlpha = 0.7; ell(4, -14, 10, 6, '#e8f7ff', 2, -0.5 + f); ell(12, -12, 8, 5, '#e8f7ff', 2, 0.3 - f); ctx.globalAlpha = 1;
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, TAU); ctx.fillStyle = '#f1c94a'; ctx.fill(); ctx.clip(); ctx.fillStyle = INK; ctx.fillRect(-6, -14, 5, 28); ctx.fillRect(4, -14, 5, 28); ctx.restore();
  ell(0, 0, 18, 13, null, 3.5); ell(-16, -2, 9, 9, INK, 0); pieEye(-18, -4, 4, 5, -1, 0, { lw: 1.5 });
  shape(() => { ctx.moveTo(18, 0); ctx.lineTo(26, 2); ctx.lineTo(18, 4); ctx.closePath(); }, INK, 0);
  ctx.restore();
}
function drawPetal(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 8); shape(() => { ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -12, 14, 0); ctx.quadraticCurveTo(0, 12, -14, 0); }, o.pink ? PINK : '#f1c94a', 2.5); ctx.restore(); }
function drawPollen(o) { ctx.save(); ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r, o.pink ? PINK : '#ffe066', 2.5); ell(-o.r * 0.3, -o.r * 0.3, o.r * 0.3, o.r * 0.3, '#fff6c8', 0); ctx.restore(); }
function drawDrumwave(o) {
  ctx.save();
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 + i * 14, o.y + o.h / 2, 26, o.h / 2, 0, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke(); ctx.strokeStyle = i % 2 ? '#c8323a' : '#f6ecd8'; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.restore();
}
function drawStick(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 16); rrect(-30, -4, 60, 8, 4, '#e8c27f', 3); ell(30, 0, 8, 8, '#fbf7ee', 3); ctx.restore(); }
function drawCymbal(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(1, 0.45 + Math.abs(Math.sin(o.t * 8)) * 0.2); ell(0, 0, o.r, o.r, o.pink ? PINK : '#e0b13a', 4); ell(0, 0, o.r * 0.25, o.r * 0.25, o.pink ? '#ff9ac8' : '#a8762a', 2); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, o.r * 0.65, 0, TAU); ctx.stroke(); ctx.restore(); }
Object.assign(DRW, { coal: drawCoal, ember: drawEmberHz, smokering: drawSmokeRing, handcar: drawHandcar, crate: drawCrate, seed: drawSeed, thorn: drawThorn, bee: drawBee, petal: drawPetal, pollen: drawPollen, drumwave: drawDrumwave, stick: drawStick, cymbal: drawCymbal });

// =================================================================
// ACT VI — THE PUFFINGTON EXPRESS (a grumpy steam locomotive)
// =================================================================
function bossTrain(rm) {
  const b = baseBoss({ type: 'train', name: 'The Puffington Express', x: 1010, rm, wheel: 0, puffN: 0, whistle: 0 });
  b.hurt = () => [{ x: b.x - 170, y: FLOOR - 190, r: 85 }, { x: b.x, y: FLOOR - 190, r: 100 }, { x: b.x + 160, y: FLOOR - 220, r: 95 }];
  b.contact = () => [{ x: b.x - 190, y: FLOOR - 70, r: 70 }];
  const STACK = () => ({ x: b.x - 110, y: FLOOR - 330 });
  const coal = n => { for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
    const p = targetP(), s = STACK(), T = 1.0, tx = clamp(p.x + rnd(-70, 70), 60, 800);
    b.squash = 0.06; sfx.thud();
    addHz({ kind: 'coal', x: s.x, y: s.y, vx: (tx - s.x) / T, vy: ((FLOOR - 20) - s.y - 0.5 * 1500 * T * T) / T, g: 1500, r: 20,
      upd(o) { if (o.y > FLOOR - 20) { o.dead = true; sfx.shatter(); puff(o.x, FLOOR, 3, '#5a5450'); for (const d of [-1, 1]) addHz({ kind: 'ember', x: o.x, y: FLOOR - 10, vx: d * 300, vy: 0, r: 10, life: 1.2 }); } } });
  }); };
  const rings = n => { for (let i = 0; i < n; i++) later(b, i * 0.55 / rm, () => {
    const p = targetP(), s = STACK(), dx = p.x - s.x, dy = (p.y - 70) - s.y, L = Math.hypot(dx, dy);
    sfx.toot();
    addHz({ kind: 'smokering', x: s.x, y: s.y, vx: dx / L * 260 * rm, vy: dy / L * 260 * rm, r: 26, pink: (++b.puffN % 3 === 0) });
  }); };
  const handcar = () => { sfx.whistle(); b.whistle = 0.6; later(b, 0.5, () => addHz({ kind: 'handcar', x: b.x - 260, y: FLOOR - 16, vx: -620 * rm, vy: 0, r: 34 })); };
  const blast = low => { b.whistle = 0.8; sfx.whistle(); later(b, 0.55 / rm, () => addHz({ kind: 'steamblast', shape: 'rect', x: b.x - 300, y: low ? FLOOR - 64 : FLOOR - 330, w: 170, h: low ? 64 : 274, vx: -780 * rm, vy: 0 })); };
  const crates = n => { for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
    const x = i === 0 ? clamp(targetP().x, 60, 800) : rnd(60, 800);
    addHz({ kind: 'crate', x, y: -80, vx: 0, vy: 0, r: 36, harmless: true, keep: true, upd(o, dt) { if (o.t > 0.8 / rm) { o.harmless = false; o.vy = 1100 * rm; } if (o.y > FLOOR - 36) { o.dead = true; game.shake = 8; sfx.boom(); puff(o.x, FLOOR - 20, 6, '#c98a4b'); } } });
  }); };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) { if (c % 2) { coal(3); b.next = 2.4 / rm; } else { rings(3); b.next = 2.6 / rm; } }
    else if (b.phase === 2) { const k = c % 3; if (k === 1) { handcar(); later(b, 1.2, () => rings(2)); b.next = 2.8 / rm; } else if (k === 2) { blast(Math.random() < 0.5); later(b, 1.1 / rm, () => blast(Math.random() < 0.5)); b.next = 2.8 / rm; } else { coal(4); b.next = 2.6 / rm; } }
    else { const k = c % 3; if (k === 1) { crates(4); b.next = 2.8 / rm; } else if (k === 2) { handcar(); later(b, 0.9, () => coal(3)); b.next = 3.0 / rm; } else { blast(true); later(b, 0.9 / rm, () => crates(2)); later(b, 1.4, () => rings(2)); b.next = 3.2 / rm; } }
  };
  b.upd = dt => {
    b.wheel += dt * (b.phase === 3 ? 9 : 5); b.whistle = Math.max(0, b.whistle - dt);
    if (Math.random() < 0.3) { const s = STACK(); part({ type: 'puff', x: s.x + rnd(-10, 10), y: s.y - 10, vx: rnd(-40, 40), vy: rnd(-160, -90), color: b.phase === 3 ? '#5a5450' : '#d9d2c2', size: rnd(12, 22), life: 0.9 }); }
  };
  b.draw = t => drawTrain(b, t);
  return b;
}
function drawTrain(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.6)';
  const sh = b.alive ? Math.sin(t * 30) * (b.phase === 3 ? 2 : 1) : Math.sin(t * 60) * 4;
  ctx.translate(X + sh, FLOOR);
  ell(0, 6, 260, 16, 'rgba(0,0,0,.3)', 0);
  // wheels + rods
  for (const wx of [-150, -40, 70]) { ctx.save(); ctx.translate(wx, -46); ctx.rotate(-b.wheel); ell(0, 0, 44, 44, '#c8323a', 5); ell(0, 0, 12, 12, '#d9ad45', 3); ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke(); } ctx.restore(); }
  const rx = Math.cos(-b.wheel) * 24, ry = Math.sin(-b.wheel) * 24;
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-150 + rx, -46 + ry); ctx.lineTo(70 + rx, -46 + ry); ctx.stroke(); ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 5; ctx.stroke();
  // cab
  rrect(90, -330, 150, 250, 10, '#2f5e9e', 5);
  rrect(110, -300, 80, 70, 6, '#ffe9a8', 4);
  rrect(76, -350, 180, 30, 8, '#1f3e6e', 5);
  // boiler
  rrect(-200, -280, 300, 170, 60, '#2f5e9e', 5);
  for (const bx of [-120, -40, 40]) { ctx.fillStyle = '#d9ad45'; ctx.fillRect(bx, -280, 12, 170); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(bx, -280, 12, 170); }
  // smokestack + bell
  shape(() => { ctx.moveTo(-130, -280); ctx.lineTo(-136, -330); ctx.lineTo(-150, -350); ctx.lineTo(-70, -350); ctx.lineTo(-84, -330); ctx.lineTo(-90, -280); ctx.closePath(); }, '#1f2433', 5);
  shape(() => { ctx.moveTo(10, -280); ctx.quadraticCurveTo(10, -312, 30, -312); ctx.quadraticCurveTo(50, -312, 50, -280); ctx.closePath(); }, '#d9ad45', 4);
  // cowcatcher
  shape(() => { ctx.moveTo(-200, -110); ctx.lineTo(-270, -14); ctx.lineTo(-170, -14); ctx.closePath(); }, '#c8323a', 5);
  // face on the smokebox
  ell(-190, -195, 82, 82, '#1f2433', 5); ell(-190, -195, 70, 70, '#3e4a6b', 3);
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 200)) / 300;
  if (!b.alive) { ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 6; for (const ex of [-218, -162]) { ctx.beginPath(); ctx.moveTo(ex - 12, -228); ctx.lineTo(ex + 12, -204); ctx.moveTo(ex + 12, -228); ctx.lineTo(ex - 12, -204); ctx.stroke(); } }
  else { pieEye(-218, -214, 20, 26, lx, ly); pieEye(-162, -214, 20, 26, lx, ly); }
  brow(-218, -246, 34, b.phase >= 2 ? 0.4 : 0.1, 7); brow(-162, -246, 34, b.phase >= 2 ? -0.4 : -0.1, 7);
  shape(() => { ctx.moveTo(-190, -176); ctx.quadraticCurveTo(-230, -186, -258, -164); ctx.quadraticCurveTo(-232, -168, -190, -164); ctx.quadraticCurveTo(-148, -168, -122, -164); ctx.quadraticCurveTo(-150, -186, -190, -176); }, '#fbf7ee', 3);
  ell(-190, -146, 22, 6 + b.whistle * 14, '#5b0f12', 3);
  // headlamp
  ell(-190, -290, 18, 14, '#ffe066', 4);
  ctx.restore();
}

// =================================================================
// ACT VII — DAME DANDELION (a vain flower diva in the greenhouse)
// =================================================================
function bossFlower(rm) {
  const b = baseBoss({ type: 'flower', name: 'Dame Dandelion', x: 1020, rm, seedN: 0, sway: 0, spin: 0 });
  b.hurt = () => [{ x: b.x - 20, y: FLOOR - 390, r: 110 }, { x: b.x, y: FLOOR - 110, r: 100 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 80, r: 95 }];
  const HEAD = () => ({ x: b.x - 20 + Math.sin(b.sway) * 14, y: FLOOR - 390 });
  const seeds = n => { for (let i = 0; i < n; i++) later(b, i * 0.25 / rm, () => {
    const x = rnd(80, 840), pink = ++b.seedN % 4 === 0;
    addHz({ kind: 'seed', noMove: true, x, y: -30, bx: x, r: 16, pink, sp: rnd(110, 160) * rm, ph: rnd(0, 6), keep: true,
      upd(o, dt) { o.y += o.sp * dt; o.bx += clamp(targetP().x - o.bx, -1, 1) * 40 * dt; o.x = o.bx + Math.sin(o.t * 2 + o.ph) * 50; if (o.y > FLOOR - 10) o.dead = true; } });
  }); };
  const thorns = n => {
    const p = targetP(); const xs = [clamp(p.x, 60, 860)]; for (let i = 1; i < n; i++) xs.push(rnd(60, 860));
    xs.forEach((x, i) => later(b, i * 0.3, () => addHz({ kind: 'thorn', shape: 'rect', x: x - 26, y: FLOOR - 320, w: 52, h: 320, harmless: true, noMove: true, keep: true, on: false,
      upd(o) { const at = 0.85 / rm; if (!o.on && o.t > at) { o.on = true; o.onAt = o.t; o.harmless = false; game.shake = 5; sfx.thud(); } if (o.on && o.t > at + 0.7) o.dead = true; } })));
  };
  const bees = n => { for (let i = 0; i < n; i++) later(b, i * 0.5 / rm, () => {
    const h = HEAD(); sfx.ring();
    addHz({ kind: 'bee', noMove: true, x: h.x - 80, y: h.y, bx: h.x - 80, by: h.y, r: 18, shootHp: 6, vx: -1, ph: rnd(0, 6),
      upd(o, dt) { const p = targetP(); o.bx += -280 * rm * dt; o.by += clamp((p.y - 70) - o.by, -1, 1) * 120 * dt; o.x = o.bx; o.y = o.by + Math.sin(o.t * 6 + o.ph) * 40; } });
  }); };
  const pollen = () => {
    for (let w = 0; w < 3; w++) later(b, w * 0.6 / rm, () => {
      const h = HEAD(), n = 12, gap = rint(0, n - 1);
      for (let i = 0; i < n; i++) { if (i === gap) continue; const a = Math.PI * 0.15 + i / (n - 1) * Math.PI * 1.1 + w * 0.12; addHz({ kind: 'pollen', x: h.x, y: h.y, vx: Math.cos(a) * -280 * rm, vy: Math.sin(a) * 280 * rm * (Math.random() < 0.5 ? 1 : 0.8), r: 11, pink: i === (gap + 6) % n }); }
      sfx.toot();
    });
  };
  const petals = n => { b.spin = n * 0.4; for (let i = 0; i < n; i++) later(b, i * 0.35 / rm, () => {
    const lane = pick([FLOOR - 40, FLOOR - 160, FLOOR - 280]);
    for (let k = 0; k < 3; k++) addHz({ kind: 'petal', x: W + 30 + k * 60, y: lane + rnd(-14, 14), vx: -560 * rm, vy: 0, r: 14, pink: k === 1 && Math.random() < 0.3 });
  }); };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) { if (c % 2) { seeds(8); b.next = 2.6 / rm; } else { thorns(2); b.next = 2.4 / rm; } }
    else if (b.phase === 2) { const k = c % 3; if (k === 1) { bees(3); b.next = 2.8 / rm; } else if (k === 2) { pollen(); b.next = 2.8 / rm; } else { thorns(3); seeds(5); b.next = 2.8 / rm; } }
    else { const k = c % 3; if (k === 1) { petals(6); b.next = 3.0 / rm; } else if (k === 2) { pollen(); later(b, 1, () => thorns(2)); b.next = 3.0 / rm; } else { bees(2); petals(3); b.next = 3.0 / rm; } }
  };
  b.upd = dt => { b.sway += dt * 1.5; b.spin = Math.max(0, b.spin - dt); };
  b.draw = t => drawFlower(b, t);
  return b;
}
function drawFlower(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  ctx.translate(X + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  ell(0, 6, 150, 14, 'rgba(0,0,0,.3)', 0);
  // pot
  shape(() => { ctx.moveTo(-110, -150); ctx.lineTo(110, -150); ctx.lineTo(85, 0); ctx.lineTo(-85, 0); ctx.closePath(); }, '#c4622d', 5);
  rrect(-125, -175, 250, 34, 8, '#d9784a', 5);
  // stem + leaf arms
  const sw = Math.sin(b.sway) * 14;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(0, -170); ctx.quadraticCurveTo(-30 + sw, -280, -20 + sw, -390); ctx.stroke();
  ctx.strokeStyle = '#5f9a4a'; ctx.lineWidth = 26; ctx.stroke();
  for (const [s, y] of [[-1, -250], [1, -300]]) {
    ctx.save(); ctx.translate(-14 + sw * 0.5, y); ctx.rotate(s * (0.5 + Math.sin(t * 2 + s) * 0.2)); ctx.scale(s, 1);
    shape(() => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(50, -40, 110, -10); ctx.quadraticCurveTo(50, 20, 0, 0); }, '#6aa14d', 4);
    ctx.restore();
  }
  // petals + face
  ctx.save(); ctx.translate(-20 + sw, -390); ctx.rotate(b.spin > 0 ? t * 6 : Math.sin(t) * 0.05);
  const n = 14; for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(i / n * TAU); shape(() => { ctx.moveTo(0, -80); ctx.quadraticCurveTo(26, -112, 0, -150); ctx.quadraticCurveTo(-26, -112, 0, -80); }, b.phase === 3 ? '#e0a020' : '#f1c94a', 4); ctx.restore(); }
  ctx.restore();
  ell(-20 + sw, -390, 86, 86, '#c98a4b', 5);
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 390)) / 300, fx = -20 + sw;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [fx - 30, fx + 30]) { ctx.beginPath(); ctx.moveTo(ex - 12, -418); ctx.lineTo(ex + 12, -394); ctx.moveTo(ex + 12, -418); ctx.lineTo(ex - 12, -394); ctx.stroke(); } }
  else { pieEye(fx - 30, -405, 22, 28, lx, ly); pieEye(fx + 30, -405, 22, 28, lx, ly); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; for (const ex of [fx - 30, fx + 30]) for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex + k * 10, -432); ctx.lineTo(ex + k * 14, -446); ctx.stroke(); }
  if (b.phase >= 2) { brow(fx - 30, -444, 32, 0.4, 6); brow(fx + 30, -444, 32, -0.4, 6); }
  ell(fx, -352, 24, 8 + b.mouth * 10, '#a3161f', 4);
  ell(fx - 60, -370, 12, 7, 'rgba(230,110,90,.5)', 0); ell(fx + 60, -370, 12, 7, 'rgba(230,110,90,.5)', 0);
  ctx.restore();
}

// =================================================================
// ACT VIII — BRUNO BOOM (a marching-band bass drum)
// =================================================================
function bossDrum(rm) {
  const b = baseBoss({ type: 'drum', name: 'Bruno Boom', x: 1030, rm, beat: 0, cymN: 0, arm: 0 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 180, r: 150 }, { x: b.x + 10, y: FLOOR - 390, r: 60 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 120, r: 130 }];
  const boom = (low, count, gap) => { for (let i = 0; i < count; i++) later(b, i * gap / rm, () => {
    b.arm = 1; sfx.boom(); game.shake = 9;
    addHz({ kind: 'drumwave', shape: 'rect', x: b.x - 190, y: low ? FLOOR - 62 : FLOOR - 330, w: 60, h: low ? 62 : 272, vx: -560 * rm, vy: 0 });
  }); };
  const sticks = n => { for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => {
    const p = targetP(), sx = b.x - 120, sy = FLOOR - 300, dx = p.x - sx, dy = (p.y - 60) - sy, L = Math.hypot(dx, dy);
    sfx.toot();
    addHz({ kind: 'stick', x: sx, y: sy, vx: dx / L * 700 * rm, vy: dy / L * 700 * rm, r: 18, keep: true, dx: dx / L, dy: dy / L,
      upd(o, dt) { o.vx -= o.dx * 900 * rm * dt; o.vy -= o.dy * 900 * rm * dt; if (o.t > 3) o.dead = true; } });
  }); };
  const cymbals = n => { for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
    const y = rnd(250, FLOOR - 80);
    addHz({ kind: 'cymbal', noMove: true, x: W + 40, y, bx: W + 40, by: y, r: 30, sp: 380 * rm, ph: rnd(0, 6), pink: ++b.cymN % 3 === 0,
      upd(o, dt) { o.bx -= o.sp * dt; o.x = o.bx; o.y = o.by + Math.sin(o.t * 3 + o.ph) * 80; } });
    sfx.shatter();
  }); };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) { if (c % 2) { boom(true, 3, 0.8); b.next = 3.0 / rm; } else { sticks(2); b.next = 2.4 / rm; } }
    else if (b.phase === 2) { const k = c % 3; if (k === 1) { cymbals(4); b.next = 2.6 / rm; } else if (k === 2) { boom(true, 2, 0.7); later(b, 1.6 / rm, () => boom(false, 1, 0)); b.next = 3.2 / rm; } else { sticks(3); b.next = 2.6 / rm; } }
    else { const k = c % 3; if (k === 1) { const seq = [true, false, true, true, false]; seq.forEach((low, i) => later(b, i * 0.75 / rm, () => boom(low, 1, 0))); b.next = 4.2 / rm; } else if (k === 2) { cymbals(3); sticks(2); b.next = 3.0 / rm; } else { boom(true, 4, 0.55); b.next = 3.2 / rm; } }
  };
  b.upd = dt => { b.arm = Math.max(0, b.arm - dt * 3); b.beat += dt; if (b.beat > 60 / 170) { b.beat = 0; b.squash = 0.03; } };
  b.draw = t => drawDrum(b, t);
  return b;
}
function drawDrum(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  ctx.translate(X + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  ell(0, 6, 170, 14, 'rgba(0,0,0,.3)', 0);
  // legs
  for (const lx of [-50, 50]) { hose(lx, -40, lx + 4, -20, lx, -6, 12); ell(lx + (lx > 0 ? 10 : -10), -6, 30, 12, '#1b1b26', 4); }
  const s = 1 + b.squash; ctx.save(); ctx.translate(0, -180); ctx.scale(1 + b.squash * 0.6, s); ctx.translate(0, 180);
  // drum shell
  ell(0, -180, 152, 152, '#c8323a', 6);
  ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 6;
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 150, -180 + Math.sin(a) * 150); ctx.lineTo(Math.cos(a + 0.31) * 128, -180 + Math.sin(a + 0.31) * 128); ctx.stroke(); }
  ell(0, -180, 124, 124, '#fbf3e0', 5);
  // face on the drumhead
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 200)) / 300;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 7; for (const ex of [-42, 42]) { ctx.beginPath(); ctx.moveTo(ex - 14, -228); ctx.lineTo(ex + 14, -198); ctx.moveTo(ex + 14, -228); ctx.lineTo(ex - 14, -198); ctx.stroke(); } }
  else { pieEye(-42, -212, 26, 34, lx, ly); pieEye(42, -212, 26, 34, lx, ly); }
  brow(-42, -254, 44, b.phase >= 2 ? 0.4 : 0.1, 9); brow(42, -254, 44, b.phase >= 2 ? -0.4 : -0.1, 9);
  ell(0, -140, 40, 12 + b.arm * 18, '#5b0f12', 4);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(-30, -148 - b.arm * 4, 60, 6);
  ctx.restore();
  // tall band hat with a plume
  ctx.save(); ctx.translate(10, -340); ctx.rotate(0.08);
  rrect(-50, -90, 100, 90, 8, '#1f2d4a', 5); ctx.fillStyle = '#f1c94a'; ctx.fillRect(-50, -14, 100, 10);
  ell(0, -2, 62, 10, '#141c2e', 4);
  shape(() => { ctx.moveTo(20, -90); ctx.quadraticCurveTo(50, -150 + Math.sin(t * 4) * 8, 4, -170); ctx.quadraticCurveTo(30, -140, 6, -90); ctx.closePath(); }, '#fbf7ee', 3.5);
  ctx.restore();
  // drumstick arms
  const ar = b.arm;
  hose(-140, -220, -200, -260 - ar * 30, -210, -300 + ar * 80, 11); glove(-210, -300 + ar * 80, 15, 0);
  ctx.save(); ctx.translate(-210, -300 + ar * 80); ctx.rotate(-0.6 + ar * 1.4); rrect(-6, -70, 12, 70, 5, '#e8c27f', 3); ell(0, -72, 12, 12, '#fbf7ee', 3); ctx.restore();
  hose(140, -220, 200, -260, 210, -320, 11); glove(210, -320, 15, 0);
  ctx.restore();
}

// ---------- stages ----------
function buildBackgrounds4() {
  BG.train = makeCanvas(); {
    const g = BG.train.getContext('2d');
    g.fillStyle = '#8c4d32'; g.fillRect(0, 0, W, FLOOR);
    g.strokeStyle = 'rgba(40,15,5,.35)'; g.lineWidth = 2;
    for (let y = 12; y < FLOOR; y += 24) for (let x = (y / 24) % 2 ? 0 : 30; x < W; x += 60) g.strokeRect(x, y, 60, 24);
    // station clock + timetable boards
    g.fillStyle = '#fbf1d9'; g.beginPath(); g.arc(640, 150, 70, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(640, 150); g.lineTo(640, 100); g.moveTo(640, 150); g.lineTo(676, 168); g.stroke();
    for (const bx of [180, 960]) { g.fillStyle = '#1f2433'; g.fillRect(bx, 90, 200, 120); g.strokeStyle = '#d9ad45'; g.lineWidth = 6; g.strokeRect(bx, 90, 200, 120); g.fillStyle = '#ffe9a8'; g.font = `20px ${FONT_B}`; g.textAlign = 'left'; ['DEPARTURES', 'SEASIDE  9:15', 'MOUNTAIN 9:40', 'ISLE LOOP 10:05'].forEach((s, i) => g.fillText(s, bx + 14, 118 + i * 26)); }
    // platform + rails
    g.fillStyle = '#6f6a62'; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = '#3a2614'; for (let x = 0; x < W; x += 50) g.fillRect(x, FLOOR + 40, 30, 14);
    g.fillStyle = '#c9c9c9'; g.fillRect(0, FLOOR + 36, W, 6); g.fillRect(0, FLOOR + 56, W, 6);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
  BG.flower = makeCanvas(); {
    const g = BG.flower.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, '#cfeee0'); gr.addColorStop(1, '#9fd8b8'); g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    g.strokeStyle = 'rgba(60,90,70,.6)'; g.lineWidth = 6;
    for (let x = 0; x <= W; x += 160) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, FLOOR); g.stroke(); }
    g.beginPath(); g.moveTo(0, 200); g.lineTo(W, 200); g.moveTo(0, 420); g.lineTo(W, 420); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 20; x < W; x += 160) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 40, 10); g.lineTo(x + 10, 190); g.closePath(); g.fill(); }
    for (let i = 0; i < 7; i++) { const x = 60 + i * 120, y = FLOOR - 10; g.fillStyle = '#c4622d'; g.beginPath(); g.moveTo(x - 26, y - 50); g.lineTo(x + 26, y - 50); g.lineTo(x + 18, y); g.lineTo(x - 18, y); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = '#5f9a4a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x - 14 + k * 14, y - 70 - (k % 2) * 16, 12, 22, (k - 1) * 0.4, 0, TAU); g.fill(); g.stroke(); } }
    g.fillStyle = '#7a5a3a'; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 0; x < W; x += 64) g.fillRect(x, FLOOR, 4, H - FLOOR);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
  BG.drum = makeCanvas(); {
    const g = BG.drum.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, '#f2c27a'); gr.addColorStop(1, '#e8925a'); g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = '#7aa36b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(i * 160 + 40, FLOOR - 60, 110, 90, 0, Math.PI, TAU); g.fill(); }
    // bunting
    for (let row = 0; row < 2; row++) { const y0 = 60 + row * 60; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= W; x += 80) g.quadraticCurveTo(x + 40, y0 + 20, x + 80, y0); g.stroke(); for (let x = 10; x < W; x += 40) { g.fillStyle = ['#c8323a', '#f1c94a', '#2f5e9e', '#fbf7ee'][(x / 40 + row) % 4 | 0]; g.beginPath(); g.moveTo(x, y0 + 8); g.lineTo(x + 26, y0 + 8); g.lineTo(x + 13, y0 + 34); g.closePath(); g.fill(); g.stroke(); } }
    // gazebo
    g.fillStyle = '#fbf7ee'; g.fillRect(260, 260, 18, 350); g.fillRect(600, 260, 18, 350); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(260, 260, 18, 350); g.strokeRect(600, 260, 18, 350);
    g.fillStyle = '#c8323a'; g.beginPath(); g.moveTo(220, 270); g.lineTo(439, 170); g.lineTo(660, 270); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8c5a33'; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = 'rgba(40,20,5,.5)'; g.lineWidth = 2; for (let y = FLOOR + 20; y < H; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  }
}
buildBackgrounds4();
Object.assign(BOSSES, {
  train: { make: bossTrain, act: 'Act VI', venue: 'Whistlestop Station', par: 160, quote: 'All aboard... the PAIN train! Toot toot!', music: 'train', color: '#2f5e9e' },
  flower: { make: bossFlower, act: 'Act VII', venue: 'The Greenhouse', par: 165, quote: 'Darling, nobody upstages ME.', music: 'flower', color: '#5f9a4a' },
  drum: { make: bossDrum, act: 'Act VIII', venue: 'The Bandstand', par: 170, quote: 'Keep the beat or get beaten!', music: 'drum', color: '#c8323a' }
});
Object.assign(SONGS, {
  train: { bpm: 196, root: 55, style: 'march', lead: 'square', seed: 515, dens: 0.82, drums: true, prog: [[0, 'maj6'], [0, 'dom7'], [5, 'maj6'], [5, 'min6'], [0, 'maj6'], [9, 'dom7'], [2, 'dom7'], [7, 'dom7']] },
  flower: { bpm: 150, root: 64, style: 'stride', lead: 'triangle', seed: 616, dens: 0.72, drums: true, prog: [[0, 'maj7'], [5, 'maj7'], [2, 'min7'], [7, 'dom7'], [4, 'min7'], [9, 'min7'], [2, 'dom7'], [7, 'dom7']] },
  drum: { bpm: 172, root: 58, style: 'march', lead: 'sawtooth', seed: 717, dens: 0.8, drums: true, prog: [[0, 'maj6'], [7, 'dom7'], [0, 'maj6'], [5, 'maj6'], [0, 'maj6'], [7, 'dom7'], [2, 'dom7'], [7, 'dom7']] }
});

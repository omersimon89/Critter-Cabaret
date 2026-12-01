// ===== Critter Cabaret — the three original bosses =====
'use strict';
function addHz(o) { o.t = 0; o.dead = false; o.flash = 0; game.hz.push(o); return o; }
function later(b, d, fn) { b.timers.push({ t: d, fn }); }
const targetP = () => { const a = alivePlayers(); return a.length ? a[Math.floor(Math.random() * a.length)] : game.players[0]; };

function baseBoss(o) {
  return Object.assign({ t: 0, hp: 1, maxHp: 1, phase: 1, flash: 0, timers: [], next: 1.2, cycle: 0, trans: 0, alive: true,
    squash: 0, mouth: 0, phases: [0.66, 0.33], dying: 0 }, o);
}
function bossUpdate(b, dt) {
  b.t += dt; b.flash = Math.max(0, b.flash - dt); b.squash *= Math.pow(0.02, dt); b.mouth = Math.max(0, b.mouth - dt * 2);
  if (!b.alive) { b.dying += dt; b.upd && b.upd(dt); return; }
  for (let i = b.timers.length - 1; i >= 0; i--) { const tm = b.timers[i]; tm.t -= dt; if (tm.t <= 0) { b.timers.splice(i, 1); tm.fn(); } }
  if (b.trans > 0) b.trans -= dt;
  else if (game.state === 'fight') { b.next -= dt; if (b.next <= 0) { b.cycle++; b.attack(); } }
  b.upd && b.upd(dt);
}
function setPhase(n) {
  const g = game, b = g.boss;
  b.phase = n; b.timers = []; b.trans = 1.8; b.next = 0.4; b.squash = 0.15; b.cycle = 0;
  g.shake = 16; sfx.boom(); puff(b.x - 60, FLOOR - 260, 14, '#e9dcc0', 30);
  b.onPhase && b.onPhase(n);
}
function damageBoss(dmg, fromSuper, owner) {
  const g = game, b = g.boss;
  if (!b.alive || g.state !== 'fight') return;
  dmg *= (g.pmult || 1);
  b.hp -= dmg; b.flash = 0.05; g.dmgDealt += dmg;
  if (!fromSuper) addMeter(dmg / 115 * (hasUp('luck') ? 1.25 : 1) * (statOf(owner).meter || 1) * talentMeter(owner), owner);
  const frac = b.hp / b.maxHp;
  if (b.phase === 1 && frac <= b.phases[0]) setPhase(2);
  else if (b.phase === 2 && frac <= b.phases[1]) { if (g.diff === 0) { knockout(); return; } setPhase(3); }
  if (b.hp <= 0) knockout();
}
function bossProgress(g) {
  const b = g.boss, frac = clamp(b.hp / b.maxHp, 0, 1);
  return g.diff === 0 ? clamp((1 - frac) / (1 - b.phases[1]), 0, 1) : 1 - frac;
}

// =================================================================
// ACT I — GASPARD GRAMOPHONE
// =================================================================
function bossGramophone(rm) {
  const b = baseBoss({ type: 'gramophone', name: 'Gaspard Gramophone', x: 1010, rm, noteCount: 0, recSpin: 0, crank: 0, hornPulse: 0, hornAng: 0, hornTarget: 0, glow: 0, glowCol: '#fff', broken: false });
  const BELL = () => ({ x: b.x - 160, y: FLOOR - 360 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 115, r: 130 }, { x: BELL().x + 10, y: BELL().y, r: 88 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 100, r: 120 }];
  const notes = n => {
    b.mouth = 1;
    for (let i = 0; i < n; i++) later(b, i * 0.32 / rm, () => {
      const p = targetP(), s = BELL(), pink = (++b.noteCount % 3 === 0);
      const dx = p.x - s.x, dy = (p.y - 55) - s.y, L = Math.hypot(dx, dy);
      addHz({ kind: 'note', noMove: true, bx: s.x - 20, by: s.y + 10, dx: dx / L, dy: dy / L, sp: 360 * rm, r: 17, pink, amp: rnd(30, 50), ph: rnd(0, 6), x: s.x, y: s.y,
        upd(o, dt) { o.bx += o.dx * o.sp * dt; o.by += o.dy * o.sp * dt; const w = Math.sin(o.t * 5 + o.ph) * o.amp; o.x = o.bx - o.dy * w; o.y = o.by + o.dx * w; } });
      b.hornPulse = 1; sfx.toot();
    });
  };
  const rollers = (n, hop) => {
    for (let i = 0; i < n; i++) later(b, i * 0.85 / rm, () => {
      b.squash = 0.08; sfx.thud();
      addHz({ kind: 'record', x: b.x - 150, y: FLOOR - 32, vx: -470 * rm, vy: hop ? -500 : 0, g: hop ? 1900 : 0, r: 32, rot: 0,
        upd(o, dt) { o.rot -= dt * 12; if (o.y > FLOOR - 32) { o.y = FLOOR - 32; o.vy = hop ? -720 : 0; } } });
    });
  };
  const spit = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => {
      const s = BELL(); b.hornPulse = 1; sfx.toot();
      addHz({ kind: 'record', x: s.x - 20, y: s.y, vx: -rnd(260, 560) * rm, vy: -rnd(200, 420), g: 1500, r: 28, rot: 0, pink: i === n - 1 && Math.random() < 0.6, bounces: 0,
        upd(o, dt) { o.rot -= dt * 10; if (o.y > FLOOR - o.r) { o.y = FLOOR - o.r; o.vy = -Math.abs(o.vy) * 0.78; o.bounces++; } } });
    });
  };
  const needle = () => {
    const p = targetP();
    addHz({ kind: 'needle', shape: 'rect', x: clamp(p.x, 40, 820) - 13, y: -170, w: 26, h: 150, harmless: true, noMove: true, keep: true,
      upd(o, dt) {
        if (o.t > 0.8 / rm) { o.harmless = false; if (!o.stuck) o.y += 2400 * dt; }
        if (!o.stuck && o.y + o.h >= FLOOR + 10) { o.y = FLOOR + 10 - o.h; o.stuck = o.t; game.shake = 6; sfx.thud(); puff(o.x + 13, FLOOR, 4); }
        if (o.stuck && o.t - o.stuck > 0.5) o.dead = true;
      } });
  };
  const wave = low => {
    b.glow = 0.6 / rm; b.glowCol = low ? '#7ec8ff' : '#ffd23f'; b.hornTarget = low ? 0.25 : -0.15;
    later(b, 0.6 / rm, () => {
      sfx.toot(); b.hornPulse = 1; game.shake = 5;
      addHz({ kind: 'wave', shape: 'rect', x: 790, y: low ? FLOOR - 64 : FLOOR - 330, w: 70, h: low ? 64 : 274, vx: -560 * rm, vy: 0 });
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { notes(4); b.next = 2.3 / rm; } else { rollers(2, false); b.next = 2.2 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { spit(3); later(b, 0.8, needle); b.next = 2.6 / rm; }
      else if (k === 2) { notes(5); b.next = 2.3 / rm; }
      else { rollers(2, true); later(b, 0.5, needle); later(b, 1.2, needle); b.next = 2.8 / rm; }
    } else {
      const k = c % 2;
      if (k === 1) { const seq = [Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5]; seq.forEach((low, i) => later(b, i * 1.05 / rm, () => wave(low))); later(b, 1.6 / rm, () => notes(1)); b.next = 3.6 / rm; }
      else { notes(3); later(b, 0.6, needle); b.next = 2.2 / rm; }
    }
  };
  b.onPhase = n => { if (n === 3) b.broken = true; };
  b.upd = dt => {
    b.recSpin += dt * (b.phase === 3 ? 10 : 5); b.crank += dt * 4; b.hornPulse = Math.max(0, b.hornPulse - dt * 4); b.glow -= dt;
    b.hornAng += (b.hornTarget - b.hornAng) * Math.min(1, dt * 6); if (b.glow <= 0) b.hornTarget = 0;
    if (b.broken && Math.random() < 0.1) puff(b.x + rnd(-100, 100), FLOOR - 200, 1, '#8a8378', 14);
  };
  b.draw = t => drawGramophone(b, t);
  return b;
}
function drawGramophone(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  ell(X, FLOOR + 6, 175, 16, 'rgba(0,0,0,.35)', 0);
  if (b.flash > 0) ctx.filter = 'brightness(1.7)';
  const shk = b.phase === 3 && b.alive ? Math.sin(t * 50) * 1.5 : 0;
  const dyingK = b.alive ? 0 : b.dying;
  ctx.translate(X + shk + (dyingK ? Math.sin(t * 60) * 4 : 0), FLOOR);
  const s = 1 + Math.sin(t * 5.2) * 0.015 + b.squash;
  ctx.scale(1 / s, s);
  // feet
  for (const fx of [-115, 115]) { ell(fx, -8, 26, 12, '#c9962e', 4); shine(fx - 8, -12, 8, 3, 0.4, 0); }
  // horn (behind box)
  ctx.save();
  ctx.translate(70, -215); ctx.rotate(b.hornAng); ctx.translate(-70, 215);
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(70, -210); ctx.quadraticCurveTo(80, -340, -70, -355); ctx.stroke();
  ctx.strokeStyle = '#d8a83a'; ctx.lineWidth = 26; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(60, -230); ctx.quadraticCurveTo(66, -325, -60, -345); ctx.stroke();
  const pulse = 1 + b.hornPulse * 0.15;
  ctx.save(); ctx.translate(-70, -355); ctx.scale(pulse, pulse); ctx.translate(70, 355);
  const hg = ctx.createLinearGradient(-160, -450, -70, -270);
  hg.addColorStop(0, '#f6d675'); hg.addColorStop(0.5, '#d8a83a'); hg.addColorStop(1, '#8e6418');
  shape(() => { ctx.moveTo(-70, -372); ctx.quadraticCurveTo(-110, -380, -160, -458); ctx.lineTo(-160, -262); ctx.quadraticCurveTo(-110, -330, -70, -338); ctx.closePath(); }, hg, 5);
  ctx.strokeStyle = 'rgba(80,50,10,.5)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-70, -355); ctx.lineTo(-160, -262 - i * 39); ctx.stroke(); }
  ell(-160, -360, 30, 98, '#d8a83a', 5);
  ell(-158, -360, 20, 82, b.glow > 0 ? b.glowCol : '#2a1608', 4);
  ctx.restore();
  ctx.restore();
  // box
  const wg = ctx.createLinearGradient(0, -215, 0, 0); wg.addColorStop(0, '#a65d33'); wg.addColorStop(1, '#6b3519');
  rrect(-148, -215, 296, 205, 18, wg, 5);
  rrect(-125, -192, 250, 160, 12, 'rgba(70,30,10,.55)', 3);
  // record slot (rollers come out here)
  rrect(-150, -60, 22, 52, 4, '#2a1608', 3);
  if (b.broken) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-148, -170); ctx.lineTo(-110, -150); ctx.lineTo(-120, -120); ctx.lineTo(-90, -100);
    ctx.moveTo(148, -60); ctx.lineTo(110, -80); ctx.lineTo(120, -110); ctx.stroke();
  }
  // face
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 125)) / 300;
  const angry = b.phase >= 2;
  if (!b.alive && b.dying > 0) { for (const ex of [-55, 35]) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ex - 18, -145); ctx.lineTo(ex + 18, -110); ctx.moveTo(ex + 18, -145); ctx.lineTo(ex - 18, -110); ctx.stroke(); } }
  else {
    pieEye(-55, -125, 30, 38, lx, ly, { pcol: b.phase === 3 ? '#7a0d10' : INK });
    pieEye(35, -125, 30, 38, lx, ly, { pcol: b.phase === 3 ? '#7a0d10' : INK });
  }
  brow(-55, -170 + (angry ? 6 : 0), 62, angry ? 0.35 : 0.1, 9);
  brow(35, -170 + (angry ? 6 : 0), 62, angry ? -0.35 : -0.1, 9);
  // mouth (speaker grill)
  const mo = 18 + b.mouth * 34 + (b.phase === 3 ? 10 : 0);
  rrect(-75, -70, 130, mo, 12, '#5b0f12', 5);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(-68, -68, 116, 9);
  ctx.strokeStyle = '#d8a83a'; ctx.lineWidth = 3;
  for (let x = -58; x < 50; x += 16) { ctx.beginPath(); ctx.moveTo(x, -58); ctx.lineTo(x, -72 + mo); ctx.stroke(); }
  // turntable + record
  ell(0, -222, 132, 24, '#3a2614', 4);
  ell(0, -228, 120, 20, '#1d1712', 4);
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5;
  for (let r = 40; r < 115; r += 12) { ctx.beginPath(); ctx.ellipse(0, -228, r, r * 0.166, 0, 0, TAU); ctx.stroke(); }
  ell(0, -228, 30, 6, '#c8323a', 3);
  ell(Math.cos(b.recSpin) * 22, -228 + Math.sin(b.recSpin) * 4, 4, 1.6, '#fff', 0);
  // tone arm
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(115, -232); ctx.quadraticCurveTo(80, -260, 40, -236); ctx.stroke();
  ctx.strokeStyle = '#cfcfcf'; ctx.lineWidth = 4; ctx.stroke();
  ell(115, -232, 10, 10, '#cfcfcf', 3);
  // crank
  ctx.save(); ctx.translate(150, -110); ctx.rotate(b.crank);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.lineTo(22, -40); ctx.stroke();
  ctx.strokeStyle = '#cfcfcf'; ctx.lineWidth = 4; ctx.stroke();
  ell(22, -40, 8, 8, '#c8323a', 3); ell(0, 0, 9, 9, '#d8a83a', 3);
  ctx.restore();
  ctx.restore();
}

// =================================================================
// ACT II — TOBIAS TICKTOCK
// =================================================================
function bossClock(rm) {
  const b = baseBoss({ type: 'clock', name: 'Tobias Ticktock', x: 1060, rm, door: 0, pend: 0, spin: 0, spinOn: 0, spAng: 0, cuckooN: 0, pendOut: false, handAng: 0, tickT: 0, arm: 0 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 400, r: 95 }, { x: b.x, y: FLOOR - 200, r: 115 }, { x: b.x, y: FLOOR - 70, r: 110 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 150, r: 105 }];
  const DOOR = { x: b.x, y: FLOOR - 520 };
  const cuckoos = (n, allPink) => {
    b.door = n * 0.4 / rm + 0.5;
    for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
      const p = targetP(), pink = allPink || (++b.cuckooN % 3 === 0);
      sfx.cuckoo();
      addHz({ kind: 'cuckoo', noMove: true, x: DOOR.x, y: DOOR.y, bx: DOOR.x - 30, by: DOOR.y, ty: clamp(p.y - 60, 150, FLOOR - 40), sp: 330 * rm, r: 20, pink,
        shootHp: pink ? 0 : 8, upd(o, dt) { o.bx -= o.sp * dt; o.by += (o.ty - o.by) * Math.min(1, dt * 2.2); o.x = o.bx; o.y = o.by + Math.sin(o.t * 5) * 45; } });
    });
  };
  const gears = (n, hop) => {
    for (let i = 0; i < n; i++) later(b, i * 0.9 / rm, () => {
      sfx.thud();
      addHz({ kind: 'gear', x: b.x - 140, y: FLOOR - 38, vx: -430 * rm, vy: hop ? -600 : 0, g: hop ? 1700 : 0, r: 38, rot: 0,
        upd(o, dt) { o.rot -= dt * 9; if (o.y > FLOOR - 38) { o.y = FLOOR - 38; o.vy = hop ? -650 : 0; } } });
    });
  };
  const alarms = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.6, () => {
      const x = clamp(targetP().x + rnd(-260, 260), 80, 820);
      addHz({ kind: 'alarm', x, y: -60, vx: 0, vy: 0, g: 1800, r: 30, shootHp: 14, grounded: false, keep: true, ringing: false,
        upd(o, dt) {
          if (!o.grounded && o.y >= FLOOR - 32) { o.y = FLOOR - 32; o.vy = 0; o.g = 0; o.grounded = true; o.gt = o.t; sfx.thud(); puff(o.x, FLOOR, 3); }
          if (o.grounded && !o.ringing) { o.vx = Math.sign(targetP().x - o.x) * 120 * rm; if (o.t - o.gt > 3.2 / rm) { o.ringing = true; o.rt = o.t; o.vx = 0; sfx.ring(); } }
          if (o.ringing && o.t - o.rt > 0.7) {
            o.dead = true; sfx.boom(); game.shake = 8;
            addHz({ kind: 'blast', x: o.x, y: o.y - 10, r: 105, noMove: true, life: 0.3, keep: true });
          }
        } });
    });
  };
  const pendulum = () => {
    b.pendOut = true;
    const L = 640, A = 1.0, w = TAU / 2.4;
    addHz({ kind: 'pendulum', noMove: true, keep: true, harmless: true, px: 600, py: -60, x: 600, y: -60, r: 58,
      upd(o, dt) {
        let th, len;
        if (o.t < 1.0) { th = A; len = L * o.t; o.harmless = true; }
        else if (o.t < 1.0 + 4.8 / rm) { th = A * Math.cos(w * rm * (o.t - 1.0)); len = L; o.harmless = false; if (Math.abs(th) < 0.05 && !o.tk) { sfx.whistle(); o.tk = 1; } if (Math.abs(th) > 0.5) o.tk = 0; }
        else { const k = (o.t - 1.0 - 4.8 / rm) / 0.8; th = A * Math.cos(w * 4.8); len = L * (1 - k); o.harmless = true; if (k >= 1) { o.dead = true; b.pendOut = false; } }
        o.lastTh = th;
        o.x = o.px + Math.sin(th) * len; o.y = o.py + Math.cos(th) * len;
      } });
  };
  const spiral = dur => {
    b.spinOn = dur;
    const n = Math.floor(dur / (0.12 / rm));
    for (let i = 0; i < n; i++) later(b, i * 0.12 / rm, () => {
      sfx.tick();
      for (let k = 0; k < 2; k++) {
        const a = b.spAng + k * Math.PI;
        addHz({ kind: 'dart', x: b.x + Math.cos(a) * 60, y: FLOOR - 400 + Math.sin(a) * 60, vx: Math.cos(a) * 270 * rm, vy: Math.sin(a) * 270 * rm, r: 9, pink: (i % 11 === 5 && k === 0) });
      }
      b.spAng += 0.36;
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { cuckoos(3); b.next = 2.4 / rm; } else { gears(2, false); b.next = 2.2 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { alarms(2); cuckoos(2); b.next = 3.0 / rm; }
      else if (k === 2) { pendulum(); b.next = (1.0 + 4.8 / rm + 1.2); }
      else { gears(2, true); alarms(1); b.next = 2.6 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { spiral(3.0); b.next = 3.8 / rm; }
      else if (k === 2) { cuckoos(3); gears(1, true); b.next = 2.6 / rm; }
      else { spiral(2.2); later(b, 1.0, () => cuckoos(1, true)); b.next = 3.2 / rm; }
    }
  };
  b.upd = dt => {
    b.door = Math.max(0, b.door - dt); b.spinOn = Math.max(0, b.spinOn - dt);
    b.pend += dt * 2.4; b.arm += dt;
    b.handAng += dt * (b.spinOn > 0 ? 14 : 0.6);
    b.tickT += dt; if (b.tickT > 60 / 164 && b.alive) { b.tickT = 0; b.squash = 0.02; }
  };
  b.draw = t => drawClock(b, t);
  return b;
}
function drawClock(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  ell(X, FLOOR + 6, 150, 15, 'rgba(0,0,0,.35)', 0);
  if (b.flash > 0) ctx.filter = 'brightness(1.7)';
  ctx.translate(X + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  const s = 1 + b.squash + Math.sin(t * 3) * 0.01;
  ctx.scale(1 / s, s);
  // shoes
  for (const fx of [-70, 70]) { ell(fx + (fx > 0 ? 8 : -8), -10, 34, 14, '#5a2a14', 4); shine(fx, -15, 10, 3, 0.35, 0); }
  // arms (rubber hose, waving)
  const wave = Math.sin(b.arm * 4);
  hose(-95, -280, -160, -250 + wave * 20, -175, -180 + wave * 30, 10);
  glove(-178, -175 + wave * 30, 15, 0.4);
  hose(95, -280, 160, -250 - wave * 20, 180, -200 - wave * 30, 10);
  glove(182, -195 - wave * 30, 15, -0.4);
  const wood = ctx.createLinearGradient(-120, 0, 120, 0);
  wood.addColorStop(0, '#5e3016'); wood.addColorStop(0.5, '#8c4d22'); wood.addColorStop(1, '#5e3016');
  // base
  rrect(-122, -64, 244, 58, 10, wood, 5);
  // trunk
  rrect(-92, -310, 184, 252, 10, wood, 5);
  // pendulum window
  rrect(-58, -290, 116, 205, 50, 'rgba(255,240,200,.25)', 4);
  if (!b.pendOut) {
    const a = Math.sin(b.pend) * 0.35;
    ctx.save(); ctx.translate(0, -285); ctx.rotate(a);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 3; ctx.stroke();
    ell(0, 160, 22, 22, '#d9ad45', 4); shine(-6, 154, 6, 4);
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-40, -280); ctx.lineTo(-20, -280); ctx.lineTo(-48, -110); ctx.lineTo(-54, -150); ctx.fill(); ctx.restore();
  // hood
  rrect(-118, -492, 236, 190, 18, wood, 5);
  // pediment with cuckoo door
  shape(() => { ctx.moveTo(-122, -488); ctx.quadraticCurveTo(0, -620, 122, -488); ctx.closePath(); }, wood, 5);
  for (const fx of [-112, 0, 112]) ell(fx, fx ? -500 : -580, 9, 12, '#d9ad45', 3);
  const dOpen = b.door > 0 ? 1 : 0;
  rrect(-24, -548, 48, 46, [20, 20, 2, 2], '#2a1608', 4);
  if (dOpen) { ctx.save(); ctx.translate(-24, -548); ctx.scale(0.25, 1); rrect(-48, 0, 48, 46, [20, 20, 2, 2], '#8c4d22', 4); ctx.restore(); }
  else rrect(-24, -548, 48, 46, [20, 20, 2, 2], '#a8622e', 4);
  // face
  const faceCol = b.phase === 3 ? '#ffd2b8' : '#fbf1d9';
  ell(0, -400, 88, 88, '#d9ad45', 5);
  ell(0, -400, 74, 74, faceCol, 4);
  ctx.fillStyle = INK;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.save(); ctx.translate(Math.cos(a) * 64, -400 + Math.sin(a) * 64); ctx.rotate(a); ctx.fillRect(-5, -2, i % 3 ? 7 : 12, i % 3 ? 3 : 5); ctx.restore(); }
  if (b.phase >= 2) { ctx.strokeStyle = 'rgba(27,18,9,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, -470); ctx.lineTo(20, -440); ctx.lineTo(40, -425); ctx.lineTo(28, -400); ctx.stroke(); }
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 410)) / 300;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const ex of [-26, 26]) { ctx.beginPath(); ctx.moveTo(ex - 12, -432); ctx.lineTo(ex + 12, -408); ctx.moveTo(ex + 12, -432); ctx.lineTo(ex - 12, -408); ctx.stroke(); } }
  else { pieEye(-26, -420, 18, 25, lx, ly); pieEye(26, -420, 18, 25, lx, ly); }
  brow(-26, -452, 34, b.phase >= 2 ? 0.4 : 0.05, 6); brow(26, -452, 34, b.phase >= 2 ? -0.4 : -0.05, 6);
  // hands = moustache
  ctx.save(); ctx.translate(0, -388);
  for (const [ang, len] of [[Math.PI - 0.45 + b.handAng, 46], [0.45 - b.handAng * 1.3, 52]]) {
    ctx.save(); ctx.rotate(ang);
    shape(() => { ctx.moveTo(0, -4); ctx.lineTo(len - 10, -4); ctx.lineTo(len, 0); ctx.lineTo(len - 10, 4); ctx.lineTo(0, 4); ctx.closePath(); }, '#2b1d12', 2);
    ctx.restore();
  }
  ell(0, 0, 7, 7, '#d9ad45', 3);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath();
  if (b.phase >= 2) { ctx.moveTo(-16, -358); ctx.quadraticCurveTo(0, -370, 16, -358); } else { ctx.moveTo(-14, -364); ctx.quadraticCurveTo(0, -354, 14, -364); }
  ctx.stroke();
  ctx.restore();
}

// =================================================================
// ACT III — CAPTAIN KETTLEBELLY
// =================================================================
function bossKettle(rm) {
  const b = baseBoss({ type: 'kettle', name: 'Captain Kettlebelly', x: 1030, rm, lidPop: 0, cupN: 0, boil: 0, whistle: 0, rattle: 0 });
  const SPOUT = () => ({ x: b.x - 268, y: FLOOR - 300 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 170, r: 165 }];
  b.contact = () => [{ x: b.x + 10, y: FLOOR - 150, r: 140 }];
  const cups = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.5 / rm, () => {
      b.lidPop = 1; sfx.toot();
      const p = targetP(), tx = clamp(p.x + rnd(-90, 90), 60, 780), pink = (++b.cupN % 4 === 0);
      const sx = b.x, sy = FLOOR - 380, T = 1.05 / Math.sqrt(rm), gg = 1600;
      const ty = (p.plat ? p.plat.y : FLOOR) - 22;
      addHz({ kind: pink ? 'sugar' : 'cup', x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - 0.5 * gg * T * T) / T, g: gg, r: pink ? 20 : 22, pink, rot: 0,
        upd(o, dt) {
          o.rot += dt * 8;
          let land = o.y >= FLOOR - 22;
          if (!land && o.vy > 0) for (const pl of game.plats) if (Math.abs(o.x - pl.x) < pl.w / 2 && o.y >= pl.y - 22 && o.y - o.vy * dt < pl.y - 22) land = true;
          if (land) {
            o.dead = true;
            if (!o.pink) { sfx.shatter(); for (const s of [-1, 1]) addHz({ kind: 'shard', x: o.x, y: Math.min(o.y, FLOOR - 12), vx: s * 380, vy: 0, r: 12, life: 1.3 }); for (let k = 0; k < 5; k++) part({ type: 'shard', x: o.x, y: o.y, vx: rnd(-200, 200), vy: rnd(-400, -150), g: 1500, color: '#f6ecd8', size: 7, life: 0.6, rot: 0 }); }
            else puff(o.x, o.y, 4, '#ffd1e6');
          }
        } });
    });
  };
  const vents = n => {
    const p = targetP(), spots = [110, 290, 470, 650, 800];
    const near = spots.reduce((a, c) => Math.abs(c - p.x) < Math.abs(a - p.x) ? c : a);
    const chosen = [near, ...spots.filter(s => s !== near).sort(() => Math.random() - 0.5).slice(0, n - 1)];
    chosen.forEach((x, i) => later(b, i * 0.25, () => {
      addHz({ kind: 'vent', shape: 'rect', x: x - 42, y: FLOOR - 420, w: 84, h: 420, harmless: true, noMove: true, keep: true, on: false,
        upd(o, dt) { const at = 0.9 / rm; if (!o.on && o.t > at) { o.on = true; o.onAt = o.t; o.harmless = false; sfx.steam(); game.shake = 4; } if (o.on && o.t > at + 0.75) o.dead = true; } });
    }));
  };
  const boil = () => {
    b.boil = 1.6;
    for (let i = 0; i < 12; i++) later(b, i * 0.13 / rm, () => {
      const s = SPOUT();
      addHz({ kind: 'drop', x: s.x, y: s.y, vx: -rnd(120, 680), vy: -rnd(650, 1000), g: 1500, r: 14, pink: i === 7,
        upd(o) { if (o.y > FLOOR - 10) { o.dead = true; puff(o.x, FLOOR, 2, '#c08a52', 10); } } });
      if (i % 3 === 0) sfx.steam();
    });
  };
  const whistle = n => {
    b.whistle = n * 1.0 / rm + 0.6;
    for (let i = 0; i < n; i++) later(b, i * 1.0 / rm, () => {
      const kind = pick(['low', 'high', 'plat']);
      b.rattle = 0.5; sfx.whistle();
      later(b, 0.5 / rm, () => {
        const y = kind === 'low' ? FLOOR - 64 : kind === 'high' ? FLOOR - 330 : 250;
        const h = kind === 'low' ? 64 : kind === 'high' ? 274 : 140;
        addHz({ kind: 'steamblast', shape: 'rect', x: 780, y, w: 170, h, vx: -820 * rm, vy: 0 });
      });
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { cups(3); b.next = 2.4 / rm; } else { vents(2); b.next = 2.2 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { boil(); b.next = 2.6 / rm; }
      else if (k === 2) { cups(3); vents(2); b.next = 2.8 / rm; }
      else { boil(); later(b, 1.2, () => cups(1)); b.next = 2.8 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { whistle(3); b.next = 3.6 / rm; }
      else if (k === 2) { vents(3); cups(2); b.next = 2.8 / rm; }
      else { whistle(2); later(b, 0.6, boil); b.next = 3.4 / rm; }
    }
  };
  b.upd = dt => {
    b.lidPop = Math.max(0, b.lidPop - dt * 3); b.boil = Math.max(0, b.boil - dt); b.whistle = Math.max(0, b.whistle - dt); b.rattle = Math.max(0, b.rattle - dt);
    if ((b.phase >= 2 || b.boil > 0) && Math.random() < 0.25) part({ type: 'puff', x: b.x + rnd(-40, 40), y: FLOOR - 400, vx: rnd(-40, 40), vy: rnd(-160, -80), color: '#fffdf6', size: rnd(10, 22), life: 0.8 });
    if (b.whistle > 0 && Math.random() < 0.5) { const s = SPOUT(); part({ type: 'puff', x: s.x, y: s.y, vx: rnd(-260, -120), vy: rnd(-120, -40), color: '#fffdf6', size: rnd(10, 18), life: 0.5 }); }
  };
  b.draw = t => drawKettle(b, t);
  return b;
}
function drawKettle(b, t) {
  const X = b.x, p = game ? lookP() : { x: 300, y: FLOOR };
  ctx.save();
  ell(X, FLOOR + 6, 180, 16, 'rgba(0,0,0,.35)', 0);
  if (b.flash > 0) ctx.filter = 'brightness(1.6)';
  const rattle = (b.rattle > 0 || b.boil > 0 || b.phase === 3) && b.alive ? Math.sin(t * 70) * (b.phase === 3 ? 3 : 2) : 0;
  ctx.translate(X + rattle + (b.alive ? 0 : Math.sin(t * 60) * 4), FLOOR);
  const s = 1 + Math.sin(t * 4) * 0.015 + b.squash;
  ctx.scale(1 / s, s);
  // handle
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(100, -290); ctx.quadraticCurveTo(250, -280, 170, -90); ctx.stroke();
  ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 20; ctx.stroke();
  // spout
  const cg = ctx.createRadialGradient(-60, -250, 20, 0, -170, 220);
  cg.addColorStop(0, '#f4a066'); cg.addColorStop(0.6, '#c4622d'); cg.addColorStop(1, '#7a3414');
  shape(() => { ctx.moveTo(-140, -90); ctx.quadraticCurveTo(-220, -110, -255, -290); ctx.lineTo(-285, -305); ctx.lineTo(-262, -320); ctx.quadraticCurveTo(-200, -230, -150, -215); ctx.closePath(); }, cg, 5);
  // body
  ell(0, -170, 186, 156, cg, 5);
  rrect(-140, -34, 280, 32, 12, '#7a3414', 5);
  shine(-90, -250, 40, 18, 0.35, -0.6);
  if (b.phase >= 2) { ctx.save(); ctx.globalAlpha = 0.18 + Math.sin(t * 8) * 0.06; ell(0, -170, 186, 156, '#ff3b1a', 0); ctx.restore(); }
  // lid + captain hat
  const lid = -b.lidPop * 40;
  ctx.save(); ctx.translate(0, lid);
  ell(0, -318, 92, 22, '#b25426', 5);
  ell(0, -322, 100, 14, INK, 0);
  rrect(-74, -392, 148, 62, [30, 30, 6, 6], '#1f2d4a', 5);
  ell(0, -392, 76, 18, '#fbf7ee', 5);
  rrect(-74, -346, 148, 14, 4, '#141c2e', 3);
  ctx.save(); ctx.translate(0, -362);
  ctx.strokeStyle = '#e0b13a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 4, 10, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
  ell(-40, -322, 60, 10, '#141c2e', 4, -0.05);
  ctx.restore();
  // face
  const lx = (p.x - X) / 500, ly = (p.y - 60 - (FLOOR - 210)) / 300;
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-70, 10]) { ctx.beginPath(); ctx.moveTo(ex - 16, -222); ctx.lineTo(ex + 16, -190); ctx.moveTo(ex + 16, -222); ctx.lineTo(ex - 16, -190); ctx.stroke(); } }
  else { pieEye(-70, -205, 26, 34, lx, ly); pieEye(10, -205, 26, 34, lx, ly); }
  const ang = b.phase >= 2 ? 0.35 : 0.12;
  brow(-70, -246, 54, ang, 10); brow(10, -246, 54, -ang, 10);
  ell(-30, -168, 18, 16, '#e0503a', 4); shine(-36, -174, 5, 3);
  // mouth
  const mo = 12 + (b.whistle > 0 ? 26 : b.lidPop * 20);
  ell(-30, -120, 30, mo, '#5b0f12', 4);
  // big white moustache
  shape(() => {
    ctx.moveTo(-30, -150);
    ctx.quadraticCurveTo(-60, -170, -100, -150); ctx.quadraticCurveTo(-120, -140, -112, -160);
    ctx.quadraticCurveTo(-90, -125, -30, -136);
    ctx.quadraticCurveTo(30, -125, 52, -160); ctx.quadraticCurveTo(60, -140, 40, -150);
    ctx.quadraticCurveTo(0, -170, -30, -150);
  }, '#fbf7ee', 4);
  ctx.restore();
}

const BOSSES = {
  gramophone: { make: bossGramophone, act: 'Act I', venue: 'The Velvet Lantern', par: 110, quote: "He's been playing the same record since '29.", music: 'gramophone', color: '#a31d27' },
  clock: { make: bossClock, act: 'Act II', venue: 'The Clocktower Loft', par: 130, quote: 'Never late. Never early. Never nice.', music: 'clock', color: '#3d4a5e' },
  kettle: { make: bossKettle, act: 'Act III', venue: 'The Galley Table', par: 150, quote: 'All hands to the boil!', music: 'kettle', color: '#2f6e6b' }
};

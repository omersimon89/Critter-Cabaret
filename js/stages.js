// ===== Critter Cabaret — new kinds of stages: Rehearsal (tutorial), Daily Show, running stages, flying stages and the PvP Arena =====
'use strict';
function stageBoss(type, name, extra) {
  return baseBoss(Object.assign({ type, name, x: W / 2, y: 200, phases: [-1, -1], hurt: () => [], contact: () => [], attack() { this.next = 99; } }, extra));
}
function drawBanner(text, sub) {
  rrect(W / 2 - 360, 14, 720, sub ? 74 : 54, 12, PAPER, 4);
  outlinedText(text, W / 2, 40, 22, INK, 'center', FONT_D, 0.01, 690);
  if (sub) { ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(sub, W / 2, 70); }
}
function drawPinkStar(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 3); ctx.globalAlpha = 0.35; ell(0, 0, o.r * 1.5, o.r * 1.5, PINK, 0); ctx.globalAlpha = 1; star4(0, 0, o.r, PINK); ctx.restore(); }
function drawTargetHz(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; rrect(-6, 0, 12, FLOOR - o.y, 3, '#7a4a26', 3); for (const [r, c] of [[44, '#c8323a'], [32, '#fbf7ee'], [20, '#c8323a'], [8, '#fbf7ee']]) ell(0, 0, r, r, c, 3); ctx.restore(); }
Object.assign(DRW, { pstar: drawPinkStar, target: drawTargetHz });

// =================================================================
// REHEARSAL — a short tutorial (it starts by itself the very first time you play)
// =================================================================
function mkTut() {
  const b = stageBoss('tut', 'Rehearsal', { step: -1, holdT: 0, sx: 0, doneT: 0 });
  const STEPS = [
    { txt: () => 'Walk left and right with ' + (lastDevice === 'pad' ? 'the left stick' : lastDevice === 'touch' ? 'the joystick' : 'the arrow keys'), done: p => Math.abs(p.x - b.sx) > 220 },
    { txt: () => 'Jump with ' + btn('jump') + '. Hold it longer to jump higher!', done: p => p.y < FLOOR - 140 },
    { txt: () => 'Hold ' + btn('shoot') + ' to attack. Knock down the target!', setup: () => addHz({ kind: 'target', x: 900, y: FLOOR - 64, r: 44, shootHp: 30, noDamage: true, noMove: true, keep: true, onKill(o) { b.flag = true; burst(o.x, o.y, 14, '#c8323a', 400); sfx.boom(); } }), done: () => b.flag },
    { txt: () => 'Dash with ' + btn('dash') + '. You can dash in the air too!', done: p => p.dashT > 0 },
    { txt: () => 'Hold DOWN to duck under low attacks', done: (p, dt) => { b.holdT = p.duck ? b.holdT + dt : 0; return b.holdT > 0.4; } },
    { txt: () => 'PARRY: jump, then press ' + btn('jump') + ' AGAIN while touching the pink star', setup: () => { b.starT = 0; }, done: () => game.parries >= 1, tick: (p, dt) => { b.starT -= dt; if (b.starT <= 0 && !game.hz.some(o => o.kind === 'pstar')) { b.starT = 1; addHz({ kind: 'pstar', x: clamp(p.x + 180, 100, W - 100), y: FLOOR - 170, vx: 0, vy: 0, r: 22, pink: true, noDamage: true, noMove: true, life: 6 }); } } },
    { txt: () => 'Parries and hits fill your cards. Press ' + btn('ex') + ' for an EX move!', setup: () => { game.players[0].meter = Math.max(game.players[0].meter, 1.2); }, done: p => p.exT > 0 },
    { txt: () => 'Five full cards = your SUPER! Press ' + btn('ex') + ' now!', setup: () => { game.players[0].meter = 5; }, done: p => p.superT > 0 },
    { txt: () => 'Bravo! You are ready for the show. Break a leg!', done: (p, dt) => { b.doneT += dt; return b.doneT > 2; } }
  ];
  b.upd = dt => {
    const g = game; if (!g || g.state !== 'fight') return;
    const p = g.players[0];
    if (b.step < 0) { b.step = 0; b.sx = p.x; }
    const s = STEPS[b.step];
    if (s.tick) s.tick(p, dt);
    if (s.done(p, dt)) {
      b.step++; sfx.ok(); burst(p.x, p.y - 80, 10, '#ffe066', 300);
      if (b.step >= STEPS.length) { save.tutDone = true; persist(); knockout(); return; }
      b.sx = p.x; const n = STEPS[b.step]; if (n.setup) n.setup();
    }
  };
  b.draw = t => { if (b.step >= 0 && b.step < STEPS.length) drawBanner(`Step ${b.step + 1} of ${STEPS.length}:  ` + STEPS[b.step].txt(), 'Nothing can hurt you in rehearsal. Take your time!'); };
  return b;
}

// =================================================================
// DAILY SHOW — one boss with a twist, new every day, a Golden Chest once per day
// =================================================================
const DAILY_MODS = [
  { id: 'glass', name: 'Glass Cannon', desc: 'You have only 1 HP, but you hit twice as hard' },
  { id: 'clock', name: 'Beat the Clock', desc: 'Win within 160 seconds' },
  { id: 'turbo', name: 'Turbo Boss', desc: 'The boss attacks 35% faster' }
];
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dailyInfo() {
  const key = dayKey(); let h = 7; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const R = mulberry(h);
  const pool = ACT_ORDER.filter(k => isUnlocked(k) && !BOSSES[k].noDaily);
  return { key, boss: pool[Math.floor(R() * pool.length)] || 'gramophone', mod: DAILY_MODS[Math.floor(R() * DAILY_MODS.length)] };
}
function dailyDone() { return save.dailyDone === dayKey(); }
function timeToMidnight() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.floor((m - n) / 1000); return `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m`; }
function startDaily() { const d = dailyInfo(); S.lastNode = 'tent'; startFight(d.boss, 1, { rm: d.mod.id === 'turbo' ? 1.35 : 1, daily: d }); }

// =================================================================
// RUNNING STAGES — side-scrolling courses with pits, little enemies, coins and a mini-boss at the end
// =================================================================
const RUN_STAGES = [
  { id: 'run1', name: 'Meadow Dash', desc: 'A sunny run through the fields. Mini-boss: Gearsy the toy robot.', len: 6400, seed: 11, theme: 'meadow' },
  { id: 'run2', name: 'Rooftop Run', desc: 'Leap across the town rooftops at dusk. Harder!', len: 7400, seed: 23, theme: 'roof' }
];
// a pit in a running stage, or no floor at all (the scale fight hangs over a chasm)
function inGap(g, x) { return !!g && (!!g.noFloor || (!!g.scroll && g.scroll.gaps.some(([a, b]) => x > a && x < b))); }
function drawWalker(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.vx > 0 ? -1 : 1, 1); if (o.flash > 0) ctx.filter = 'brightness(2)'; const w = Math.sin(o.t * 12); for (const s of [-1, 1]) hose(s * 10, 6, s * 14, 14, s * 12 + w * 4 * s, 20, 5); ell(0, -6, 26, 18, '#c8323a', 4); for (const x of [-10, 4]) ell(x, -14, 5, 5, '#1b1209', 0); ell(-22, -2, 10, 10, '#1b1209', 3); pieEye(-24, -4, 4, 5, -1, 0, { lw: 1.5 }); ctx.restore(); }
function drawTurret(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; rrect(-24, -10, 48, 30, 6, '#6f6a62', 4); const a = o.aim || Math.PI; ctx.save(); ctx.translate(0, -12); ctx.rotate(a); rrect(0, -9, 36, 18, 6, '#3a3631', 4); ctx.restore(); ell(0, -12, 16, 16, '#9aa3ad', 4); pieEye(-4, -14, 4, 5, Math.cos(a), Math.sin(a), { lw: 1.5 }); ctx.restore(); }
function drawCoinHz(o, t) { ctx.save(); ctx.globalAlpha = 0.25; ell(o.x, o.y + 4, 12, 4, INK, 0); ctx.restore(); drawCoin(o.x, o.y - 6 + Math.sin(t * 4 + o.x) * 4, 14, t + o.x); }
Object.assign(DRW, { walker: drawWalker, turret: drawTurret, coinpick: drawCoinHz });
function setupRun(g, spec) {
  const R = mulberry(spec.seed), hard = spec.theme === 'roof';
  const S_ = g.scroll = { len: spec.len, camX: 0, gaps: [], arenaX: spec.len - W, locked: false, spec };
  g.plats = []; g.coinsGot = 0;
  let x = 1000;
  while (x < spec.len - W - 500) {
    const gw = rnd(140, hard ? 240 : 200) | 0;
    S_.gaps.push([x, x + gw]);
    if (R() < 0.5) g.plats.push({ x: x + gw / 2, baseY: FLOOR - rnd(150, 210), y: 0, prevY: 0, w: 150, ph: R() * 6, dx: 0, amp: hard ? 18 : 0 });
    // coins over the gap in an arc
    for (let k = 0; k < 5; k++) addHz({ kind: 'coinpick', coin: true, noDamage: true, noMove: true, keep: true, x: x - 40 + k * (gw + 80) / 4, y: FLOOR - 120 - Math.sin(k / 4 * Math.PI) * 120, r: 16 });
    // enemies on the next stretch of ground
    const ex = x + gw + rnd(160, 320);
    const kind = R();
    if (kind < 0.45) addHz({ kind: 'walker', x: ex, y: FLOOR - 20, vx: 0, vy: 0, r: 24, shootHp: 8, keep: true, home: ex, upd(o, dt) { if (!o.awake) { if (o.x < game.scroll.camX + W + 80) o.awake = true; else return; } o.vx = (o.vx || -110) ; if (Math.abs(o.x - o.home) > 160) { o.vx = -Math.sign(o.x - o.home) * 110; } if (inGap(game, o.x)) o.vx = -o.vx; if (o.x < game.scroll.camX - 300) o.dead = true; } });
    else if (kind < 0.7) addHz({ kind: 'frog', drw: drawFrog, x: ex, y: FLOOR - 4, vx: 0, vy: 0, g: 1700, r: 24, shootHp: 10, keep: true, grounded: true, upd(o) { if (!o.awake) { if (o.x < game.scroll.camX + W) o.awake = true; else { o.vy = 0; o.y = FLOOR - 4; return; } } o.grounded = false; if (o.y > FLOOR - 4) { o.y = FLOOR - 4; o.grounded = true; o.vy = -rnd(520, 680); o.vx = Math.sign(targetP().x - o.x || -1) * 170; } if (o.x < game.scroll.camX - 300) o.dead = true; } });
    else if (kind < 0.88) addHz({ kind: 'bee', drw: drawBee, noMove: true, x: ex, y: FLOOR - 220, bx: ex, by: FLOOR - 220, r: 18, shootHp: 6, keep: true, vx: -1, upd(o, dt) { if (!o.awake) { if (o.bx < game.scroll.camX + W + 60) o.awake = true; else return; } o.bx -= 150 * dt; o.x = o.bx; o.y = o.by + Math.sin(o.t * 3) * 70; if (o.x < game.scroll.camX - 300) o.dead = true; } });
    else addHz({ kind: 'turret', x: ex, y: FLOOR - 22, noMove: true, r: 26, shootHp: 14, keep: true, cd: 1.5, upd(o, dt) { if (o.x > game.scroll.camX + W + 40 || o.x < game.scroll.camX - 200) { if (o.x < game.scroll.camX - 300) o.dead = true; return; } const p = targetP(); o.aim = Math.atan2(p.y - 60 - o.y, p.x - o.x); o.cd -= dt; if (o.cd <= 0) { o.cd = hard ? 1.6 : 2.2; sfx.toot(); addHz({ kind: 'pollen', x: o.x + Math.cos(o.aim) * 40, y: o.y - 12 + Math.sin(o.aim) * 40, vx: Math.cos(o.aim) * 330, vy: Math.sin(o.aim) * 330, r: 11, pink: Math.random() < 0.25 }); } } });
    x += gw + rnd(hard ? 520 : 600, hard ? 760 : 900);
  }
  // a row of coins on the final stretch
  for (let k = 0; k < 8; k++) addHz({ kind: 'coinpick', coin: true, noDamage: true, noMove: true, keep: true, x: spec.len - W - 420 + k * 50, y: FLOOR - 60, r: 16 });
}
function mkRun(spec) {
  return () => {
    const b = stageBoss(spec.id, spec.name, { mini: null });
    b.hurt = () => b.mini ? [{ x: b.mini.x, y: b.mini.y - 70, r: 62 }] : [];
    b.contact = () => b.mini ? [{ x: b.mini.x, y: b.mini.y - 55, r: 52 }] : [];
    b.upd = dt => {
      const g = game; if (!g || !g.scroll) return;
      const sc = g.scroll, lead = alivePlayers()[0] || g.players[0];
      if (!sc.locked) {
        sc.camX = lerp(sc.camX, clamp(lead.x - 420, 0, sc.arenaX), Math.min(1, dt * 6));
        if (lead.x > sc.arenaX + 260 && g.state === 'fight') { sc.locked = true; sfx.announce(); toast('MINI-BOSS!'); b.mini = { x: sc.arenaX + W - 220, y: FLOOR, vx: 0, vy: 0, hopT: 1.2, shotT: 2, onGround: true, face: -1 }; Music.play('drum'); }
      } else sc.camX = lerp(sc.camX, sc.arenaX, Math.min(1, dt * 4));
      const m = b.mini;
      if (m && b.alive && g.state === 'fight') {
        const p = targetP(), rage = b.hp < b.maxHp * 0.5 ? 1.35 : 1;
        m.face = Math.sign(p.x - m.x) || -1;
        m.hopT -= dt * rage; m.shotT -= dt * rage;
        if (m.onGround && m.hopT <= 0) { m.hopT = 1.5; m.vy = -900; m.vx = m.face * rnd(220, 360); m.onGround = false; sfx.jump(); }
        if (!m.onGround) { m.vy += 2200 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.x = clamp(m.x, sc.arenaX + 80, sc.arenaX + W - 80); if (m.y >= FLOOR) { m.y = FLOOR; m.onGround = true; m.vx = 0; g.shake = 8; sfx.thud(); for (const d of [-1, 1]) addHz({ kind: 'drumwave', drw: drawDrumwave, shape: 'rect', x: m.x - 30, y: FLOOR - 50, w: 60, h: 50, vx: d * 420, vy: 0, life: 2 }); } }
        if (m.shotT <= 0) { m.shotT = 2; const a0 = Math.atan2(p.y - 60 - (m.y - 90), p.x - m.x); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.25; addHz({ kind: 'pollen', x: m.x + Math.cos(a) * 50, y: m.y - 90, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, r: 11, pink: i === 0 && Math.random() < 0.3 }); } sfx.toot(); }
      }
    };
    b.draw = t => {
      const g = game; if (!g || !g.scroll) return;
      if (b.mini) drawGearsy(b.mini, b, t);
      // a finish arch at the arena
      const ax = g.scroll.arenaX + 120;
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ax, FLOOR); ctx.lineTo(ax, FLOOR - 260); ctx.stroke(); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 6; ctx.stroke();
      shape(() => { ctx.moveTo(ax, FLOOR - 260); ctx.lineTo(ax + 70, FLOOR - 240 + Math.sin(t * 5) * 6); ctx.lineTo(ax, FLOOR - 220); ctx.closePath(); }, '#ffe066', 3);
    };
    return b;
  };
}
function drawGearsy(m, b, t) {
  ctx.save(); ctx.translate(m.x, m.y); ctx.scale(m.face > 0 ? -1 : 1, 1);
  if (b.flash > 0) ctx.filter = 'brightness(1.7)';
  ell(0, 4, 70, 10, 'rgba(0,0,0,.3)', 0);
  for (const lx of [-24, 24]) { rrect(lx - 10, -40, 20, 40, 4, '#9aa3ad', 4); ell(lx, -2, 18, 8, '#3a3631', 3); }
  rrect(-60, -150, 120, 112, 14, '#d9ad45', 5);
  for (const [x, y] of [[-46, -136], [46, -136], [-46, -52], [46, -52]]) ell(x, y, 4, 4, '#8a6418', 0);
  rrect(-40, -132, 80, 50, 8, '#fbf7ee', 4);
  pieEye(-18, -108, 11, 14, -1, 0); pieEye(18, -108, 11, 14, -1, 0);
  rrect(-26, -76, 52, 14, 4, '#5b0f12', 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -180); ctx.stroke(); ell(0, -186, 9, 9, '#c8323a', 3);
  // wind-up key on the back
  ctx.save(); ctx.translate(64, -96); ctx.rotate(t * 4); rrect(-4, -4, 26, 8, 3, '#9aa3ad', 3); ell(28, 0, 10, 14, null, 4); ctx.restore();
  ctx.restore();
}
function drawRunBg(g, t) {
  const sc = g.scroll, roof = sc.spec.theme === 'roof';
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR);
  if (roof) { sky.addColorStop(0, '#3b2a5a'); sky.addColorStop(1, '#e8925a'); } else { sky.addColorStop(0, '#8fd0e8'); sky.addColorStop(1, '#e9f4e0'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, FLOOR + 10);
  if (!roof) { ell(1040, 120, 60, 60, '#fff1a8', 4); }
  else { ell(1040, 140, 50, 50, '#ffd29a', 0); }
  // far layer
  for (let i = -1; i < 8; i++) {
    const px = i * 260 - (sc.camX * 0.15) % 260;
    if (roof) { ctx.fillStyle = '#4a3a6a'; ctx.fillRect(px, FLOOR - 300 - (i * 47 % 120), 200, 400); ctx.fillStyle = '#ffe9a8'; for (let k = 0; k < 6; k++) if ((i + k) % 3) ctx.fillRect(px + 30 + (k % 3) * 50, FLOOR - 270 - (i * 47 % 120) + Math.floor(k / 3) * 60, 22, 26); }
    else { ctx.fillStyle = '#b6d97a'; ctx.beginPath(); ctx.ellipse(px + 130, FLOOR - 40, 200, 140, 0, Math.PI, TAU); ctx.fill(); }
  }
  // near layer
  for (let i = -1; i < 10; i++) {
    const px = i * 180 - (sc.camX * 0.4) % 180;
    if (roof) { ctx.fillStyle = '#2a2040'; ctx.beginPath(); ctx.moveTo(px, FLOOR - 120); ctx.lineTo(px + 90, FLOOR - 180); ctx.lineTo(px + 180, FLOOR - 120); ctx.lineTo(px + 180, FLOOR); ctx.lineTo(px, FLOOR); ctx.fill(); }
    else { const tx = px + 90; rrect(tx - 6, FLOOR - 90, 12, 90, 3, '#7a4a26', 3); ell(tx, FLOOR - 110, 46, 40, '#6aa14d', 4); }
  }
}
function drawRunGround(g, t) {
  const sc = g.scroll, roof = sc.spec.theme === 'roof';
  const x0 = sc.camX - 20, x1 = sc.camX + W + 20;
  ctx.fillStyle = roof ? '#7a3a2a' : '#7a5a3a'; ctx.fillRect(x0, FLOOR, x1 - x0, H - FLOOR);
  if (roof) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; for (let x = Math.floor(x0 / 40) * 40; x < x1; x += 40) for (let y = FLOOR + 14; y < H; y += 20) { ctx.beginPath(); ctx.arc(x + ((y / 20) % 2) * 20, y, 18, 0, Math.PI); ctx.stroke(); } }
  else { ctx.fillStyle = '#7fbf5a'; ctx.fillRect(x0, FLOOR, x1 - x0, 16); }
  for (const [a, b] of sc.gaps) {
    if (b < x0 || a > x1) continue;
    const gr = ctx.createLinearGradient(0, FLOOR, 0, H); gr.addColorStop(0, '#1b1209'); gr.addColorStop(1, '#000');
    ctx.fillStyle = gr; ctx.fillRect(a, FLOOR - 2, b - a, H - FLOOR + 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a, FLOOR); ctx.lineTo(a, H); ctx.moveTo(b, FLOOR); ctx.lineTo(b, H); ctx.stroke();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath();
  let cx = x0; const gaps = sc.gaps.filter(([a, b]) => b > x0 && a < x1).sort((p, q) => p[0] - q[0]);
  for (const [a, b] of gaps) { ctx.moveTo(cx, FLOOR); ctx.lineTo(Math.max(cx, a), FLOOR); cx = b; }
  ctx.moveTo(cx, FLOOR); ctx.lineTo(x1, FLOOR); ctx.stroke();
}

// =================================================================
// FLYING STAGES — the stars hop into little biplanes; waves of enemies, then a boss in the sky
// =================================================================
const FLY_STAGES = [
  { id: 'fly1', name: 'Cloud Cruise', desc: 'Fly through the clouds. Boss: the Wind-Up Zeppelin.', seed: 5, sunset: false },
  { id: 'fly2', name: 'Sunset Sortie', desc: 'A tougher flight at sunset with more enemies.', seed: 9, sunset: true }
];
function drawToyBird(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; const f = Math.sin(o.t * 16) * 0.6; ctx.save(); ctx.rotate(-0.3 + f * 0.5); ell(4, -10, 18, 7, '#3e7cc9', 3); ctx.restore(); ell(0, 0, 20, 13, '#3e7cc9', 3.5); ell(-16, -6, 10, 9, '#3e7cc9', 3.5); shape(() => { ctx.moveTo(-24, -6); ctx.lineTo(-34, -3); ctx.lineTo(-24, 0); ctx.closePath(); }, '#f1c94a', 2); pieEye(-17, -8, 4, 5, -1, 0, { lw: 1.5 }); ctx.restore(); }
function drawMiniBlimp(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; ell(0, 0, 50, 26, '#c8323a', 4); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-40, -4, 80, 8); rrect(-14, 22, 28, 14, 3, '#7a4a26', 3); shape(() => { ctx.moveTo(44, -4); ctx.lineTo(62, -20); ctx.lineTo(62, 12); ctx.closePath(); }, '#c8323a', 3); pieEye(-28, -8, 5, 6, -1, 0.3, { lw: 1.5 }); ctx.restore(); }
function drawToyPlane(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(-1, 1); if (o.flash > 0) ctx.filter = 'brightness(2)'; ell(0, 0, 26, 10, '#9c7bb5', 3); rrect(-8, -20, 12, 40, 3, '#9c7bb5', 3); ctx.save(); ctx.translate(26, 0); ctx.scale(1, Math.abs(Math.sin(o.t * 40))); rrect(-2, -14, 4, 28, 2, INK, 0); ctx.restore(); ctx.restore(); }
function drawBombHz(o) { ctx.save(); ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r, '#2a2626', 3.5); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.quadraticCurveTo(6, -o.r - 8, 2, -o.r - 14); ctx.stroke(); star4(2, -o.r - 16, 6, '#ffe066'); ctx.restore(); }
Object.assign(DRW, { toybird: drawToyBird, miniblimp: drawMiniBlimp, toyplane: drawToyPlane, bomb2: drawBombHz });
function mkFly(spec) {
  return () => {
    const b = stageBoss(spec.id, spec.name, { waveT: 2, waveN: 0, zep: null, bobT: 0 });
    const hard = spec.sunset, waves = hard ? 9 : 7;
    b.hurt = () => b.zep ? [{ x: b.zep.x, y: b.zep.y, r: 120 }, { x: b.zep.x + 150, y: b.zep.y - 10, r: 70 }] : [];
    b.contact = () => b.zep ? [{ x: b.zep.x, y: b.zep.y, r: 110 }] : [];
    const wave = () => {
      const n = b.waveN++ % 4, p = targetP();
      if (n === 0) for (let i = 0; i < 5; i++) addHz({ kind: 'toybird', x: W + 40 + Math.abs(i - 2) * 50, y: 200 + i * 60, vx: -(hard ? 320 : 260), vy: 0, r: 20, shootHp: 4 });
      else if (n === 1) for (let i = 0; i < 2; i++) addHz({ kind: 'miniblimp', x: W + 80 + i * 200, y: 160 + i * 220, vx: -110, vy: 0, r: 40, shootHp: 18, cd: 1, upd(o, dt) { o.cd -= dt; if (o.cd <= 0 && o.x < W - 40) { o.cd = hard ? 1.4 : 1.9; const q = targetP(), a = Math.atan2(q.y - 40 - o.y, q.x - o.x); addHz({ kind: 'pollen', x: o.x, y: o.y + 20, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 10 }); sfx.toot(); } } });
      else if (n === 2) for (let i = 0; i < (hard ? 6 : 4); i++) addHz({ kind: 'toyplane', x: W + 40 + i * 90, y: rnd(120, FLOOR - 80), vx: -380, vy: 0, r: 20, shootHp: 5, upd(o, dt) { const q = targetP(); o.vy += clamp((q.y - 40) - o.y, -1, 1) * 260 * dt; o.vy *= 0.97; } });
      else { for (let i = 0; i < 3; i++) addHz({ kind: 'pstar', x: W + 40 + i * 140, y: rnd(150, 500), vx: -200, vy: 0, r: 22, pink: true, noDamage: true }); for (let i = 0; i < 3; i++) addHz({ kind: 'toybird', x: W + 60 + i * 120, y: 120 + i * 140, vx: -300, vy: 0, r: 20, shootHp: 4 }); }
    };
    b.attack = function () { this.next = 99; };
    b.upd = dt => {
      const g = game; if (!g || g.state !== 'fight' || !b.alive) return;
      if (!b.zep) {
        b.waveT -= dt;
        if (b.waveT <= 0) { if (b.waveN < waves) { wave(); b.waveT = hard ? 3.6 : 4.2; } else if (!g.hz.some(o => o.shootHp > 0)) { b.zep = { x: W + 260, y: 300, phase: 1, cd: 2, ang: 0 }; sfx.announce(); toast('BOSS: THE WIND-UP ZEPPELIN!'); } }
        return;
      }
      const z = b.zep;
      z.x = lerp(z.x, W - 260, dt * 1.2); b.bobT += dt; z.y = 300 + Math.sin(b.bobT * 0.9) * 150;
      const frac = b.hp / b.maxHp, rage = frac < 0.33 ? 1.5 : frac < 0.66 ? 1.2 : 1;
      z.cd -= dt * rage;
      if (z.cd <= 0) {
        z.cd = 2.2; const p = targetP(), k = Math.floor(Math.random() * (frac < 0.66 ? 3 : 2));
        if (k === 0) { const a0 = Math.atan2(p.y - 40 - z.y, p.x - (z.x - 120)); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.16; addHz({ kind: 'pollen', x: z.x - 120, y: z.y + 30, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, r: 11, pink: i === 0 }); } sfx.toot(); }
        else if (k === 1) for (let i = 0; i < 3; i++) addHz({ kind: 'toyplane', x: z.x - 60, y: z.y + 60, vx: -300 - i * 40, vy: (i - 1) * 120, r: 20, shootHp: 5, upd(o, dt) { const q = targetP(); o.vy += clamp((q.y - 40) - o.y, -1, 1) * 260 * dt; o.vy *= 0.97; } });
        else for (let i = 0; i < 2; i++) addHz({ kind: 'bomb2', x: z.x - 40 - i * 60, y: z.y + 70, vx: -200 - i * 80, vy: -150, g: 600, r: 18, upd(o) { if (o.t > 1.2) { o.dead = true; sfx.boom(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; addHz({ kind: 'pollen', x: o.x, y: o.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 9 }); } } } });
      }
    };
    b.draw = t => { if (b.zep) drawZeppelin(b.zep, b, t); };
    return b;
  };
}
function drawZeppelin(z, b, t) {
  ctx.save(); ctx.translate(z.x, z.y);
  if (b.flash > 0) ctx.filter = 'brightness(1.6)';
  shape(() => { ctx.moveTo(150, -10); ctx.lineTo(230, -70); ctx.lineTo(230, 50); ctx.closePath(); }, '#2f5e9e', 5);
  ell(0, 0, 170, 90, '#9aa3ad', 6);
  ctx.strokeStyle = 'rgba(27,18,9,.35)'; ctx.lineWidth = 3; for (const yy of [-50, 0, 50]) { ctx.beginPath(); ctx.ellipse(0, yy * 0.2, 165, 90 - Math.abs(yy) * 0.6, 0, -1.2, 1.2); ctx.stroke(); }
  rrect(-60, 80, 120, 40, 8, '#7a4a26', 4);
  for (const wx of [-36, 0, 36]) ell(wx, 100, 9, 9, '#ffe9a8', 3);
  // face at the nose
  pieEye(-120, -20, 18, 24, -1, 0.3); pieEye(-80, -20, 16, 22, -1, 0.3);
  brow(-120, -50, 30, b.hp < b.maxHp * 0.66 ? 0.4 : 0.1, 6); brow(-80, -48, 28, b.hp < b.maxHp * 0.66 ? -0.4 : -0.1, 6);
  shape(() => { ctx.moveTo(-140, 24); ctx.quadraticCurveTo(-100, 40, -60, 24); }, null, 5);
  // wind-up key on top
  ctx.save(); ctx.translate(20, -96); ctx.rotate(Math.sin(t * 3) * 0.6); rrect(-4, -30, 8, 30, 3, '#d9ad45', 3); ell(0, -40, 22, 14, null, 5); ctx.strokeStyle = '#d9ad45'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  // propeller
  ctx.save(); ctx.translate(232, -10); ctx.scale(1, Math.abs(Math.sin(t * 30)) + 0.1); rrect(-4, -50, 8, 100, 3, INK, 0); ctx.restore();
  ctx.restore();
}
function drawFlyBg(g, t) {
  const sunset = BOSSES[g.type].sunset;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (sunset) { sky.addColorStop(0, '#3b2a5a'); sky.addColorStop(0.6, '#e8925a'); sky.addColorStop(1, '#f2c27a'); } else { sky.addColorStop(0, '#6fb8e0'); sky.addColorStop(1, '#d8eef0'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ell(sunset ? 900 : 1100, sunset ? 560 : 110, 70, 70, sunset ? '#ffb347' : '#fff1a8', sunset ? 0 : 4);
  for (const [sp, y, s, a] of [[40, 560, 1.4, 0.5], [90, 300, 0.9, 0.7], [180, 120, 1.2, 0.9]]) {
    for (let i = 0; i < 6; i++) { const x = ((i * 300 - t * sp) % (W + 400) + W + 400) % (W + 400) - 200; ctx.save(); ctx.globalAlpha = a; ell(x, y + (i % 2) * 40, 90 * s, 34 * s, sunset ? '#f6cfc4' : '#fbfdff', 0); ell(x + 50 * s, y - 16 * s + (i % 2) * 40, 60 * s, 30 * s, sunset ? '#f6cfc4' : '#fbfdff', 0); ctx.restore(); }
  }
}
// the star's little biplane
function drawPlane(p, t) {
  const c = CHARS[p.char] || CHARS.panda;
  ctx.save(); ctx.translate(p.x, p.y);
  if (p.inv > 0 && !p.superT && Math.floor(p.inv * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  if (p.parryT > 0) ctx.rotate((0.25 - p.parryT) * 25);
  const tilt = clamp((p.vy || 0) / 1800, -0.25, 0.25); ctx.rotate(tilt);
  rrect(-50, -40, 80, 10, 4, c.card, 3.5);
  shape(() => { ctx.moveTo(-60, -20); ctx.quadraticCurveTo(-60, -40, -20, -40); ctx.lineTo(40, -36); ctx.quadraticCurveTo(64, -30, 64, -18); ctx.quadraticCurveTo(64, -6, 40, -2); ctx.lineTo(-20, 0); ctx.quadraticCurveTo(-60, 0, -60, -20); }, '#fbf7ee', 4);
  shape(() => { ctx.moveTo(-60, -20); ctx.lineTo(-78, -44); ctx.lineTo(-60, -40); ctx.closePath(); }, c.card, 3);
  // the star sits in the cockpit
  ctx.save(); ctx.translate(-6, -46); ctx.scale(0.72, 0.72); drawAnimalHead(p.char, 0, p, t); ctx.restore();
  shape(() => { ctx.moveTo(-30, -38); ctx.quadraticCurveTo(-6, -44, 14, -38); ctx.lineTo(14, -30); ctx.lineTo(-30, -30); ctx.closePath(); }, c.card, 3);
  rrect(-40, -8, 80, 12, 4, c.card, 3.5);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-30, -6); ctx.moveTo(26, -30); ctx.lineTo(26, -6); ctx.stroke();
  ctx.save(); ctx.translate(66, -18); ctx.scale(1, Math.abs(Math.sin(t * 40)) + 0.15); rrect(-3, -26, 6, 52, 3, INK, 0); ctx.restore();
  ell(66, -18, 6, 6, '#d9ad45', 2.5);
  if (p.shootT > 0) { ctx.save(); ctx.translate(76, -18); ctx.rotate(t * 30); star4(0, 0, 11, c.shot[0]); ctx.restore(); }
  ctx.restore();
  if (p.parryT > 0) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = PINK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y - 20, 70, 0, TAU); ctx.stroke(); ctx.restore(); }
}
function updatePlane(p, dt, inp) {
  const g = game, h = inp.h, pr = inp.p, st = statOf(p), kit = KITS[p.char] || KITS.panda;
  const ax = (h.right ? 1 : 0) - (h.left ? 1 : 0), ay = (h.down ? 1 : 0) - (h.up ? 1 : 0);
  if (pr.dash && p.dashCd <= 0) { p.dashT = 0.2; p.dashCd = 0.5; p.dashDir = [ax || 1, ay]; sfx.dash(); }
  if (pr.jump && p.parryT <= 0) { p.parryT = 0.25; }
  const sp = 420 * Math.sqrt(st.speed);
  if (p.dashT > 0) { p.dashT -= dt; p.vx = p.dashDir[0] * 1000; p.vy = p.dashDir[1] * 1000; }
  else { p.vx = lerp(p.vx || 0, ax * sp, Math.min(1, dt * 12)); p.vy = lerp(p.vy || 0, ay * sp, Math.min(1, dt * 12)); }
  p.x = clamp(p.x + p.vx * dt, 70, W - 140); p.y = clamp(p.y + p.vy * dt, 90, FLOOR + 40);
  p.facing = 1; p.onGround = false;
  let dx = 1, dy = 0; if (h.lock && (ax || ay)) { const L = Math.hypot(ax, ay); dx = ax / L; dy = ay / L; }
  p.aimX = dx; p.aimY = dy;
  const mx = p.x + 70, my = p.y - 18;
  if (pr.swap) { p.attack ^= 1; p.swapT = 1.4; sfx.sel(); }
  const att = p.attack ? kit.alt : kit;
  if (h.shoot && p.shootCd <= 0) { att.fire(p, dx, dy, mx, my); p.shootCd = att.rate / (hasUp('tempo') ? 1.15 : 1); p.shootT = 0.07; sfx.shoot(); }
  if (pr.ex && p.meter >= 1) {
    if (p.meter >= 5) { if (p.idx === 0) { rumble(500, 0.6, 1); statSuper(); } startSuper(p); p.meter = 0; g.cardsUsed += 5; p.inv = Math.max(p.inv, p.superT + 0.4); sfx.sup(); g.flashT = 0.25; part({ type: 'text', text: kit.sup.toUpperCase() + '!', x: p.x, y: p.y - 120, size: 40, color: '#ffe066', life: 1.2 }); }
    else { p.meter -= 1; g.cardsUsed++; kit.exFire(p, dx, dy, mx, my); sfx.ex(); g.shake = 8; }
  }
}

// =================================================================
// PVP ARENA — online only: the stars battle each other. 3 lives each, last star standing wins.
// =================================================================
function mkArena() {
  const b = stageBoss('arena', 'The Grand Arena', { starT: 3 });
  b.upd = dt => {
    const g = game; if (!g || !g.pvp) return;
    for (const p of g.players) {
      if (p.respawnT > 0) { p.respawnT -= dt; if (p.respawnT <= 0 && p.stocks > 0) { p.dead = false; p.deadT = 0; p.pvpHp = p.pvpMax; p.inv = 2; p.x = pick([200, 640, 1080]); p.y = 120; p.vy = 0; p.onGround = false; puff(p.x, p.y - 40, 8); } }
    }
    if (g.state !== 'fight') return;
    b.starT -= dt;
    if (b.starT <= 0) { b.starT = 4; addHz({ kind: 'pstar', x: rnd(120, W - 120), y: rnd(220, 440), vx: 0, vy: 0, r: 22, pink: true, noDamage: true, noMove: true, life: 6 }); }
  };
  b.draw = t => {
    const g = game; if (!g) return;
    ctx.font = `16px ${FONT_D}`; ctx.textAlign = 'center';
    for (const p of g.players) if (!p.dead) { const k = clamp(p.pvpHp / p.pvpMax, 0, 1); rrect(p.x - 34, p.y - 150, 68, 10, 4, 'rgba(27,18,9,.5)', 2); if (k > 0) rrect(p.x - 34, p.y - 150, 68 * k, 10, 4, CHARS[p.char].hud, 0); outlinedText('P' + (p.idx + 1), p.x, p.y - 166, 16, CHARS[p.char].shot[0], 'center', FONT_D, 3); }
  };
  return b;
}
function setupArena(g) {
  g.pvp = true;
  g.plats = [{ x: 320, baseY: 430, y: 430, prevY: 430, w: 220, ph: 0, dx: 0, amp: 0 }, { x: W / 2, baseY: 330, y: 330, prevY: 330, w: 240, ph: 0, dx: 0, amp: 0 }, { x: W - 320, baseY: 430, y: 430, prevY: 430, w: 220, ph: 0, dx: 0, amp: 0 }];
  g.players.forEach((p, i) => { p.pvpMax = 40 + (STATS[p.char] || STATS.panda).hp * 15 + levelHp(p.level) * 15; p.pvpHp = p.pvpMax; p.stocks = 3; p.respawnT = 0; p.x = [200, W - 200, W / 2][i]; p.facing = i === 1 ? -1 : 1; });
}
function pvpHit(q, dmg, owner) {
  if (!q || q.dead || q.respawnT > 0 || q.inv > 0 || q.superT > 0) return;
  q.pvpHp -= dmg; q.hurtFace = 0.3; q.flashT = 0.08;
  if (owner) addMeter(dmg / 60, owner);
  if (q.pvpHp <= 0) {
    q.stocks--; q.dead = true; q.deadT = 0; q.beam = null; q.superT = 0;
    burst(q.x, q.y - 60, 16, CHARS[q.char].shot[1], 420); sfx.boom(); game.shake = 14;
    part({ type: 'text', text: q.stocks > 0 ? CHARS[q.char].name + ' -1 LIFE' : CHARS[q.char].name + ' IS OUT!', x: q.x, y: q.y - 150, size: 28, color: '#ffe066', life: 1.4 });
    if (q.stocks > 0) q.respawnT = 1.6;
    const left = game.players.filter(p => p.stocks > 0);
    if (left.length <= 1) { game.winner = left[0] ? left[0].idx : (owner ? owner.idx : 0); knockout(); }
  }
}
function drawArenaBg() {
  if (!BG.arena) {
    BG.arena = makeCanvas(); const g = BG.arena.getContext('2d');
    const gr = g.createRadialGradient(W / 2, 260, 60, W / 2, 300, 820); gr.addColorStop(0, '#5a2a6b'); gr.addColorStop(1, '#1b0f24');
    g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,240,200,.08)'; g.beginPath(); g.moveTo(120 + i * 260, 0); g.lineTo(220 + i * 260, 0); g.lineTo(320 + i * 260, FLOOR); g.lineTo(20 + i * 260, FLOOR); g.fill(); }
    g.fillStyle = '#140a05'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(i * 52, FLOOR - 10 - (i % 3) * 8, 26, Math.PI, TAU); g.fill(); }
    g.fillStyle = '#c9b27a'; g.fillRect(0, FLOOR, W, H - FLOOR); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
    g.fillStyle = '#c8323a'; g.beginPath(); g.ellipse(W / 2, FLOOR + 50, 300, 30, 0, 0, TAU); g.fill();
  }
  ctx.drawImage(BG.arena, 0, 0);
}
function finishPvp() {
  const g = game, w = g.players.find(p => p.idx === g.winner) || g.players[0];
  S.results = { pvp: true, winner: { idx: w.idx, char: w.char }, g, t: 0, fid: Date.now() };
  S.mode = 'results'; Music.play('results');
}
function drawPvpResults(t) {
  const R = S.results, w = R.winner;
  sunburst(t, '#3b1a14', '#4c2219');
  outlinedText('THE WINNER IS...', W / 2, 110, 46, PAPER, 'center', FONT_D, 6);
  if (R.t > 0.8) {
    drawDancer(w.char, W / 2, 520, 2.4, t, 1);
    outlinedText(`PLAYER ${w.idx + 1}: ${CHARS[w.char].name.toUpperCase()}!`, W / 2, 200, 54, '#ffe066', 'center', FONT_D, 8);
    if (Math.random() < 0.3) burst(rnd(200, W - 200), rnd(150, 400), 6, pick(['#ffe066', '#c8323a', '#7ec8ff', '#fff']), 260, 'star', 12);
    drawParts();
  }
  if (R.t > 2 && Math.floor(t * 2) % 2) outlinedText(btn('ok') + ' to return to the lobby', W / 2, 670, 20, PAPER, 'center', FONT_B, 4);
}

// ---------- registering the new stages ----------
BOSSES.tut = { make: mkTut, act: 'Rehearsal', venue: 'The Rehearsal Hall', par: 90, quote: 'Practice makes perfect!', music: 'map', color: '#9c7bb5', challenge: true };
BASE_HP.tut = 1;
for (const s of RUN_STAGES) { BOSSES[s.id] = { make: mkRun(s), act: 'Adventure', venue: s.name, par: 150, quote: 'Watch your step out there!', music: 'map', color: '#7aa36b', stage: true, run: s }; BASE_HP[s.id] = s.theme === 'roof' ? 1000 : 750; }
for (const s of FLY_STAGES) { BOSSES[s.id] = { make: mkFly(s), act: 'Adventure', venue: s.name, par: 150, quote: 'Mind the propellers!', music: 'train', color: '#3e7cc9', stage: true, fly: s, sunset: s.sunset }; BASE_HP[s.id] = s.sunset ? 2200 : 1700; }
BOSSES.arena = { make: mkArena, act: 'PvP', venue: 'The Grand Arena', par: 999, quote: 'May the best star win!', music: 'drum', color: '#5a2a6b', pvp: true };
BASE_HP.arena = 1;
BG.tut = BG.ch_target;
// called by startFight for the special stage types
function setupStage(g, opts) {
  const spec = BOSSES[g.type];
  if (spec.run) setupRun(g, spec.run);
  if (spec.fly) { g.flight = true; g.players.forEach((p, i) => { p.plane = true; p.x = 220; p.y = 280 + i * 110; p.onGround = false; }); }
  if (spec.pvp) setupArena(g);
  if (spec.setup) spec.setup(g); // a boss with its own arena (the scale's hanging pans)
  if (opts && opts.daily) {
    g.daily = opts.daily;
    if (opts.daily.mod.id === 'glass') { g.pmult = 2; g.players.forEach(p => { p.hp = 1; }); }
    if (opts.daily.mod.id === 'clock') g.timeLimit = 160;
  }
}
function finishStage() {
  const g = game, spec = BOSSES[g.type], first = !save.chDone[g.type];
  save.chDone[g.type] = true;
  giveChest(first ? 'silver' : 'wood', first ? 'First clear' : 'Cleared');
  const xp = giveXp(g.players[0].char, fightXp(g, true));
  const sg = stageGrade(g);
  persist();
  S.results = { g, gr: sg.gr, pts: 0, isNew: sg.isNew, t: 0, coins: g.coinsGot || 0, chests: pendingRewards.slice(), xp, fid: Date.now() };
  S.mode = 'results'; Music.play('results');
}

// ---------- the Adventure Gate on the island (running + flying stages) ----------
const ADVENTURES = [...RUN_STAGES.map(s => ({ id: s.id, name: s.name, desc: s.desc, icon: 'run' })), ...FLY_STAGES.map(s => ({ id: s.id, name: s.name, desc: s.desc, icon: 'fly' }))];
function openAdventures() { S.menu = 'adventure'; S.advSel = S.advSel || 0; sfx.ok(); }
function updateAdventureMenu() {
  const n = ADVENTURES.length;
  if (I.p.up || I.p.left) { S.advSel = (S.advSel + n - 1) % n; sfx.sel(); }
  if (I.p.down || I.p.right) { S.advSel = (S.advSel + 1) % n; sfx.sel(); }
  if (I.p.ok || I.p.jump) { S.lastNode = 'gate'; startFight(ADVENTURES[S.advSel].id, 1); }
  if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function drawAdventureMenu(t) {
  ctx.fillStyle = 'rgba(10,5,0,.65)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(W / 2 - 400, 90, 800, 540, 14, PAPER, 6);
  hit(W / 2 - 400, 90, 800, 540, () => {});
  outlinedText('THE ADVENTURE GATE', W / 2, 136, 42, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('Running courses and flying missions. First clear: Silver Chest, then Wooden Chests. Coins you grab are yours!', W / 2, 172, 760);
  ADVENTURES.forEach((a, i) => {
    const y = 196 + i * 102, sel = S.advSel === i, done = save.chDone[a.id];
    const hov = hit(W / 2 - 360, y, 720, 90, () => { S.advSel = i; S.lastNode = 'gate'; startFight(a.id, 1); }, true);
    rrect(W / 2 - 360, y, 720, 90, 10, sel || hov ? '#ffe066' : '#efdcb4', 4);
    outlinedText((a.icon === 'fly' ? '✈ ' : '» ') + (done ? '✔ ' : '') + a.name + gradeTag(a.id), W / 2 - 330, y + 30, 28, INK, 'left', FONT_D, 0.01);
    ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText(a.desc, W / 2 - 330, y + 64, 560);
    drawChest(W / 2 + 300, y + 50, 0.36, done ? 'wood' : 'silver', t, sel ? 1 : 0, false);
  });
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(`Arrows choose · ${btn('ok')} start · ${btn('back')} leave`, W / 2, 612);
}
function drawGateNode(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 100, 18, 'rgba(0,0,0,.25)', 0);
  for (const s of [-1, 1]) { rrect(x + s * 70 - 18, y - 150, 36, 150, 6, '#9aa3ad', 4); ctx.strokeStyle = 'rgba(27,18,9,.4)'; ctx.lineWidth = 2; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + s * 70 - 18, y - k * 30); ctx.lineTo(x + s * 70 + 18, y - k * 30); ctx.stroke(); } }
  shape(() => { ctx.moveTo(x - 92, y - 140); ctx.quadraticCurveTo(x, y - 230, x + 92, y - 140); ctx.lineTo(x + 92, y - 118); ctx.quadraticCurveTo(x, y - 200, x - 92, y - 118); ctx.closePath(); }, '#9aa3ad', 4);
  for (const s of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + s * 70, y - 150); ctx.lineTo(x + s * 70, y - 200); ctx.stroke(); shape(() => { ctx.moveTo(x + s * 70, y - 200); ctx.lineTo(x + s * 70 + 30, y - 192 + Math.sin(t * 5 + s) * 4); ctx.lineTo(x + s * 70, y - 184); ctx.closePath(); }, s < 0 ? '#3e7cc9' : '#7aa36b', 2.5); }
  // a little plane circling the gate
  const a = t * 1.4, px = x + Math.cos(a) * 60, py = y - 210 + Math.sin(a) * 16;
  ctx.save(); ctx.translate(px, py); ctx.scale(Math.cos(a + Math.PI / 2) > 0 ? 0.5 : -0.5, 0.5); rrect(-30, -6, 60, 12, 6, '#fbf7ee', 3); rrect(-8, -18, 16, 36, 3, '#c8323a', 3); ctx.restore();
  signBoard(x, y - 98, 'ADVENTURES', 130);
}

// ---------- helpers used by the player code ----------
function xLo(g) { return g && g.scroll ? g.scroll.camX + 28 : 28; }
function xHi(g) { return g && g.scroll ? (g.scroll.locked ? g.scroll.camX + W - 28 : Math.min(g.scroll.len - 28, g.scroll.camX + W - 28)) : W - 28; }
// falling into a pit costs a heart and puts you back on safe ground
function fellInPit(p) {
  const g = game; if (p.dead) return;
  p.inv = 0; hurtPlayer(p);
  if (p.dead) return;
  const spot = g.safeSpot ? g.safeSpot(p) : { x: clamp(p.safeX || g.scroll.camX + 120, xLo(g), xHi(g)), y: FLOOR - 320 };
  p.x = spot.x; p.y = spot.y; p.vy = 0; p.onGround = false; p.inv = Math.max(p.inv, 1.6);
  puff(p.x, p.y, 6);
}
function drawPvpHud(g, t) {
  g.players.forEach((p, i) => {
    const x = [24, W - 284, W / 2 - 130][i], y = H - 70, k = clamp(p.pvpHp / p.pvpMax, 0, 1);
    rrect(x, y, 260, 56, 10, PAPER, 4);
    outlinedText('P' + (i + 1) + ' ' + CHARS[p.char].name, x + 12, y + 16, 18, CHARS[p.char].hud, 'left', FONT_D, 0.01, 150);
    for (let s = 0; s < 3; s++) ell(x + 196 + s * 22, y + 16, 8, 8, s < p.stocks ? '#c8323a' : 'rgba(27,18,9,.2)', 2.5);
    rrect(x + 12, y + 32, 236, 14, 6, 'rgba(27,18,9,.2)', 2);
    if (k > 0) rrect(x + 12, y + 32, 236 * k, 14, 6, k < 0.3 ? '#c8323a' : '#7fbf5a', 0);
    for (let c = 0; c < 5; c++) { const f = clamp(p.meter - c, 0, 1); rrect(x + 160 + c * 18, y - 18, 14, 16, 2, f >= 1 ? '#ffe066' : '#3a2a1a', 2); }
  });
}

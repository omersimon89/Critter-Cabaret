// ===== Critter Cabaret — five more acts (original designs), spread over the islands that already exist =====
// Mister Blue (who turns into Mister Night), MC Mike (a rap battle you play with the arrow keys),
// Captain Rico (Enrique's pirate brother; swords only!), Captain Jet Lag (a flying tour of Paris, London and Rome)
// and NOVA, an AI from the future (a modern look, and you win Byte the robot).
'use strict';

// =================================================================
// MISTER BLUE — a sunny-sky gentleman. In his last act the sky goes dark and he becomes MISTER NIGHT.
// =================================================================
function drawSunbeamHz(o) {
  ctx.save(); const cx = o.x + o.w / 2;
  if (o.harmless) { ctx.globalAlpha = 0.25 + Math.sin(o.t * 30) * 0.15; ctx.fillStyle = '#fff1a8'; ctx.fillRect(cx - 6, 0, 12, FLOOR); ctx.globalAlpha = 0.6; ell(cx, FLOOR + 2, 46, 9, '#fff1a8', 0); }
  else { const gr = ctx.createLinearGradient(o.x, 0, o.x + o.w, 0); gr.addColorStop(0, 'rgba(255,224,102,.2)'); gr.addColorStop(0.5, 'rgba(255,250,210,.95)'); gr.addColorStop(1, 'rgba(255,224,102,.2)'); ctx.fillStyle = gr; ctx.fillRect(o.x, 0, o.w, FLOOR); ctx.strokeStyle = 'rgba(27,18,9,.5)'; ctx.lineWidth = 3; ctx.strokeRect(o.x, -5, o.w, FLOOR + 5); }
  ctx.restore();
}
function drawRainbowHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 6); ['#ff5a5a', '#ffb347', '#ffe066', '#7fd36b', '#5ab4ff', '#9b6bff'].forEach((c, i) => { ctx.strokeStyle = o.pink && i % 2 ? PINK : c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 6, o.r - i * 3, Math.PI, 0); ctx.stroke(); }); ctx.restore(); }
function drawBluebirdHz(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; const f = Math.sin(o.t * 18) * 0.6; ctx.save(); ctx.rotate(-0.3 + f * 0.6); ell(6, -10, 18, 7, '#3e9ce0', 3); ctx.restore(); ell(0, 0, 18, 13, '#5ab4ff', 3.5); ell(-14, -6, 10, 9, '#5ab4ff', 3); shape(() => { ctx.moveTo(-22, -6); ctx.lineTo(-32, -3); ctx.lineTo(-22, 0); ctx.closePath(); }, '#ffb347', 2); pieEye(-15, -8, 4, 5, -1, 0, { lw: 1.5 }); ctx.restore(); }
function drawSunDiscHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 8); for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); shape(() => { ctx.moveTo(-6, -o.r * 0.7); ctx.lineTo(0, -o.r * 1.25); ctx.lineTo(6, -o.r * 0.7); ctx.closePath(); }, o.pink ? PINK : '#ffb347', 2); } ell(0, 0, o.r * 0.75, o.r * 0.75, o.pink ? PINK : '#ffe066', 3.5); ctx.restore(); }
function drawShootingStarHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); const a = Math.atan2(o.vy, o.vx); ctx.save(); ctx.rotate(a); const tr = ctx.createLinearGradient(-120, 0, 0, 0); tr.addColorStop(0, 'rgba(255,240,180,0)'); tr.addColorStop(1, 'rgba(255,240,180,.85)'); ctx.fillStyle = tr; ctx.beginPath(); ctx.moveTo(-120, -4); ctx.lineTo(0, -o.r * 0.6); ctx.lineTo(0, o.r * 0.6); ctx.lineTo(-120, 4); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.rotate(t * 10); star4(0, 0, o.r, o.pink ? PINK : '#fff6c8'); ctx.restore(); }
function drawMoonBladeHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 12); shape(() => { ctx.arc(0, 0, o.r, -1.9, 1.9); ctx.arc(o.r * 0.45, 0, o.r * 0.8, 1.6, -1.6, true); ctx.closePath(); }, o.pink ? PINK : '#f1e6a8', 3.5); ctx.restore(); }
function drawBatHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; const f = Math.sin(t * 22 + o.ph) * 10; for (const s of [-1, 1]) shape(() => { ctx.moveTo(0, 0); ctx.lineTo(s * 26, -10 - f); ctx.lineTo(s * 20, 2); ctx.lineTo(s * 30, 6 - f * 0.5); ctx.lineTo(s * 8, 8); ctx.closePath(); }, '#3a2a5a', 2.5); ell(0, 0, 10, 11, '#3a2a5a', 2.5); ell(-3, -2, 2, 2, '#ffe066', 0); ell(3, -2, 2, 2, '#ffe066', 0); ctx.restore(); }
function bossSky(rm) {
  const b = baseBoss({ type: 'sky', name: 'Mister Blue', x: 960, y: 270, rm, hx: 960, hy: 270, night: 0, dark: 0, rbN: 0, beaming: 0 });
  b.hurt = () => [{ x: b.x, y: b.y, r: 128 }];
  b.contact = () => [{ x: b.x, y: b.y + 10, r: 100 }];
  const sunbeams = xs => xs.forEach((x, i) => later(b, i * 0.22, () => addHz({ kind: 'sunbeam', drw: drawSunbeamHz, shape: 'rect', x: clamp(x, 40, 900) - 45, y: 0, w: 90, h: FLOOR, noMove: true, keep: true, harmless: true,
    upd(o) { const at = 0.8 / rm; if (o.harmless && o.t > at) { o.harmless = false; sfx.boom(); game.flashT = Math.max(game.flashT, 0.08); } if (o.t > at + 0.45) o.dead = true; } })));
  const rainbows = n => { for (let i = 0; i < n; i++) later(b, i * 0.42 / rm, () => { const p = targetP(), sx = b.x - 80, sy = b.y - 40, v = lob(sx, sy, clamp(p.x + rnd(-60, 60), 40, 900), FLOOR - 20, 1.1 / Math.sqrt(rm), 1300); addHz({ kind: 'rainbow', drw: drawRainbowHz, x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1300, r: 26, pink: ++b.rbN % 3 === 0, upd(o) { if (o.y > FLOOR - 10 && o.vy > 0) { o.dead = true; burst(o.x, FLOOR - 10, 6, '#ffe066', 200); } } }); sfx.toot(); }); };
  const birds = n => { for (let i = 0; i < n; i++) later(b, i * 0.35, () => addHz({ kind: 'bluebird', drw: drawBluebirdHz, x: W + 40, y: rnd(160, FLOOR - 120), vx: -300 * rm, vy: 0, r: 20, shootHp: 4, ph: rnd(0, 6), keep: true, upd(o) { o.y += Math.sin(o.t * 4 + o.ph) * 3; if (o.x < -60) o.dead = true; } })); };
  const sunDisc = () => { const p = targetP(), sx = b.x - 120, sy = b.y, dx = p.x - sx, dy = (p.y - 60) - sy, L = Math.hypot(dx, dy) || 1; addHz({ kind: 'sundisc', drw: drawSunDiscHz, x: sx, y: sy, vx: dx / L * 820 * rm, vy: dy / L * 820 * rm, r: 34, pink: Math.random() < 0.3, keep: true, ddx: dx / L, ddy: dy / L, upd(o, dt) { o.vx -= o.ddx * 900 * rm * dt; o.vy -= o.ddy * 900 * rm * dt; if (o.t > 2.4) o.dead = true; } }); sfx.dash(); };
  const shootingStars = n => { for (let i = 0; i < n; i++) later(b, i * 0.25 / rm, () => { const x = rnd(300, W + 200); addHz({ kind: 'shstar', drw: drawShootingStarHz, x, y: -40, vx: -380 * rm, vy: 620 * rm, r: 16, pink: i === n - 1, upd(o) { if (o.y > FLOOR - 6) { o.dead = true; burst(o.x, FLOOR - 6, 5, '#fff6c8', 200); } } }); }); };
  const moonBlade = () => { const p = targetP(), sx = b.x - 100, sy = b.y + 20, dx = p.x - sx, dy = (p.y - 60) - sy, L = Math.hypot(dx, dy) || 1; addHz({ kind: 'moonblade', drw: drawMoonBladeHz, x: sx, y: sy, vx: dx / L * 900 * rm, vy: dy / L * 900 * rm, r: 38, keep: true, ddx: dx / L, ddy: dy / L, upd(o, dt) { o.vx -= o.ddx * 950 * rm * dt; o.vy -= o.ddy * 950 * rm * dt; if (o.t > 2.4) o.dead = true; } }); sfx.dash(); };
  const lightsOut = () => { b.dark = 3.2; sfx.steam(); for (let i = 0; i < 4; i++) later(b, 0.4 + i * 0.5, () => addHz({ kind: 'nbat', drw: drawBatHz, x: W + 40, y: rnd(200, FLOOR - 60), vx: -260 * rm, vy: 0, r: 18, shootHp: 3, ph: rnd(0, 6), keep: true, upd(o, dt) { const p = targetP(); o.vy = clamp((p.y - 60 - o.y) * 1.5, -160, 160); if (o.x < -60) o.dead = true; } })); };
  b.attack = () => {
    const c = b.cycle, p = targetP();
    b.hx = rnd(880, 1060); b.hy = rnd(220, 320);
    if (b.phase === 1) {
      if (c % 2) { sunbeams([p.x, rnd(60, 900), rnd(60, 900)]); b.next = 2.6 / rm; } else { rainbows(3); later(b, 0.9, () => birds(3)); b.next = 2.8 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { sunDisc(); later(b, 0.9, sunDisc); b.next = 2.8 / rm; }
      else if (k === 2) { const dir = Math.random() < 0.5; sunbeams([0, 1, 2, 3, 4].map(i => dir ? 100 + i * 180 : 820 - i * 180)); b.next = 3.0 / rm; }
      else { rainbows(4); birds(2); b.next = 2.8 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { shootingStars(9); b.next = 2.8 / rm; }
      else if (k === 2) { lightsOut(); moonBlade(); b.next = 3.6 / rm; }
      else { moonBlade(); later(b, 0.8, moonBlade); later(b, 0.4, () => shootingStars(5)); b.next = 3.2 / rm; }
    }
  };
  // the last act: the sun sets and Mister Night takes over
  b.onPhase = n => { if (n === 3) { b.trans = 2.4; sfx.announce(); toast('Here comes MISTER NIGHT!'); } };
  b.upd = dt => {
    b.dark = Math.max(0, b.dark - dt);
    if (b.phase === 3) b.night = Math.min(1, b.night + dt / 2); else b.night = 0;
    if (b.alive) { b.x += (b.hx - b.x) * Math.min(1, dt * 1.3); b.y += (b.hy + Math.sin(b.t * 2) * 18 - b.y) * Math.min(1, dt * 2); }
    else b.y += 60 * dt;
  };
  b.draw = t => drawMisterBlue(b, t);
  return b;
}
function drawMisterBlue(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR }, X = b.x + (b.alive ? 0 : Math.sin(t * 50) * 4), Y = b.y, n = b.night;
  const mix = (a, c) => hexMix(a, c, n);
  ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  // a halo of sun rays (they become star points at night)
  ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 0.4);
  for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); shape(() => { ctx.moveTo(-14, -150); ctx.lineTo(0, -205 - Math.sin(t * 4 + i) * 10); ctx.lineTo(14, -150); ctx.closePath(); }, mix('#ffe066', '#c9b8ff'), 3); }
  ctx.restore();
  // cloud hands in white gloves
  for (const s of [-1, 1]) { const hx = X + s * 160, hy = Y + 60 + Math.sin(t * 3 + s) * 10; ell(hx, hy, 34, 26, n > 0.5 ? '#3a3f6a' : '#fbfdff', 4); glove(hx - s * 6, hy - 4, 16, s < 0 ? Math.PI : 0); }
  // the big sky-blue face
  headBall(X, Y, 128, 120, n >= 1 ? '#1f2a5a' : mix('#7ec8ff', '#1f2a5a'));
  // fluffy cloud hair on the sides
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(X + s * (118 - k * 6), Y - 40 + k * 28, 30, 24, mix('#fbfdff', '#4a4f7a'), 4);
  // eyes and brows
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - Y) / 300, -1, 1);
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 7; for (const ex of [-42, 42]) { ctx.beginPath(); ctx.moveTo(X + ex - 14, Y - 34); ctx.lineTo(X + ex + 14, Y - 6); ctx.moveTo(X + ex + 14, Y - 34); ctx.lineTo(X + ex - 14, Y - 6); ctx.stroke(); } }
  else for (const ex of [-42, 42]) pieEye(X + ex, Y - 20, 22, 28, lx, ly, { lw: 4, white: n > 0.5 ? '#fff6c8' : '#fffaf0', pcol: n > 0.5 ? '#7a0d10' : INK });
  for (const ex of [-42, 42]) { ctx.save(); ctx.translate(X + ex, Y - 62); ctx.rotate((ex < 0 ? 1 : -1) * (n > 0.5 ? 0.35 : -0.12)); rrect(-26, -5, 52, 10, 5, INK, 0); ctx.restore(); }
  // a crescent-moon monocle at night
  if (n > 0.5) { ctx.save(); ctx.globalAlpha = (n - 0.5) * 2; ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(X + 42, Y - 20, 34, 0, TAU); ctx.stroke(); ctx.restore(); }
  // rosy cheeks by day
  ctx.save(); ctx.globalAlpha = 0.35 * (1 - n); for (const s of [-1, 1]) ell(X + s * 72, Y + 28, 22, 14, '#ff5a6e', 0); ctx.restore();
  // a cloud moustache and a wide smile (a sly grin with fangs at night)
  shape(() => { ctx.moveTo(X - 70, Y + 46); ctx.quadraticCurveTo(X, Y + 112, X + 70, Y + 46); ctx.quadraticCurveTo(X, Y + 70, X - 70, Y + 46); }, '#5a1a2a', 4);
  if (n > 0.5) for (const fx of [-30, 30]) shape(() => { ctx.moveTo(X + fx - 8, Y + 56); ctx.lineTo(X + fx + 8, Y + 56); ctx.lineTo(X + fx, Y + 74); ctx.closePath(); }, '#fbfdff', 2);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(X + s * (16 + k * 22), Y + 36 - k * 4, 18, 13, mix('#fbfdff', '#c9cfe0'), 3);
  // the top hat: sunny yellow with a sun badge, or deep purple with stars
  ctx.save(); ctx.translate(X + 10, Y - 116); ctx.rotate(-0.12);
  ell(0, 0, 84, 15, mix('#f1c94a', '#2a1f4a'), 4); rrect(-54, -104, 108, 104, 8, mix('#f1c94a', '#2a1f4a'), 4);
  ctx.fillStyle = mix('#5ab4ff', '#c9b8ff'); ctx.fillRect(-54, -34, 108, 16); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-54, -34, 108, 16);
  if (n < 0.5) ell(0, -64, 16, 16, '#ff9a1f', 3); else for (const [sx, sy] of [[-24, -70], [10, -84], [26, -58]]) star4(sx, sy, 9, '#fff6c8');
  ctx.restore();
  ctx.restore();
}

// =================================================================
// MC MIKE — a rap battle. He raps a line, then you answer with the same arrows, in time with the beat.
// Arrow keys / WASD / D F J K / the D-pad, or tap the arrows on the screen.
// =================================================================
const RAP_COLS = ['#c24b99', '#00a8e8', '#12b812', '#f9393f']; // left, down, up, right
const RAP_ROT = [Math.PI, Math.PI / 2, -Math.PI / 2, 0];
const RAP_KEYS = [['KeyD'], ['KeyF'], ['KeyJ'], ['KeyK']];
function drawRapArrow(x, y, lane, s, fill, glow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(RAP_ROT[lane]); ctx.scale(s, s);
  if (glow) { ctx.globalAlpha = 0.35; ell(0, 0, 44, 44, fill, 0); ctx.globalAlpha = 1; }
  shape(() => { ctx.moveTo(30, 0); ctx.lineTo(2, -28); ctx.lineTo(2, -12); ctx.lineTo(-28, -12); ctx.lineTo(-28, 12); ctx.lineTo(2, 12); ctx.lineTo(2, 28); ctx.closePath(); }, fill, 5);
  ctx.restore();
}
function rapChart(diff) {
  const R = mulberry(4242 + diff * 77), notes = [], dens = [[0.22, 0.32, 0.42], [0.3, 0.44, 0.56], [0.38, 0.52, 0.66]][diff];
  let beat = 4; const phaseStart = [];
  for (let ph = 0; ph < 3; ph++) {
    phaseStart.push(beat);
    for (let round = 0; round < 4; round++) {
      // he raps two bars, then you answer with the same pattern
      const pat = [];
      for (let s = 0; s < 16; s++) { const on = s % 2 === 0; if (R() < (on ? dens[ph] + 0.18 : dens[ph] - 0.16)) pat.push({ s, lane: Math.floor(R() * 4) }); }
      if (pat.length < 3) pat.push({ s: 0, lane: 1 }, { s: 8, lane: 2 }, { s: 12, lane: 0 });
      for (const who of ['mic', 'you']) { for (const n of pat) notes.push({ who, lane: n.lane, beat: beat + Math.floor(n.s / 2) + (n.s % 2 ? 0.6 : 0), ph }); beat += 8; }
    }
  }
  notes.sort((a, b) => a.beat - b.beat);
  return { notes, phaseStart, endBeat: beat + 1 };
}
function rapSetup(g) {
  const diff = g.diff, bpm = [138, 150, 162][diff], chart = rapChart(diff);
  g.rhythm = { bpm, beat: 60 / bpm, chart, t: -0.6, health: 0.5, hits: 0, misses: 0, total: chart.notes.filter(n => n.who === 'you').length, combo: 0, best: 0,
    speed: [480, 560, 650][diff], lanePress: [0, 0, 0, 0], bossLane: [0, 0, 0, 0], pops: [], prevK: {}, taps: [], penalty: [0.055, 0.075, 0.095][diff] };
  g.players.forEach((p, i) => { p.x = 300 - i * 120; p.y = FLOOR; p.facing = 1; p.onGround = true; });
}
function bossMic(rm) {
  const b = baseBoss({ type: 'mic', name: 'MC Mike', x: 960, rm, pulse: 0, sing: 0, phases: [0.66, 0.33] });
  b.hurt = () => []; b.contact = () => [];
  b.attack = function () { this.next = 99; };
  const judge = (r, lane) => {
    let best = null, bd = 1;
    for (const n of r.chart.notes) { if (n.who !== 'you' || n.done) continue; const d = Math.abs(n.beat * r.beat - r.t); if (n.lane === lane && d < bd) { bd = d; best = n; } }
    if (best && bd < 0.16) {
      best.done = 'hit'; r.hits++; r.combo++; r.best = Math.max(r.best, r.combo);
      const rating = bd < 0.05 ? 'SICK!' : bd < 0.1 ? 'GOOD' : 'OK';
      r.health = Math.min(1, r.health + (bd < 0.05 ? 0.03 : 0.02));
      r.pops.push({ text: rating, t: 0, lane });
      const p = game.players[0]; p.aimX = [-1, 0, 0, 1][lane]; p.aimY = [0, 1, -1, 0][lane]; p.shootT = 0.12; p.sq = 0.15;
      Snd.tone({ type: 'square', f: mtof([62, 65, 69, 72][lane] + (rating === 'SICK!' ? 12 : 0)), d: 0.12, v: 0.06, lp: 2400 });
    } else { r.health -= 0.02; r.combo = 0; sfx.sel(); }
  };
  b.upd = dt => {
    const g = game; if (!g || !g.rhythm) return;
    const r = g.rhythm;
    b.pulse = Math.max(0, b.pulse - dt * 4); b.sing = Math.max(0, b.sing - dt * 5);
    for (let i = 0; i < 4; i++) { r.lanePress[i] = Math.max(0, r.lanePress[i] - dt * 6); r.bossLane[i] = Math.max(0, r.bossLane[i] - dt * 6); }
    r.pops = r.pops.filter(q => (q.t += dt) < 0.6);
    if (g.state !== 'fight' || !b.alive) return;
    const before = r.t; r.t += dt;
    // keep the music on the beat (re-sync after a pause or a slow frame)
    if (Snd.ac && SONGS.mic) {
      if (Music.curName !== 'mic') Music.play('mic');
      const now = Snd.ac.currentTime;
      if (r.anchor === undefined || Math.abs((now - r.anchor) - r.t) > 0.06) {
        const k = Math.max(0, Math.ceil(r.t / r.beat)); Music.step = k * 2; Music.nextT = now + (k * r.beat - r.t); r.anchor = now - r.t;
      }
    }
    if (Math.floor(before / r.beat) !== Math.floor(r.t / r.beat) && r.t > 0) { b.pulse = 1; for (const p of g.players) p.sq = Math.max(p.sq, 0.08); }
    // the lanes: arrow keys, WASD, D F J K, the D-pad, or a tap on the screen
    const inp = PI[0].p, pressed = [inp.left, inp.down, inp.up, inp.right];
    RAP_KEYS.forEach((codes, i) => { const on = codes.some(c => kd[c]); if (on && !r.prevK[i]) pressed[i] = true; r.prevK[i] = on; });
    for (const l of r.taps) pressed[l] = true; r.taps = [];
    pressed.forEach((on, i) => { if (on) { r.lanePress[i] = 1; judge(r, i); } });
    for (const n of r.chart.notes) {
      if (n.done) continue;
      const nt = n.beat * r.beat;
      if (n.who === 'mic' && r.t >= nt) { n.done = 'sung'; r.bossLane[n.lane] = 1; b.sing = 1; b.mouth = 1; Snd.tone({ type: 'sawtooth', f: mtof([50, 53, 57, 60][n.lane]), d: 0.1, v: 0.05, lp: 1400 }); }
      else if (n.who === 'you' && r.t - nt > 0.16) { n.done = 'miss'; r.misses++; g.hits = r.misses; r.combo = 0; r.health -= r.penalty; r.pops.push({ text: 'MISS', t: 0, lane: n.lane }); sfx.hurt(); g.players[0].hurtFace = 0.4; }
    }
    // the battle's progress drives the phases and the "how far did I get" bar
    const end = r.chart.endBeat * r.beat, prog = clamp(r.t / end, 0, 1);
    b.hp = b.maxHp * (1 - prog);
    if (b.phase === 1 && r.t >= r.chart.phaseStart[1] * r.beat) setPhase(2);
    if (b.phase === 2 && r.t >= r.chart.phaseStart[2] * r.beat) { if (g.diff === 0) { knockout(); return; } setPhase(3); }
    if (r.health <= 0) { r.health = 0; challengeFail('YOU LOST THE BATTLE!'); return; }
    if (r.t >= end) knockout();
  };
  b.draw = t => drawMcMike(b, t);
  return b;
}
function rapGrade(g) {
  const r = g.rhythm, acc = r && r.hits + r.misses ? r.hits / (r.hits + r.misses) : 0;
  const steps = [[0.98, 'S'], [0.95, 'A+'], [0.9, 'A'], [0.85, 'A-'], [0.8, 'B+'], [0.75, 'B'], [0.7, 'B-'], [0.64, 'C+'], [0.58, 'C'], [0.5, 'C-']];
  let gr = 'D'; for (const [a, s] of steps) if (acc >= a) { gr = s; break; }
  if (gr === 'S' && g.diff < 2) gr = 'A+';
  if (g.diff === 0 && ['A-', 'A', 'A+'].includes(gr)) gr = 'B+';
  return { gr, pts: Math.round(acc * 12) };
}
function drawMcMike(b, t) {
  const g = game, r = g && g.type === 'mic' && S.mode !== 'story' && g.rhythm, X = b.x, pulse = b.pulse, bob = pulse * 10;
  ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.4)';
  // the microphone stand and the big chrome head
  ell(X, FLOOR + 6, 120, 14, 'rgba(0,0,0,.3)', 0);
  ell(X, FLOOR - 10, 90, 20, '#3a3e46', 5);
  rrect(X - 12, 400, 24, FLOOR - 410, 8, '#6f777f', 4);
  const hy = 300 - bob * 0.5 + (b.alive ? 0 : b.dying * 40), sc = 1 + pulse * 0.04;
  ctx.save(); ctx.translate(X, hy); ctx.scale(sc, 1 / sc);
  const cg = ctx.createLinearGradient(-90, 0, 90, 0); cg.addColorStop(0, '#7d858f'); cg.addColorStop(0.35, '#f3f6f8'); cg.addColorStop(1, '#6f777f');
  rrect(-90, -130, 180, 250, 80, cg, 6);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-90, -130, 180, 250, 80); ctx.clip(); ctx.strokeStyle = 'rgba(27,18,9,.25)'; ctx.lineWidth = 2; for (let y = -120; y < 120; y += 12) { ctx.beginPath(); ctx.moveTo(-90, y); ctx.lineTo(90, y); ctx.stroke(); } ctx.restore();
  rrect(-96, 40, 192, 26, 8, '#d9ad45', 4);
  // a backwards cap, shades and a gold chain
  ctx.save(); ctx.translate(0, -122); rrect(-70, -36, 140, 44, [30, 30, 6, 6], '#c8323a', 4); rrect(30, -6, 70, 14, 6, '#a3161f', 3.5); ctx.restore();
  rrect(-78, -64, 70, 36, 12, '#1b1b26', 4); rrect(8, -64, 70, 36, 12, '#1b1b26', 4); ctx.fillStyle = INK; ctx.fillRect(-8, -52, 16, 6);
  ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-66, -56); ctx.lineTo(-50, -56); ctx.moveTo(20, -56); ctx.lineTo(36, -56); ctx.stroke(); ctx.restore();
  const mo = 6 + b.sing * 26;
  ell(0, 4, 40, mo, '#5a1a2a', 4); if (mo > 12) rrect(-30, 4 - mo + 2, 60, 9, 3, '#fbfdff', 1.5);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 66, 70, 0.4, Math.PI - 0.4); ctx.stroke(); ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 4; ctx.stroke();
  ell(0, 134, 18, 18, '#f1c94a', 4); outlinedText(noTr('M'), 0, 136, 22, '#c8323a', 'center', FONT_D, 0.01);
  ctx.restore();
  if (!r) { ctx.restore(); return; }
  // the arrow lanes: yours over your star, his over him
  const lanesX = (who, i) => (who === 'you' ? 140 : 800) + i * 88, rcY = 110, now = r.t;
  for (const who of ['mic', 'you']) for (let i = 0; i < 4; i++) {
    const x = lanesX(who, i), lit = who === 'you' ? r.lanePress[i] : r.bossLane[i];
    drawRapArrow(x, rcY, i, 0.78 + lit * 0.1, lit > 0.2 ? RAP_COLS[i] : '#9aa3ad', lit > 0.2);
    if (who === 'you') hit(x - 44, rcY - 50, 88, 110, () => r.taps.push(i));
  }
  for (const n of r.chart.notes) {
    if (n.done === 'hit' || n.done === 'sung') continue;
    const y = rcY + (n.beat * r.beat - now) * r.speed * (1 + (n.ph || 0) * 0.08);
    if (y > H + 40 || y < rcY - 50) continue;
    ctx.save(); if (n.done === 'miss') ctx.globalAlpha = 0.35;
    drawRapArrow(lanesX(n.who, n.lane), y, n.lane, 0.78, RAP_COLS[n.lane], false); ctx.restore();
  }
  for (const q of r.pops) { ctx.save(); ctx.globalAlpha = 1 - q.t / 0.6; outlinedText(q.text, 272, 200 - q.t * 40, q.text === 'MISS' ? 34 : 40, q.text === 'MISS' ? '#9aa3ad' : q.text === 'SICK!' ? '#ffe066' : '#7fd36b', 'center', FONT_D, 6); ctx.restore(); }
  // the battle bar: your half on the left, his on the right
  const bx = W / 2 - 300, by = 674, w = 600, k = clamp(r.health, 0, 1);
  rrect(bx - 4, by - 14, w + 8, 28, 12, INK, 0);
  rrect(bx, by - 10, w * k, 20, 10, '#7fd36b', 0); rrect(bx + w * k, by - 10, w * (1 - k), 20, 10, '#c8323a', 0);
  drawHeroIcon(g.players[0].char, bx + w * k - 26, by - 4, t);
  ell(bx + w * k + 26, by, 18, 18, '#d9dde2', 3.5); rrect(bx + w * k + 18, by - 6, 16, 6, 3, '#1b1b26', 0);
  const acc = r.hits + r.misses ? Math.round(r.hits / (r.hits + r.misses) * 100) : 100;
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Accuracy ' + acc + '%  ·  Combo ' + r.combo, W / 2, by - 30);
  // count-in before the first line
  if (now < 4 * r.beat && now > 0) { const c = 4 - Math.floor(now / r.beat); outlinedText(c > 1 ? noTr(String(c - 1)) : 'GO!', W / 2, 330, 90, '#ffe066', 'center', FONT_D, 10); }
  else if (now < 0.1 && g.state === 'fight') outlinedText('Arrow keys, WASD, D F J K, or tap the arrows!', W / 2, 330, 28, PAPER, 'center', FONT_B, 5, W - 100);
  ctx.restore();
}

// =================================================================
// CAPTAIN RICO — Enrique's pirate brother. Swords only on his ship: every star swings a cutlass.
// =================================================================
const SWORD_KIT = { attack: 'Cutlass', ex: 'Spin Slash', sup: 'Broadside', rate: 0.26, superType: 'barrage', barKind: 'slash', desc: 'A quick swing right in front of you.',
  fire(p, dx, dy, mx, my) { addBullet({ x: p.x + dx * 64, y: p.y - 62 + dy * 52, vx: dx * 160, vy: dy * 160, r: 54, dmg: 8.5, kind: 'slash', ang: Math.atan2(dy, dx), life: 0.13 }); sfx.dash(); },
  exFire(p, dx, dy, mx, my) { addBullet({ x: p.x, y: p.y - 60, vx: 0, vy: 0, r: 125, dmg: 13, kind: 'spin', life: 0.32, pierce: 0.1, hits: 3 }); },
  alt: { name: 'Thrust', desc: 'A long, narrow stab.', rate: 0.2, fire(p, dx, dy, mx, my) { addBullet({ x: p.x + dx * 110, y: p.y - 62 + dy * 80, vx: dx * 200, vy: dy * 200, r: 28, dmg: 5.5, kind: 'thrust', ang: Math.atan2(dy, dx), life: 0.12 }); sfx.dash(); } } };
function drawHeldSword(hx, hy, ang, swing) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang + (swing ? -0.6 : 0.3));
  shape(() => { ctx.moveTo(8, -4); ctx.quadraticCurveTo(46, -12, 70, -2); ctx.quadraticCurveTo(50, 2, 8, 4); ctx.closePath(); }, '#e3e8ec', 3);
  rrect(2, -12, 6, 24, 3, '#d9ad45', 2.5); ell(-2, 0, 5, 5, '#d9ad45', 2);
  ctx.restore();
}
function drawPirateBullet(b, t) {
  ctx.save(); ctx.translate(b.x, b.y);
  if (b.kind === 'slash') { ctx.rotate(b.ang || 0); const k = b.t / (b.life || 0.13); ctx.globalAlpha = 1 - k * 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-20, 0, b.r * 0.9, -1.1 + k, 1.1 - k * 0.5); ctx.stroke(); ctx.strokeStyle = b.tint ? b.tint[0] : '#bfe8ff'; ctx.lineWidth = 4; ctx.stroke(); }
  else if (b.kind === 'thrust') { ctx.rotate(b.ang || 0); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(30, 0); ctx.stroke(); star4(30, 0, 9, b.tint ? b.tint[0] : '#bfe8ff'); }
  else if (b.kind === 'spin') { ctx.rotate(b.t * 30); ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, b.r - i * 18, i * 2, i * 2 + 2.2); ctx.stroke(); } }
  else if (b.kind === 'laser') { ctx.rotate(Math.atan2(b.vy, b.vx)); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 12; rrect(-18, -3, 36, 6, 3, '#b8fbff', 0); }
  else if (b.kind === 'plasma') { ctx.shadowColor = '#ff3df2'; ctx.shadowBlur = 16; ell(0, 0, b.r, b.r, 'rgba(255,120,250,.85)', 0); ell(0, 0, b.r * 0.5, b.r * 0.5, '#ffffff', 0); }
  else if (b.kind === 'drone') { ctx.rotate(t * 8); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 10; shape(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.lineTo(Math.cos(a) * b.r, Math.sin(a) * b.r); } ctx.closePath(); }, '#2a3a5a', 0); ell(0, 0, b.r * 0.4, b.r * 0.4, '#00e5ff', 0); }
  ctx.restore();
}
const NEW6_SHOTS = ['slash', 'thrust', 'spin', 'laser', 'plasma', 'drone'];
const _drawNewBullet6 = drawNewBullet;
drawNewBullet = function (b, t) { if (NEW6_SHOTS.includes(b.kind)) { drawPirateBullet(b, t); return true; } return _drawNewBullet6(b, t); };
function drawCutlassHz(o) { ctx.save(); if (o.harmless) { ctx.globalAlpha = 0.25 + Math.sin(o.t * 40) * 0.15; ctx.fillStyle = o.pink ? PINK : '#ffffff'; ctx.fillRect(o.x, o.y, o.w, o.h); } else { ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.strokeStyle = o.pink ? PINK : '#ffffff'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(o.w * 0.3 * (o.dir || -1), 0, o.w * 0.55, -1.3, 1.3); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); }
function drawCannonballHz(o) { ctx.save(); ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r, o.pink ? PINK : '#2a2626', 4); shine(-o.r * 0.35, -o.r * 0.35, o.r * 0.3, o.r * 0.18, 0.5); ctx.restore(); }
function drawPBombHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.blast) { ctx.globalAlpha = 1 - o.t / 0.3; ell(0, 0, o.r, o.r, '#ff9a1f', 5); ell(0, 0, o.r * 0.6, o.r * 0.6, '#ffe066', 0); } else { ell(0, 0, o.r, o.r, '#2a2626', 3.5); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.quadraticCurveTo(6, -o.r - 8, 2, -o.r - 14); ctx.stroke(); if (Math.sin(t * 40) > 0) star4(2, -o.r - 16, 7, '#ffe066'); } ctx.restore(); }
function drawCrewParrotHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; ctx.scale(o.vx > 0 ? -1 : 1, 1); const f = Math.sin(t * 20) * 0.5; ctx.save(); ctx.rotate(-0.4 + f); ell(6, -12, 16, 7, '#1b1209', 3); ctx.restore(); ell(0, 0, 18, 14, '#4a2a6a', 3.5); ell(-14, -8, 11, 10, '#4a2a6a', 3); shape(() => { ctx.moveTo(-22, -8); ctx.quadraticCurveTo(-34, -6, -30, 2); ctx.lineTo(-22, -2); ctx.closePath(); }, '#f1c94a', 2); rrect(-22, -20, 18, 6, 2, '#1b1209', 0); ctx.restore(); }
function bossPirate(rm) {
  const b = baseBoss({ type: 'pirate', name: 'Captain Rico', x: 1000, rm, raise: 0, swing: null, face: -1, bN: 0, lunge: 0 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 130 - (b.swing ? b.swingY : 0), r: 92 }, { x: b.x + b.face * -10, y: FLOOR - 255 - (b.swing ? b.swingY : 0), r: 60 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 110 - (b.swing ? b.swingY : 0), r: 72 }];
  const combo = n => {
    b.raise = 0.5 / rm; sfx.whistle();
    for (let i = 0; i < n; i++) later(b, 0.5 / rm + i * 0.42 / rm, () => {
      b.lunge = 0.2; b.x = clamp(b.x + b.face * 70, 120, W - 120);
      const pink = i === n - 1 && Math.random() < 0.5, w = 190;
      addHz({ kind: 'cutlass', drw: drawCutlassHz, shape: 'rect', x: b.face < 0 ? b.x - w - 30 : b.x + 30, y: FLOOR - 200, w, h: 200, dir: b.face, noMove: true, keep: true, life: 0.16, pink });
      sfx.dash(); game.shake = 4;
    });
  };
  const bombs = n => { for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => { const p = targetP(), sx = b.x, sy = FLOOR - 260, v = lob(sx, sy, clamp(p.x + rnd(-80, 80), 40, W - 40), FLOOR - 16, 1.0 / Math.sqrt(rm), 1500); addHz({ kind: 'pbomb', drw: drawPBombHz, x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1500, r: 18, keep: true,
    upd(o, dt) { if (o.blast) { if (o.t > 0.3) o.dead = true; return; } if (o.y > FLOOR - 16) { o.y = FLOOR - 16; o.vx = 0; o.vy = 0; o.g = 0; o.noMove = true; o.fuse = (o.fuse || 0) + dt; if (o.fuse > 0.55) { o.blast = true; o.t = 0; o.r = 90; sfx.boom(); game.shake = 8; } } } }); }); };
  const cannons = list => list.forEach((high, i) => later(b, i * 0.75 / rm, () => { addHz({ kind: 'cball', drw: drawCannonballHz, x: W + 40, y: high ? FLOOR - 112 : FLOOR - 28, vx: -620 * rm, vy: 0, r: 22, pink: i === list.length - 1 && Math.random() < 0.4, keep: true, upd(o) { if (o.x < -60) o.dead = true; } }); sfx.boom(); }));
  const swingAcross = () => { const fromX = b.x, toX = b.x > W / 2 ? 230 : W - 230; b.swing = { t: 0, dur: 1.4 / rm, fromX, toX }; b.swingY = 0; sfx.whistle(); };
  const crew = n => { for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => addHz({ kind: 'crew', drw: drawCrewParrotHz, x: rnd(200, W - 200), y: -40, vx: 0, vy: 0, r: 20, shootHp: 4, keep: true, ph: rnd(0, 6),
    upd(o, dt) { const p = targetP(); if (o.t < 0.8) { o.vy = 220; o.vx = Math.sin(o.t * 4 + o.ph) * 120; } else { const dx = p.x - o.x, dy = (p.y - 50) - o.y, L = Math.hypot(dx, dy) || 1; o.vx = dx / L * 300 * rm; o.vy = dy / L * 300 * rm; } if (o.t > 6) o.dead = true; } })); };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { combo(2); b.next = 2.4 / rm; } else { cannons([false, true]); later(b, 0.4, () => bombs(2)); b.next = 2.8 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { swingAcross(); b.next = 2.6 / rm; }
      else if (k === 2) { combo(3); b.next = 2.6 / rm; }
      else { cannons([false, true, false]); bombs(1); b.next = 3.0 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { crew(4); combo(2); b.next = 3.0 / rm; }
      else if (k === 2) { swingAcross(); later(b, 1.6 / rm, () => bombs(3)); b.next = 3.4 / rm; }
      else { cannons([true, false, true, false]); later(b, 1.2, () => combo(3)); b.next = 3.6 / rm; }
    }
  };
  b.upd = dt => {
    b.raise = Math.max(0, b.raise - dt); b.lunge = Math.max(0, b.lunge - dt);
    if (!game || !b.alive) return;
    const p = targetP();
    if (b.swing) {
      const s = b.swing; s.t += dt; const k = clamp(s.t / s.dur, 0, 1);
      b.x = lerp(s.fromX, s.toX, k); b.swingY = Math.sin(k * Math.PI) * 170;
      if (k >= 1) { b.swing = null; b.swingY = 0; game.shake = 8; sfx.thud(); puff(b.x, FLOOR, 6); }
      return;
    }
    // he keeps a cutlass length away from you, on whichever side he is on
    b.face = p.x < b.x ? -1 : 1;
    if (b.raise <= 0 && b.lunge <= 0) { const want = clamp(p.x - b.face * 210, 120, W - 120); b.x += clamp(want - b.x, -150 * rm * dt, 150 * rm * dt); }
  };
  b.draw = t => drawCaptainRico(b, t);
  return b;
}
function drawCaptainRico(b, t) {
  const X = b.x + (b.alive ? 0 : Math.sin(t * 50) * 4), lift = b.swing ? b.swingY : 0, Y = FLOOR - lift, f = b.face;
  ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  ell(X, FLOOR + 6, 90, 12, 'rgba(0,0,0,.3)', 0);
  if (b.swing) { ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W / 2, -10); ctx.lineTo(X, Y - 300); ctx.stroke(); }
  ctx.translate(X, Y); ctx.scale(-f, 1); // drawn facing left; flipped when you are on his right
  // peg leg and boot
  rrect(-34, -70, 16, 70, 6, '#8a5a33', 4); ell(18, -8, 26, 12, '#1b1209', 4); limb(18, -70, 22, -40, 18, -14, 10, '#4a2a6a');
  // tail feathers
  for (let i = 0; i < 3; i++) shape(() => { ctx.moveTo(40, -90 + i * 10); ctx.lineTo(96, -40 + i * 16); ctx.lineTo(84, -30 + i * 16); ctx.lineTo(36, -76 + i * 10); ctx.closePath(); }, ['#1b1209', '#4a2a6a', '#c8323a'][i], 3);
  // body in a long red captain's coat
  shape(() => { ctx.moveTo(-60, -60); ctx.quadraticCurveTo(-74, -190, -10, -210); ctx.quadraticCurveTo(66, -200, 62, -60); ctx.closePath(); }, '#a3161f', 5);
  ell(-2, -140, 36, 62, '#f1c94a', 0);
  for (const y of [-180, -150, -120, -90]) ell(-44, y, 5, 5, '#f1c94a', 2);
  rrect(-62, -96, 124, 16, 4, '#1b1209', 3); rrect(-10, -100, 22, 24, 4, '#d9ad45', 3);
  // the cutlass arm
  const up = b.raise > 0 ? 1 : 0, sw = b.lunge > 0;
  const ax = -70, ay = up ? -290 : sw ? -150 : -170;
  limb(-40, -180, -70, -190, ax, ay, 12, '#4a2a6a'); glove(ax, ay, 13, up ? -1.9 : sw ? Math.PI : -2.6);
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(up ? -1.7 : sw ? Math.PI + 0.2 : -2.4); shape(() => { ctx.moveTo(10, -6); ctx.quadraticCurveTo(80, -22, 120, -2); ctx.quadraticCurveTo(80, 4, 10, 6); ctx.closePath(); }, '#e3e8ec', 4); rrect(2, -16, 8, 32, 3, '#d9ad45', 3); ctx.restore();
  if (b.raise > 0 && Math.sin(t * 40) > 0) star4(ax - 60, ay - 60, 14, '#ffffff');
  // the head: a dark parrot, like Enrique but purple and black, with a gold earring and an eyepatch
  const hy = -255;
  for (let i = 0; i < 3; i++) shape(() => { ctx.moveTo(14 + i * 8, hy - 50); ctx.quadraticCurveTo(26 + i * 6, hy - 92, 44 + i * 6, hy - 96); ctx.quadraticCurveTo(30 + i * 6, hy - 70, 22 + i * 8, hy - 50); ctx.closePath(); }, ['#1b1209', '#4a2a6a', '#c8323a'][i], 3);
  headBall(4, hy, 62, 60, '#4a2a6a');
  ell(-16, hy - 6, 26, 28, '#f1dcb0', 0);
  shape(() => { ctx.moveTo(-36, hy - 22); ctx.quadraticCurveTo(-100, hy - 26, -94, hy + 34); ctx.quadraticCurveTo(-76, hy + 16, -36, hy + 18); ctx.closePath(); }, '#f1c94a', 4);
  shape(() => { ctx.moveTo(-36, hy + 14); ctx.quadraticCurveTo(-64, hy + 18, -70, hy + 38); ctx.quadraticCurveTo(-46, hy + 40, -32, hy + 28); ctx.closePath(); }, '#3a2614', 3.5);
  const p = game ? lookP() : { x: 300, y: FLOOR };
  if (b.alive) pieEye(-14, hy - 12, 13, 16, -1, clamp((p.y - 60 - (Y + hy)) / 300, -1, 1), { lw: 3.5, pcol: b.phase === 3 ? '#7a0d10' : INK }); else { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-26, hy - 24); ctx.lineTo(-2, hy); ctx.moveTo(-2, hy - 24); ctx.lineTo(-26, hy); ctx.stroke(); }
  ell(22, hy - 10, 14, 12, '#1b1209', 3); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, hy - 40); ctx.lineTo(60, hy + 6); ctx.stroke();
  ctx.save(); ctx.translate(-20, hy - 38); ctx.rotate(-0.4 + (b.phase === 3 ? 0.2 : 0)); rrect(-22, -5, 44, 10, 5, INK, 0); ctx.restore();
  ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(46, hy + 26, 9, 0, TAU); ctx.stroke();
  // the pirate hat
  ctx.save(); ctx.translate(6, hy - 58); ctx.rotate(0.08);
  shape(() => { ctx.moveTo(-100, 8); ctx.quadraticCurveTo(-60, -60, 0, -64); ctx.quadraticCurveTo(60, -60, 100, 8); ctx.quadraticCurveTo(0, -14, -100, 8); }, '#1b1209', 4);
  ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-90, 4); ctx.quadraticCurveTo(0, -18, 90, 4); ctx.stroke();
  ell(0, -34, 14, 12, '#fbf7ee', 2.5); ell(-5, -36, 3, 3, INK, 0); ell(5, -36, 3, 3, INK, 0);
  ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(18, -4); ctx.moveTo(18, -16); ctx.lineTo(-18, -4); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// =================================================================
// CAPTAIN JET LAG — the last big trip: a flying boss over Paris, then London, then Rome
// =================================================================
const CITIES = ['Paris', 'London', 'Rome'];
function drawCroissantHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 9); shape(() => { ctx.arc(0, 0, o.r, Math.PI * 0.15, Math.PI * 0.85, true); ctx.arc(0, o.r * 0.2, o.r * 0.55, Math.PI * 0.8, Math.PI * 0.2); ctx.closePath(); }, o.pink ? PINK : '#e0a050', 3.5); ctx.strokeStyle = 'rgba(122,74,38,.6)'; ctx.lineWidth = 2; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(Math.sin(a) * o.r * 0.6, -Math.cos(a) * o.r * 0.6); ctx.lineTo(Math.sin(a) * o.r, -Math.cos(a) * o.r); ctx.stroke(); } ctx.restore(); }
function drawBaguetteHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 7 + o.ph); rrect(-34, -8, 68, 16, 8, o.pink ? PINK : '#d99a4a', 3); ctx.strokeStyle = 'rgba(122,74,38,.6)'; ctx.lineWidth = 2; for (const x of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(x - 6, -5); ctx.lineTo(x + 4, 5); ctx.stroke(); } ctx.restore(); }
function drawTeacupHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 5 + o.ph); shape(() => { ctx.moveTo(-16, -10); ctx.lineTo(16, -10); ctx.quadraticCurveTo(14, 12, 0, 12); ctx.quadraticCurveTo(-14, 12, -16, -10); }, o.pink ? PINK : '#fbf7ee', 3); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(18, -2, 6, -1.3, 1.3); ctx.stroke(); ell(0, 14, 22, 5, '#fbf7ee', 2.5); ctx.restore(); }
function drawParaHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(2)'; shape(() => { ctx.moveTo(-40, -30); ctx.quadraticCurveTo(0, -80, 40, -30); ctx.closePath(); }, '#1b1b26', 3.5); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(0, 6); ctx.lineTo(38, -30); ctx.stroke(); ell(0, 14, 14, 16, '#c8323a', 3); ell(0, -6, 10, 10, '#fde6d0', 2.5); rrect(-9, -20, 18, 8, 3, '#1b1209', 0); ctx.restore(); }
function drawBusHz(o) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.18 + Math.sin(o.t * 30) * 0.1; ctx.fillStyle = '#c8323a'; ctx.fillRect(0, o.y, W, o.h); ctx.restore(); return; }
  ctx.translate(o.x, o.y);
  rrect(0, 0, o.w, o.h, 14, '#c8323a', 5); ctx.fillStyle = '#1b1209'; ctx.fillRect(10, o.h / 2 - 3, o.w - 20, 6);
  for (let i = 0; i < 5; i++) { rrect(18 + i * 38, 10, 28, 26, 4, '#ffe9a8', 2.5); rrect(18 + i * 38, o.h / 2 + 8, 28, 24, 4, '#ffe9a8', 2.5); }
  for (const wx of [40, o.w - 40]) ell(wx, o.h, 16, 16, '#2a2626', 4);
  ctx.restore();
}
function drawPizzaHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 6 + o.ph); shape(() => { ctx.moveTo(0, -o.r); ctx.lineTo(o.r * 0.8, o.r * 0.7); ctx.quadraticCurveTo(0, o.r * 0.95, -o.r * 0.8, o.r * 0.7); ctx.closePath(); }, o.pink ? PINK : '#f1c94a', 3.5); for (const [x, y] of [[0, 0], [-8, 10], [9, 12]]) ell(x, y, 5, 5, '#c8323a', 1.5); ctx.restore(); }
function drawColumnHz(o) { ctx.save(); if (o.harmless) { ctx.globalAlpha = 0.3 + Math.sin(o.t * 30) * 0.2; ctx.fillStyle = '#fff1a8'; ctx.fillRect(o.x, 0, o.w, 20); ctx.restore(); return; } rrect(o.x, o.y, o.w, o.h, 6, '#efe6d0', 4); ctx.strokeStyle = 'rgba(27,18,9,.3)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(o.x + k * o.w / 4, o.y + 10); ctx.lineTo(o.x + k * o.w / 4, o.y + o.h - 10); ctx.stroke(); } rrect(o.x - 8, o.y + o.h - 16, o.w + 16, 16, 4, '#efe6d0', 3.5); ctx.restore(); }
function drawShieldHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 4); ell(0, 0, o.r, o.r, o.pink ? PINK : '#c8323a', 4); ell(0, 0, o.r * 0.6, o.r * 0.6, '#d9ad45', 3); ell(0, 0, o.r * 0.22, o.r * 0.22, '#d9ad45', 2); ctx.restore(); }
function drawSuitcaseHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(t * 6 + o.ph) * 0.5);
  rrect(-20, -14, 40, 28, 5, o.pink ? PINK : '#a0552d', 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(8, -14); ctx.stroke();
  if (!o.pink) { ctx.fillStyle = '#f1c94a'; ctx.fillRect(-20, -3, 40, 6); }
  ctx.restore();
}
function drawRivalHz(o, t) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.18 + Math.sin(o.t * 30) * 0.1; ctx.fillStyle = '#c8323a'; ctx.fillRect(0, o.y, W, o.h); ctx.restore(); return; }
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  ctx.translate(cx, cy);
  shape(() => { ctx.moveTo(-100, -6); ctx.lineTo(-120, -34); ctx.lineTo(-96, -34); ctx.lineTo(-70, -8); ctx.closePath(); }, '#3b3a3d', 3);
  ell(0, 0, 110, 22, '#5a5a66', 4);
  shape(() => { ctx.moveTo(-20, 4); ctx.lineTo(30, 34); ctx.lineTo(48, 34); ctx.lineTo(24, 4); ctx.closePath(); }, '#3b3a3d', 3);
  ell(104, 0, 10, 16, INK, 0);
  ctx.save(); ctx.translate(112, 0); ctx.rotate(t * 40); rrect(-3, -24, 6, 48, 3, '#e9dcc0', 1.5); ctx.restore();
  ell(34, -8, 12, 9, '#bfe8ff', 2.5);
  // goggles and a grin on the nose: the Baron's cousin
  ell(70, -4, 9, 9, '#fffaf0', 2.5); ell(72, -4, 4, 4, INK, 0);
  ctx.restore();
}
function bossJet(rm) {
  const b = baseBoss({ type: 'jet', name: 'Captain Jet Lag', x: 1040, y: 330, rm, hy: 330, city: 0, cityT: 0, cN: 0 });
  b.hurt = () => [{ x: b.x, y: b.y, r: 115 }, { x: b.x - 150, y: b.y - 10, r: 70 }];
  b.contact = () => [{ x: b.x, y: b.y, r: 105 }];
  const fling = (kind, drw, n, sp, spread, r, extra) => { const p = targetP(), sx = b.x - 180, sy = b.y, a0 = Math.atan2((p.y - 30) - sy, p.x - sx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; addHz(Object.assign({ kind, drw, x: sx, y: sy, vx: Math.cos(a) * sp * rm, vy: Math.sin(a) * sp * rm, r, ph: rnd(0, 6), pink: i === (n >> 1) && Math.random() < 0.5 }, extra || {})); } sfx.toot(); };
  const croissants = () => { for (let i = 0; i < 3; i++) later(b, i * 0.35, () => { const p = targetP(), sx = b.x - 160, sy = b.y + rnd(-60, 60), dx = p.x - sx, dy = (p.y - 30) - sy, L = Math.hypot(dx, dy) || 1; addHz({ kind: 'croissant', drw: drawCroissantHz, x: sx, y: sy, vx: dx / L * 700 * rm, vy: dy / L * 700 * rm, r: 24, keep: true, ddx: dx / L, ddy: dy / L, pink: i === 2, upd(o, dt) { o.vx -= o.ddx * 700 * rm * dt; o.vy -= o.ddy * 700 * rm * dt; if (o.t > 2.6) o.dead = true; } }); }); };
  const bus = () => { const p = targetP(), y = clamp(p.y - 80, 90, FLOOR - 60); addHz({ kind: 'bus', drw: drawBusHz, shape: 'rect', x: W + 20, y, w: 230, h: 110, vx: 0, vy: 0, harmless: true, noMove: true, keep: true, upd(o, dt) { if (o.t > 0.85 / rm) { if (o.harmless) { o.harmless = false; sfx.boom(); } o.x -= 1100 * rm * dt; if (o.x < -260) o.dead = true; } } }); };
  const paras = n => { for (let i = 0; i < n; i++) later(b, i * 0.45, () => addHz({ kind: 'para', drw: drawParaHz, x: rnd(200, W - 200), y: -60, vx: 0, vy: 0, r: 24, shootHp: 6, keep: true, ph: rnd(0, 6), upd(o, dt) { const p = targetP(); o.vy = 90 * rm; o.vx = clamp((p.x - o.x) * 0.5, -120, 120) + Math.sin(o.t * 2 + o.ph) * 50; if (o.y > H + 40) o.dead = true; } })); };
  const columns = () => { const n = 7, gap = rint(1, n - 2); for (let i = 0; i < n; i++) { if (i === gap) continue; const w = 110, x = 40 + i * 150; addHz({ kind: 'column', drw: drawColumnHz, shape: 'rect', x, y: -260, w, h: 240, harmless: true, noMove: true, keep: true, upd(o, dt) { if (o.t > 0.8 / rm) { o.harmless = false; o.y += 900 * rm * dt; if (o.y > H + 40) o.dead = true; } } }); } sfx.thud(); };
  const shields = n => { for (let i = 0; i < n; i++) later(b, i * 0.5, () => addHz({ kind: 'gshield', drw: drawShieldHz, x: b.x - 160, y: b.y, vx: -rnd(320, 420) * rm, vy: (i % 2 ? 1 : -1) * rnd(220, 320), r: 28, keep: true, pink: i === n - 1, upd(o) { if (o.y < 60 || o.y > FLOOR + 40) o.vy = -o.vy; if (o.x < -60) o.dead = true; } })); };
  // a ring of suitcases bursts out of the cargo hold, with one gap to fly through
  const luggage = (n = 14) => { const gap = rint(0, n - 1), a0 = rnd(0, TAU); for (let i = 0; i < n; i++) { if (i === gap || i === (gap + 1) % n) continue; const a = a0 + i / n * TAU; addHz({ kind: 'bag', drw: drawSuitcaseHz, x: b.x - 60, y: b.y, vx: Math.cos(a) * 330 * rm, vy: Math.sin(a) * 330 * rm, r: 20, ph: rnd(0, 6), pink: i === (gap + n / 2) % n }); } sfx.boom(); game.shake = 6; };
  // a rival plane screams across the row you are flying in (a red stripe warns first)
  const rival = () => { const p = targetP(), y = clamp(p.y - 60, 80, FLOOR - 80); addHz({ kind: 'rival', drw: drawRivalHz, shape: 'rect', x: -260, y, w: 220, h: 70, harmless: true, noMove: true, keep: true, upd(o, dt) { if (o.t > 0.9 / rm) { if (o.harmless) { o.harmless = false; sfx.dash(); } o.x += 1250 * rm * dt; if (o.x > W + 40) o.dead = true; } } }); };
  b.attack = () => {
    const c = b.cycle; b.hy = rnd(200, 460);
    // the last stretch: TURBULENCE. All three cities at once
    if (b.turb) {
      const k = c % 4;
      if (k === 1) { luggage(16); later(b, 1.0 / rm, rival); b.next = 2.6 / rm; }
      else if (k === 2) { columns(); later(b, 0.9, bus); b.next = 2.8 / rm; }
      else if (k === 3) { croissants(); later(b, 0.6, () => shields(2)); later(b, 1.3, rival); b.next = 2.8 / rm; }
      else { rival(); later(b, 0.5 / rm, rival); later(b, 1.2, () => fling('pizza', drawPizzaHz, 7, 500, 0.17, 22)); b.next = 2.8 / rm; }
      return;
    }
    if (c % 4 === 3) { if (b.phase === 1) { luggage(12); } else if (b.phase === 2) { rival(); later(b, 0.9, () => luggage(14)); } else { luggage(14); later(b, 0.8 / rm, rival); later(b, 1.5 / rm, rival); } b.next = 2.8 / rm; return; }
    if (b.phase === 1) { // Paris
      const k = c % 3;
      if (k === 1) croissants(); else if (k === 2) fling('baguette', drawBaguetteHz, 3, 520, 0.22, 26); else { fling('baguette', drawBaguetteHz, 5, 460, 0.18, 26); later(b, 0.8, croissants); }
      b.next = 2.4 / rm;
    } else if (b.phase === 2) { // London
      const k = c % 3;
      if (k === 1) { bus(); later(b, 1.1, () => fling('teacup', drawTeacupHz, 5, 480, 0.2, 18)); } else if (k === 2) { paras(3); fling('teacup', drawTeacupHz, 3, 520, 0.25, 18); } else { bus(); later(b, 1.3, bus); }
      b.next = 2.8 / rm;
    } else { // Rome
      const k = c % 3;
      if (k === 1) { columns(); later(b, 1.4, () => fling('pizza', drawPizzaHz, 5, 480, 0.2, 22)); } else if (k === 2) shields(3); else { columns(); later(b, 1.2, () => shields(2)); }
      b.next = 3.0 / rm;
    }
  };
  b.onPhase = n => { b.city = n - 1; b.cityT = 0; toast('Next stop: ' + CITIES[n - 1].toUpperCase() + '!'); sfx.announce(); };
  b.upd = dt => {
    if (b.alive && b.phase === 3 && !b.turb && game && game.diff > 0 && b.hp / b.maxHp <= 0.15) {
      b.turb = true; b.timers = []; b.trans = 2; b.next = 0.4; b.cycle = 0;
      game.shake = 18; sfx.announce(); toast('TURBULENCE! Hold on tight!');
    }
    if (b.turb && game) game.shake = Math.max(game.shake, 2.5);
    b.cityT += dt;
    if (b.alive) { b.y += (b.hy + Math.sin(b.t * 1.5) * 30 - b.y) * Math.min(1, dt * 1.2); b.x = 1040 + Math.sin(b.t * 0.7) * 40; }
    else { b.y += 160 * dt; b.x += 60 * dt; }
  };
  b.draw = t => drawJetLag(b, t);
  return b;
}
function drawJetLag(b, t) {
  const X = b.x, Y = b.y, p = game ? lookP() : { x: 300, y: 300 };
  ctx.save(); ctx.translate(X, Y); if (b.flash > 0) ctx.filter = 'brightness(1.5)'; if (!b.alive) ctx.rotate(0.3);
  // tail, wings and the body of a big 1930s airliner, nose to the left
  shape(() => { ctx.moveTo(150, -20); ctx.lineTo(240, -110); ctx.lineTo(260, -110); ctx.lineTo(230, -10); ctx.closePath(); }, '#c8323a', 5);
  shape(() => { ctx.moveTo(-20, 20); ctx.lineTo(80, 120); ctx.lineTo(140, 120); ctx.lineTo(90, 20); ctx.closePath(); }, '#9aa3ad', 5);
  shape(() => { ctx.moveTo(-200, 0); ctx.quadraticCurveTo(-200, -70, -100, -74); ctx.lineTo(200, -40); ctx.quadraticCurveTo(250, -30, 250, 0); ctx.quadraticCurveTo(250, 30, 200, 40); ctx.lineTo(-100, 74); ctx.quadraticCurveTo(-200, 70, -200, 0); }, '#e3e8ec', 6);
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-120, 10, 340, 12);
  for (let i = 0; i < 6; i++) ell(-40 + i * 40, -10, 11, 12, '#7ec8ff', 3);
  shape(() => { ctx.moveTo(-40, -30); ctx.lineTo(60, -150); ctx.lineTo(110, -150); ctx.lineTo(70, -30); ctx.closePath(); }, '#9aa3ad', 5);
  // propellers
  for (const [px, py] of [[-205, 0], [60, -120]]) { ctx.save(); ctx.translate(px, py); ctx.scale(1, Math.abs(Math.sin(t * 30)) + 0.1); rrect(-4, -54, 8, 108, 3, INK, 0); ctx.restore(); ell(px, py, 9, 9, '#d9ad45', 3); }
  // the face on the nose
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - Y) / 300, -1, 1);
  if (b.alive) { pieEye(-150, -22, 17, 22, lx, ly, { lw: 3.5 }); pieEye(-108, -22, 15, 20, lx, ly, { lw: 3.5 }); } else { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-150, -108]) { ctx.beginPath(); ctx.moveTo(ex - 10, -32); ctx.lineTo(ex + 10, -12); ctx.moveTo(ex + 10, -32); ctx.lineTo(ex - 10, -12); ctx.stroke(); } }
  shape(() => { ctx.moveTo(-170, 26); ctx.quadraticCurveTo(-130, 48, -90, 26); }, null, 5);
  // a different look in every city
  const c = b.city;
  if (c === 0) { ctx.save(); ctx.translate(-110, -66); ctx.rotate(-0.3); ell(0, 0, 50, 16, '#1b1b26', 4); ell(10, -12, 6, 6, '#1b1b26', 2); ctx.restore(); ctx.save(); ctx.translate(-130, 50); stripes(-40, -8, 80, 16, ['#1b1b26', '#fbf7ee'], 8); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-40, -8, 80, 16); ctx.restore(); }
  else if (c === 1) { ctx.save(); ctx.translate(-110, -80); ell(0, 14, 50, 10, '#1b1b26', 4); shape(() => { ctx.moveTo(-28, 14); ctx.quadraticCurveTo(-30, -26, 0, -28); ctx.quadraticCurveTo(30, -26, 28, 14); ctx.closePath(); }, '#1b1b26', 4); ctx.fillStyle = '#c8323a'; ctx.fillRect(-28, 2, 56, 6); ctx.restore(); shape(() => { ctx.moveTo(-150, 0); ctx.quadraticCurveTo(-130, 6, -110, 0); }, null, 4); }
  else { ctx.save(); ctx.translate(-120, -70); for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.32; ell(Math.cos(a) * 46, Math.sin(a) * 26 + 20, 13, 7, '#4f8f3a', 2.5, a + Math.PI / 2); } ctx.restore(); }
  ctx.restore();
}
// the three cities scroll past underneath (each act is a new city)
function drawCity(c, t, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  const skies = [['#f6b8c8', '#ffe3c8'], ['#8a98ad', '#d6dde6'], ['#f6b04a', '#ffe8a8']], s = skies[c];
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, s[0]); sky.addColorStop(1, s[1]); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const scroll = (sp, span) => ((-t * sp) % span + span) % span;
  // far landmarks
  const far = scroll(40, 900);
  for (let i = -1; i < 3; i++) {
    const x = far + i * 900;
    ctx.fillStyle = 'rgba(80,60,90,.45)'; ctx.strokeStyle = 'rgba(27,18,9,.5)'; ctx.lineWidth = 4;
    if (c === 0) { // the Eiffel Tower
      ctx.beginPath(); ctx.moveTo(x + 300, 640); ctx.lineTo(x + 370, 300); ctx.lineTo(x + 385, 120); ctx.lineTo(x + 400, 300); ctx.lineTo(x + 470, 640); ctx.lineTo(x + 430, 640); ctx.quadraticCurveTo(x + 385, 540, x + 340, 640); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 355, 420); ctx.lineTo(x + 415, 420); ctx.moveTo(x + 368, 320); ctx.lineTo(x + 402, 320); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 700, 540, 70, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillRect(x + 690, 440, 20, 40);
    } else if (c === 1) { // the clock tower and the bridge
      ctx.fillRect(x + 340, 200, 70, 440); ctx.strokeRect(x + 340, 200, 70, 440); ctx.beginPath(); ctx.moveTo(x + 336, 200); ctx.lineTo(x + 375, 110); ctx.lineTo(x + 414, 200); ctx.closePath(); ctx.fill(); ctx.stroke();
      ell(x + 375, 250, 24, 24, 'rgba(255,240,200,.8)', 3);
      for (const bx of [560, 760]) { ctx.fillRect(x + bx, 360, 60, 280); ctx.strokeRect(x + bx, 360, 60, 280); ctx.beginPath(); ctx.moveTo(x + bx - 4, 360); ctx.lineTo(x + bx + 30, 300); ctx.lineTo(x + bx + 64, 360); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillRect(x + 560, 470, 260, 18); ctx.strokeRect(x + 560, 470, 260, 18);
    } else { // the Colosseum and a dome
      ctx.beginPath(); ctx.moveTo(x + 220, 640); ctx.lineTo(x + 220, 420); ctx.quadraticCurveTo(x + 400, 360, x + 580, 420); ctx.lineTo(x + 580, 640); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,200,.5)'; for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(x + 250 + k * 42, 455 + r * 55, 12, 18, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(80,60,90,.45)'; ctx.beginPath(); ctx.arc(x + 760, 520, 80, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillRect(x + 680, 520, 160, 120);
    }
  }
  // near rooftops
  const near = scroll(160, 640), roof = ['#5a3d6b', '#4a5168', '#a8622e'][c];
  for (let i = -1; i < 4; i++) {
    const x = near + i * 640;
    for (let k = 0; k < 5; k++) {
      const bx = x + k * 128, h = 90 + ((k * 37 + i * 13) % 70) + (c === 1 ? 20 : 0);
      ctx.fillStyle = roof; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(bx, H - h, 122, h); ctx.strokeRect(bx, H - h, 122, h);
      if (c === 0) { ctx.fillStyle = '#7a8aa0'; ctx.beginPath(); ctx.moveTo(bx - 4, H - h); ctx.lineTo(bx + 20, H - h - 30); ctx.lineTo(bx + 100, H - h - 30); ctx.lineTo(bx + 126, H - h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      if (c === 2) { ctx.fillStyle = '#c8623a'; ctx.beginPath(); ctx.moveTo(bx - 6, H - h); ctx.lineTo(bx + 61, H - h - 26); ctx.lineTo(bx + 128, H - h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,233,168,.8)'; for (let w = 0; w < 3; w++) ctx.fillRect(bx + 16 + w * 36, H - h + 24, 18, 22);
    }
  }
  if (c === 1) { ctx.fillStyle = 'rgba(230,235,240,.35)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(((i * 400 - t * 30) % 1600 + 1600) % 1600 - 200, 420 + i * 60, 260, 40, 0, 0, TAU); ctx.fill(); } }
  ctx.restore();
}
const _drawFlyBg6 = drawFlyBg;
drawFlyBg = function (g, t) {
  if (g.type !== 'jet') { _drawFlyBg6(g, t); return; }
  const b = g.boss, c = b.city || 0, k = clamp((b.cityT || 0) / 1.5, 0, 1);
  if (c > 0 && k < 1) drawCity(c - 1, t, 1);
  drawCity(c, t, c > 0 ? k : 1);
  if (b.cityT < 2.2 && b.alive) { ctx.save(); ctx.globalAlpha = clamp(2.2 - b.cityT, 0, 1); outlinedText(CITIES[c].toUpperCase(), W / 2, 150, 80, '#ffe066', 'center', FONT_D, 10); ctx.restore(); }
};

// =================================================================
// NOVA — an AI from the year 3000. This fight is drawn like a modern game: smooth glowing shapes,
// no old-film grain. Beat it and Byte the robot joins your troupe.
// =================================================================
function glowFill(col, blur) { ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.fillStyle = col; }
function drawLaserHz(o, t) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.5 + Math.sin(o.t * 40) * 0.3; ctx.strokeStyle = '#ff3d7f'; ctx.lineWidth = 2; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(0, o.y + o.h / 2); ctx.lineTo(W, o.y + o.h / 2); ctx.stroke(); }
  else { const gr = ctx.createLinearGradient(0, o.y, 0, o.y + o.h); gr.addColorStop(0, 'rgba(255,61,127,.0)'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, 'rgba(255,61,127,.0)'); ctx.shadowColor = '#ff3d7f'; ctx.shadowBlur = 30; ctx.fillStyle = gr; ctx.fillRect(0, o.y, W, o.h); }
  ctx.restore();
}
function drawWallHz(o) { ctx.save(); const gr = ctx.createLinearGradient(o.x, 0, o.x + o.w, 0); gr.addColorStop(0, 'rgba(0,229,255,.15)'); gr.addColorStop(0.5, 'rgba(0,229,255,.75)'); gr.addColorStop(1, 'rgba(0,229,255,.15)'); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 24; ctx.fillStyle = gr; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; for (let y = o.y + 12; y < o.y + o.h; y += 24) { ctx.beginPath(); ctx.moveTo(o.x + 6, y); ctx.lineTo(o.x + o.w - 6, y); ctx.stroke(); } ctx.restore(); }
function drawDroneHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.globalAlpha = 0.6; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 16; const g = ctx.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#3a4a7a'); g.addColorStop(1, '#141a33'); ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t; ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#00e5ff'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.restore(); }
function drawPelletHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.shadowColor = o.pink ? '#ff5fa8' : '#ffb800'; ctx.shadowBlur = 16; ctx.fillStyle = o.pink ? '#ff9ad0' : '#fff2a8'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); ctx.restore(); }
function drawDataCubeHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 3 + o.ph); ctx.shadowColor = o.pink ? '#ff5fa8' : '#7c5cff'; ctx.shadowBlur = 18; ctx.fillStyle = o.pink ? 'rgba(255,120,200,.85)' : 'rgba(124,92,255,.8)'; ctx.fillRect(-o.r, -o.r, o.r * 2, o.r * 2); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.strokeRect(-o.r, -o.r, o.r * 2, o.r * 2); ctx.restore(); }
function drawMissileHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx)); if (o.flash > 0) ctx.globalAlpha = 0.6; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 18; ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(-26, -5); ctx.lineTo(-40 - Math.random() * 12, 0); ctx.lineTo(-26, 5); ctx.fill(); ctx.fillStyle = '#e3e8ec'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(4, -8); ctx.lineTo(-24, -8); ctx.lineTo(-24, 8); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
function bossAI(rm) {
  const b = baseBoss({ type: 'ai', name: 'NOVA', x: 960, y: 300, rm, hx: 960, hy: 300, glitch: 0, talk: 0, mN: 0 });
  b.hurt = () => [{ x: b.x, y: b.y, r: 112 }];
  b.contact = () => [{ x: b.x, y: b.y, r: 90 }];
  const laser = (high, delay) => later(b, delay || 0, () => { addHz({ kind: 'laser', drw: drawLaserHz, shape: 'rect', x: 0, y: high ? FLOOR - 150 : FLOOR - 58, w: W, h: high ? 64 : 58, noMove: true, keep: true, harmless: true,
    upd(o) { const at = 0.85 / rm; if (o.harmless && o.t > at) { o.harmless = false; sfx.sup(); game.shake = 6; } if (o.t > at + 0.55) o.dead = true; } }); b.talk = 1; });
  const drones = n => { for (let i = 0; i < n; i++) later(b, i * 0.4, () => { const tx = rnd(380, 820), ty = rnd(160, 380); addHz({ kind: 'drone', drw: drawDroneHz, x: b.x, y: b.y, vx: 0, vy: 0, r: 22, shootHp: 6, keep: true, tx, ty, cd: 1.2,
    upd(o, dt) { o.x += (o.tx - o.x) * Math.min(1, dt * 2); o.y += (o.ty + Math.sin(o.t * 3) * 20 - o.y) * Math.min(1, dt * 2); o.cd -= dt; if (o.cd <= 0) { o.cd = 1.6 / rm; const v = aimAt(o.x, o.y, targetP(), 380 * rm); addHz({ kind: 'pellet', drw: drawPelletHz, x: o.x, y: o.y, vx: v.vx, vy: v.vy, r: 9, pink: ++b.mN % 5 === 0 }); } if (o.t > 9) o.dead = true; } }); }); };
  const firewalls = n => { for (let i = 0; i < n; i++) later(b, i * 0.95 / rm, () => { const tall = i % 2 === 0; addHz({ kind: 'wall', drw: drawWallHz, shape: 'rect', x: W + 20, y: tall ? 0 : FLOOR - 70, w: 46, h: tall ? FLOOR - 110 : 70, vx: -470 * rm, vy: 0, keep: true, upd(o) { if (o.x < -80) o.dead = true; } }); sfx.tick(); }); };
  const dataRain = () => { for (let w = 0; w < 3; w++) later(b, w * 0.55 / rm, () => { const n = 12, gap = rint(1, n - 2); for (let i = 0; i < n; i++) { if (i === gap) continue; addHz({ kind: 'cube', drw: drawDataCubeHz, x: 40 + i * 76 + rnd(-10, 10), y: -30, vx: 0, vy: 330 * rm, r: 13, ph: rnd(0, 6), pink: i === (gap + 5) % n }); } sfx.tick(); }); };
  const missiles = n => { for (let i = 0; i < n; i++) later(b, i * 0.5, () => addHz({ kind: 'missile', drw: drawMissileHz, x: b.x - 60, y: b.y + rnd(-60, 60), vx: -300, vy: rnd(-200, 200), r: 16, shootHp: 3, keep: true,
    upd(o, dt) { const p = targetP(), want = Math.atan2((p.y - 50) - o.y, p.x - o.x), cur = Math.atan2(o.vy, o.vx); let da = want - cur; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = cur + clamp(da, -2.2 * dt, 2.2 * dt), sp = 380 * rm; o.vx = Math.cos(na) * sp; o.vy = Math.sin(na) * sp; if (o.t > 5) { o.dead = true; puff(o.x, o.y, 4); } } })); };
  const burstRing = () => { const n = 16; for (let i = 0; i < n; i++) { const a = i / n * TAU + b.t; addHz({ kind: 'pellet', drw: drawPelletHz, x: b.x, y: b.y, vx: Math.cos(a) * 260 * rm, vy: Math.sin(a) * 260 * rm, r: 9, pink: i % 8 === 0 }); } sfx.toot(); };
  b.attack = () => {
    const c = b.cycle; b.hx = rnd(880, 1060); b.hy = rnd(220, 340);
    if (b.phase === 1) {
      if (c % 2) { laser(Math.random() < 0.5); laser(Math.random() < 0.5, 1.3 / rm); b.next = 2.8 / rm; } else { drones(2); b.next = 2.8 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { firewalls(4); b.next = 3.6 / rm; } else if (k === 2) { dataRain(); b.next = 3.0 / rm; } else { drones(2); laser(Math.random() < 0.5, 0.6); b.next = 3.0 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { missiles(3); burstRing(); b.next = 3.0 / rm; } else if (k === 2) { firewalls(3); later(b, 1.0, burstRing); b.next = 3.4 / rm; } else { laser(true); laser(false, 1.1 / rm); dataRain(); b.next = 3.6 / rm; }
    }
  };
  b.onPhase = n => { b.glitch = 1.2; if (n === 3) toast('OVERCLOCK!'); };
  b.upd = dt => {
    b.glitch = Math.max(0, b.glitch - dt); b.talk = Math.max(0, b.talk - dt * 2);
    if (b.phase === 3 && Math.random() < dt * 0.8) b.glitch = 0.25;
    if (b.alive) { b.x += (b.hx - b.x) * Math.min(1, dt * 1.4); b.y += (b.hy + Math.sin(b.t * 2.2) * 20 - b.y) * Math.min(1, dt * 2); }
  };
  b.draw = t => drawNova(b, t);
  return b;
}
function drawNova(b, t) {
  const col = b.phase === 3 ? '#ff5a3d' : b.phase === 2 ? '#ff3df2' : '#00e5ff';
  const gx = b.glitch > 0 ? rnd(-10, 10) : 0, X = b.x + gx, Y = b.y + (b.alive ? 0 : b.dying * 50);
  ctx.save(); if (!b.alive) ctx.globalAlpha = Math.max(0, 1 - b.dying / 2);
  // soft glow
  const halo = ctx.createRadialGradient(X, Y, 20, X, Y, 240); halo.addColorStop(0, col + '88'); halo.addColorStop(1, col + '00'); ctx.fillStyle = halo; ctx.fillRect(X - 240, Y - 240, 480, 480);
  // three rings turning around the core
  ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(X, Y); ctx.rotate(t * (0.6 + i * 0.4) * (i % 2 ? -1 : 1) + i); ctx.scale(1, 0.35 + i * 0.12); ctx.strokeStyle = i === 1 ? '#ffffff' : col; ctx.beginPath(); ctx.arc(0, 0, 150 + i * 18, 0, TAU); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(150 + i * 18, 0, 6, 0, TAU); ctx.fill(); ctx.restore(); }
  // the glass core
  const core = ctx.createRadialGradient(X - 30, Y - 40, 10, X, Y, 115); core.addColorStop(0, '#ffffff'); core.addColorStop(0.25, col); core.addColorStop(1, '#0b1030');
  ctx.shadowBlur = 30; ctx.fillStyle = core; ctx.beginPath(); ctx.arc(X, Y, 105, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, 105, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(X - 34, Y - 52, 46, 20, -0.5, 0, TAU); ctx.fill();
  // a calm, minimal face: two light bars for eyes and a sound-wave mouth
  const p = game ? lookP() : { x: 300, y: FLOOR }, lx = clamp((p.x - X) / 500, -1, 1) * 10, blink = Math.floor(t * 2.5) % 11 === 0;
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 12; ctx.fillStyle = '#ffffff';
  for (const ex of [-34, 34]) { const h = blink ? 3 : b.phase === 3 ? 10 : 14; ctx.beginPath(); ctx.roundRect(X + ex - 20 + lx, Y - 22 - h / 2, 40, h, 6); ctx.fill(); }
  for (let i = -4; i <= 4; i++) { const h = 4 + Math.abs(Math.sin(t * 18 + i)) * (6 + b.talk * 26); ctx.fillRect(X + i * 9 - 2, Y + 34 - h / 2, 4, h); }
  ctx.shadowBlur = 0;
  if (b.glitch > 0) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#ff3df2'; ctx.fillRect(X - 130 + rnd(-20, 20), Y + rnd(-60, 60), 260, 6); ctx.fillStyle = '#00e5ff'; ctx.fillRect(X - 110 + rnd(-20, 20), Y + rnd(-60, 60), 220, 4); }
  ctx.restore();
}
// Byte, the robot you win from NOVA (never found in chests)
Object.assign(CHARS, { robot: { name: 'Byte', kind: 'Robot', blurb: 'A friendly robot from the year 3000.', shot: ['#b8fbff', '#00a8c8'], hud: '#00a8c8', card: '#1f3a5a', special: true } });
CHAR_ORDER.push('robot');
SPECIES.robot = { body: '#b9c1c8', belly: '#e3e8ec', shoe: '#3a3e46', arm: '#8f979f' };
CHAR_RARITY.robot = 'mythic';
STATS.robot = { hp: 4, speed: 1.1, jump: 1.1, power: Math.round(1.12 * rarityOf('robot').power * 100) / 100, dash: 1.1, glide: true, pros: 'Lasers · Hover · Top stats', cons: 'Only won by beating the future' };
TALENTS.robot = { id: 'fastMeter', name: 'Turbo Mode', desc: 'The super meter fills 50% faster' };
KITS.robot = { attack: 'Laser Bolt', ex: 'Drone Strike', sup: 'Overclock Beam', rate: 0.1, superType: 'beam', desc: 'Fast laser bolts. Long range.',
  fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1800, vy: dy * 1800, dmg: 3.3, r: 9, kind: 'laser', life: 0.9 }); },
  exFire(p, dx, dy, mx, my) { for (let i = 0; i < 3; i++) { const a = Math.atan2(dy, dx) + (i - 1) * 0.5; addBullet({ x: mx, y: my, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, dmg: 9, r: 18, kind: 'drone', life: 2.6, homing: 6 }); } },
  alt: { name: 'Plasma Orb', desc: 'Slow plasma that passes through and hits three times.', rate: 0.32, fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 620, vy: dy * 620, dmg: 3.8, r: 20, kind: 'plasma', life: 1.8, pierce: 0.15, hits: 3 }); } } };
const _drawHead2R = drawHead2, _drawBack2R = drawBack2;
drawHead2 = function (sp, hy, p, t) {
  if (sp !== 'robot') return _drawHead2R(sp, hy, p, t);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, hy - 24); ctx.lineTo(0, hy - 44); ctx.stroke(); ell(0, hy - 48, 6, 6, Math.sin(t * 6) > 0 ? '#ff3d3d' : '#7a1a1a', 3);
  rrect(-24, hy - 24, 50, 46, 12, '#b9c1c8', 5); shine(-12, hy - 14, 8, 4, 0.5);
  rrect(-14, hy - 12, 40, 18, 8, '#1b2338', 3.5);
  ctx.save(); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 8; if (p.dead) { ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; for (const ex of [-2, 14]) { ctx.beginPath(); ctx.moveTo(ex - 4, hy - 7); ctx.lineTo(ex + 4, hy + 1); ctx.moveTo(ex + 4, hy - 7); ctx.lineTo(ex - 4, hy + 1); ctx.stroke(); } } else { const bl = Math.floor(t * 3 + 1) % 13 === 0 ? 1.5 : 5; ctx.fillStyle = '#00e5ff'; for (const ex of [-2, 14]) { ctx.beginPath(); ctx.roundRect(ex - 5, hy - 3 - bl / 2, 10, bl, 2); ctx.fill(); } } ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-2, hy + 14); ctx.lineTo(18, hy + 14); ctx.stroke();
  for (const [rx, ry] of [[-18, hy - 18], [20, hy - 18], [-18, hy + 16], [20, hy + 16]]) ell(rx, ry, 2, 2, '#6f777f', 0);
  return true;
};
drawBack2 = function (sp, bodyTop, bodyBot, hy, t) {
  if (sp !== 'robot') return _drawBack2R(sp, bodyTop, bodyBot, hy, t);
  rrect(-34, bodyTop + 6, 20, 40, 6, '#6f777f', 3.5);
  ctx.save(); ctx.globalAlpha = 0.7 + Math.sin(t * 30) * 0.2; shape(() => { ctx.moveTo(-32, bodyTop + 46); ctx.lineTo(-24, bodyTop + 66 + Math.random() * 8); ctx.lineTo(-16, bodyTop + 46); ctx.closePath(); }, '#00e5ff', 0); ctx.restore();
};
// winning against NOVA gives you Byte
const _finishFight6 = finishFight;
finishFight = function () {
  const type = game && game.type, first = type === 'ai' && !save.roster.includes('robot');
  _finishFight6();
  if (first) { save.roster.push('robot'); persist(); toast('NEW STAR: Byte the Robot joins your troupe!'); sfx.card(); }
};

// ---------- the backdrops ----------
function buildBackgrounds6() {
  const mk = (id, fn) => { BG[id] = makeCanvas(); fn(BG[id].getContext('2d')); };
  mk('sky', g => {
    const s = g.createLinearGradient(0, 0, 0, FLOOR); s.addColorStop(0, '#3e9ce0'); s.addColorStop(1, '#bfe8ff'); g.fillStyle = s; g.fillRect(0, 0, W, FLOOR);
    for (const [x, y, k] of [[180, 120, 1], [520, 90, 0.8], [760, 170, 0.7], [1150, 110, 1.1]]) { g.fillStyle = '#fbfdff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (const [dx, dy, r] of [[-50, 10, 40], [0, -10, 54], [54, 8, 40]]) { g.moveTo(x + dx * k + r * k, y + dy * k); g.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } g.stroke(); g.fill(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#7fbf5a', '#93cf6a', '#6aa64a', '#8bc860'][i]; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(i * 380 + 100, FLOOR + 40, 360, 120 - i * 10, 0, Math.PI, TAU); g.fill(); g.stroke(); }
    const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#7fbf5a'); fg.addColorStop(1, '#4f8f3a'); g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
    for (let i = 0; i < 40; i++) { g.fillStyle = pick(['#ffe066', '#ff9ab0', '#fbfdff', '#c8323a']); g.beginPath(); g.arc(Math.random() * W, FLOOR + 14 + Math.random() * 90, 4, 0, TAU); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  });
  mk('mic', g => {
    const s = g.createLinearGradient(0, 0, 0, FLOOR); s.addColorStop(0, '#1b0f24'); s.addColorStop(1, '#4a1f5a'); g.fillStyle = s; g.fillRect(0, 0, W, FLOOR);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,240,200,.07)'; g.beginPath(); g.moveTo(140 + i * 200, 0); g.lineTo(220 + i * 200, 0); g.lineTo(320 + i * 200, FLOOR); g.lineTo(40 + i * 200, FLOOR); g.fill(); }
    for (const sx of [40, W - 200]) { for (let k = 0; k < 2; k++) { const y = FLOOR - 170 - k * 170; g.fillStyle = '#1b1209'; g.strokeStyle = '#5a3d6b'; g.lineWidth = 6; g.fillRect(sx, y, 160, 166); g.strokeRect(sx, y, 160, 166); for (const [cy, r] of [[50, 30], [118, 42]]) { g.fillStyle = '#3a2a4a'; g.beginPath(); g.arc(sx + 80, y + cy, r, 0, TAU); g.fill(); g.stroke(); } } }
    const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#6b3b22'); fg.addColorStop(1, '#3a1f12'); g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  });
  mk('pirate', g => {
    const s = g.createLinearGradient(0, 0, 0, FLOOR); s.addColorStop(0, '#f6a85a'); s.addColorStop(0.7, '#ffd8a0'); s.addColorStop(1, '#ffe8c0'); g.fillStyle = s; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = '#2c6a80'; g.fillRect(0, 330, W, 140); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = 350 + (i * 37) % 110; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); }
    for (const mx of [260, 1020]) { g.fillStyle = '#6b4424'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(mx - 14, 0, 28, FLOOR); g.strokeRect(mx - 14, -10, 28, FLOOR + 10); g.fillStyle = '#f3e3c3'; g.beginPath(); g.moveTo(mx - 150, 40); g.quadraticCurveTo(mx, 80, mx + 150, 40); g.lineTo(mx + 130, 250); g.quadraticCurveTo(mx, 290, mx - 130, 250); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#8a5a33'; g.fillRect(0, FLOOR - 70, W, 24); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-5, FLOOR - 70, W + 10, 24); for (let x = 20; x < W; x += 70) { g.fillStyle = '#6b4424'; g.fillRect(x, FLOOR - 46, 14, 46); g.strokeRect(x, FLOOR - 46, 14, 46); }
    const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#a8703a'); fg.addColorStop(1, '#6b4424'); g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.strokeStyle = 'rgba(40,20,5,.5)'; g.lineWidth = 2; for (let y = FLOOR + 18; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  });
  mk('ai', g => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#060818'); s.addColorStop(0.6, '#1a1240'); s.addColorStop(1, '#2a0f3a'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = i * 52, h = 120 + ((i * 71) % 220); const tg = g.createLinearGradient(0, FLOOR - h, 0, FLOOR); tg.addColorStop(0, '#1d2250'); tg.addColorStop(1, '#0b0e26'); g.fillStyle = tg; g.fillRect(x, FLOOR - h, 44, h); g.fillStyle = 'rgba(0,229,255,.55)'; for (let k = 0; k < h / 18; k++) if ((k * 7 + i) % 3 === 0) g.fillRect(x + 8 + (k % 3) * 10, FLOOR - h + 10 + k * 18, 5, 8); }
    g.fillStyle = '#080a1c'; g.fillRect(0, FLOOR, W, H - FLOOR);
  });
}
buildBackgrounds6();
const _drawBgLive6 = drawBgLive;
drawBgLive = function (type, t) {
  _drawBgLive6(type, t);
  const g = game;
  if (type === 'sky' && g && g.boss) {
    const n = g.boss.night || 0;
    if (n > 0) { ctx.save(); ctx.fillStyle = `rgba(12,16,52,${0.85 * n})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = n; for (let i = 0; i < 60; i++) { const a = (Math.sin(t * 3 + i * 7) + 1) / 2; ctx.fillStyle = `rgba(255,250,220,${a})`; ctx.beginPath(); ctx.arc((i * 211) % W, (i * 97) % 420, 2, 0, TAU); ctx.fill(); } ell(180, 120, 46, 46, '#f1e6a8', 4); ell(198, 108, 40, 40, 'rgba(12,16,52,.95)', 0); ctx.restore(); }
  }
  if (type === 'ai') {
    // a glowing grid floor racing toward you, like a game of today
    ctx.save(); ctx.strokeStyle = 'rgba(255,61,242,.55)'; ctx.lineWidth = 2; ctx.shadowColor = '#ff3df2'; ctx.shadowBlur = 8;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, FLOOR); ctx.lineTo(W / 2 + i * 220, H); ctx.stroke(); }
    for (let k = 0; k < 8; k++) { const y = FLOOR + ((k * 16 + t * 60) % 120); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = '#00e5ff'; ctx.shadowColor = '#00e5ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, FLOOR); ctx.lineTo(W, FLOOR); ctx.stroke();
    ctx.restore();
  }
  if (type === 'pirate') { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 5; i++) { const x = ((i * 300 - t * 25) % 1500 + 1500) % 1500 - 100; ctx.beginPath(); ctx.ellipse(x, 120 + i * 20, 70, 20, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
};
// the darkness of "lights out" during Mister Night: only a circle around you stays lit
const _drawFight6 = drawFight;
drawFight = function (t) {
  _drawFight6(t);
  const g = game;
  if (g && g.type === 'sky' && g.boss && g.boss.dark > 0) {
    const p = lookP(), a = Math.min(1, g.boss.dark * 2) * 0.92;
    ctx.save(); ctx.fillStyle = `rgba(4,6,20,${a})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(p.x, p.y - 60, 190, 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
  }
};

// ---------- registering the five acts ----------
Object.assign(BOSSES, {
  sky: { make: bossSky, act: 'Act XIV', venue: 'Blue Sky Hill', par: 175, quote: 'What a beautiful day... for a knockout!', music: 'sky', color: '#5ab4ff' },
  mic: { make: bossMic, setup: rapSetup, gradeFn: rapGrade, noDaily: true, act: 'Act XV', venue: 'The Spotlight Club', par: 999, quote: 'Drop the beat... and drop your hopes!', music: 'mic', color: '#9c3b8a' },
  pirate: { make: bossPirate, setup: g => { g.kitOverride = SWORD_KIT; }, act: 'Act XVI', venue: 'The Black Feather', par: 170, quote: 'Swords only on MY ship, landlubber!', music: 'pirate', color: '#4a2a6a' },
  jet: { make: bossJet, fly: { id: 'jet' }, act: 'Act XVII', venue: 'Around the World', par: 230, quote: 'Fasten your seat belts... it is going to be a bumpy ride!', music: 'jet', color: '#c8323a' },
  ai: { make: bossAI, modern: true, act: 'Act XVIII', venue: 'The Time Portal', par: 190, quote: 'Hello, human. I have already calculated your defeat.', music: 'ai', color: '#00a8c8' }
});
Object.assign(BASE_HP, { sky: 3300, mic: 100, pirate: 3200, jet: 4200, ai: 3600 });
BASE_HP.mic = 100 / BOSS_HP_SCALE; // the rap battle's bar only shows how far the song is
Object.assign(SONGS, {
  sky: { bpm: 168, root: 60, style: 'stride', lead: 'square', seed: 1818, dens: 0.78, drums: true, prog: [[0, 'maj6'], [7, 'dom7'], [9, 'min7'], [4, 'min7'], [5, 'maj7'], [0, 'maj6'], [2, 'min7'], [7, 'dom7']] },
  mic: { bpm: 150, root: 52, style: 'march', lead: 'sawtooth', seed: 1919, dens: 0.6, drums: true, prog: [[0, 'min7'], [0, 'min7'], [5, 'min7'], [7, 'dom7'], [0, 'min7'], [3, 'maj7'], [5, 'min7'], [7, 'dom7']] },
  pirate: { bpm: 180, root: 55, style: 'march', lead: 'square', seed: 2020, dens: 0.8, drums: true, prog: [[0, 'min6'], [7, 'dom7'], [0, 'min6'], [7, 'dom7'], [5, 'min6'], [0, 'min6'], [7, 'dom7'], [0, 'min6']] },
  jet: { bpm: 196, root: 58, style: 'stride', lead: 'sawtooth', seed: 2121, dens: 0.84, drums: true, prog: [[0, 'maj6'], [4, 'dom7'], [9, 'min7'], [2, 'dom7'], [7, 'dom7'], [0, 'maj6'], [5, 'maj6'], [7, 'dom7']] },
  ai: { bpm: 172, root: 50, style: 'march', lead: 'sawtooth', seed: 2222, dens: 0.86, drums: true, prog: [[0, 'min7'], [8, 'maj7'], [3, 'maj7'], [10, 'dom7'], [0, 'min7'], [8, 'maj7'], [5, 'min7'], [7, 'dom7']] }
});
// the jet fight is the toughest trip of all
BOSSES.jet.make = (inner => rm => inner(rm * 1.15))(BOSSES.jet.make);
Object.assign(DRW, { sunbeam: drawSunbeamHz, rainbow: drawRainbowHz, bluebird: drawBluebirdHz, sundisc: drawSunDiscHz, shstar: drawShootingStarHz, moonblade: drawMoonBladeHz, nbat: drawBatHz,
  cutlass: drawCutlassHz, cball: drawCannonballHz, pbomb: drawPBombHz, crew: drawCrewParrotHz, croissant: drawCroissantHz, baguette: drawBaguetteHz, teacup: drawTeacupHz, para: drawParaHz, bus: drawBusHz,
  pizza: drawPizzaHz, column: drawColumnHz, gshield: drawShieldHz, laser: drawLaserHz, wall: drawWallHz, drone: drawDroneHz, pellet: drawPelletHz, cube: drawDataCubeHz, missile: drawMissileHz });
const NEW6 = ['mic', 'sky', 'jet', 'pirate', 'ai'];
ACT_ORDER.push(...NEW6);
Object.assign(EXTRA_ACT_ISLAND, { mic: 0, sky: 1, jet: 3, pirate: JAM_I, ai: JAM_I });
Object.assign(NAMES, { sky: 'Mister Blue', mic: 'MC Mike', pirate: 'Captain Rico', jet: 'Captain Jet Lag', ai: 'NOVA' });

// ---------- the venues on the map (the pirate ship and the time portal stand on Jamboree Isle) ----------
const VENUES6 = [
  { id: 'mic', boss: 'mic', x: 1540, y: 1290, label: 'The Spotlight Club', r: 95, isl: 0, draw: (n, t) => drawClubNode(n, t) },
  { id: 'sky', boss: 'sky', x: 2330, y: 1660, label: 'Blue Sky Hill', r: 95, isl: 1, draw: (n, t) => drawSkyNode(n, t) },
  { id: 'jet', boss: 'jet', x: 1390, y: 320, label: 'The Airfield', r: 95, isl: 3, draw: (n, t) => drawAirfieldNode(n, t) }
];
NODES.push(...VENUES6);
const _buildWorld6 = buildWorld;
buildWorld = function () {
  for (const n of VENUES6) NODES.splice(NODES.indexOf(n), 1);
  try { _buildWorld6(); } finally { NODES.push(...VENUES6); }
  const g = worldCanvas.getContext('2d');
  const nearCv = (cv, x, y, d) => { for (let k = 0; k <= 1; k += 0.04) { const q = qpt(cv[0], cv[1], cv[2], k); if (Math.hypot(q.x - x, q.y - y) < d) return true; } return false; };
  for (const n of VENUES6) {
    const hub = ISLANDS[n.isl].hub, cv = iceCurve(hub, { x: n.x, y: n.y + n.r * 0.6 });
    PATHS.push(cv);
    TREES = TREES.filter(tr => Math.hypot(tr.x - n.x, tr.y - n.y) > n.r + 70 && !nearCv(cv, tr.x, tr.y, 62));
  }
  redrawAllPaths(g);
  SOLIDS = solids();
};
// The islands were added one by one, and each painted its paths over the ones before it, so crossings showed seams.
// Once everything is built, every dirt path is painted again in one go (all outlines, then all dirt, then the plazas
// and the stone edging), the same way the first island always did. The ice island keeps its own snowy paths.
function redrawAllPaths(g) {
  let list = PATHS.filter(cv => cv[0] !== ICE.hub);
  // a door that already sits on another road needs no path of its own (two roads side by side looked like a broken one)
  const passesNear = (cv, p, d) => { for (let k = 0.2; k <= 0.97; k += 0.01) { const q = qpt(cv[0], cv[1], cv[2], k); if (Math.hypot(q.x - p.x, q.y - p.y) < d) return true; } return false; };
  list = list.filter(cv => !list.some(o => o !== cv && o[0] === cv[0] && passesNear(o, cv[2], 45)));
  const plazaHubs = ISLANDS.filter(il => il !== ICE);
  const strokeAll = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; for (const [a, c, b] of list) { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke(); } };
  const plazas = (r, col) => { g.fillStyle = col; for (const il of plazaHubs) { g.beginPath(); g.ellipse(il.hub.x, il.hub.y, r, r * 0.72, 0, 0, TAU); g.fill(); } };
  strokeAll(58, INK); plazas(91, INK);
  strokeAll(48, '#c9a46a'); plazas(86, '#c9a46a');
  strokeAll(30, '#dcbb80'); plazas(72, '#dcbb80');
  for (const il of plazaHubs) {
    if (il === JAM) {
      // Jamboree Isle's festive striped plaza
      g.save(); g.translate(il.hub.x, il.hub.y); g.scale(1, 0.72);
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#c8323a' : '#f1c94a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 56, i / 12 * TAU, (i + 1) / 12 * TAU); g.closePath(); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.stroke(); g.fillStyle = '#fbf7ee'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.stroke();
      g.restore(); continue;
    }
    for (let ring = 1; ring <= 3; ring++) { const rr = ring * 22, n = ring * 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + ring; const sx = il.hub.x + Math.cos(a) * rr, sy = il.hub.y + Math.sin(a) * rr * 0.72; g.fillStyle = ring % 2 ? '#c9b08a' : '#bfa47a'; g.strokeStyle = 'rgba(27,18,9,.4)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, sy, 8, 5, a, 0, TAU); g.fill(); g.stroke(); } }
    g.save(); g.translate(il.hub.x, il.hub.y); g.scale(1, 0.72); g.fillStyle = '#c8323a'; g.strokeStyle = INK; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  // stone edging along both sides, skipped where another path or a plaza takes over
  const inPlaza = (x, y) => plazaHubs.some(il => ((x - il.hub.x) / 94) ** 2 + ((y - il.hub.y) / 68) ** 2 < 1);
  const onOther = (x, y, self) => list.some((cv, idx) => { if (idx === self) return false; for (let k = 0; k <= 1; k += 0.02) { const q = qpt(cv[0], cv[1], cv[2], k); if ((q.x - x) ** 2 + (q.y - y) ** 2 < 27 * 27) return true; } return false; });
  list.forEach(([a, c, b], idx) => {
    for (let k = 0.03; k < 1; k += 0.022) {
      const q = qpt(a, c, b, k), q2 = qpt(a, c, b, Math.min(1, k + 0.01)), ang = Math.atan2(q2.y - q.y, q2.x - q.x);
      for (const side of [-1, 1]) {
        const sx = q.x + Math.cos(ang + Math.PI / 2) * 20 * side, sy = q.y + Math.sin(ang + Math.PI / 2) * 20 * side;
        if (inPlaza(sx, sy) || onOther(sx, sy, idx) || !onLand(sx, sy, 0.97)) continue;
        g.fillStyle = '#b9a27a'; g.strokeStyle = 'rgba(27,18,9,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx, sy, 6, 4, ang, 0, TAU); g.fill(); g.stroke();
      }
    }
  });
}
function drawClubNode(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 120, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 100, y - 160, 200, 160, 6, '#2a1f3a', 5);
  shape(() => { ctx.moveTo(x - 110, y - 160); ctx.lineTo(x - 60, y - 210); ctx.lineTo(x + 60, y - 210); ctx.lineTo(x + 110, y - 160); ctx.closePath(); }, '#9c3b8a', 5);
  for (let i = 0; i < 9; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; ell(x - 88 + i * 22, y - 150, 5, 5, on ? '#ffe9a8' : '#7a5a2a', 2); }
  rrect(x - 24, y - 70, 48, 70, [24, 24, 0, 0], '#c8323a', 4);
  // a glowing microphone sign
  ctx.save(); ctx.translate(x, y - 112); ctx.rotate(Math.sin(t * 3) * 0.1); rrect(-14, -24, 28, 40, 14, Math.sin(t * 5) > -0.5 ? '#ff5fa8' : '#7a3a5a', 3.5); rrect(-3, 16, 6, 16, 2, '#d9dde2', 2); ctx.restore();
  signBoard(x, y - 232, 'RAP BATTLE', 130);
}
function drawSkyNode(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 130, 18, 'rgba(0,0,0,.25)', 0);
  shape(() => { ctx.moveTo(x - 130, y); ctx.quadraticCurveTo(x, y - 110, x + 130, y); ctx.closePath(); }, '#7fbf5a', 5);
  ['#ff5a5a', '#ffb347', '#ffe066', '#7fd36b', '#5ab4ff', '#9b6bff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y - 30, 120 - i * 7, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); });
  const bob = Math.sin(t * 2) * 6;
  ell(x, y - 150 + bob, 54, 50, '#7ec8ff', 4.5);
  pieEye(x - 18, y - 158 + bob, 9, 12, 0, 0.3, { lw: 2.5 }); pieEye(x + 18, y - 158 + bob, 9, 12, 0, 0.3, { lw: 2.5 });
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 140 + bob, 22, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.save(); ctx.translate(x + 4, y - 206 + bob); ell(0, 0, 36, 8, '#f1c94a', 3.5); rrect(-22, -40, 44, 40, 5, '#f1c94a', 3.5); ctx.restore();
  signBoard(x, y + 28, 'BLUE SKY', 110);
}
function drawAirfieldNode(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 130, 18, 'rgba(0,0,0,.25)', 0);
  shape(() => { ctx.moveTo(x - 110, y); ctx.lineTo(x - 110, y - 90); ctx.quadraticCurveTo(x, y - 190, x + 110, y - 90); ctx.lineTo(x + 110, y); ctx.closePath(); }, '#9aa3ad', 5);
  ctx.strokeStyle = 'rgba(27,18,9,.35)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 40, y); ctx.lineTo(x + k * 40, y - 100 - (2 - Math.abs(k)) * 20); ctx.stroke(); }
  rrect(x - 50, y - 70, 100, 70, [8, 8, 0, 0], '#3a3631', 4);
  // a little plane circling overhead, and a windsock
  const a = t * 1.2, px = x + Math.cos(a) * 140, py = y - 200 + Math.sin(a) * 30;
  ctx.save(); ctx.translate(px, py); ctx.scale(Math.cos(a + Math.PI / 2) > 0 ? 0.6 : -0.6, 0.6); rrect(-40, -8, 80, 16, 8, '#e3e8ec', 3); rrect(-10, -26, 20, 52, 4, '#c8323a', 3); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 140, y); ctx.lineTo(x + 140, y - 120); ctx.stroke();
  shape(() => { ctx.moveTo(x + 140, y - 120); ctx.lineTo(x + 190, y - 112 + Math.sin(t * 5) * 5); ctx.lineTo(x + 186, y - 98 + Math.sin(t * 5) * 5); ctx.lineTo(x + 140, y - 100); ctx.closePath(); }, '#ff9a1f', 3);
  signBoard(x, y - 210, 'WORLD TOUR', 130);
}
function drawPirateShipNode(n, t) {
  const { x, y } = n, rock = Math.sin(t * 1.5) * 0.04;
  ell(x, y + 6, 140, 20, 'rgba(0,0,0,.25)', 0);
  for (const bx of [-70, 70]) rrect(x + bx - 16, y - 30, 32, 30, 3, '#8a5a33', 3.5);
  ctx.save(); ctx.translate(x, y - 30); ctx.rotate(rock);
  shape(() => { ctx.moveTo(-140, -60); ctx.lineTo(140, -60); ctx.quadraticCurveTo(130, 10, 90, 20); ctx.lineTo(-100, 20); ctx.quadraticCurveTo(-140, 0, -140, -60); ctx.closePath(); }, '#3a2614', 5);
  ctx.fillStyle = '#c8323a'; ctx.fillRect(-130, -50, 260, 10);
  for (const wx of [-80, -30, 20, 70]) ell(wx, -20, 10, 10, '#1b1209', 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -230); ctx.stroke(); ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 4; ctx.stroke();
  shape(() => { ctx.moveTo(-80, -210); ctx.quadraticCurveTo(0, -190, 80, -210); ctx.lineTo(70, -90); ctx.quadraticCurveTo(0, -80, -70, -90); ctx.closePath(); }, '#1b1b26', 4);
  ell(0, -160, 18, 16, '#fbf7ee', 2.5); ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-24, -128); ctx.lineTo(24, -112); ctx.moveTo(24, -128); ctx.lineTo(-24, -112); ctx.stroke();
  shape(() => { ctx.moveTo(0, -230); ctx.lineTo(40, -222 + Math.sin(t * 6) * 4); ctx.lineTo(0, -212); ctx.closePath(); }, '#c8323a', 2.5);
  ctx.restore();
  signBoard(x, y + 30, 'PIRATES', 110);
}
function drawPortalNode(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 110, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 90, y - 26, 180, 26, 6, '#3a3e46', 4);
  ctx.save(); ctx.translate(x, y - 120);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 90); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#00e5ff'); g.addColorStop(1, '#3a1f7a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 70, 95, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 60 - i * 13, 82 - i * 18, t * (1 + i * 0.5), 0.3, 4.6); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 76, 100, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6; star4(x + Math.cos(a) * 110, y - 120 + Math.sin(a) * 80, 6, '#b8fbff'); }
  signBoard(x, y + 30, 'TIME PORTAL', 130);
}

// ---------- story scenes ----------
Object.assign(SCENES, {
  pre_sky: [['sky', 'Good morning, sunshine! Not a cloud in the sky... except me!'], ['hero', 'You seem nice. Why fight?'], ['sky', 'Because when the sun goes down... I am not so nice any more.']],
  post_sky: [['sky', 'What a day, what a night! You really brightened up my sky.']],
  pre_mic: [['mic', 'Yo yo yo! Nobody beats MC Mike on the mic!'], ['hero', 'Then let us settle this with a battle!'], ['mic', 'Follow my rhymes, hit every arrow... if you can keep up!']],
  post_mic: [['mic', 'Mic drop... You got the rhythm, kid. Respect.']],
  pre_pirate: [['narr', 'Enrique never talks about his family. Now we know why...'], ['pirate', 'Arr! So you are me little brother\'s new friend? Enrique always got the crackers. Now I get the treasure!'], ['pirate', 'And no popguns on MY ship. Swords only, landlubber!']],
  post_pirate: [['pirate', 'Blast it... Tell Enrique his big brother says hello. And that I am sorry.'], ['narr', 'Captain Rico sailed away under a white flag, to find his little brother at last.']],
  pre_jet: [['jet', 'Welcome aboard Flight Jet Lag! Today: Paris, London and Rome!'], ['hero', 'Is the in-flight meal included?'], ['jet', 'Only if you survive the trip! Fasten your seat belts!']],
  post_jet: [['jet', 'Ladies and gentlemen, we have landed... in defeat. Thank you for flying with me.']],
  pre_ai: [['narr', 'The portal hums... and suddenly you are in the year 3000!'], ['ai', 'Hello, human. I have already calculated your defeat.'], ['hero', 'Then your math is about to have a bug!']],
  post_ai: [['ai', 'Error... error... You are more than the numbers said.'], ['ai', 'Take my helper robot, Byte. It wants to learn from you.']]
});
buildWorld();

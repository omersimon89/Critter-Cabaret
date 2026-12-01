// ===== Critter Cabaret — short challenge stages in the Challenge Tent (they give out chests) =====
'use strict';
const CHALLENGES = [
  { id: 'ch_target', name: 'Balloon Pop', desc: 'Pop 20 balloons in 40 seconds.', limit: 40 },
  { id: 'ch_dodge', name: 'Dodge Dance', desc: 'Survive 30 seconds of falling junk.', limit: 30 },
  { id: 'ch_parry', name: 'Parry Party', desc: 'Parry 8 pink notes in 50 seconds.', limit: 50 }
];
function challengeFail(text) {
  const g = game; if (g.state !== 'fight') return;
  g.state = 'dead'; g.stT = 0; g.slow = 0.5; g.failText = text; Music.stop(); sfx.hurt();
}
function challengeBase(id, extra) {
  const spec = CHALLENGES.find(c => c.id === id);
  return baseBoss(Object.assign({ type: id, name: spec.name, x: W / 2, y: 200, phases: [-1, -1], limit: spec.limit, spawnT: 0,
    hurt: () => [], contact: () => [], attack() { this.next = 99; } }, extra));
}
function drawChallengeHUD(b, text) {
  const left = Math.max(0, b.limit - (game ? game.time : 0));
  rrect(W / 2 - 230, 14, 460, 54, 12, PAPER, 4);
  outlinedText(text, W / 2 - 90, 42, 24, INK, 'center', FONT_D, 0.01);
  outlinedText(`${Math.ceil(left)}s`, W / 2 + 160, 42, 30, left < 6 ? '#c8323a' : INK, 'center', FONT_D, 0.01);
}
function drawBalloon(o, t) {
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.flash > 0) ctx.filter = 'brightness(2)';
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, o.r); ctx.quadraticCurveTo(6, o.r + 20, 0, o.r + 40); ctx.stroke();
  ell(0, 0, o.r * 0.85, o.r, o.col, 4); shine(-o.r * 0.3, -o.r * 0.35, o.r * 0.18, o.r * 0.3, 0.6, 0.3);
  shape(() => { ctx.moveTo(-5, o.r); ctx.lineTo(5, o.r); ctx.lineTo(0, o.r - 6); ctx.closePath(); }, o.col, 2);
  ctx.restore();
}
function chTarget(rm) {
  const b = challengeBase('ch_target', {});
  b.upd = dt => {
    if (!game || game.state !== 'fight') return;
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = rnd(0.45, 0.8);
      const col = pick(['#c8323a', '#3e7cc9', '#f1c94a', '#7aa36b', '#9c7bb5']);
      addHz({ kind: 'balloon', drw: drawBalloon, x: rnd(80, W - 80), y: H + 40, vx: 0, vy: -rnd(120, 210), r: 26, col, shootHp: 1, noDamage: true, ph: rnd(0, 6),
        upd(o, dt) { o.x += Math.sin(o.t * 2 + o.ph) * 40 * dt; }, onKill(o) { sfx.parry(); burst(o.x, o.y, 8, o.col, 300); damageBoss(1); } });
    }
    // now and then a sandbag drops to keep you moving
    if (Math.random() < dt * 0.5) addHz({ kind: 'sandbag', x: rnd(60, W - 60), y: -40, vx: 0, vy: 0, g: 1200, r: 22, keep: true, drw: drawSandbag, upd(o) { if (o.y > FLOOR - 22) { o.dead = true; puff(o.x, FLOOR, 4); sfx.thud(); } } });
    if (game.time > b.limit) challengeFail("TIME'S UP!");
  };
  b.draw = t => drawChallengeHUD(b, `Balloons ${Math.round(b.maxHp - b.hp)} / ${b.maxHp}`);
  return b;
}
function drawSandbag(o) { ctx.save(); ctx.translate(o.x, o.y); shape(() => { ctx.moveTo(-18, 18); ctx.quadraticCurveTo(-22, -10, -6, -18); ctx.lineTo(6, -18); ctx.quadraticCurveTo(22, -10, 18, 18); ctx.closePath(); }, '#c9b27a', 4); ctx.font = `14px ${FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10T', 0, 4); ctx.restore(); }
function chDodge(rm) {
  const b = challengeBase('ch_dodge', {});
  b.upd = dt => {
    if (!game || game.state !== 'fight') return;
    const k = game.time / b.limit;
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = lerp(0.55, 0.2, k);
      const roll = Math.random();
      if (roll < 0.55) addHz({ kind: 'raindrop', x: rnd(40, W - 40), y: -20, vx: 0, vy: lerp(420, 700, k), r: 10, upd(o) { if (o.y > FLOOR - 8) { o.dead = true; puff(o.x, FLOOR, 1, '#a8d8ff', 8); } } });
      else if (roll < 0.8) addHz({ kind: 'record', x: Math.random() < 0.5 ? -40 : W + 40, y: FLOOR - 30, vx: 0, vy: 0, r: 30, rot: 0, dir: 0, upd(o, dt) { if (!o.dir) o.dir = o.x < 0 ? 1 : -1; o.x += o.dir * lerp(380, 560, k) * dt; o.rot += o.dir * dt * 12; } });
      else addHz({ kind: 'sandbag', x: rnd(60, W - 60), y: -40, vx: 0, vy: 0, g: 1300, r: 22, keep: true, drw: drawSandbag, upd(o) { if (o.y > FLOOR - 22) { o.dead = true; puff(o.x, FLOOR, 4); sfx.thud(); } } });
    }
    if (game.time >= b.limit) knockout();
  };
  b.draw = t => drawChallengeHUD(b, 'Stay alive!');
  return b;
}
function chParry(rm) {
  const b = challengeBase('ch_parry', {});
  b.upd = dt => {
    if (!game || game.state !== 'fight') return;
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = rnd(0.7, 1.1);
      const pink = Math.random() < 0.55, y = rnd(260, FLOOR - 60);
      addHz({ kind: 'note', noMove: true, bx: W + 30, by: y, dx: -1, dy: 0, sp: rnd(240, 360), r: 17, pink, amp: rnd(20, 50), ph: rnd(0, 6), x: W + 30, y,
        upd(o, dt) { o.bx += o.dx * o.sp * dt; const w = Math.sin(o.t * 4 + o.ph) * o.amp; o.x = o.bx; o.y = o.by + w; } });
    }
    if (game.parries >= 8) knockout();
    if (game.time > b.limit) challengeFail("TIME'S UP!");
  };
  b.draw = t => drawChallengeHUD(b, `Parries ${Math.min(8, game ? game.parries : 0)} / 8`);
  return b;
}
for (const [id, make, music] of [['ch_target', chTarget, 'map'], ['ch_dodge', chDodge, 'gramophone'], ['ch_parry', chParry, 'clock']]) {
  BOSSES[id] = { make, act: 'Challenge', venue: 'The Challenge Tent', par: 40, quote: 'One more try. You almost had it!', music, color: '#9c7bb5', challenge: true };
  BASE_HP[id] = id === 'ch_target' ? 20 : 1;
}
function buildChallengeBg() {
  BG.ch_target = BG.ch_dodge = BG.ch_parry = (() => {
    const c = makeCanvas(), g = c.getContext('2d');
    for (let x = 0; x < W; x += 80) { g.fillStyle = (x / 80) % 2 ? '#c8323a' : '#f6ecd8'; g.fillRect(x, 0, 80, FLOOR); }
    const gr = g.createRadialGradient(W / 2, 200, 50, W / 2, 300, 800); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(40,10,10,.55)');
    g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = '#7a4a26'; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = '#c9b27a'; g.beginPath(); g.ellipse(W / 2, FLOOR + 40, 560, 40, 0, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
    return c;
  })();
}
buildChallengeBg();
function finishChallenge() {
  const g = game, first = !save.chDone[g.type];
  save.chDone[g.type] = true;
  giveChest(first ? 'silver' : 'wood', first ? 'First clear' : 'Cleared');
  if (CHALLENGES.every(c => save.chDone[c.id])) unlockAch('challenges');
  const sg = stageGrade(g);
  persist();
  S.results = { g, gr: sg.gr, pts: 0, isNew: sg.isNew, t: 0, coins: 0, chests: pendingRewards.slice(), xp: giveXp(g.players[0].char, fightXp(g, true)), fid: Date.now() };
  S.mode = 'results'; Music.play('results');
}
// the tent's menu on the island
function openChallenges() { S.menu = 'challenge'; S.chSel = S.chSel || 0; sfx.ok(); }
// rows: 0 = Daily Show, 1 = Rehearsal (tutorial), 2.. = the three challenges
function tentRows() {
  const d = dailyInfo();
  return [
    { kind: 'daily', name: 'DAILY SHOW: ' + d.mod.name, desc: `${bossName(d.boss)} · ${d.mod.desc}`, done: dailyDone(), chest: 'gold' },
    { kind: 'tut', name: 'Rehearsal', desc: 'Learn the moves: jump, attack, dash, duck, parry, EX and super.', done: !!save.tutDone, chest: 'wood' },
    ...CHALLENGES.map(c => ({ kind: 'ch', id: c.id, name: c.name, desc: c.desc, done: !!save.chDone[c.id], chest: save.chDone[c.id] ? 'wood' : 'silver' }))
  ];
}
function startTentRow(i) {
  const r = tentRows()[i]; S.lastNode = 'tent';
  if (r.kind === 'daily') startDaily();
  else if (r.kind === 'tut') startFight('tut', 1);
  else startFight(r.id, 1);
}
function updateChallengeMenu() {
  const n = tentRows().length;
  if (I.p.up || I.p.left) { S.chSel = (S.chSel + n - 1) % n; sfx.sel(); }
  if (I.p.down || I.p.right) { S.chSel = (S.chSel + 1) % n; sfx.sel(); }
  if (I.p.ok || I.p.jump) startTentRow(S.chSel);
  if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function drawChallengeMenu(t) {
  ctx.fillStyle = 'rgba(10,5,0,.65)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(W / 2 - 400, 50, 800, 620, 14, PAPER, 6);
  hit(W / 2 - 400, 50, 800, 620, () => {});
  outlinedText('THE CHALLENGE TENT', W / 2, 94, 40, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('A new Daily Show every day (Golden Chest once a day). Challenges: Silver Chest the first time, then Wooden.', W / 2, 128, 760);
  tentRows().forEach((r, i) => {
    const y = 148 + i * 96, sel = S.chSel === i, daily = r.kind === 'daily';
    const hov = hit(W / 2 - 360, y, 720, 86, () => { S.chSel = i; startTentRow(i); }, true);
    rrect(W / 2 - 360, y, 720, 86, 10, sel || hov ? '#ffe066' : daily ? '#f6d9a0' : '#efdcb4', daily ? 5 : 4);
    outlinedText((r.done ? '✔ ' : '') + r.name + (r.id ? gradeTag(r.id) : ''), W / 2 - 330, y + 28, daily ? 26 : 28, daily ? '#c8323a' : INK, 'left', FONT_D, 0.01, 520);
    ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText(r.desc, W / 2 - 330, y + 62, 540);
    if (daily) { ctx.font = `13px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(r.done ? 'Done today! New show in ' + timeToMidnight() : 'Reward: Golden Chest', W / 2 + 250, y + 28); }
    drawChest(W / 2 + 300, y + 48, 0.34, r.done && daily ? 'wood' : r.chest, t, sel ? 1 : 0, r.done && daily);
  });
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(`Arrows choose · ${btn('ok')} start · ${btn('back')} leave`, W / 2, 652);
}
function drawTentNode(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 100, 18, 'rgba(0,0,0,.25)', 0);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 95, y); ctx.lineTo(x, y - 170); ctx.lineTo(x + 95, y); ctx.closePath(); ctx.clip();
  for (let i = -5; i < 5; i++) { ctx.fillStyle = (i + 5) % 2 ? '#c8323a' : '#f6ecd8'; ctx.beginPath(); ctx.moveTo(x, y - 180); ctx.lineTo(x + i * 30, y); ctx.lineTo(x + (i + 1) * 30, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  shape(() => { ctx.moveTo(x - 95, y); ctx.lineTo(x, y - 170); ctx.lineTo(x + 95, y); }, null, 5);
  shape(() => { ctx.moveTo(x - 24, y); ctx.lineTo(x, y - 60); ctx.lineTo(x + 24, y); ctx.closePath(); }, '#2a1608', 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 170); ctx.lineTo(x, y - 200); ctx.stroke();
  shape(() => { ctx.moveTo(x, y - 200); ctx.lineTo(x + 26, y - 192 + Math.sin(t * 5) * 4); ctx.lineTo(x, y - 184); ctx.closePath(); }, '#f1c94a', 2.5);
  signBoard(x, y - 92, 'CHALLENGES', 130);
}

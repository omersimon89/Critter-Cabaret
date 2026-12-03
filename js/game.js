// ===== Critter Cabaret — fight flow, screens, main loop =====
'use strict';
const DIFFS = [
  { name: 'Simple', rm: 0.75, hp: 0.8 },
  { name: 'Regular', rm: 1, hp: 1 },
  { name: 'Expert', rm: 1.3, hp: 1.25 }
];
const BASE_HP = { gramophone: 2000, clock: 2400, kettle: 2800, cake: 2600, magic: 3000, train: 3100, flower: 3200, drum: 3400, storm: 3600 };
const BOSS_HP_SCALE = 2.4;
// how tough each boss is for where it stands on the map: the first island is gentle, the last ones are tough.
// rm = how fast the attacks come and fly (also how long the warnings last), hp = how much health, so how long the fight takes.
const BOSS_TIER = {
  // Curtain Call Isle (the first island)
  gramophone: { rm: 0.78, hp: 0.82 }, clock: { rm: 0.82, hp: 0.86 }, kettle: { rm: 0.85, hp: 0.88 },
  // Sugarplum Isle
  cake: { rm: 0.9, hp: 0.92 }, magic: { rm: 0.93, hp: 0.95 }, train: { rm: 0.96, hp: 0.97 }, sky: { rm: 0.98, hp: 0.92 },
  // Bloom Isle
  flower: { rm: 1.0, hp: 1.0 }, drum: { rm: 1.03, hp: 1.03 },
  // Jamboree Isle
  scale: { rm: 1.04, hp: 1.03 }, doll: { rm: 1.06, hp: 1.05 }, magnet: { rm: 1.08, hp: 1.07 }, pirate: { rm: 1.1, hp: 1.1 }, ai: { rm: 1.12, hp: 1.12 },
  // Storm Peak and the finale
  storm: { rm: 1.14, hp: 1.2 }, jet: { rm: 1.16, hp: 1.3 }, frost: { rm: 1.2, hp: 1.4 },
  // the secret boss is the toughest of all
  shvuta: { rm: 1.22, hp: 1.4 }
};
const tierOf = type => BOSS_TIER[type] || { rm: 1, hp: 1 };
// the time to beat for an S grade grows with the boss's health
const parOf = type => Math.round(BOSSES[type].par * (BOSSES[type].par >= 900 ? 1 : tierOf(type).hp));
const actHp = type => 2600 + (BASE_HP[type] - 2000) * 0.4;
const ORDER = ['gramophone', 'clock', 'kettle', 'cake', 'magic', 'train', 'flower', 'drum', 'storm'];
const WORLD_BOSSES = ORDER;
let S = { chars: ['panda', 'turtle', 'fox'], selReady: [false, true, true], onlineChar: 'panda', menuSel: 0, mode: 'title', t: 0, sel: 0, diffSel: 1, menu: null, pauseSel: 0, deathSel: 0, results: null, loadSel: 0, fade: 1, pickType: 'gramophone', lastNode: 'workshop' };

function startFight(type, diff, opts = {}) {
  if (!opts.noStory && !opts.daily && (ACT_ORDER.includes(type) || type === 'frost' || (BOSSES[type] && BOSSES[type].storyAct)) && maybeStory('pre_' + type, () => startFight(type, diff, Object.assign({}, opts, { noStory: true })))) return;
  if (S.chars && S.chars[0] && (NP === 1 || NET_HOST)) save.lastStar = S.chars[0];
  const D = DIFFS[diff], spec = BOSSES[type];
  const TIER = tierOf(type);
  const boss = spec.make(D.rm * (opts.rm || 1) * TIER.rm);
  // every act gets about the same health, so a fight on Regular lasts roughly 1.5 to 2 minutes (later acts a little longer)
  const isAct = ACT_ORDER.includes(type) || type === 'frost' || !!spec.storyAct;
  boss.maxHp = boss.hp = (isAct ? actHp(type) : BASE_HP[type]) * D.hp * TIER.hp;
  if (typeof NET !== 'undefined' && NET.role === 'host') netReslot();
  const players = [];
  for (let i = 0; i < NP; i++) { const pl = makePlayer(i, S.chars[i] || 'panda', 200 + i * 120, S.levels && S.levels[i]); pl.attack = (S.attack && S.attack[i]) || 0; applyTalents(pl); players.push(pl); }
  // in co-op the boss gets tougher so a full troupe still faces a real fight
  if (!spec.challenge && !spec.pvp) boss.maxHp = boss.hp = boss.maxHp * [1, 1.5, 2][NP - 1];
  pendingRewards = [];
  game = { type, diff, boss, players, player: players[0], bullets: [], hz: [], plats: [], time: 0, state: 'intro', stT: 0,
    parries: 0, cardsUsed: 0, hits: 0, dmgDealt: 0, freeze: 0, shake: 0, slow: 1, flashT: 0 };
  setupStage(game, opts);
  if (type === 'kettle') game.plats = [{ x: 300, baseY: 440, y: 440, prevY: 440, w: 170, ph: 0, dx: 0 }, { x: 610, baseY: 370, y: 370, prevY: 370, w: 170, ph: 2, dx: 0 }];
  P = [];
  S.mode = 'fight'; S.fade = 1; S.menu = null; // (a menu left open on the map used to hide the phone buttons)
  Music.play(spec.music);
}
function knockout() {
  const g = game, b = g.boss;
  if (!b.alive) return;
  b.alive = false; b.hp = Math.max(0, b.hp); b.timers = [];
  g.state = 'ko'; g.stT = 0; g.slow = 0.3; g.shake = 20; g.flashT = 0.3;
  for (const o of g.hz) { if (!o.dead) puff(o.x + (o.w || 0) / 2, o.y + (o.h || 0) / 2, 3); o.dead = true; }
  Music.stop(); sfx.ko();
}
function grade(g) {
  if (BOSSES[g.type] && BOSSES[g.type].gradeFn) return BOSSES[g.type].gradeFn(g); // the rap battle is graded on accuracy
  const par = parOf(g.type) * (g.diff === 2 ? 1.1 : 1);
  let pts = 0;
  pts += Math.max(...g.players.map(p => p.hp));         // 0..3
  pts += Math.min(g.parries, 3);                        // 0..3
  pts += Math.min(g.cardsUsed, 6) / 2;                  // 0..3
  pts += g.time < par ? 3 : g.time < par * 1.3 ? 2 : g.time < par * 1.7 ? 1 : 0; // 0..3
  const L = ['D', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+'];
  let gr = L[clamp(Math.floor(pts) - 3, 0, 9)];
  if (pts < 4) gr = 'D';
  if (g.diff === 2 && pts >= 12) gr = 'S';
  if (g.diff === 0 && ['A-', 'A', 'A+'].includes(gr)) gr = 'B+';
  return { gr, pts };
}
const GRADE_RANK = ['D', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+', 'S'];

function updateFight(dt) {
  const g = game, b = g.boss;
  if (I.p.pause && (g.state === 'fight' || g.state === 'intro')) { S.mode = 'pause'; S.pauseSel = 0; sfx.sel(); return; }
  g.shake = Math.max(0, g.shake - dt * 40); g.flashT = Math.max(0, g.flashT - dt);
  if (g.freeze > 0) { g.freeze -= dt; return; }
  dt *= g.slow; g.stT += dt;
  if (g.state === 'intro') {
    if (g.stT > 0.5 && !g.ann1) { g.ann1 = 1; sfx.announce(); }
    if (g.stT > 2.6) { g.state = 'fight'; g.stT = 0; sfx.ok(); }
  }
  if (g.state === 'fight') g.time += dt;
  if (g.timeLimit && g.state === 'fight' && g.time > g.timeLimit) challengeFail("TIME'S UP!");
  if (g.state === 'ko') { g.slow = Math.min(1, g.slow + dt * 0.4); if (Math.random() < 0.3) burst(b.x + rnd(-150, 150), FLOOR - rnd(50, 450), 3, pick(['#ffe066', '#ff9a1f', '#fff']), 300, 'star', 14); if (g.stT > 3.4) finishFight(); }
  if (g.state === 'dead' && g.stT > 2.2) { S.mode = 'deathcard'; S.deathSel = 0; if (!g.xpGiven) { g.xpGiven = true; giveXp(g.players[0].char, fightXp(g, false)); } }
  // platforms
  for (const pl of g.plats) { pl.prevY = pl.y; pl.y = pl.baseY + Math.sin(g.time * 1.4 + pl.ph) * (pl.amp ?? 14); pl.dx = 0; }
  g.players.forEach((p, i) => updatePlayer(p, dt, g.state === 'fight' ? PI[i] : NOI));
  curOwner = null;
  g.players.forEach(p => talentTick(p, dt));
  bossUpdate(b, dt);
  updateBullets(dt);
  // hazards
  for (const o of g.hz) {
    o.t += dt; o.flash = Math.max(0, (o.flash || 0) - dt);
    if (!o.noMove) { o.vy += (o.g || 0) * dt; o.x += (o.vx || 0) * dt; o.y += (o.vy || 0) * dt; }
    if (o.upd) o.upd(o, dt);
    if (o.life && o.t > o.life) o.dead = true;
    const cx = g.scroll ? g.scroll.camX : 0;
    if (!o.keep && (o.x < cx - 260 || o.x > cx + W + 260 || o.y > H + 200 || o.y < -500)) o.dead = true;
  }
  // collisions
  if (g.state === 'fight') for (const p of g.players) {
    if (p.dead) continue;
    const pb = playerBox(p), parb = parryBox(p);
    for (const o of g.hz) {
      if (o.dead || o.harmless) continue;
      if (o.pink && p.parryT > 0 && hzHit(o, parb) && !(o.who === p)) { doParry(o, p); continue; }
      if (o.coin) { if (hzHit(o, pb)) { o.dead = true; g.coinsGot = (g.coinsGot || 0) + 1; save.coins++; persist(); sfx.card(); part({ type: 'text', text: '+1', x: o.x, y: o.y - 20, size: 20, color: '#ffe066', life: 0.6 }); } continue; }
      if (o.noDamage) continue;
      if (hzHit(o, pb)) { hurtPlayer(p); if (o.kind === 'shard' || o.kind === 'drop' || o.kind === 'dart' || o.kind === 'note') o.dead = true; }
    }
    if (b.alive && !p.dead) for (const c of b.contact()) if (circRect(c, pb)) hurtPlayer(p);
  }
  g.hz = g.hz.filter(o => !o.dead);
  updParts(dt);
}
function finishFight() {
  if (game.pvp) { finishPvp(); return; }
  if (BOSSES[game.type].stage) { finishStage(); return; }
  if (BOSSES[game.type].challenge) { finishChallenge(); return; }
  const g = game, { gr, pts } = grade(g);
  const key = g.type + ':' + g.diff, prev = save.best[key];
  const isNew = !prev || GRADE_RANK.indexOf(gr) > GRADE_RANK.indexOf(prev);
  if (isNew) save.best[key] = gr;
  if (g.diff >= 1) save.beaten[g.type] = true;
  const firstFinale = g.type === 'frost' && !save.cleared.frost; // Papa Chill is the final boss
  save.cleared[g.type] = true;
  const coins = fightReward(g, gr);
  bossChestRewards(g, gr);
  if (g.daily && save.dailyDone !== g.daily.key) { save.dailyDone = g.daily.key; giveChest('gold', 'Daily Show'); }
  const xp = giveXp(g.players[0].char, fightXp(g, true));
  recordFight(g, gr);
  persist();
  S.results = { g, gr, pts, isNew, newTime: S.newTime, t: 0, coins, ending: firstFinale, chests: pendingRewards.slice(), xp, fid: Date.now(), post: 'post_' + g.type };
  S.mode = 'results';
  Music.play('results');
}

function drawFight(t) {
  const g = game, b = g.boss;
  ctx.save();
  if (g.shake > 0 && shakeMult() > 0) ctx.translate(rnd(-g.shake, g.shake) * 0.6 * shakeMult(), rnd(-g.shake, g.shake) * 0.6 * shakeMult());
  if (g.scroll) drawRunBg(g, t); else if (g.flight) drawFlyBg(g, t); else if (g.pvp) drawArenaBg(); else ctx.drawImage(BG[g.type], 0, 0);
  if (!g.scroll && !g.flight && !g.pvp) drawBgLive(g.type, t);
  if (g.scroll) { ctx.save(); ctx.translate(-g.scroll.camX, 0); drawRunGround(g, t); }
  for (const pl of g.plats) {
    if (pl.noDraw) continue; // the boss draws these itself
    if (g.scroll || g.pvp) { rrect(pl.x - pl.w / 2, pl.y, pl.w, 22, 6, g.pvp ? '#c9b27a' : '#a8703a', 4); ctx.strokeStyle = 'rgba(27,18,9,.35)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(pl.x - pl.w / 2 + k * pl.w / 4, pl.y + 2); ctx.lineTo(pl.x - pl.w / 2 + k * pl.w / 4, pl.y + 20); ctx.stroke(); } continue; }
    ell(pl.x, pl.y + 10, pl.w / 2, 18, '#fbf7ee', 5);
    ell(pl.x, pl.y + 4, pl.w / 2 - 22, 9, '#e8e0cc', 3);
    ctx.strokeStyle = '#3e7c99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(pl.x, pl.y + 10, pl.w / 2 - 6, 13, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  b.draw(t);
  for (const o of g.hz) if (o.kind === 'vent' || o.kind === 'pendulum') drawHz(o, t);
  for (const p of g.players) if (p.waveOn) drawSuperWave(p, t);
  // super beams
  for (const p of g.players) if (p.beam) {
    const bm = p.beam, fl = Math.sin(t * 40) * 8;
    ctx.save();
    const gr = ctx.createLinearGradient(0, bm.y, 0, bm.y + bm.h);
    const tc = CHARS[p.char].shot; gr.addColorStop(0, tc[1]); gr.addColorStop(0.5, tc[0]); gr.addColorStop(1, tc[1]);
    ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.rect(bm.x, bm.y - fl, bm.w, bm.h + fl * 2); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 10; i++) { const x = bm.x + ((t * 900 + i * 140) % bm.w); ell(x, bm.y + bm.h / 2 + Math.sin(i + t * 20) * 30, 26, 14, '#fff6c8', 0); }
    ctx.restore();
  }
  for (const bl of g.bullets) drawBullet(bl, t);
  for (const p of g.players) {
    if (p.dead && p.deadT > 1.5) continue;
    if (p.dead) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.deadT / 1.5); drawHero(p, t); ctx.restore(); }
    else drawHero(p, t);
  }
  for (const o of g.hz) if (o.kind !== 'vent' && o.kind !== 'pendulum') drawHz(o, t);
  drawParts();
  if (g.scroll) ctx.restore();
  ctx.restore();
  if (g.flashT > 0) { ctx.fillStyle = `rgba(255,250,230,${g.flashT * 2})`; ctx.fillRect(0, 0, W, H); }
  drawHUD(g, t);
  // a crosshair where the mouse is aiming
  const ma = PI[0].mouseAim;
  if (ma && g.state === 'fight') {
    ctx.save(); ctx.translate(ma.x, ma.y); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); for (const [a, b] of [[-24, -8], [8, 24]]) { ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.moveTo(0, a); ctx.lineTo(0, b); } ctx.stroke();
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }
  // announcer
  if (g.state === 'intro') {
    const k = g.stT;
    if (k < 1.5) {
      const a = clamp(k * 3, 0, 1);
      ctx.save(); ctx.globalAlpha = a;
      outlinedText(BOSSES[g.type].act.toUpperCase() + ' · ' + BOSSES[g.type].venue.toUpperCase(), W / 2, 250, 26, PAPER, 'center', FONT_B, 5);
      outlinedText(b.name, W / 2, 310, 64, '#ffe066');
      ctx.restore();
    } else if (k < 2.2) bigPop('READY?', k - 1.5, '#fff');
    else bigPop('CURTAIN UP!', k - 2.2, '#ffe066');
  }
  if (g.state === 'fight' && g.stT < 0.5) bigPop('CURTAIN UP!', 0.4 + g.stT, '#ffe066', 1 - g.stT * 2);
  if (g.state === 'ko') bigPop('KNOCKOUT!', g.stT, '#ffe066', g.stT > 2.6 ? 1 - (g.stT - 2.6) / 0.8 : 1);
  if (g.state === 'dead') bigPop(g.failText || 'SNUFFED OUT!', g.stT * 0.8, '#c8323a');
}
function bigPop(str, k, col, alpha = 1) {
  const sc = k < 0.15 ? lerp(2.2, 0.9, k / 0.15) : k < 0.25 ? lerp(0.9, 1, (k - 0.15) / 0.1) : 1;
  ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(W / 2, H / 2 - 40); ctx.scale(sc, sc); ctx.rotate(-0.04);
  outlinedText(str, 4, 6, 120, INK, 'center', FONT_D, 2);
  outlinedText(str, 0, 0, 120, col, 'center', FONT_D, 14);
  ctx.restore();
}

// ---------- screens ----------
function sunburst(t, c1, c2) {
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.rotate(t * 0.08); ctx.fillStyle = c2;
  for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1600, i / 24 * TAU, (i + 0.5) / 24 * TAU); ctx.fill(); }
  ctx.restore();
}
function button(label, x, y, w, h, selected, fn, size = 30) {
  const hov = hit(x, y, w, h, fn, true);
  const on = selected || hov;
  rrect(x, y, w, h, 10, on ? '#ffe066' : PAPER, 4);
  outlinedText(label, x + w / 2, y + h / 2 + 2, size, on ? '#c8323a' : INK, 'center', FONT_D, 0.01);
  return hov;
}

function drawTitle(t) {
  sunburst(t, '#e6b34a', '#d7963a');
  ctx.fillStyle = '#7c3a22'; ctx.fillRect(0, 610, W, 110); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 610); ctx.lineTo(W, 610); ctx.stroke();
  ctx.save(); ctx.translate(W / 2, 150); ctx.rotate(Math.sin(t * 1.5) * 0.015);
  outlinedText('THE GREAT', 6, 8, 112, INK, 'center', FONT_D, 2);
  outlinedText('THE GREAT', 0, 0, 112, '#c8323a', 'center', FONT_D, 14);
  outlinedText('ZOO', 6, 130, 124, INK, 'center', FONT_D, 2);
  outlinedText('ZOO', 0, 122, 124, PAPER, 'center', FONT_D, 12);
  ctx.restore();
  // the whole troupe dances a little soft-shoe
  CHAR_ORDER.slice(0, 8).forEach((c, i) => drawDancer(c, 110 + i * 151, 600, 1.15, t + i * 0.4, i % 2 ? -1 : 1));
  drawParts();
  const blink = Math.floor(t * 2) % 2;
  if (blink) outlinedText(lastDevice === 'touch' ? 'TAP TO BEGIN' : lastDevice === 'pad' ? 'PRESS ' + btn('ok') + ' TO BEGIN' : 'PRESS ENTER OR Z TO BEGIN', W / 2, 650, 28, '#ffe066', 'center', FONT_B, 5);
  outlinedText('An original rubber-hose run & gun  ·  online co-op for up to 3  ·  keyboard, PlayStation, Xbox or phone', W / 2, 694, 18, PAPER, 'center', FONT_B, 4);
  outlinedText('v' + (window.GAME_VERSION || '?'), W - 20, 26, 16, PAPER, 'right', FONT_B, 4);
  hit(0, 0, W, H, () => goSlots());
}
function drawDancer(char, x, y, s, t, face) {
  const d = { char, x, y, vx: 0, vy: 0, onGround: true, facing: Math.sin(t * 1.2) > 0 ? face : -face, hp: 3, inv: 0, aimX: 1, aimY: 0, runT: 0, sq: Math.sin(t * 8) * 0.06 };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); drawHero(d, t, { idle: true }); ctx.restore();
}

// ---------- main menu ----------
const MENU_ITEMS = ['PLAY', 'ONLINE CO-OP', 'LEADERBOARD', 'SAVE SLOTS', 'SETTINGS', 'CONTROLS', 'FULL SCREEN'];
function goMenu() { if (S.local2) { S.local2 = false; NP = 1; } S.mode = 'menu'; S.menuSel = S.menuSel || 0; S.fade = 1; sfx.ok(); if (Music.curName !== 'title') Music.play('title'); }
function menuAct(i) {
  sfx.ok();
  if (i === 0) {
    if (typeof NET !== 'undefined' && NET.role) netReset();
    // a second player may join on this device with a controller, if player 1 uses the keyboard and mouse
    NP = 1; S.local2 = false; S.selDev = lastDevice === 'pad' ? 'pad' : lastDevice === 'touch' ? 'touch' : 'kb'; S.mode = 'select'; S.fade = 1; S.selReady = [false, true, true];
    if (!S.chars || !CHARS[S.chars[0]] || !owns(S.chars[0])) S.chars = ['panda'];
  }
  else if (i === 1) { S.local2 = false; S.mode = 'online'; S.fade = 1; S.onlineSel = 0; S.joinCode = ''; if (!CHARS[S.onlineChar]) S.onlineChar = 'panda'; }
  else if (i === 2) goBoard('menu');
  else if (i === 3) goSlots();
  else if (i === 4) goSettings('menu');
  else if (i === 5) { S.mode = 'controls'; S.fade = 1; }
  else toggleFullscreen();
}
function updateMenu() {
  if (I.p.up) { S.menuSel = (S.menuSel + MENU_ITEMS.length - 1) % MENU_ITEMS.length; sfx.sel(); }
  if (I.p.down) { S.menuSel = (S.menuSel + 1) % MENU_ITEMS.length; sfx.sel(); }
  if (I.p.ok || I.p.jump) menuAct(S.menuSel);
  if (I.p.pause) { S.mode = 'title'; S.fade = 1; sfx.sel(); }
}
function drawMenu(t) {
  sunburst(t, '#3b1a14', '#4c2219');
  rrect(W / 2 - 300, 30, 600, 110, 16, '#2a1608', 6);
  for (let i = 0; i < 26; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; const x = W / 2 - 280 + (i % 13) * 46.5, y = i < 13 ? 44 : 126; ell(x, y, 6, 6, on ? '#ffe9a8' : '#7a5a2a', 2); }
  outlinedText('THE GREAT ZOO', W / 2, 85, 54, '#ffe066');
  outlinedText('v' + (window.GAME_VERSION || '?'), W - 20, 22, 14, PAPER, 'right', FONT_B, 3);
  drawDancer('panda', 190, 560, 1.8, t, 1);
  drawDancer('elephant', 330, 640, 1.5, t + 0.7, 1);
  drawDancer('fox', W - 190, 560, 1.8, t + 0.4, -1);
  drawDancer('owl', W - 330, 640, 1.5, t + 1.1, -1);
  MENU_ITEMS.forEach((l, i) => {
    const label = i === 3 ? 'SAVE SLOTS (' + activeSlot + ')' : l;
    button(label, W / 2 - 200, 150 + i * 68, 400, 56, S.menuSel === i, () => { S.menuSel = i; menuAct(i); }, 28);
  });
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center';
  ctx.fillText(`Up/Down to choose  ·  ${btn('ok')} to confirm  ·  ${btn('back')} to go back`, W / 2, 660);
  ctx.fillText('Playing together? Each player joins from their own device with ONLINE CO-OP (up to 3)', W / 2, 688);
}

// ---------- character select ----------
const CHAR_KEYS = CHAR_ORDER;
const SELECT_KEYS = ['A/D star · W/S attack · G ready · H back', '◀/▶ star · ▲/▼ attack · K ready · L back', 'Num4/6 star · Num8/5 attack · Num0 ready'];
function stepChar(i, dir) { const own = ownedOrder(); let k = own.indexOf(S.chars[i]); k = (k + dir + own.length) % own.length; S.chars[i] = own[k]; sfx.sel(); }
function updateSelect() {
  S.attack = S.attack || [0, 0, 0];
  // player 2 joins by pressing a button on a controller (player 1 stays on the keyboard and mouse)
  if (!S.local2 && padIsP2() && (PI[1].p.jump || PI[1].p.ok || PI[1].p.pause)) {
    S.local2 = true; NP = 2; S.chars = [S.chars[0], ownedOrder().find(c => c !== S.chars[0]) || S.chars[0]];
    S.selReady = [S.selReady[0], false, true]; sfx.ok(); toast('Player 2 joined with the controller!'); return;
  }
  for (let i = 0; i < NP; i++) {
    const inp = PI[i];
    if (!S.selReady[i] && (inp.p.left || inp.p.right)) stepChar(i, inp.p.right ? 1 : -1);
    if (!S.selReady[i] && (inp.p.up || inp.p.down)) { S.attack[i] ^= 1; sfx.sel(); }
    if (inp.p.jump || inp.p.ok || (i === 0 && I.p.ok)) { if (!S.selReady[i]) { S.selReady[i] = true; sfx.ok(); } }
    if (inp.p.dash || inp.p.pause) {
      if (S.selReady[i]) { S.selReady[i] = false; sfx.sel(); }
      else if (i === 0) { S.local2 = false; NP = 1; S.mode = 'menu'; S.fade = 1; sfx.sel(); return; }
      else if (i === 1 && S.local2) { S.local2 = false; NP = 1; S.chars = [S.chars[0]]; S.selReady = [S.selReady[0], true, true]; sfx.sel(); toast('Player 2 left'); return; }
    }
  }
  if (S.selReady.every(Boolean)) { S.lastNode = 'workshop'; if (!save.tutDone && !save.tutOffered && NP === 1) { save.tutOffered = true; persist(); startFight('tut', 1); } else goMap(); }
}
function statRow(label, dots, x, y, w, col) {
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y);
  for (let k = 0; k < 5; k++) ell(x + w - 108 + k * 22, y, 8, 8, k < dots ? col : 'rgba(27,18,9,.12)', 2.5);
}
function drawSelect(t) {
  S.attack = S.attack || [0, 0, 0];
  if (!owns(S.chars[0])) S.chars[0] = 'panda';
  sunburst(t, '#e6b34a', '#d7963a');
  outlinedText(NP > 1 ? 'CHOOSE YOUR STARS' : 'CHOOSE YOUR STAR', W / 2, 48, 50, '#c8323a');
  const n = NP, half = n === 3 ? 196 : n === 2 ? 240 : 260;
  for (let i = 0; i < n; i++) {
    const cx = n === 1 ? W / 2 : n === 2 ? (i ? W * 0.72 : W * 0.28) : 214 + i * 426, c = S.chars[i], info = CHARS[c], st = STATS[c], kit = KITS[c], ready = S.selReady[i];
    const ih = half - 22, left = cx - ih, wide = ih * 2;
    rrect(cx - half, 84, half * 2, 560, 14, PAPER, 6);
    outlinedText(`PLAYER ${i + 1}`, cx, 108, 20, '#5a3a1a', 'center', FONT_B, 0.01);
    // portrait
    rrect(left, 122, wide, 190, 10, info.card, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(left, 122, wide, 190); ctx.clip();
    ctx.save(); ctx.translate(cx, 250); ctx.rotate(t * 0.2); ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 400, k / 12 * TAU, (k + 0.5) / 12 * TAU); ctx.fill(); } ctx.restore();
    drawDancer(c, cx, 302, 1.55, t + i, 1);
    ctx.restore();
    drawLevelBadge(c, left + 10, 130, 190);
    outlinedText('◀  ' + info.name.toUpperCase() + '  ▶', cx, 336, 34, INK, 'center', FONT_D, 0.01, wide);
    ctx.font = `15px ${FONT_B}`; ctx.fillStyle = rarityOf(c).col; ctx.textAlign = 'center'; ctx.fillText(rarityOf(c).name.toUpperCase() + '  ·  the ' + info.kind + '  ·  ' + (ownedOrder().indexOf(c) + 1) + ' of ' + ownedOrder().length + ' owned', cx, 360, wide);
    ctx.strokeStyle = rarityOf(c).col; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(left - 3, 119, wide + 6, 196, 12); ctx.stroke();
    hit(cx - half, 316, 80, 40, () => { if (!S.selReady[i]) stepChar(i, -1); });
    hit(cx + half - 80, 316, 80, 40, () => { if (!S.selReady[i]) stepChar(i, 1); });
    // stats
    const col = info.hud;
    statRow('HEALTH  ' + st.hp + ' HP', st.hp, left + 6, 384, wide, col);
    statRow('SPEED', statDots(st.speed), left + 6, 404, wide, col);
    statRow('POWER', statDots(st.power), left + 6, 424, wide, col);
    statRow('JUMP', statDots(st.jump), left + 6, 444, wide, col);
    ctx.font = `14px ${FONT_B}`; ctx.textAlign = 'center';
    ctx.fillStyle = '#2f6e3a'; ctx.fillText('+ ' + st.pros, cx, 470, wide);
    ctx.fillStyle = '#a3161f'; ctx.fillText('− ' + st.cons, cx, 490, wide);
    // attacks: pick which regular attack to start with
    for (let a = 0; a < 2; a++) {
      const on = S.attack[i] === a, y = 506 + a * 30;
      rrect(left, y, wide, 26, 6, on ? '#ffe066' : '#efdcb4', on ? 3 : 2);
      ctx.font = `14px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText((on ? '▶ ' : '   ') + (a ? kit.alt.name : kit.attack), left + 8, y + 14, wide * 0.5);
      ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'right'; ctx.font = `12px ${FONT_B}`; ctx.fillText(a ? kit.alt.desc : kit.desc, left + wide - 8, y + 14, wide * 0.5);
      hit(left, y, wide, 26, () => { if (!S.selReady[i]) { S.attack[i] = a; sfx.sel(); } });
    }
    ctx.font = `12px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('EX: ' + kit.ex + '  ·  Super: ' + kit.sup, cx, 572, wide);
    ctx.fillStyle = levelOf(c) >= MAX_LEVEL ? '#2f6e3a' : '#7a6a50'; ctx.fillText(talentLine(c), cx, 586, wide);
    if (ready) { ctx.save(); ctx.translate(cx + ih - 70, 160); ctx.rotate(0.25); rrect(-70, -24, 140, 48, 8, '#ffe066', 5); outlinedText('READY!', 0, 2, 28, '#c8323a', 'center', FONT_D, 0.01); ctx.restore(); }
    else button('READY', cx - 80, 594, 160, 34, false, () => { S.selReady[i] = true; sfx.ok(); }, 20);
    const keys = i === 1 && S.local2 ? 'Controller: Left/Right star · Up/Down attack · ✕/A ready · ○/B leave' : 'Left/Right star · Up/Down attack · ' + btn('jump') + ' ready · ' + btn('back') + ' back';
    ctx.font = `13px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center'; ctx.fillText(keys, cx, 662, half * 2);
  }
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('Swap between your two attacks mid-fight with ' + btn('swap'), W / 2, 690);
  if (NP === 1 && padIsP2()) outlinedText('Player 2: press ✕ or A on a controller to join (player 1 plays with the keyboard and mouse)', W / 2, 74, 17, '#ffe066', 'center', FONT_B, 4, W - 60);
}

// ---------- controls ----------
function drawControls(t) {
  sunburst(t, '#3b1a14', '#4c2219');
  rrect(40, 26, W - 80, H - 56, 14, PAPER, 6);
  outlinedText('CONTROLS', W / 2, 72, 48, '#c8323a', 'center', FONT_D, 0.01);
  const k = a => keyName(ACT[a][0]);
  const rows = [['Move', [k('left'), k('right'), k('up'), k('down')].join(' '), 'Left stick / D-pad', 'Left stick / D-pad', 'Joystick'], ['Jump · Parry (in air)', k('jump'), '✕', 'A', 'JUMP'], ['Attack', k('shoot'), '□  or  R2', 'X  or  RT', 'FIRE'],
    ['Dash', k('dash'), '○  or  L2', 'B  or  LT', 'DASH'], ['EX · Super', k('ex'), '△', 'Y', 'EX'], ['Lock aim', k('lock'), 'R1', 'RB', 'LOCK'], ['Swap attack', k('swap'), 'L1', 'LB', 'SWAP'], ['Pause', k('pause'), 'OPTIONS', 'MENU', 'II']];
  const cols = [80, 330, 560, 800, 1030];
  ['Action', 'Keyboard', 'PlayStation', 'Xbox', 'Phone'].forEach((h, i) => outlinedText(h, cols[i], 126, 24, '#c8323a', 'left', FONT_D, 0.01));
  rows.forEach((r, j) => {
    const y = 172 + j * 44;
    ctx.strokeStyle = 'rgba(27,18,9,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(70, y + 20); ctx.lineTo(W - 70, y + 20); ctx.stroke();
    r.forEach((c, i) => { ctx.font = `${i ? 20 : 21}px ${i ? FONT_B : FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(c, cols[i], y, 220); });
  });
  outlinedText('Mouse: aim · left button attack · right button EX / super', W / 2, 526, 20, '#c8323a', 'center', FONT_B, 0.01, W - 140);
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('PlayStation 4/5 and Xbox controllers work over USB or Bluetooth. Press any button once so the browser sees it.', W / 2, 560, W - 140);
  ctx.fillText('On a phone, hold it sideways. The joystick moves, the buttons on the right attack and jump.', W / 2, 590, W - 140);
  ctx.fillText('Two on one device: player 1 on keyboard and mouse, player 2 on a controller. Or play online, up to 3.', W / 2, 620, W - 140);
  ctx.fillText('A fallen partner leaves a pink wisp. Parry it to bring them back!', W / 2, 650, W - 140);
  hit(0, 0, W, H, () => { S.mode = 'menu'; S.fade = 1; });
}
function updateControls() { if (I.p.ok || I.p.jump || I.p.pause || I.p.dash) { S.mode = 'menu'; S.fade = 1; sfx.sel(); } }
function goMap() { if (save.tutDone && maybeStory('intro', goMap)) return; if (typeof NET !== 'undefined' && NET.role === 'host') netReslot(); S.mode = 'world'; S.menu = null; S.fade = 1; placeAtNode(S.lastNode || 'workshop'); sfx.ok(); Music.play('world'); }
function updateDiff() {
  if (I.p.left) { S.diffSel = (S.diffSel + 2) % 3; sfx.sel(); }
  if (I.p.right) { S.diffSel = (S.diffSel + 1) % 3; sfx.sel(); }
  if (I.p.ok || I.p.jump) startFight(S.pickType, S.diffSel);
  else if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function updateTitle() { if (I.p.ok || I.p.jump) goSlots(); }

const previewBosses = {};
function bossPreview(type) {
  if (!previewBosses[type]) { const saved = game; game = null; previewBosses[type] = BOSSES[type].make(1); game = saved; }
  return previewBosses[type];
}
function updateMap() {
  if (S.menu === 'diff') {
    if (I.p.left) { S.diffSel = (S.diffSel + 2) % 3; sfx.sel(); }
    if (I.p.right) { S.diffSel = (S.diffSel + 1) % 3; sfx.sel(); }
    if (I.p.ok || I.p.jump) startFight(ORDER[S.sel], S.diffSel);
    if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
    return;
  }
  if (S.menu === 'load') { updateLoadout(); return; }
  if (I.p.left) { S.sel = S.sel === 3 ? 0 : (S.sel + 2) % 3; sfx.sel(); }
  if (I.p.right) { S.sel = S.sel === 3 ? 2 : (S.sel + 1) % 3; sfx.sel(); }
  if (I.p.down) { S.sel = 3; sfx.sel(); }
  if (I.p.up && S.sel === 3) { S.sel = 1; sfx.sel(); }
  if (I.p.ok || I.p.jump) { if (S.sel === 3) { S.menu = 'load'; S.loadSel = 0; } else S.menu = 'diff'; sfx.ok(); }
  if (I.p.pause) { S.mode = 'title'; sfx.sel(); Music.play('title'); }
}
function drawMap(t) {
  // red theatre curtain backdrop + marquee
  ctx.fillStyle = '#5a0e14'; ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 64) { const g = ctx.createLinearGradient(x, 0, x + 64, 0); g.addColorStop(0, '#6e1018'); g.addColorStop(0.5, '#a31d27'); g.addColorStop(1, '#6e1018'); ctx.fillStyle = g; ctx.fillRect(x, 0, 64, H); }
  rrect(W / 2 - 330, 18, 660, 84, 14, '#2a1608', 5);
  for (let i = 0; i < 30; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; const x = W / 2 - 316 + (i % 15) * 45, y = i < 15 ? 30 : 90; ell(x + 3, y, 6, 6, on ? '#ffe9a8' : '#7a5a2a', 2); }
  outlinedText("TONIGHT'S PROGRAM", W / 2, 62, 44, '#ffe066');
  // posters
  ORDER.forEach((type, i) => {
    const x = 110 + i * 370, y = 130, w = 320, h = 410, sel = S.sel === i && !S.menu;
    const hov = hit(x, y, w, h, () => { S.sel = i; S.menu = 'diff'; sfx.ok(); }, !S.menu);
    const lift = sel || hov ? -10 : 0;
    ctx.save(); ctx.translate(0, lift);
    rrect(x + 8, y + 10, w, h, 8, 'rgba(0,0,0,.4)', 0);
    rrect(x, y, w, h, 8, PAPER, 5);
    rrect(x + 14, y + 14, w - 28, 250, 6, BOSSES[type].color, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(x + 14, y + 14, w - 28, 250); ctx.clip();
    const bp = bossPreview(type); bp.t = t;
    ctx.translate(x + w / 2, y + 258); ctx.scale(0.4, 0.4); ctx.translate(-bp.x + 60, -FLOOR);
    bp.draw(t);
    ctx.restore();
    outlinedText(BOSSES[type].act.toUpperCase(), x + w / 2, y + 290, 20, '#c8323a', 'center', FONT_B, 0.01);
    outlinedText(bp.name, x + w / 2, y + 324, 30, INK, 'center', FONT_D, 0.01, w - 36);
    ctx.font = `16px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText('"' + BOSSES[type].quote + '"', x + w / 2, y + 356, w - 30);
    const grades = [0, 1, 2].map(d => (DIFFS[d].name[0]) + ':' + (save.best[type + ':' + d] || '—')).join('   ');
    ctx.font = `17px ${FONT_B}`; ctx.fillStyle = INK; ctx.fillText(grades, x + w / 2, y + 388);
    if (save.beaten[type]) { ctx.save(); ctx.translate(x + w - 50, y + 46); ctx.rotate(0.3); ell(0, 0, 40, 40, null, 5); outlinedText('KO', 0, 2, 30, '#c8323a', 'center', FONT_D, 0.01); ctx.restore(); }
    if (sel) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 6; ctx.strokeRect(x - 6, y - 6, w + 12, h + 12); }
    ctx.restore();
  });
  button('CHANGE WEAPONS', W / 2 - 170, 568, 340, 52, S.sel === 3 && !S.menu, () => { S.sel = 3; S.menu = 'load'; sfx.ok(); }, 26);
  if (ORDER.every(k => save.beaten[k])) outlinedText('★ ENCORE! Every act is in the bag. Try Expert for an S. ★', W / 2, 545, 20, '#ffe066', 'center', FONT_B, 4);
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center';
  ctx.fillText('Move: Arrows/WASD   Jump & Parry: Z/Space   Shoot: X   Dash: Shift   EX/Super: V   Lock aim: C   Swap: Q   Pause: Esc', W / 2, 650);
  ctx.fillText('Gamepad: A jump · X shoot · B dash · Y EX · RB lock · LB swap · Start pause', W / 2, 676);
  if (S.menu === 'diff') drawDiffMenu(t);
  if (S.menu === 'load') drawLoadout(t);
}
function drawDiffMenu(t) {
  ctx.fillStyle = 'rgba(10,5,0,.6)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(W / 2 - 330, 200, 660, 300, 14, PAPER, 6);
  hit(W / 2 - 330, 200, 660, 300, () => {});
  const type = S.pickType;
  outlinedText(bossPreview(type).name, W / 2, 250, 40, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `18px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('Choose your billing', W / 2, 290);
  DIFFS.forEach((d, i) => button(d.name.toUpperCase(), W / 2 - 300 + i * 205, 320, 190, 64, S.diffSel === i, () => { S.diffSel = i; startFight(type, i); }, 28));
  const notes = ['Fewer hits to win. Ends before the final phase. Grade capped at B+.', 'The full show, all three phases.', 'Tougher and faster. The only way to earn an S.'];
  // the best grade and time on each billing
  DIFFS.forEach((d, i) => { const b = save.best[type + ':' + i], bt = save.bestTime[type + ':' + i]; ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(b ? 'best: ' + b + (bt ? '  ·  ' + fmtTime(bt.t) : '') : 'not yet beaten', W / 2 - 205 + i * 205, 402, 186); });
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.fillText(notes[S.diffSel], W / 2, 434);
  ctx.fillText('Enter / Z to start  ·  Esc to go back', W / 2, 470);
}
// pause
function updatePause() {
  if (S.picker) { updateStarPicker(); return; }
  if (I.p.up) { S.pauseSel = (S.pauseSel + 3) % 4; sfx.sel(); }
  if (I.p.down) { S.pauseSel = (S.pauseSel + 1) % 4; sfx.sel(); }
  if (I.p.pause) { S.mode = 'fight'; return; }
  if (I.p.ok || I.p.jump) pauseAct(S.pauseSel);
}
function pauseAct(i) {
  sfx.ok();
  if (i === 0) S.mode = 'fight';
  else if (i === 1) openStarPicker('pause');
  else if (i === 2) startFight(game.type, game.diff);
  else goMap();
}
function drawPause(t) {
  drawFight(t);
  ctx.fillStyle = 'rgba(10,5,0,.6)'; ctx.fillRect(0, 0, W, H);
  rrect(W / 2 - 200, 150, 400, 400, 14, PAPER, 6);
  outlinedText('PAUSED', W / 2, 200, 48, '#c8323a', 'center', FONT_D, 0.01);
  ['RESUME', 'CHANGE STAR', 'RETRY', 'EXIT TO MAP'].forEach((l, i) => button(l, W / 2 - 160, 248 + i * 72, 320, 56, S.pauseSel === i, () => pauseAct(i), 26));
  if (S.picker) drawStarPicker(t);
}
// death card
function updateDeath() {
  if (I.p.up || I.p.down) { S.deathSel ^= 1; sfx.sel(); }
  if (I.p.ok || I.p.jump) deathAct(S.deathSel);
}
function deathAct(i) { sfx.ok(); if (i === 0) startFight(game.type, game.diff); else goMap(); }
function drawDeath(t) {
  drawFight(t);
  ctx.fillStyle = 'rgba(10,5,0,.55)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.03);
  rrect(-340, -230, 680, 460, 10, PAPER, 6);
  const g = game, b = g.boss;
  ctx.font = `22px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText('"' + BOSSES[g.type].quote + '"', 0, -180, 620);
  outlinedText(b.name, 0, -132, 34, INK, 'center', FONT_D, 0.01);
  // progress track
  const prog = bossProgress(g);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-260, -50); ctx.lineTo(260, -50); ctx.stroke();
  const marks = g.diff === 0 ? [b.phases[0] / 1] : b.phases;
  const mpos = g.diff === 0 ? [(1 - b.phases[0]) / (1 - b.phases[1])] : b.phases.map(f => 1 - f);
  for (const m of mpos) ell(-260 + m * 520, -50, 7, 7, INK, 0);
  ell(260, -50, 26, 26, BOSSES[g.type].color, 4);
  outlinedText('★', 260, -48, 26, '#ffe066', 'center', FONT_B, 3);
  ctx.save(); ctx.translate(-260 + prog * 520, -50);
  drawHeroIcon(g.players[0].char, 0, -30, t);
  ctx.restore();
  ell(-260, -50, 9, 9, INK, 0);
  ctx.font = `20px ${FONT_B}`; ctx.fillStyle = INK;
  ctx.fillText(`You got ${Math.round(prog * 100)}% of the way there!`, 0, 0);
  ctx.restore();
  ['RETRY', 'EXIT TO MAP'].forEach((l, i) => button(l, W / 2 - 170, H / 2 + 40 + i * 72, 340, 56, S.deathSel === i, () => deathAct(i), 26));
}
// results
function updateResults(dt) {
  S.results.t += dt;
  if (S.results.t > 1 && S.results.t < 4.4 && (I.p.ok || I.p.jump)) S.results.t = 4.4;
  else if (S.results.t > 4.4 && (I.p.ok || I.p.jump)) leaveResults();
}
function leaveResults() {
  if (S.results && S.results.pvp) { S.mode = 'online'; S.fade = 1; Music.play('title'); return; }
  const toEnding = () => startEnding(true);
  if (S.results && S.results.ending) { if (!maybeStory('post_frost', toEnding)) toEnding(); }
  else if (!(S.results && S.results.post && maybeStory(S.results.post, goMap))) goMap();
}
function drawResults(t) {
  if (S.results.pvp) { drawPvpResults(t); return; }
  const R = S.results, g = R.g, k = R.t;
  sunburst(t, '#3b1a14', '#4c2219');
  ctx.save(); ctx.translate(W / 2, 360); ctx.rotate(-0.02);
  rrect(-420, -300, 840, 580, 10, PAPER, 6);
  outlinedText('THE RESULTS', 0, -250, 52, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `20px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText(g.boss.name + '  ·  ' + DIFFS[g.diff].name, 0, -205);
  const mm = Math.floor(g.time / 60), ss = Math.floor(g.time % 60).toString().padStart(2, '0');
  const rows = [
    ['Time', `${mm}:${ss}`, `par ${Math.floor(parOf(g.type) / 60)}:${(parOf(g.type) % 60).toString().padStart(2, '0')}` + (R.newTime ? '   ★ NEW BEST TIME' : '')],
    ['HP bonus', `${Math.max(...g.players.map(p => p.hp))}`, '/ 3'],
    ['Parries', `${Math.min(g.parries, 3)}`, '/ 3'],
    ['Super meter', `${Math.min(g.cardsUsed, 6)}`, '/ 6'],
    ['Billing', DIFFS[g.diff].name, '']
  ];
  rows.forEach((r, i) => {
    const show = k > 0.4 + i * 0.45;
    if (!show) return;
    const y = -140 + i * 62;
    ctx.font = `30px ${FONT_D}`; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText(r[0], -360, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#c8323a'; ctx.fillText(r[1], 40, y);
    ctx.font = `18px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText(r[2], 52, y);
    ctx.strokeStyle = 'rgba(27,18,9,.3)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(-360, y + 22); ctx.lineTo(120, y + 22); ctx.stroke(); ctx.setLineDash([]);
  });
  if (k > 3.0) {
    if (!R.stamped) { R.stamped = true; sfx.stamp(); }
    const sk = clamp((k - 3.0) / 0.2, 0, 1), sc = lerp(2.5, 1, sk);
    ctx.save(); ctx.translate(270, 10); ctx.scale(sc, sc); ctx.rotate(-0.15);
    ctx.globalAlpha = sk;
    ell(0, 0, 110, 110, 'rgba(200,50,58,.08)', 8); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.stroke();
    outlinedText(R.gr, 0, 6, 110, '#c8323a', 'center', FONT_D, 0.01);
    ctx.font = `16px ${FONT_B}`; ctx.fillStyle = '#c8323a'; ctx.textAlign = 'center'; ctx.fillText('GRADE', 0, -70);
    ctx.restore();
    if (R.isNew && k > 3.4) outlinedText('NEW BEST!', 270, 150, 28, '#ffe066', 'center', FONT_D, 5);
    if (R.coins && k > 3.6) { drawCoin(200, 200, 16, t); outlinedText(`+${R.coins} COINS`, 224, 200, 28, '#ffe066', 'left', FONT_D, 5); }
    if (k > 3.4) drawXpResult(R, -380, 168, t);
    (R.chests || []).forEach((c, i) => { if (k > 3.8 + i * 0.25) { drawChest(-330 + i * 150, 232, 0.36, c.tier, t, 0, false); ctx.font = `13px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(c.why, -330 + i * 150, 268, 140); } });
  }
  if (k > 4.4 && Math.floor(t * 2) % 2) { ctx.font = `20px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('Press Enter / Z to return to the map', 0, 250); }
  ctx.restore();
  hit(0, 0, W, H, () => { if (R.t > 4.4) leaveResults(); else R.t = 4.4; });
}

// ---------- main loop ----------
let last = performance.now(), T = 0;
function frameBody(now) {
  let dt = Math.min(0.033, (now - last) / 1000); last = now; T += dt;
  pollInput();
  if (typeof netHostInput === 'function') netHostInput();
  uiHits = [];
  switch (S.mode) {
    case 'title': updateTitle(); updParts(dt); if (S.mode === 'title') drawTitle(T); else drawMenu(T); break;
    case 'menu': updateMenu(); if (S.mode === 'menu') drawMenu(T); else if (S.mode === 'select') drawSelect(T); else if (S.mode === 'controls') drawControls(T); else drawTitle(T); break;
    case 'select': updateSelect(); if (S.mode === 'select') drawSelect(T); else if (S.mode === 'world') drawWorld(T); else drawMenu(T); break;
    case 'settings': updateSettings(dt); if (S.mode === 'settings') drawSettings(T); else if (S.mode === 'pause') drawPause(T); else if (S.mode === 'world') drawWorld(T); else drawMenu(T); break;
    case 'story': updateStory(dt); if (S.mode === 'story') drawScene(T); else if (S.mode === 'fight') drawFight(T); else if (S.mode === 'world') drawWorld(T); else if (S.mode === 'ending') drawEnding(T); else drawMenu(T); break;
    case 'slots': updateSlots(); if (S.mode === 'slots') drawSlots(T); else if (S.mode === 'menu') drawMenu(T); else drawTitle(T); break;
    case 'controls': updateControls(); if (S.mode === 'controls') drawControls(T); else drawMenu(T); break;
    case 'world': updateWorld(dt); if (S.mode === 'world') { worldAutoWalk(dt); drawWorld(T); } else if (S.mode === 'fight') drawFight(T); else drawTitle(T); break;
    case 'fight': updateFight(dt); if (S.mode === 'fight' || S.mode === 'deathcard') drawFight(T); else if (S.mode === 'pause') drawPause(T); break;
    case 'pause': updatePause(); if (S.mode === 'pause') drawPause(T); else if (S.mode === 'fight') drawFight(T); else if (S.mode === 'world') drawWorld(T); break;
    case 'deathcard': updParts(dt); updateDeath(); if (S.mode === 'deathcard') drawDeath(T); break;
    case 'results': updateResults(dt); if (S.mode === 'results') drawResults(T); else if (S.mode === 'ending') drawEnding(T); else drawWorld(T); break;
    case 'ending': updateEnding(dt); if (S.mode === 'ending') drawEnding(T); else drawWorld(T); break;
    case 'board': updateBoard(); if (S.mode === 'board') drawBoard(T); else if (S.mode === 'world') drawWorld(T); else drawMenu(T); break;
    case 'online': updateOnline(); if (S.mode === 'online') drawOnline(T); else if (S.mode === 'netguest') drawGuest(T); else if (S.mode === 'world') drawWorld(T); else drawMenu(T); break;
    case 'netguest': updateGuest(dt); if (S.mode === 'netguest') drawGuest(T); else drawMenu(T); break;
  }
  // iris / fade-in between scenes
  if (S.fade > 0) { S.fade = Math.max(0, S.fade - dt * 2.5); drawIris(1 - S.fade); }
  drawToast(dt);
  // the old-film look everywhere, except the fight in the future (it looks like a game of today)
  if (!(game && BOSSES[game.type] && BOSSES[game.type].modern && ['fight', 'pause', 'deathcard', 'netguest'].includes(S.mode))) FX.draw(dt);
  updateTouchUI();
  if (typeof netTick === 'function') netTick();
}
// keep the show running even if one frame hits an error, and show the error on screen
let frameErrShown = false;
function frame(now) {
  try { frameBody(now); }
  catch (e) { if (!frameErrShown) { frameErrShown = true; console.error(e); if (window.showErr) showErr(e.message + '\n' + String(e.stack || '').split('\n').slice(1, 3).join('\n')); } }
  requestAnimationFrame(frame);
}
function drawIris(k) {
  if (k >= 1) return;
  ctx.save(); ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, Math.max(1, k * 800), 0, TAU, true); ctx.fill('evenodd');
  ctx.restore();
}
cv.addEventListener('click', () => { if (S.mode === 'title') Music.play('title'); }, { once: true });
addEventListener('keydown', () => { if (S.mode === 'title' && !Music.curName) Music.play('title'); });
buildBackgrounds(); buildBackgrounds2(); buildBackgrounds3(); buildWorld();
Music.pending = 'title';
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { buildBackgrounds(); buildBackgrounds2(); buildBackgrounds3(); buildWorld(); });
cv.focus();
// start only once every script file has loaded (on slow disks the first frame used to arrive too early)
if (document.readyState === 'complete') requestAnimationFrame(frame); else addEventListener('load', () => requestAnimationFrame(frame));

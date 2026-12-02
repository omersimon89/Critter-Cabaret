// ===== Critter Cabaret — online leaderboard, the ending film with credits, the secret code and grade stamps =====
'use strict';
save.bestTime = save.bestTime || {};
const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + '.' + Math.floor((s % 1) * 10);

// ---------- grades: the best one per fight, shown on the island and in the menus ----------
function bestGrade(type) {
  let b = null;
  for (const d of [0, 1, 2]) { const g = save.best[type + ':' + d]; if (g && (!b || GRADE_RANK.indexOf(g) > GRADE_RANK.indexOf(b))) b = g; }
  return b;
}
const gradeTag = id => { const g = bestGrade(id); return g ? '   [' + g + ']' : ''; };
function drawGradeStamp(x, y, g) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2);
  ell(0, 0, 25, 25, '#fffaf0', 4);
  ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.stroke();
  outlinedText(noTr(g), 0, 2, g.length > 1 ? 19 : 24, '#c8323a', 'center', FONT_D, 0.01);
  ctx.restore();
}
// running stages, flying stages, challenges and island brawls get a grade too (the Rehearsal keeps its star)
function stageGrade(g) {
  if (g.type === 'tut') return { gr: '★', isNew: false };
  const { gr } = grade(g), key = g.type + ':1', prev = save.best[key];
  const isNew = !prev || GRADE_RANK.indexOf(gr) > GRADE_RANK.indexOf(prev);
  if (isNew) save.best[key] = gr;
  return { gr, isNew };
}

// ---------- best times and the online leaderboard (Firebase, the same project as the cloud saves) ----------
const cloudName = () => (cloud.user && (cloud.user.displayName || cloud.pendingName)) || 'Player';
const boardId = key => key.replace(':', '_');
function recordFight(g, gr) {
  S.newTime = false;
  if (NP !== 1 || g.daily || !lbBosses().includes(g.type)) return; // only solo boss wins count
  const key = g.type + ':' + g.diff, prev = save.bestTime[key], time = Math.round(g.time * 100) / 100;
  if (prev && prev.t <= time) return;
  save.bestTime[key] = { t: time, gr, char: g.players[0].char };
  S.newTime = true;
  submitScore(key, save.bestTime[key]);
}
function submitScore(key, rec) {
  if (!cloud.user || !cloud.db || !rec) return;
  const ref = cloud.db.collection('boards').doc(boardId(key)).collection('scores').doc(cloud.user.uid);
  ref.get().then(d => {
    if (d.exists && d.data().time <= rec.t) return;
    return ref.set({ name: cloudName().slice(0, 16), time: rec.t, grade: rec.gr, char: rec.char, at: Date.now() })
      .then(() => { toast('New record posted to the leaderboard!'); delete LB.cache[key]; });
  }).catch(() => {});
}
// after signing in, the times already won on this device go up too
function pushBestTimes() { for (const k in save.bestTime) submitScore(k, save.bestTime[k]); }

const LB = { boss: 0, diff: 1, cache: {}, from: 'menu' };
// the secret boss joins the list once its island is open
const lbBosses = () => typeof ICE_I !== 'undefined' && islandOpen(ICE_I) ? [...ACT_ORDER, 'frost'] : ACT_ORDER;
const lbKey = () => lbBosses()[LB.boss % lbBosses().length] + ':' + LB.diff;
function goBoard(from) { LB.from = from; S.mode = 'board'; S.menu = null; S.fade = 1; sfx.ok(); lbFetch(); }
function leaveBoard() { sfx.sel(); if (LB.from === 'world') { S.mode = 'world'; S.menu = null; S.fade = 1; } else goMenu(); }
function lbFetch(force) {
  if (!cloudConfigured()) return;
  if (!cloud.ready) { initCloud(); return; }
  const key = lbKey(), c = LB.cache[key];
  if (c && (c.state === 'loading' || (!force && Date.now() - c.at < 30000))) return;
  LB.cache[key] = { state: 'loading', at: Date.now(), rows: c ? c.rows : [] };
  cloud.db.collection('boards').doc(boardId(key)).collection('scores').orderBy('time').limit(10).get()
    .then(q => { LB.cache[key] = { state: 'ok', at: Date.now(), rows: q.docs.map(d => Object.assign({ uid: d.id }, d.data())) }; })
    .catch(e => { LB.cache[key] = { state: 'err', at: Date.now(), rows: [], err: e.code || e.message }; });
}
function lbStep(db, dd) {
  const n = lbBosses().length;
  if (db) LB.boss = (LB.boss % n + db + n) % n;
  if (dd) LB.diff = (LB.diff + dd + 3) % 3;
  sfx.sel(); lbFetch();
}
function updateBoard() {
  if (authOpen()) return;
  lbFetch();
  if (I.p.left) lbStep(-1, 0);
  if (I.p.right) lbStep(1, 0);
  if (I.p.up) lbStep(0, -1);
  if (I.p.down) lbStep(0, 1);
  if (I.p.ex && cloudConfigured() && !cloud.user) openAuth();
  if (I.p.pause || I.p.dash) leaveBoard();
}
function drawBossBox(type, x, y, w, h, sc, t) {
  const bp = bossPreview(type); bp.t = t;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x + w / 2, y + h - 10); ctx.scale(sc, sc); ctx.translate(-bp.x, -(type === 'storm' ? bp.y + 40 : FLOOR));
  bp.draw(t);
  ctx.restore();
}
function drawBoard(t) {
  sunburst(t, '#3b1a14', '#4c2219');
  rrect(40, 18, W - 80, 684, 14, PAPER, 6);
  hit(40, 18, W - 80, 684, () => {});
  outlinedText('ONLINE LEADERBOARD', W / 2, 58, 42, '#c8323a', 'center', FONT_D, 0.01);
  const list = lbBosses(); LB.boss %= list.length;
  const type = list[LB.boss], key = lbKey();
  // the boss, with arrows to change it
  rrect(70, 96, 360, 380, 10, BOSSES[type].color, 4);
  drawBossBox(type, 74, 100, 352, 372, 0.42, t);
  outlinedText(bossName(type), 250, 508, 28, INK, 'center', FONT_D, 0.01, 300);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(BOSSES[type].venue, 250, 538, 340);
  if (button('◀', 70, 560, 80, 50, false, () => lbStep(-1, 0), 28)) {}
  if (button('▶', 350, 560, 80, 50, false, () => lbStep(1, 0), 28)) {}
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = INK; ctx.fillText((LB.boss + 1) + ' / ' + list.length, 250, 586);
  // difficulty tabs
  DIFFS.forEach((d, i) => button(d.name.toUpperCase(), 470 + i * 246, 96, 230, 50, LB.diff === i, () => lbStep(0, i - LB.diff), 24));
  // the top 10
  const cols = [500, 560, 600, 1000, 1110];
  ctx.font = `16px ${FONT_D}`; ctx.fillStyle = '#c8323a'; ctx.textBaseline = 'middle';
  [['RANK', 'center'], ['', 'left'], ['NAME', 'left'], ['GRADE', 'center'], ['TIME', 'center']].forEach(([s, a], i) => { if (s) { ctx.textAlign = a; ctx.fillText(s, cols[i], 172); } });
  const c = LB.cache[key];
  let msg = '';
  if (!cloudConfigured()) msg = 'The online leaderboard turns on once cloud saves are set up for this game.';
  else if (!c || (c.state === 'loading' && !c.rows.length)) msg = 'Loading...';
  else if (c.state === 'err') msg = 'Could not load the leaderboard.';
  else if (!c.rows.length) msg = 'No times yet. Be the first!';
  if (msg) { ctx.font = `19px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(msg, 820, 330, 660); }
  else c.rows.forEach((r, i) => {
    const y = 210 + i * 40, me = cloud.user && r.uid === cloud.user.uid;
    rrect(470, y - 17, 720, 34, 6, me ? '#ffe066' : i % 2 ? '#efdcb4' : '#f6e6c4', 2);
    ctx.font = `20px ${FONT_D}`; ctx.fillStyle = i < 3 ? ['#c8a21a', '#8a8f98', '#a8703a'][i] : INK; ctx.textAlign = 'center'; ctx.fillText(noTr(String(i + 1)), cols[0], y + 1);
    if (CHARS[r.char]) { ctx.save(); ctx.translate(cols[1], y); ctx.scale(0.55, 0.55); drawHeroIcon(r.char, 0, 0, t); ctx.restore(); }
    ctx.font = `19px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(noTr(String(r.name || '?').slice(0, 16)), cols[2], y + 1, 360);
    ctx.textAlign = 'center'; ctx.fillStyle = '#c8323a'; ctx.font = `20px ${FONT_D}`; ctx.fillText(noTr(String(r.grade || '')), cols[3], y + 1);
    ctx.fillStyle = INK; ctx.font = `19px ${FONT_B}`; ctx.fillText(noTr(fmtTime(r.time || 0)), cols[4], y + 1);
  });
  // your own best and how to sign in
  const mine = save.bestTime[key];
  ctx.font = `18px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('Your best on this device:' + ' ' + noTr(mine ? fmtTime(mine.t) + '  (' + mine.gr + ')' : '—'), 820, 628, 700);
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a';
  ctx.fillText('Only solo wins count. Times go up when you are signed in.', 820, 652, 700);
  if (cloudConfigured() && !cloud.user) { const h = hit(570, 664, 500, 28, () => openAuth(), true); ctx.fillStyle = h ? '#c8323a' : INK; ctx.font = `16px ${FONT_D}`; ctx.fillText('Sign in to post your times' + '  (' + btn('ex') + ')', 820, 678); }
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('◀ ▶  boss ·  ▲ ▼  difficulty ·  ' + btn('back') + ' back', 250, 640, 340);
}

// ---------- the ending film and the credits ----------
const END = { t: 0, credits: [], len: 0 };
const END_FILM = 38, CRED_SPEED = 70, SCENE_CUTS = [7, 14, 22, 28, 34];
function startEnding(full) {
  S.mode = 'ending'; S.menu = null; S.fade = 1; P = [];
  END.t = full ? 0 : END_FILM; buildCredits(); Music.play('ending');
}
function buildCredits() {
  const L = [], add = (kind, a) => L.push({ kind, a });
  add('title', 'CRITTER CABARET'); add('gap');
  add('head', 'Created by'); add('line', noTr('omersimon89')); add('gap');
  add('head', 'Built with'); add('line', noTr('Claude (Anthropic)')); add('gap');
  add('head', 'Starring'); for (const c of CHAR_ORDER) add('star', c); add('gap');
  add('head', 'Featuring'); for (const k of ACT_ORDER) add('boss', k); add('gap');
  add('head', 'Troublemakers on the islands'); for (const w of WANDERERS) add('line', w.name); add('line', 'Gearsy'); add('line', 'The Wind-Up Zeppelin'); add('gap');
  add('head', 'Friends and shopkeepers'); for (const n of ['Old Ember', 'Madame Fuse', 'Rusty the Wagon', 'Pip the Thimble', 'Postie']) add('line', n); add('gap');
  add('head', 'Music'); add('line', 'Jazz and ragtime played live by the computer'); add('gap');
  add('head', 'Special thanks'); add('line', 'Everyone who stayed until the credits!'); add('gap'); add('gap');
  add('big', 'Thank you for playing!');
  const step = { title: 96, head: 56, line: 40, star: 48, boss: 58, gap: 36, big: 90 };
  let y = 0; for (const r of L) { r.y = y; y += step[r.kind]; }
  END.credits = L; END.lastY = L[L.length - 1].y;
}
const credHold = () => (H + 60 + END.lastY - H / 2) / CRED_SPEED; // seconds until "Thank you" reaches the middle
function endingDone() { goMap(); }
function skipEnding() { sfx.sel(); if (END.t < END_FILM) END.t = END_FILM; else endingDone(); }
function updateEnding(dt) {
  const fast = I.h.ok || I.h.jump || I.h.shoot;
  END.t += (dt || 1 / 60) * (fast ? 5 : 1);
  if (I.p.pause || I.p.dash) { skipEnding(); return; }
  if (END.t > END_FILM + credHold() + 5) endingDone();
}
function hexMix(a, b, k) {
  k = clamp(k, 0, 1);
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')';
}
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function caption(str, k, y) {
  const a = clamp((k - 0.6) * 2, 0, 1);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; outlinedText(str, W / 2, y || 650, 36, '#ffe066', 'center', FONT_D, 6, W - 120); ctx.restore();
}
function curtains(open) {
  for (const side of [0, 1]) {
    ctx.save(); if (side) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    const w = lerp(W / 2 + 20, 170, open);
    const cg = ctx.createLinearGradient(0, 0, w, 0); cg.addColorStop(0, '#5a0e14'); cg.addColorStop(1, '#a31d27');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.quadraticCurveTo(w - 80, 300, w - 50, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(27,18,9,.35)'; ctx.lineWidth = 3;
    for (let x = 40; x < w - 40; x += 46) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x - 20, 300, x - 10, H); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w, 0); ctx.quadraticCurveTo(w - 80, 300, w - 50, H); ctx.stroke();
    ctx.restore();
  }
}
function filmSunrise(k, t) {
  const s = k / 7, e = ease(s / 0.85);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, hexMix('#2b2f3a', '#7ec8ff', e)); sky.addColorStop(1, hexMix('#4a4652', '#ffd27a', e));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // the sun climbs, its rays turning
  const sy = lerp(640, 230, e);
  ctx.save(); ctx.translate(W / 2, sy); ctx.rotate(t * 0.3); ctx.fillStyle = 'rgba(255,236,150,.35)';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, i / 12 * TAU, (i + 0.45) / 12 * TAU); ctx.fill(); }
  ctx.restore();
  ell(W / 2, sy, 90, 90, '#ffe066', 5);
  pieEye(W / 2 - 28, sy - 12, 8, 12, 0, 0, { lw: 2 }); pieEye(W / 2 + 28, sy - 12, 8, 12, 0, 0, { lw: 2 });
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W / 2, sy + 14, 34, 0.2, Math.PI - 0.2); ctx.stroke();
  // Storm Peak
  shape(() => { ctx.moveTo(-20, H); ctx.lineTo(260, 380); ctx.lineTo(420, 470); ctx.lineTo(640, 300); ctx.lineTo(880, 480); ctx.lineTo(1040, 400); ctx.lineTo(W + 20, H); ctx.closePath(); }, hexMix('#3a2f45', '#7a5a6a', e), 5);
  shape(() => { ctx.moveTo(590, 340); ctx.lineTo(640, 300); ctx.lineTo(690, 340); ctx.lineTo(665, 352); ctx.lineTo(640, 336); ctx.lineTo(615, 352); ctx.closePath(); }, '#fbf7ee', 3);
  // the storm clouds roll apart
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = W / 2 + side * (180 + i * 160 + e * 820), y = 120 + i * 60;
    ell(x, y, 150, 60, hexMix('#55505e', '#e9e4f0', e), 5); ell(x + side * 70, y - 34, 90, 50, hexMix('#55505e', '#e9e4f0', e), 5);
  }
  // rain fades out
  ctx.strokeStyle = 'rgba(168,216,255,.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < Math.round((1 - e) * 90); i++) { const x = (i * 137 + t * 80) % W, y = (i * 89 + t * 900) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 26); ctx.stroke(); }
  caption('The ice melted and the storm clouds rolled away...', k);
}
function filmSpotlight(k, t) {
  const s = (k - 7) / 7;
  ctx.fillStyle = '#1b0f0a'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6b3b22'; ctx.fillRect(0, 560, W, H - 560); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(W, 560); ctx.stroke();
  // the Golden Spotlight swings in and settles on our star
  const lx = W / 2 + Math.sin(t * 2.2) * 380 * (1 - ease(s * 1.6)), top = W / 2;
  const gr = ctx.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, 'rgba(255,233,168,.75)'); gr.addColorStop(1, 'rgba(255,233,168,.25)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(top - 40, 40); ctx.lineTo(top + 40, 40); ctx.lineTo(lx + 190, 575); ctx.lineTo(lx - 190, 575); ctx.closePath(); ctx.fill();
  ell(lx, 575, 190, 30, 'rgba(255,240,190,.55)', 0);
  rrect(top - 60, 10, 120, 50, 12, '#c8a21a', 5); ell(top, 60, 44, 14, '#fff6c8', 4);
  drawDancer((S.chars && S.chars[0]) || 'panda', W / 2, 560, 2.3, t, Math.sin(t * 1.5) > 0 ? 1 : -1);
  if (Math.random() < 0.25) burst(lx + rnd(-160, 160), rnd(150, 520), 3, pick(['#ffe066', '#fff']), 160, 'star', 9);
  updParts(1 / 60); drawParts();
  curtains(ease(s * 2));
  caption('and the Golden Spotlight shone again.', k - 7);
}
function filmParade(k, t) {
  const s = k - 14;
  sunburst(t, '#e6b34a', '#d7963a');
  ctx.fillStyle = '#7c3a22'; ctx.fillRect(0, 600, W, H - 600); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 600); ctx.lineTo(W, 600); ctx.stroke();
  // bunting
  for (let i = 0; i < 22; i++) shape(() => { const x = i * 62; ctx.moveTo(x, 0); ctx.lineTo(x + 62, 0); ctx.lineTo(x + 31, 44 + Math.sin(t * 3 + i) * 4); ctx.closePath(); }, ['#c8323a', '#ffe066', '#3e7cc9', '#7aa36b'][i % 4], 3);
  [...ACT_ORDER, 'frost'].forEach((type, i) => {
    const x = W + 170 + i * 270 - s * 340; if (x < -200 || x > W + 200) return;
    drawBossBox(type, x - 150, 250 + Math.sin(t * 6 + i) * 8, 300, 350, 0.34, t);
  });
  CHAR_ORDER.forEach((c, i) => { const x = W + 80 + i * 150 - s * 420; if (x > -100 && x < W + 100) drawDancer(c, x, 712, 1.05, t + i * 0.3, -1); });
  if (Math.random() < 0.2) burst(rnd(100, W - 100), rnd(80, 200), 5, pick(['#ffe066', '#c8323a', '#7ec8ff', '#fff']), 240, 'star', 10);
  updParts(1 / 60); drawParts();
  caption('Every act came home to the Cabaret.', s, 100);
}
function filmFrontRow(k, t) {
  const s = k - 22;
  ctx.fillStyle = '#1b0f0a'; ctx.fillRect(0, 0, W, H);
  const gr = ctx.createRadialGradient(W / 2, 330, 40, W / 2, 330, 600); gr.addColorStop(0, 'rgba(255,233,168,.4)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6b3b22'; ctx.fillRect(0, 470, W, 60); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-5, 470, W + 10, 60);
  CHAR_ORDER.slice(0, 7).forEach((c, i) => drawDancer(c, 200 + i * 147, 472, 1.25, t + i * 0.5, i < 3 ? 1 : -1));
  curtains(1);
  // the audience, with the Baron himself in the front row, clapping along
  for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = i * 86 + (r % 2) * 43, y = 600 + r * 46 + Math.sin(t * 6 + i + r) * 3; ell(x, y, 34, 30, '#140a05', 0); }
  const bob = Math.abs(Math.sin(t * 5)) * 10;
  // the Baron and Papa Chill side by side, clapping along
  const bob2 = Math.abs(Math.sin(t * 5 + 1.3)) * 10;
  drawBossBox('storm', W / 2 - 340, 330 - bob, 320, 300, 0.3, t); // the cloud floats, so his box sits higher
  drawBossBox('frost', W / 2 + 20, 420 - bob2, 320, 300, 0.3, t);
  if (Math.sin(t * 10) > 0.6) for (const sx of [-1, 1]) outlinedText(noTr('✦'), W / 2 + sx * 320, 560 - bob, 26, '#ffe066', 'center', FONT_D, 3);
  caption('Even the Baron and the Ice King found seats in the front row.', s, 90);
}
function filmIslands(k, t) {
  const s = (k - 28) / 6;
  ctx.fillStyle = '#0b1a2a'; ctx.fillRect(0, 0, W, H);
  if (worldCanvas) {
    const sc = Math.max(W / WW, H / WH) * (1 + s * 0.12), w = WW * sc, h = WH * sc;
    ctx.drawImage(worldCanvas, (W - w) / 2, (H - h) / 2, w, h);
  }
  ctx.fillStyle = 'rgba(10,15,45,.55)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const a = (Math.sin(t * 3 + i * 7) + 1) / 2; ctx.globalAlpha = a; ell((i * 211) % W, (i * 97) % 260, 2, 2, '#fff', 0); }
  ctx.globalAlpha = 1;
  if (Math.random() < 0.12) { const x = rnd(120, W - 120), y = rnd(80, 360), col = pick(['#ffe066', '#ff5fa8', '#7ec8ff', '#9be27a', '#fff']); burst(x, y, 26, col, 340, 'star', 10); sfx.card(); }
  updParts(1 / 60); drawParts();
  caption('And the show went on, every night, on every island.', (k - 28));
}
function filmTheEnd(k, t) {
  const s = k - 34;
  sunburst(t, '#e6b34a', '#d7963a');
  CHAR_ORDER.slice(0, 15).forEach((c, i) => drawDancer(c, 60 + i * 83, 640, 0.95, t + i * 0.4, i % 2 ? -1 : 1));
  curtains(1 - ease(s / 1.6));
  if (s > 1.2) { const a = clamp((s - 1.2) * 2, 0, 1); ctx.save(); ctx.globalAlpha = a; outlinedText('THE END', W / 2 + 6, H / 2 - 24, 140, INK, 'center', FONT_D, 2); outlinedText('THE END', W / 2, H / 2 - 30, 140, '#ffe066', 'center', FONT_D, 14); ctx.restore(); }
}
function drawCredits(ct, t) {
  sunburst(t, '#1f0e08', '#2a1409');
  // two stars dance at the sides, taking turns
  const n = CHAR_ORDER.length, a = Math.floor(ct / 3);
  drawDancer(CHAR_ORDER[a % n], 150, 640, 1.6, t, 1);
  drawDancer(CHAR_ORDER[(a + 7) % n], W - 150, 640, 1.6, t + 0.5, -1);
  const off = Math.min(ct * CRED_SPEED, H + 60 + END.lastY - H / 2);
  for (const r of END.credits) {
    const y = H + 60 + r.y - off; if (y < -70 || y > H + 70) continue;
    if (r.kind === 'title') outlinedText(r.a, W / 2, y, 64, '#ffe066', 'center', FONT_D, 8);
    else if (r.kind === 'head') outlinedText(r.a, W / 2, y, 30, '#ff9a1f', 'center', FONT_D, 5);
    else if (r.kind === 'line') outlinedText(r.a, W / 2, y, 24, PAPER, 'center', FONT_B, 4, 760);
    else if (r.kind === 'star') {
      const c = r.a;
      ctx.save(); ctx.translate(W / 2 - 230, y); ctx.scale(0.7, 0.7); drawHeroIcon(c, 0, 0, t); ctx.restore();
      outlinedText(CHARS[c].name + '  ·  ' + CHARS[c].kind, W / 2 + 10, y, 26, rarityOf(c).col, 'center', FONT_D, 4, 400);
    } else if (r.kind === 'boss') {
      outlinedText(bossName(r.a), W / 2, y - 8, 28, '#ffe066', 'center', FONT_D, 4);
      ctx.font = `17px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center'; ctx.fillText(BOSSES[r.a].venue, W / 2, y + 18);
    } else if (r.kind === 'big') outlinedText(r.a, W / 2, y, 60, '#ffe066', 'center', FONT_D, 8);
  }
  if (Math.random() < 0.05) burst(rnd(300, W - 300), rnd(60, 300), 10, pick(['#ffe066', '#ff5fa8', '#7ec8ff']), 220, 'star', 9);
  updParts(1 / 60); drawParts();
}
function drawEnding(t) {
  if (S.mode !== 'ending') { END.t += 1 / 60; if (!END.credits.length) buildCredits(); } // an online guest just watches
  const k = END.t;
  if (k < 7) filmSunrise(k, t);
  else if (k < 14) filmSpotlight(k, t);
  else if (k < 22) filmParade(k, t);
  else if (k < 28) filmFrontRow(k, t);
  else if (k < 34) filmIslands(k, t);
  else if (k < END_FILM) filmTheEnd(k, t);
  else drawCredits(k - END_FILM, t);
  // a quick dip to black at every cut
  let dip = k < 0.6 ? 1 - k / 0.6 : 0;
  for (const c of [...SCENE_CUTS, END_FILM]) dip = Math.max(dip, 1 - Math.abs(k - c) / 0.45);
  if (dip > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(dip, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  if (S.mode === 'ending') {
    ctx.font = `14px ${FONT_B}`; ctx.fillStyle = 'rgba(243,227,195,.75)'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(btn('ok') + ': ' + 'hold to speed up' + '  ·  ' + btn('back') + ': ' + 'skip', W - 20, 20);
    hit(0, 0, W, H, skipEnding);
  }
}

// ---------- the secret code (only its fingerprint is stored here, never the code itself) ----------
const SECRET_HASH = '1gb3ku2xh8z';
function secretHash(s) {
  let h1 = 0xdeadbeef ^ 89, h2 = 0x41c6ce57 ^ 89;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function askSecretCode() {
  let v = null;
  try { v = prompt(tr('Type the secret code')); } catch (e) { return; }
  for (const k in kd) kd[k] = false; // the key that opened the box never got its key-up
  if (!v) return;
  const n = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (secretHash('critter-cabaret:' + n) === SECRET_HASH) {
    save.allIslands = !save.allIslands; persist();
    toast(save.allIslands ? 'ALL ISLANDS AND STARS UNLOCKED!' : 'Islands and stars are back to normal'); sfx.card();
    if (!save.allIslands && !owns((S.chars && S.chars[0]) || 'panda')) { S.chars = ['panda']; save.lastStar = 'panda'; persist(); }
    if (typeof buildWorld === 'function') buildWorld();
  } else { toast('Wrong code'); sfx.hurt(); }
}

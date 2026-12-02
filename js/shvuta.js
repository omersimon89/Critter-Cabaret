// ===== Critter Cabaret — SECRET BOSS: Shvuta =====
// After Papa Chill is beaten, a giant golden 7 appears on Curtain Call Isle. Finish the sentence to fight him.
// Phase 1: friendly, juggles and tosses lemons. Phase 2: angry, throws 7s too.
// Phase 3: he holds you up in his hands and does the "6-7" — hop between his palms while things fall from the sky.
'use strict';
const SHV = { x: 640, headY: 172, wallY: 398, handY: 470 };

// ---------- the golden 7 on the map (only there once Papa Chill is beaten) ----------
const SHV_NODE = { id: 'shvuta', boss: 'shvuta', x: 735, y: 1040, label: 'The Secret 7', r: 80, draw: (n, t) => drawSevenStatue(n, t) };
EXTRA_ACT_ISLAND.shvuta = 0;
NAMES.shvuta = 'Shvuta';
const shvOpen = () => !!(typeof save !== 'undefined' && save && save.cleared && (save.cleared.frost || save.allIslands));
function syncShvNode() {
  const i = NODES.indexOf(SHV_NODE), want = shvOpen();
  if (want && i < 0) { NODES.push(SHV_NODE); SOLIDS = solids(); }
  else if (!want && i >= 0) { NODES.splice(i, 1); SOLIDS = solids(); }
}
const _buildWorldS = buildWorld;
buildWorld = function () {
  const i = NODES.indexOf(SHV_NODE); if (i >= 0) NODES.splice(i, 1); // keep the rest of the map exactly as it was
  _buildWorldS();
  TREES = TREES.filter(tr => Math.hypot(tr.x - SHV_NODE.x, tr.y - SHV_NODE.y) > SHV_NODE.r + 80);
  SOLIDS = solids();
  syncShvNode();
};
function sevenPath(s) { ctx.moveTo(-26 * s, -34 * s); ctx.lineTo(28 * s, -34 * s); ctx.lineTo(28 * s, -20 * s); ctx.lineTo(2 * s, 34 * s); ctx.lineTo(-16 * s, 34 * s); ctx.lineTo(8 * s, -18 * s); ctx.lineTo(-26 * s, -18 * s); ctx.closePath(); }
function drawSevenStatue(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 92, 20, 'rgba(0,0,0,.25)', 0);
  ctx.save(); ctx.globalAlpha = 0.22 + Math.sin(t * 3) * 0.08; ell(x, y - 150, 120, 130, '#ffe066', 0); ctx.restore();
  rrect(x - 72, y - 44, 144, 48, 8, '#c9b08a', 5);
  rrect(x - 84, y - 58, 168, 20, 6, '#e0cba0', 4);
  const bob = Math.sin(t * 2) * 6;
  ctx.save(); ctx.translate(x, y - 160 + bob);
  shape(() => sevenPath(2.9), '#f1c94a', 7);
  ctx.save(); ctx.beginPath(); sevenPath(2.9); ctx.clip(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff6c8'; ctx.fillRect(-80, -100, 160, 18); ctx.restore();
  ctx.restore();
  for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - k; star4(x - 90 + i * 60, y - 120 - k * 110, 6 + (1 - k) * 7, '#fff6c8'); ctx.restore(); }
}

// ---------- the riddle that guards him ----------
const RID = (() => {
  const st = document.createElement('style');
  st.textContent = `#riddle{position:fixed;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:rgba(10,5,0,.72);padding:0 16px}
#riddle[hidden]{display:none}
#riddle .card{width:min(460px,100%);box-sizing:border-box;background:#f3e3c3;color:#1b1209;border:5px solid #1b1209;border-radius:16px;padding:18px 22px;box-shadow:0 20px 60px #000;font-family:"Special Elite","Courier New",monospace;text-align:center}
#riddle .seven{font:400 92px "Limelight",Georgia,serif;color:#f1c94a;-webkit-text-stroke:3px #1b1209;line-height:1;margin:0}
#riddle h2{margin:4px 0 8px;font:400 24px "Limelight","Secular One",Georgia,serif;color:#c8323a}
#riddle .q{font:400 22px "Secular One","Rubik",sans-serif;direction:rtl;margin:0 0 12px;line-height:1.5}
#riddle input{width:100%;box-sizing:border-box;font:20px "Secular One","Rubik",sans-serif;padding:10px 12px;border:3px solid #1b1209;border-radius:10px;background:#fffaf0;color:#1b1209;text-align:center}
#riddle input:focus{outline:3px solid #f1c94a;outline-offset:1px}
#riddle .row{display:flex;gap:10px;margin-top:14px}
#riddle button{flex:1;font:16px "Limelight","Secular One",Georgia,serif;padding:10px 12px;border:3px solid #1b1209;border-radius:10px;background:#efdcb4;color:#1b1209;cursor:pointer}
#riddle button.main,#riddle button:hover,#riddle button:focus-visible{background:#ffe066;outline:none}
#riddle .msg{min-height:22px;margin-top:10px;font:400 16px "Secular One","Rubik",sans-serif;color:#a3161f}`;
  document.head.appendChild(st);
  const el = document.createElement('div');
  el.id = 'riddle'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="card"><p class="seven">7</p><h2 class="t"></h2><p class="q">תן כיף למעלה עדיף תן באבן שבותה ______</p>' +
    '<input type="text" maxlength="20" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="answer">' +
    '<div class="row"><button class="main ok" type="button"></button><button class="back" type="button"></button></div><div class="msg" role="status"></div></div>';
  document.body.appendChild(el);
  return el;
})();
const ridInput = RID.querySelector('input');
function openRiddle() {
  sfx.ok(); S.menu = 'riddle';
  const he = typeof SET !== 'undefined' && SET.lang === 'he';
  RID.querySelector('.card').dir = he ? 'rtl' : 'ltr';
  RID.querySelector('.t').textContent = tr('Finish the sentence!');
  RID.querySelector('.ok').textContent = tr('Check');
  RID.querySelector('.back').textContent = tr('Back to the game');
  RID.querySelector('.msg').textContent = '';
  ridInput.value = ''; RID.hidden = false;
  setTimeout(() => ridInput.focus(), 50);
}
function closeRiddle() { RID.hidden = true; if (S.menu === 'riddle') S.menu = null; cv.focus(); }
function checkRiddle() {
  const v = ridInput.value.toLowerCase().replace(/[\s"'`׳״.,!?\-־_]/g, '');
  if (['סבן', 'saban', 'seven'].includes(v)) {
    save.shvutaKey = true; persist(); closeRiddle(); sfx.card();
    toast('Correct! Shvuta is waiting for you...');
    S.pickType = 'shvuta'; S.lastNode = 'shvuta'; S.menu = 'diff';
  } else {
    sfx.hurt(); RID.querySelector('.msg').textContent = tr('Not quite... try again!');
    const c = RID.querySelector('.card'); if (c.animate) c.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 260 });
    ridInput.select();
  }
}
RID.querySelector('.ok').onclick = checkRiddle;
RID.querySelector('.back').onclick = () => { sfx.sel(); closeRiddle(); };
ridInput.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); checkRiddle(); } else if (e.key === 'Escape') { e.preventDefault(); closeRiddle(); } });

const _updateWorldS = updateWorld;
updateWorld = function (dt) {
  syncShvNode();
  if (S.menu === 'riddle') { if (RID.hidden) S.menu = null; return; }
  if (shvOpen() && !save.shvutaSeen && !S.menu && !W_ST.dialog) { save.shvutaSeen = true; persist(); toast('Something big and golden appeared on Curtain Call Isle...'); sfx.card(); }
  const w = W_ST;
  if (w.near === SHV_NODE && !save.shvutaKey && !w.dialog && !S.menu && !S.picker && (I.p.jump || I.p.ok)) { I.p.jump = I.p.ok = false; openRiddle(); return; }
  return _updateWorldS(dt);
};

// ---------- what he throws ----------
const JUG_COLS = ['#c8323a', '#3e7cc9', '#4f8f3a', '#9c3b8a', '#f19a2a'];
function drawLemonHz(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 6 + (o.ph || 0));
  const c = o.pink ? PINK : '#ffe14a', r = o.r;
  ell(r * 1.12, 0, 5, 4, c, 2.5); ell(-r * 1.12, 0, 5, 4, c, 2.5);
  ell(0, 0, r * 1.15, r * 0.86, c, 3.5);
  shine(-r * 0.3, -r * 0.35, r * 0.38, r * 0.18, 0.6, 0);
  if (!o.pink) { ctx.fillStyle = '#4f8f3a'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(4, -r * 0.9, 8, 3.5, -0.5, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function drawJugBallHz(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 4);
  const c = o.pink ? PINK : JUG_COLS[(o.ci || 0) % JUG_COLS.length];
  ell(0, 0, o.r, o.r, c, 0);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.clip(); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-o.r, -5, o.r * 2, 10); ctx.restore();
  ell(0, 0, o.r, o.r, null, 3.5); shine(-o.r * 0.35, -o.r * 0.4, o.r * 0.3, o.r * 0.16, 0.6);
  ctx.restore();
}
function drawSevenHz(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.spin ? o.t * o.spin : 0); if (o.flash > 0) ctx.filter = 'brightness(1.8)';
  shape(() => sevenPath(o.r / 32), o.pink ? PINK : '#f1c94a', 4);
  ctx.restore();
}
Object.assign(DRW, { lemon: drawLemonHz, jball: drawJugBallHz, seven: drawSevenHz });

function bossShvuta(rm) {
  const b = baseBoss({ type: 'shvuta', name: 'Shvuta', x: SHV.x, rm, mood: 0, throwL: 0, throwR: 0, holding: 0, handPh: 0, dip: { side: 0, t: 0, warn: 1 }, lean: 0 });
  b.hurt = () => [{ x: b.x + b.lean, y: SHV.headY, r: 96 }, { x: b.x, y: 320, r: 115 }];
  b.contact = () => [];
  const sixSeven = () => !!(game && game.noFloor);
  const handAt = side => sixSeven() ? { x: b.x + b.lean, y: SHV.headY + 70 } : { x: b.x + side * 205, y: SHV.wallY - 44 - (side < 0 ? b.throwL : b.throwR) * 50 };
  const lift = side => { if (side < 0) b.throwL = 1; else b.throwR = 1; };
  const offScreen = o => { if (o.y > H + 80 || o.x < -120 || o.x > W + 120) o.dead = true; };
  // A) lemons lobbed to where you stand
  const lemons = n => {
    const side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => {
      lift(side);
      const s = handAt(side), p = targetP(), T = 1.0 / Math.sqrt(rm), gg = 1300, v = lob(s.x, s.y, clamp(p.x + rnd(-50, 50), 60, W - 60), FLOOR - 16, T, gg);
      addHz({ kind: 'lemon', drw: drawLemonHz, x: s.x, y: s.y, vx: v.vx, vy: v.vy, g: gg, r: 18, ph: rnd(0, 6), pink: i === n - 1 && Math.random() < 0.6, keep: true,
        upd(o) { if (!game.noFloor && o.y > FLOOR - 16 && o.vy > 0) { o.dead = true; puff(o.x, FLOOR - 6, 5, '#ffe14a', 14); sfx.thud(); } offScreen(o); } });
      sfx.toot();
    });
  };
  // B) juggling balls thrown high; each bounces once
  const juggle = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.28 / rm, () => {
      const side = i % 2 ? 1 : -1, s = handAt(side), T = 1.45 / Math.sqrt(rm), gg = 1100;
      lift(side);
      const v = lob(s.x, s.y - 30, rnd(110, W - 110), FLOOR - 17, T, gg);
      addHz({ kind: 'jball', drw: drawJugBallHz, x: s.x, y: s.y - 30, vx: v.vx, vy: v.vy, g: gg, r: 17, ci: i, pink: i % 4 === 3, keep: true,
        upd(o) { if (!game.noFloor && o.y > FLOOR - 17 && o.vy > 0) { if (o.bounced) { o.dead = true; puff(o.x, FLOOR - 6, 4); } else { o.bounced = true; o.y = FLOOR - 17; o.vy = -o.vy * 0.55; o.vx *= 0.8; sfx.card(); } } offScreen(o); } });
    });
  };
  // C) spinning 7s thrown straight at you
  const sevens = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.5 / rm, () => {
      const side = i % 2 ? 1 : -1, s = handAt(side), v = aimAt(s.x, s.y - 20, targetP(), 470 * rm);
      lift(side); b.mouth = 1;
      addHz({ kind: 'seven', drw: drawSevenHz, x: s.x, y: s.y - 20, vx: v.vx, vy: v.vy, r: 30, spin: 9 * side, pink: i === n - 1 });
      sfx.toot();
    });
  };
  // D) a big 7 rolling along the floor like a wheel: jump it or shoot it down
  const wheel = () => {
    const dir = Math.random() < 0.5 ? 1 : -1;
    addHz({ kind: 'seven', drw: drawSevenHz, x: dir > 0 ? -70 : W + 70, y: FLOOR - 42, vx: dir * 380 * rm, vy: 0, r: 42, spin: dir * 8, shootHp: 8, keep: true,
      onKill(o) { puff(o.x, o.y, 10, '#f1c94a', 22); sfx.shatter(); },
      upd(o) { if ((o.vx > 0 && o.x > W + 90) || (o.vx < 0 && o.x < -90)) o.dead = true; } });
    sfx.boom();
  };
  // E) (6-7) things raining from the sky
  const skyfall = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.32 / rm, () => {
      const p = targetP(), x = i === 0 ? p.x : rnd(300, 980), k = rint(0, 2), pink = i === n - 1;
      const o = { x, y: -40, vx: 0, vy: 140 * rm, g: 650 * rm, keep: true, pink, upd: offScreen };
      if (k === 0) Object.assign(o, { kind: 'lemon', drw: drawLemonHz, r: 18, ph: rnd(0, 6) });
      else if (k === 1) Object.assign(o, { kind: 'jball', drw: drawJugBallHz, r: 17, ci: i });
      else Object.assign(o, { kind: 'seven', drw: drawSevenHz, r: 26, spin: 5 });
      addHz(o);
    });
  };
  // F) (6-7) one palm drops away: jump to the other hand!
  const dip = side => { b.dip = { side, t: 0, warn: 0.9 / Math.sqrt(rm) }; b.mouth = 1; sfx.toot(); };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { lemons(3); b.next = 2.4 / rm; } else { juggle(5); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { sevens(3); b.next = 2.6 / rm; }
      else if (k === 2) { lemons(2); later(b, 0.8, wheel); b.next = 3.0 / rm; }
      else { juggle(4); later(b, 1.0, () => sevens(2)); b.next = 3.0 / rm; }
    } else {
      const k = c % 3, side = Math.random() < 0.5 ? -1 : 1;
      if (k === 1) { dip(side); later(b, 0.6, () => skyfall(4)); b.next = 3.1 / rm; }
      else if (k === 2) { skyfall(6); b.next = 2.8 / rm; }
      else { dip(-side); later(b, 1.0, () => sevens(2)); b.next = 3.3 / rm; }
    }
  };
  b.onPhase = n => {
    b.mood = n - 1;
    if (n === 3 && game) {
      // he scoops the troupe up: the floor is gone, his palms are the stage now
      const g = game; g.noFloor = true;
      g.plats = [-1, 1].map(s => ({ x: SHV.x + s * 245, baseY: SHV.handY, y: SHV.handY, prevY: SHV.handY, w: 250, ph: 0, dx: 0, amp: 0, noDraw: true, side: s }));
      g.players.forEach((p, i) => { if (p.dead) return; const pl = g.plats[i % 2]; p.x = pl.x + (i > 1 ? 50 : 0); p.y = pl.y; p.vy = 0; p.onGround = true; p.plat = pl; });
      g.safeSpot = () => { const pl = g.plats[0].y < g.plats[1].y ? g.plats[0] : g.plats[1]; return { x: pl.x, y: pl.y - 260 }; };
      for (const o of g.hz) o.dead = true;
    }
  };
  b.upd = dt => {
    b.throwL = Math.max(0, b.throwL - dt * 3); b.throwR = Math.max(0, b.throwR - dt * 3);
    const p = game ? lookP() : null; if (p) b.lean += (clamp((p.x - b.x) * 0.04, -22, 22) - b.lean) * Math.min(1, dt * 2);
    if (!sixSeven() || !game.plats.length) return;
    // the "6-7": palms bouncing up and down, one against the other
    b.handPh += dt * 3.4 * Math.sqrt(rm);
    const d = b.dip;
    for (const pl of game.plats) {
      let y = SHV.handY + Math.sin(b.handPh) * 55 * pl.side;
      if (d.side === pl.side && b.alive) { const tt = d.t - d.warn; if (tt > 0) y += Math.min(1, tt / 0.25) * 440 * (tt < 1.3 ? 1 : Math.max(0, 1 - (tt - 1.3) / 0.4)); }
      pl.baseY = y;
    }
    if (d.side) { d.t += dt; if (d.t > d.warn + 1.7) b.dip = { side: 0, t: 0, warn: 1 }; }
  };
  b.draw = t => drawShvuta(b, t);
  return b;
}

// ---------- the art ----------
const SHV_SKIN = '#e5ae88', SHV_SHADE = '#c58c66', SHV_HAIR = '#231c18', SHV_SHIRT = '#3b3a3d';
function drawShvuta(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR };
  const six = !!(game && game.type === 'shvuta' && game.noFloor);
  const dyK = b.alive ? 0 : Math.min(1, b.dying / 2.5);
  const bob = Math.sin(t * 2) * 4 + dyK * 120, X = b.x + b.lean + (b.alive ? 0 : Math.sin(t * 50) * 4), HY = SHV.headY + bob;
  ctx.save();
  if (six) drawSkyPit(t);
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  // ---- shoulders, arms and the dark tank top ----
  for (const sx of [-1, 1]) ell(X + sx * 158, HY + 168, 62, 48, SHV_SKIN, 5); // big shoulders
  const bot = six ? H + 20 : 480; // high in the sky he is a giant: his body goes all the way down
  shape(() => { ctx.moveTo(X - 120, HY + 122); ctx.lineTo(X - 92, HY + 118); ctx.quadraticCurveTo(X, HY + 200, X + 92, HY + 118); ctx.lineTo(X + 120, HY + 122); ctx.quadraticCurveTo(X + 150, HY + 230, X + 128, bot); ctx.lineTo(X - 128, bot); ctx.quadraticCurveTo(X - 150, HY + 230, X - 120, HY + 122); ctx.closePath(); }, SHV_SHIRT, 5);
  ctx.save(); ctx.globalAlpha = 0.18; shape(() => { ctx.moveTo(X - 120, HY + 122); ctx.quadraticCurveTo(X - 150, HY + 230, X - 128, bot); ctx.lineTo(X - 70, bot); ctx.quadraticCurveTo(X - 92, HY + 230, X - 92, HY + 130); ctx.closePath(); }, '#000', 0); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(X - 100 + k * 50, HY + 230 + (k % 2) * 30); ctx.lineTo(X - 80 + k * 50, HY + 250 + (k % 2) * 30); ctx.stroke(); }
  // the neck
  shape(() => { ctx.moveTo(X - 52, HY + 66); ctx.lineTo(X - 58, HY + 128); ctx.quadraticCurveTo(X, HY + 168, X + 58, HY + 128); ctx.lineTo(X + 52, HY + 66); ctx.closePath(); }, SHV_SKIN, 5);
  ctx.save(); ctx.globalAlpha = 0.25; ell(X, HY + 92, 44, 22, SHV_SHADE, 0); ctx.restore();
  if (!six) {
    // the yard wall he leans on, arms on top of it
    drawShvArms(b, X, HY, t, null);
    drawShvHead(b, X, HY, t, p);
    drawYardWall(t);
    for (const sx of [-1, 1]) drawShvHand(b, X + sx * 205, SHV.wallY - 44 - (sx < 0 ? b.throwL : b.throwR) * 50, sx, t);
    // idle juggling while he's in a good mood
    if (b.mood === 0 && b.alive) for (let i = 0; i < 3; i++) { const a = t * 3.2 + i * TAU / 3, jx = X + Math.cos(a) * 190, jy = SHV.wallY - 70 - Math.abs(Math.sin(a)) * 60; drawJugBallHz({ x: jx, y: jy, r: 15, t: t + i, ci: i }); }
    if (b.mood >= 1 && b.alive) { ctx.save(); ctx.translate(X + 205, SHV.wallY - 120 - b.throwR * 50); ctx.rotate(Math.sin(t * 4) * 0.2); shape(() => sevenPath(1), '#f1c94a', 4); ctx.restore(); }
  } else {
    const pls = game.plats;
    drawShvArms(b, X, HY, t, pls);
    drawShvHead(b, X, HY, t, p);
    for (const pl of pls) {
      const warn = b.dip.side === pl.side && b.dip.t < b.dip.warn && b.alive;
      drawShvPalm(pl.x + (warn ? Math.sin(t * 60) * 4 : 0), pl.y, pl.side, t);
      if (warn) outlinedText('!', pl.x, pl.y - 120, 60, '#ff5a3d', 'center', FONT_D, 6);
    }
    // the trend itself: "6" on one hand, "7" on the other, popping as they bounce
    if (b.alive) for (const pl of pls) { const up = Math.sin(b.handPh) * pl.side < 0, s = up ? 64 : 44; ctx.save(); ctx.globalAlpha = up ? 1 : 0.55; outlinedText(noTr(pl.side < 0 ? '6' : '7'), pl.x + pl.side * 40, Math.min(pl.y, SHV.handY + 60) - 170, s, '#ffe066', 'center', FONT_D, 6); ctx.restore(); }
  }
  ctx.restore();
}
function drawSkyPit(t) {
  // below his hands there is nothing but sky
  const g = ctx.createLinearGradient(0, 380, 0, H); g.addColorStop(0, 'rgba(126,200,255,0)'); g.addColorStop(0.25, '#9fd6ff'); g.addColorStop(1, '#4fa3e8');
  ctx.fillStyle = g; ctx.fillRect(0, 380, W, H - 380);
  // small clouds drifting up past us, so it feels like we are high in the air
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 7; i++) {
    const x = (i * 197 + 60) % W, y = H + 60 - ((t * 110 + i * 97) % 380), s = 0.6 + (i % 3) * 0.2;
    ctx.beginPath(); for (const [dx, dy, r] of [[0, 0, 34], [36, -12, 28], [70, 0, 32], [36, 10, 30]]) { ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } ctx.fill();
  }
}
function drawYardWall(t) {
  const top = SHV.wallY, L = 215, R = W - 215;
  shape(() => { ctx.moveTo(L, top + 18); ctx.lineTo(R, top + 18); ctx.lineTo(R, FLOOR); ctx.lineTo(L, FLOOR); ctx.closePath(); }, '#efe6d2', 5);
  ctx.strokeStyle = 'rgba(120,95,60,.28)'; ctx.lineWidth = 3;
  for (let r = 0; r < 5; r++) { const y = top + 52 + r * 40; ctx.beginPath(); ctx.moveTo(L + 4, y); ctx.lineTo(R - 4, y); ctx.stroke(); for (let x = L + (r % 2 ? 40 : 80); x < R; x += 120) { ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x, y); ctx.stroke(); } }
  rrect(L - 22, top, R - L + 44, 30, 10, '#a8703a', 5);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(L - 10, top + 6, R - L + 20, 5);
  // a pot of lemons on each end
  for (const px of [L + 60, R - 60]) { shape(() => { ctx.moveTo(px - 36, top - 2); ctx.lineTo(px + 36, top - 2); ctx.lineTo(px + 26, top - 52); ctx.lineTo(px - 26, top - 52); ctx.closePath(); }, '#c8603a', 4); ell(px, top - 82, 46, 38, '#4f8f3a', 4); for (const [lx, ly] of [[-18, -86], [14, -96], [6, -70]]) drawLemonHz({ x: px + lx, y: top + ly, r: 10, t: 0, ph: lx }); }
}
function drawShvArms(b, X, HY, t, pls) {
  for (const sx of [-1, 1]) {
    const shx = X + sx * 170, shy = HY + 180;
    let hx, hy;
    if (pls) { const pl = pls.find(q => q.side === sx); hx = pl.x - sx * 110; hy = pl.y + 22; }
    else { hx = X + sx * 205; hy = SHV.wallY - 44 - (sx < 0 ? b.throwL : b.throwR) * 50; }
    const cx = (shx + hx) / 2 + sx * 40, cy = (shy + hy) / 2 + 20;
    hose(shx, shy, cx, cy, hx, hy, 62, INK); hose(shx, shy, cx, cy, hx, hy, 52, SHV_SKIN);
    ctx.save(); ctx.globalAlpha = 0.2; hose(shx + sx * 10, shy + 10, cx + sx * 12, cy, hx + sx * 6, hy, 16, SHV_SHADE); ctx.restore();
  }
}
function drawShvHand(b, x, y, sx, t) {
  ell(x, y, 36, 30, SHV_SKIN, 5);
  for (let f = 0; f < 4; f++) ell(x - sx * 4 + (f - 1.5) * 16 * -sx, y - 26, 9, 13, SHV_SKIN, 4);
  ell(x + sx * 30, y - 6, 11, 16, SHV_SKIN, 4, sx * 0.5);
}
function drawShvPalm(x, y, side, t) {
  // an open palm facing up: the wrist toward the middle, fingers pointing out
  ell(x - side * 108, y + 26, 30, 30, SHV_SKIN, 5); // wrist
  for (let f = 0; f < 4; f++) { const fy = y + 4 + f * 9, len = [34, 40, 38, 30][f]; ell(x + side * (96 + len * 0.6), fy, len, 11, SHV_SKIN, 4); }
  ell(x, y + 18, 112, 30, SHV_SKIN, 5);
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = SHV_SHADE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 60, y + 18); ctx.quadraticCurveTo(x, y + 4, x + 60, y + 16); ctx.moveTo(x - 50, y + 30); ctx.quadraticCurveTo(x, y + 22, x + 46, y + 32); ctx.stroke(); ctx.restore();
  ell(x - side * 70, y - 10, 13, 26, SHV_SKIN, 4, side * -0.4); // thumb up
  shine(x - 30, y + 8, 40, 6, 0.3, 0);
}
function drawShvHead(b, X, HY, t, p) {
  const mood = b.mood, angry = mood === 1, wild = mood === 2;
  const skin = angry ? '#e89a7a' : SHV_SKIN;
  // ears that stick out a bit
  for (const sx of [-1, 1]) { ell(X + sx * 84, HY + 2, 18, 28, skin, 5); ell(X + sx * 85, HY + 4, 8, 15, SHV_SHADE, 0); }
  // a long face with a strong, square jaw
  const face = () => { ctx.moveTo(X, HY - 104); ctx.bezierCurveTo(X + 60, HY - 104, X + 84, HY - 62, X + 82, HY - 6); ctx.bezierCurveTo(X + 82, HY + 56, X + 66, HY + 94, X, HY + 102); ctx.bezierCurveTo(X - 66, HY + 94, X - 82, HY + 56, X - 82, HY - 6); ctx.bezierCurveTo(X - 84, HY - 62, X - 60, HY - 104, X, HY - 104); ctx.closePath(); };
  shape(face, skin, 0);
  ctx.save(); ctx.beginPath(); face(); ctx.clip();
  ctx.globalAlpha = 0.18; ell(X + 55, HY + 30, 50, 90, SHV_SHADE, 0); ctx.globalAlpha = 1;
  // stubble on the jaw and above the lip
  ctx.globalAlpha = 0.28; shape(() => { ctx.moveTo(X - 84, HY + 6); ctx.quadraticCurveTo(X - 70, HY + 98, X, HY + 106); ctx.quadraticCurveTo(X + 70, HY + 98, X + 84, HY + 6); ctx.quadraticCurveTo(X + 60, HY + 60, X, HY + 64); ctx.quadraticCurveTo(X - 60, HY + 60, X - 84, HY + 6); ctx.closePath(); }, '#3a2c24', 0);
  ell(X, HY + 42, 34, 9, '#3a2c24', 0);
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#2a201b';
  for (let i = 0; i < 110; i++) { const a = Math.PI * (0.08 + ((i * 37) % 100) / 100 * 0.84), r = 62 + ((i * 13) % 30); ctx.fillRect(X + Math.cos(a) * r * 1.05, HY + 12 + Math.sin(a) * r * 0.95, 2.2, 2.2); }
  ctx.restore();
  shape(face, null, 5);
  // short hair: faded sides, a darker top with a spiky little fringe
  ctx.save(); ctx.beginPath(); face(); ctx.clip(); ctx.globalAlpha = 0.55; for (const sx of [-1, 1]) ell(X + sx * 74, HY - 36, 16, 40, '#5d5753', 0); ctx.restore();
  shape(() => {
    ctx.moveTo(X - 78, HY - 46); ctx.bezierCurveTo(X - 82, HY - 100, X - 42, HY - 126, X + 4, HY - 124); ctx.bezierCurveTo(X + 50, HY - 124, X + 84, HY - 100, X + 78, HY - 46);
    for (let i = 0; i <= 8; i++) { const x = X + 72 - i * 18, y = HY - 66 - Math.sin(i / 8 * Math.PI) * 12; ctx.lineTo(x + 6, y + 7); ctx.lineTo(x - 2, y - 7); }
    ctx.closePath();
  }, SHV_HAIR, 4);
  ctx.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 6; i++) ctx.fillRect(X - 40 + i * 14, HY - 112 + (i % 2) * 6, 3, 10);
  // deep-set eyes under thick, low brows
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - HY) / 400, -1, 1);
  ctx.save(); ctx.globalAlpha = 0.3; for (const sx of [-1, 1]) ell(X + sx * 32, HY - 14, 24, 14, SHV_SHADE, 0); ctx.restore();
  const blink = Math.floor(t * 3) % 15 === 0;
  for (const sx of [-1, 1]) {
    if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X + sx * 32 - 9, HY - 22); ctx.lineTo(X + sx * 32 + 9, HY - 4); ctx.moveTo(X + sx * 32 + 9, HY - 22); ctx.lineTo(X + sx * 32 - 9, HY - 4); ctx.stroke(); }
    else pieEye(X + sx * 32, HY - 12, wild ? 14 : 11, wild ? 15 : 12, lx, ly, { lw: 3, closed: blink && !wild, pcol: angry ? '#5a1010' : INK });
  }
  const tilt = mood === 0 ? -0.06 : angry ? 0.34 : 0.18;
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(X + sx * 34, HY - 36 + (mood === 0 ? -4 : 2)); ctx.rotate(-sx * tilt); rrect(-27, -7, 54, 14, 7, SHV_HAIR, 0); ctx.restore(); }
  // a straight nose
  shape(() => { ctx.moveTo(X - 3, HY - 16); ctx.lineTo(X - 9, HY + 20); ctx.quadraticCurveTo(X + 2, HY + 32, X + 13, HY + 21); ctx.lineTo(X + 7, HY - 14); }, '#d99a74', 3.5);
  // the mouth: a friendly grin, a cross frown, then a huge excited grin for the 6-7
  const talk = b.mouth > 0;
  if (wild) {
    shape(() => { ctx.moveTo(X - 40, HY + 52); ctx.quadraticCurveTo(X, HY + 104, X + 40, HY + 52); ctx.quadraticCurveTo(X, HY + 62, X - 40, HY + 52); }, '#5a1a2a', 4);
    ctx.save(); ctx.beginPath(); ctx.moveTo(X - 40, HY + 52); ctx.quadraticCurveTo(X, HY + 104, X + 40, HY + 52); ctx.quadraticCurveTo(X, HY + 62, X - 40, HY + 52); ctx.clip(); rrect(X - 36, HY + 50, 72, 14, 3, '#fbfdff', 2); ctx.restore();
  } else if (angry) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 26, HY + 64); ctx.quadraticCurveTo(X, HY + (talk ? 44 : 52), X + 26, HY + 64); ctx.stroke();
    if (talk) ell(X, HY + 58, 12, 8, '#5a1a2a', 3);
    // steam from the ears
    ctx.save(); ctx.globalAlpha = 0.6; for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) { const s = (t * 1.4 + k * 0.5) % 1; ell(X + sx * (104 + s * 30), HY - 10 - s * 40, 10 + s * 12, 8 + s * 10, '#ffffff', 0); } ctx.restore();
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 30, HY + 52); ctx.quadraticCurveTo(X, HY + (talk ? 80 : 70), X + 30, HY + 52); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.3; for (const sx of [-1, 1]) ell(X + sx * 54, HY + 30, 16, 10, '#ff7a7a', 0); ctx.restore();
  }
}

// ---------- the yard (fight background): blue sky, a cream house wall, lemon trees ----------
function buildShvutaBg() {
  BG.shvuta = makeCanvas(); const g = BG.shvuta.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, FLOOR); sky.addColorStop(0, '#3f8fe0'); sky.addColorStop(1, '#bfe3ff');
  g.fillStyle = sky; g.fillRect(0, 0, W, FLOOR);
  g.fillStyle = '#fff6c8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(1110, 90, 52, 0, TAU); g.fill(); g.stroke();
  for (const [cx, cy, s] of [[180, 90, 1], [520, 60, 0.8], [860, 120, 0.7]]) { g.fillStyle = '#fbfdff'; g.beginPath(); for (const [dx, dy, r] of [[0, 0, 40], [40, -14, 34], [80, 0, 38], [40, 12, 36]]) { g.moveTo(cx + dx * s + r * s, cy + dy * s); g.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); } g.fill(); }
  // the house behind: cream wall, a brown eave line, a window
  g.fillStyle = '#efe3c8'; g.fillRect(0, 250, W, FLOOR - 250);
  g.fillStyle = '#8a5a30'; g.fillRect(0, 236, W, 18); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-5, 236, W + 10, 18);
  g.strokeStyle = 'rgba(120,95,60,.2)'; g.lineWidth = 2; for (let y = 290; y < FLOOR; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (const wx of [70, W - 190]) { g.fillStyle = '#7ec8ff'; g.fillRect(wx, 300, 120, 110); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(wx, 300, 120, 110); g.beginPath(); g.moveTo(wx + 60, 300); g.lineTo(wx + 60, 410); g.moveTo(wx, 355); g.lineTo(wx + 120, 355); g.stroke(); }
  // patio floor tiles
  const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#d9c7a4'); fg.addColorStop(1, '#b89e74');
  g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
  g.strokeStyle = 'rgba(60,40,20,.3)'; g.lineWidth = 2; for (let x = -40; x < W + 40; x += 80) { g.beginPath(); g.moveTo(x, FLOOR); g.lineTo(x + (x - W / 2) * 0.3, H); g.stroke(); } for (const y of [650, 690]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
}
buildShvutaBg();

BOSSES.shvuta = { make: bossShvuta, act: 'Secret Boss', venue: 'The Secret 7', par: 175, quote: 'Six... SEVEN! Six... SEVEN!', music: 'shvuta', color: '#f1c94a', noDaily: true, storyAct: true };
BASE_HP.shvuta = 3600;
SONGS.shvuta = { bpm: 172, root: 57, style: 'stride', lead: 'sawtooth', seed: 7777, dens: 0.8, drums: true,
  prog: [[0, 'maj7'], [9, 'min7'], [2, 'min7'], [7, 'dom7'], [0, 'maj7'], [5, 'maj7'], [7, 'dom7'], [7, 'dom7']] };
Object.assign(SCENES, {
  pre_shvuta: [
    ['shvuta', 'Ahlan! Welcome to my yard, little star! Want a lemon? Catch!'],
    ['hero', 'Wait... who are YOU?'],
    ['shvuta', 'Shvuta! The secret boss of the whole Cabaret. Ready? Six... SEVEN!']
  ],
  post_shvuta: [
    ['shvuta', 'Okay, okay, you win! Give me five, up high!'],
    ['hero', 'Better give me a stone, Shvuta... SEVEN!'],
    ['narr', 'And from that day on, the golden 7 shone over Curtain Call Isle.']
  ]
});
buildWorld();

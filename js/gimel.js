// ===== The Great Zoo — SECRET BOSS: the Gimel Trio (the hardest fight in the game) =====
// A secret code makes a little house tied to a bunch of balloons land on Frostbite Isle.
// Inside, three friends sit on a sofa. They take turns attacking:
//   the Water Guy (glasses):  water attacks, with nods to "aura" water tests, rock-paper-scissors and rapid-punch spirits
//   the Gym Guy (green shirt): protein, dumbbells and barbells
//   the Pizza Guy (black hoodie): pizza and black eggs
// Phase 1: one attacks at a time. Phase 2: harder moves. Phase 3: two at once. The last 15%: all three together.
'use strict';
const GM = { xs: { w: 700, g: 905, p: 1110 }, headY: 252, sofaTop: 432 };
const GIMEL_HASH = 'ndckom6xx0'; // only the fingerprint of the code is stored, never the code itself
NAMES.gimel = 'The Gimel Trio';
NAMES.gimel_w = 'The Water Guy'; NAMES.gimel_g = 'The Gym Guy'; NAMES.gimel_p = 'The Pizza Guy';
EXTRA_ACT_ISLAND.gimel = ICE_I;
BOSS_TIER.gimel = { rm: 1.3, hp: 1.6 };

// ---------- the balloon house on Frostbite Isle (only there once the code was typed) ----------
const GIMEL_NODE = { id: 'gimel', boss: 'gimel', x: 460, y: 615, label: 'The Balloon House', r: 70, draw: (n, t) => drawBalloonHouse(n, t) };
const gimelOpen = () => !!(typeof save !== 'undefined' && save && save.gimelKey);
function syncGimelNode() {
  const i = NODES.indexOf(GIMEL_NODE), want = gimelOpen();
  if (want && i < 0) { NODES.push(GIMEL_NODE); SOLIDS = solids(); }
  else if (!want && i >= 0) { NODES.splice(i, 1); SOLIDS = solids(); }
}
const _buildWorldG = buildWorld;
buildWorld = function () {
  const i = NODES.indexOf(GIMEL_NODE); if (i >= 0) NODES.splice(i, 1);
  _buildWorldG();
  if (gimelOpen()) {
    TREES = TREES.filter(tr => Math.hypot(tr.x - GIMEL_NODE.x, tr.y - GIMEL_NODE.y) > GIMEL_NODE.r + 60);
    PROPS = PROPS.filter(p => Math.hypot(p.x - GIMEL_NODE.x, p.y - GIMEL_NODE.y) > GIMEL_NODE.r + 50);
  }
  SOLIDS = solids();
  syncGimelNode();
};
const BALLOON_COLS = ['#e8413c', '#f1c94a', '#3e7cc9', '#4f9a4a', '#ff8ac0', '#f19a2a', '#9c5bd0', '#5ec8e0'];
function drawBalloonHouse(n, t) {
  const { x, y } = n, hover = 14 + Math.sin(t * 1.6) * 5, hy = y - hover;
  ell(x, y + 6, 70, 14, 'rgba(0,0,0,.22)', 0);
  // a rope tying it to a little stake in the snow
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 50, y + 2); ctx.quadraticCurveTo(x + 58, hy - 6, x + 40, hy - 14); ctx.stroke();
  rrect(x + 46, y - 8, 8, 14, 2, '#8a5a30', 2);
  // the strings going up to the balloons
  const top = hy - 150;
  ctx.strokeStyle = 'rgba(40,30,20,.7)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + 2, hy - 92); ctx.lineTo(x - 50 + i * 12.5, top + 30); ctx.stroke(); }
  // the balloons: a big colourful bunch
  const R = mulberry(4242);
  for (let i = 0; i < 34; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * 62, bx = x + Math.cos(a) * d * 1.15 + Math.sin(t * 1.3 + i) * 2, by = top - 10 + Math.sin(a) * d * 0.8 + Math.cos(t * 1.1 + i) * 2;
    ell(bx, by, 13, 15, BALLOON_COLS[i % BALLOON_COLS.length], 2.5);
    shine(bx - 4, by - 6, 4, 3, 0.55, 0);
  }
  // a cosy little house: pastel walls, a shingle roof, a chimney, a porch and a round window
  shape(() => { ctx.moveTo(x - 48, hy); ctx.lineTo(x + 48, hy); ctx.lineTo(x + 48, hy - 56); ctx.lineTo(x - 48, hy - 56); ctx.closePath(); }, '#b9d8e6', 4);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 46, hy - 50 + k * 13, 92, 2);
  rrect(x + 30, hy - 104, 12, 26, 2, '#a0552d', 3);
  shape(() => { ctx.moveTo(x - 58, hy - 52); ctx.lineTo(x, hy - 96); ctx.lineTo(x + 58, hy - 52); ctx.closePath(); }, '#8a5a8f', 4);
  ctx.strokeStyle = 'rgba(40,20,40,.35)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 58 + k * 9, hy - 52 - k * 7); ctx.lineTo(x + 58 - k * 9, hy - 52 - k * 7); ctx.stroke(); }
  ell(x, hy - 70, 9, 9, '#fff6c8', 3);
  rrect(x - 12, hy - 34, 22, 34, 3, '#c8603a', 3);
  rrect(x - 40, hy - 40, 20, 18, 2, '#fff6c8', 3); rrect(x + 20, hy - 40, 20, 18, 2, '#fff6c8', 3);
  rrect(x - 54, hy - 4, 108, 8, 3, '#e9dcc0', 3);
}

// ---------- the secret code: the old code still works, this one brings the balloon house ----------
askSecretCode = function () {
  let v = null;
  try { v = prompt(tr('Type the secret code')); } catch (e) { return; }
  for (const k in kd) kd[k] = false;
  if (!v) return;
  const n = v.toUpperCase().replace(/[^A-Z0-9]/g, ''), h = secretHash('critter-cabaret:' + n);
  if (h === GIMEL_HASH) {
    save.gimelKey = true; persist(); sfx.card();
    toast('A house tied to balloons landed on Frostbite Isle...');
    if (typeof buildWorld === 'function') buildWorld();
  } else if (h === SECRET_HASH) {
    save.allIslands = !save.allIslands; persist();
    toast(save.allIslands ? 'ALL ISLANDS AND STARS UNLOCKED!' : 'Islands and stars are back to normal'); sfx.card();
    if (!save.allIslands && !owns((S.chars && S.chars[0]) || 'panda')) { S.chars = ['panda']; save.lastStar = 'panda'; persist(); }
    if (typeof buildWorld === 'function') buildWorld();
  } else { toast('Wrong code'); sfx.hurt(); }
};
const _updateWorldG = updateWorld;
updateWorld = function (dt) { syncGimelNode(); return _updateWorldG(dt); };

// ---------- what they throw ----------
const WATER = '#5ec8f0', WATER_D = '#2f8fc9';
function drawGlassHz(o, t) {
  // the water test: a glass with a leaf floating on top. When it overflows... run!
  ctx.save(); ctx.translate(o.x, o.y);
  const k = Math.min(1, o.t / (o.fill || 1));
  ctx.save(); ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(26, -36); ctx.lineTo(20, 36); ctx.lineTo(-20, 36); ctx.closePath(); ctx.clip();
  ctx.fillStyle = WATER; ctx.fillRect(-30, 36 - 72 * (0.55 + k * 0.45), 60, 80); ctx.restore();
  shape(() => { ctx.moveTo(-26, -36); ctx.lineTo(26, -36); ctx.lineTo(20, 36); ctx.lineTo(-20, 36); ctx.closePath(); }, null, 4);
  shine(-12, 0, 4, 22, 0.6, 0);
  ctx.save(); ctx.translate(0, -36 + 72 * (0.45 - k * 0.45) - 4); ctx.rotate(Math.sin(t * 3) * 0.3); ell(0, 0, 12, 5, '#4f9a4a', 2.5); ctx.restore();
  if (k >= 1) for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.8; ell(s * 30, -30 + (t * 120 % 40), 5, 7, WATER, 2); ctx.restore(); }
  ctx.restore();
}
function drawWaterWaveHz(o, t) {
  const { x, y, w, h } = o;
  shape(() => { ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.3); ctx.quadraticCurveTo(x + w * 0.3, y - h * 0.2, x + w * 0.7, y + h * 0.15); ctx.quadraticCurveTo(x + w * 0.95, y + h * 0.3, x + w, y + h); ctx.closePath(); }, o.pink ? PINK : WATER, 4);
  ctx.save(); ctx.globalAlpha = 0.6; ell(x + w * 0.35, y + h * 0.2, w * 0.18, 5, '#fff', 0); ctx.restore();
}
function drawWaterFistHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.globalAlpha = 0.92;
  const c = o.pink ? PINK : WATER;
  ell(10, 0, 20, 17, c, 3.5); for (let f = 0; f < 4; f++) ell(-6, -12 + f * 8, 7, 5, c, 2.5);
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (const dy of [-8, 2, 10]) { ctx.beginPath(); ctx.moveTo(26, dy); ctx.lineTo(48, dy); ctx.stroke(); }
  ctx.restore();
}
function drawWaterBallHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r * (1 - Math.sin(t * 9) * 0.05), o.pink ? PINK : WATER, 4);
  ctx.globalAlpha = 0.35; ell(o.r * 0.2, o.r * 0.25, o.r * 0.6, o.r * 0.5, WATER_D, 0); ctx.globalAlpha = 1; shine(-o.r * 0.35, -o.r * 0.35, o.r * 0.25, o.r * 0.15, 0.8); ctx.restore();
}
function drawWaterWallHz(o, t) {
  const { x, y, w, h } = o;
  ctx.save(); ctx.globalAlpha = 0.9;
  shape(() => { ctx.moveTo(x, y + h); ctx.lineTo(x, y + 10); for (let k = 0; k <= 4; k++) ctx.lineTo(x + w * k / 4, y + (k % 2 ? 0 : 14) + Math.sin(t * 12 + k) * 4); ctx.lineTo(x + w, y + h); ctx.closePath(); }, WATER, 4);
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(x + 8, y + 24, 6, h - 40); ctx.restore();
}
function drawWaterBladeHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 14);
  shape(() => { ctx.moveTo(-o.r, 0); ctx.quadraticCurveTo(0, -o.r * 0.8, o.r, 0); ctx.quadraticCurveTo(0, -o.r * 0.3, -o.r, 0); }, o.pink ? PINK : WATER, 3);
  shape(() => { ctx.moveTo(-o.r, 0); ctx.quadraticCurveTo(0, o.r * 0.8, o.r, 0); ctx.quadraticCurveTo(0, o.r * 0.3, -o.r, 0); }, o.pink ? PINK : '#9fe0fa', 3);
  ctx.restore();
}
function drawDumbbellHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.x * 0.04);
  rrect(-24, -5, 48, 10, 4, '#9a9aa8', 3);
  for (const s of [-1, 1]) { rrect(s * 22 - 9, -20, 18, 40, 5, o.pink ? PINK : '#3b3a3d', 3.5); rrect(s * 34 - 5, -14, 10, 28, 4, o.pink ? PINK : '#55545a', 3); }
  ctx.restore();
}
function drawTubHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 5);
  rrect(-18, -20, 36, 40, 6, o.pink ? PINK : '#f3f3f6', 3.5); rrect(-20, -24, 40, 10, 4, '#3b3a3d', 3);
  if (!o.pink) { ctx.fillStyle = '#c8323a'; ctx.fillRect(-18, -4, 36, 12); ctx.fillStyle = '#fff'; ctx.font = `bold 9px ${FONT_B}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(noTr('PRO'), 0, 2); }
  ctx.restore();
}
function drawPowderHz(o, t) {
  ctx.save(); const a = o.t < 0.15 ? o.t / 0.15 : Math.max(0, 1 - (o.t - (o.life - 0.3)) / 0.3);
  ctx.globalAlpha = 0.75 * Math.min(1, a);
  for (let k = 0; k < 6; k++) { const ang = k / 6 * TAU + o.t * 0.8; ell(o.x + Math.cos(ang) * o.r * 0.45, o.y + Math.sin(ang) * o.r * 0.3, o.r * 0.55, o.r * 0.45, '#f6ecd8', 0); }
  ell(o.x, o.y, o.r * 0.7, o.r * 0.55, '#fffaf0', 0);
  ctx.restore();
}
function drawShockHz(o, t) {
  const { x, y, w, h } = o;
  shape(() => { ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.2, y + h * 0.2); ctx.lineTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.8, y + h * 0.2); ctx.lineTo(x + w, y + h); ctx.closePath(); }, '#d9d2c2', 4);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#8a8378'; ctx.fillRect(x + 6, y + h * 0.6, w - 12, 6); ctx.restore();
}
function drawPlateHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 10); ell(0, 0, o.r, o.r, o.pink ? PINK : '#3b3a3d', 4); ell(0, 0, o.r * 0.3, o.r * 0.3, '#9a9aa8', 3); ctx.restore(); }
function drawShakerHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx) + Math.PI / 2 + Math.sin(t * 12) * 0.3);
  rrect(-11, -18, 22, 34, 6, o.pink ? PINK : '#3e7cc9', 3); rrect(-12, -24, 24, 9, 3, '#1b1b26', 2.5); rrect(-4, -30, 8, 7, 2, '#1b1b26', 2);
  ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(-7, -10, 4, 20); ctx.restore();
}
function drawSliceHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 9 + (o.ph || 0));
  shape(() => { ctx.moveTo(0, -o.r); ctx.lineTo(o.r * 0.85, o.r * 0.7); ctx.quadraticCurveTo(0, o.r * 1.05, -o.r * 0.85, o.r * 0.7); ctx.closePath(); }, o.pink ? PINK : '#f6c54a', 3.5);
  if (!o.pink) { shape(() => { ctx.moveTo(-o.r * 0.85, o.r * 0.7); ctx.quadraticCurveTo(0, o.r * 1.05, o.r * 0.85, o.r * 0.7); ctx.quadraticCurveTo(0, o.r * 1.35, -o.r * 0.85, o.r * 0.7); }, '#c98a3a', 3); for (const [px, py] of [[-6, 2], [8, 10], [0, -10]]) ell(px * o.r / 26, py * o.r / 26, o.r * 0.17, o.r * 0.17, '#c8323a', 2); }
  ctx.restore();
}
function drawEggHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 7);
  ell(0, 0, o.r * 0.82, o.r, o.pink ? PINK : '#1d1a22', 3.5);
  if (!o.pink) { ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#6b5a7a'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-o.r * 0.5, -o.r * 0.4 + k * 8); ctx.lineTo(o.r * 0.1, -o.r * 0.3 + k * 9); ctx.stroke(); } ctx.restore(); }
  shine(-o.r * 0.3, -o.r * 0.45, o.r * 0.2, o.r * 0.12, 0.7);
  ctx.restore();
}
function drawGooHz(o, t) {
  const { x, y, w, h } = o;
  ctx.save();
  if (o.harmless) ctx.globalAlpha = 0.5;
  shape(() => { ctx.moveTo(x, y + h); for (let k = 0; k <= 6; k++) ctx.lineTo(x + w * k / 6, y + h * 0.4 - Math.abs(Math.sin(k * 1.7 + t * 3)) * 8); ctx.lineTo(x + w, y + h); ctx.closePath(); }, '#1d1a22', 3);
  ctx.fillStyle = 'rgba(160,140,190,.5)'; for (let k = 0; k < 3; k++) { const bx = x + 18 + k * 34, by = y + h * 0.4 - ((t * 30 + k * 11) % 16); ctx.beginPath(); ctx.arc(bx, by, 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawPepperoniHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(t * 4); ell(0, 0, o.r, o.r, o.pink ? PINK : '#c8323a', 3.5); if (!o.pink) for (const [a, d] of [[0.5, 0.4], [2.5, 0.5], [4.2, 0.35]]) ell(Math.cos(a) * o.r * d, Math.sin(a) * o.r * d, 3, 3, '#8a1a1f', 0); ctx.restore(); }
function drawPizzaWheelHz(o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.x * 0.03); if (o.flash > 0) ctx.filter = 'brightness(1.8)';
  ell(0, 0, o.r, o.r, '#c98a3a', 4); ell(0, 0, o.r * 0.82, o.r * 0.82, '#f6c54a', 0);
  ctx.strokeStyle = 'rgba(150,90,30,.6)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-o.r * 0.82, 0); ctx.lineTo(o.r * 0.82, 0); ctx.stroke(); }
  for (const [a, d] of [[0.3, 0.5], [1.9, 0.55], [3.4, 0.45], [5, 0.6], [4.2, 0.2]]) ell(Math.cos(a) * o.r * d, Math.sin(a) * o.r * d, o.r * 0.13, o.r * 0.13, '#c8323a', 2);
  ctx.restore();
}
Object.assign(DRW, { gglass: drawGlassHz, wwave: drawWaterWaveHz, wfist: drawWaterFistHz, wball: drawWaterBallHz, wwall: drawWaterWallHz, wblade: drawWaterBladeHz,
  dumbbell: drawDumbbellHz, ptub: drawTubHz, powder: drawPowderHz, gshock: drawShockHz, gplate: drawPlateHz, shaker: drawShakerHz,
  pslice: drawSliceHz, begg: drawEggHz, goo: drawGooHz, pepperoni: drawPepperoniHz, pwheel: drawPizzaWheelHz });

// ---------- the fight ----------
function bossGimel(rm) {
  const b = baseBoss({ type: 'gimel', name: 'The Gimel Trio', x: GM.xs.g, rm, act: { w: 0, g: 0, p: 0 }, sign: null, spirit: 0, lift: 0, finale: false, menace: 0 });
  b.hurt = () => ['w', 'g', 'p'].flatMap(k => [{ x: GM.xs[k], y: GM.headY, r: 64 }, { x: GM.xs[k], y: GM.headY + 128, r: 66 }]);
  b.contact = () => [];
  const point = k => { b.act[k] = 1.3; b.mouth = 1; };
  const hand = k => ({ x: GM.xs[k] - 120, y: GM.headY + 70 - b.act[k] * 40 });
  const off = o => { if (o.x < -140 || o.x > W + 140 || o.y > H + 80 || o.y < -400) o.dead = true; };
  const floorHit = (o, r) => !o.dead && o.vy > 0 && o.y > FLOOR - r;

  // ===== the Water Guy =====
  // the water test: a glass fills up... and overflows into two waves along the floor
  const divination = () => {
    point('w'); const fill = 0.85 / rm, gx = GM.xs.w - 40, gy = GM.headY - 150;
    addHz({ kind: 'gglass', drw: drawGlassHz, x: gx, y: gy, r: 30, fill, harmless: true, noMove: true, keep: true, upd(o) { if (o.t > fill + 0.9) o.dead = true; } });
    sfx.steam();
    for (let i = 0; i < 2; i++) later(b, fill + i * 0.6 / rm, () => {
      addHz({ kind: 'wwave', drw: drawWaterWaveHz, shape: 'rect', x: GM.xs.w - 150, y: FLOOR - 72, w: 74, h: 72, vx: -560 * rm, vy: 0, pink: i === 1 && Math.random() < 0.5, keep: true, upd: off });
      for (let d = 0; d < 3; d++) { const v = lob(gx, gy, rnd(120, 640), FLOOR - 12, 0.9 / Math.sqrt(rm), 1500); addHz({ kind: 'wball', drw: drawWaterBallHz, x: gx, y: gy, vx: v.vx, vy: v.vy, g: 1500, r: 12, keep: true, upd(o) { if (floorHit(o, 12)) { o.dead = true; puff(o.x, FLOOR - 6, 4, WATER, 12); } off(o); } }); }
      sfx.boom(); game.shake = 6;
    });
  };
  // a water spirit throws a rapid barrage of fists: low ones (jump) and high ones (stay down)
  const barrage = () => {
    point('w'); const warn = 0.7 / rm; b.spirit = warn + 1.9 / rm; b.menace = Math.max(b.menace, b.spirit);
    sfx.whistle();
    const sets = [Math.random() < 0.5, null, null]; sets[1] = !sets[0]; sets[2] = Math.random() < 0.5;
    sets.forEach((low, s) => { for (let i = 0; i < 4; i++) later(b, warn + (s * 0.62 + i * 0.1) / rm, () => {
      const y = low ? FLOOR - 36 : FLOOR - 172 + rnd(-6, 6);
      addHz({ kind: 'wfist', drw: drawWaterFistHz, x: GM.xs.w - 170, y, vx: -860 * rm, vy: 0, r: 21, pink: s === 2 && i === 3, keep: true, upd: off });
      sfx.dash();
    }); });
  };
  // rock, paper, scissors: the sign above his head says what is coming
  const rps = () => {
    point('w'); const k = rint(0, 2), warn = 0.85 / rm; b.sign = { k, t: warn + 0.4 };
    sfx.announce();
    later(b, warn, () => {
      const p = targetP();
      if (k === 0) { // ROCK: a big ball of water drops right where you stand, then splashes both ways
        addHz({ kind: 'wball', drw: drawWaterBallHz, x: clamp(p.x, 60, W - 60), y: -70, vx: 0, vy: 300, g: 2400, r: 56, keep: true,
          upd(o) { if (floorHit(o, 56)) { o.dead = true; game.shake = 12; sfx.boom(); puff(o.x, FLOOR - 20, 12, WATER, 24); for (const d of [-1, 1]) addHz({ kind: 'wwave', drw: drawWaterWaveHz, shape: 'rect', x: o.x - 30 + d * 40, y: FLOOR - 48, w: 54, h: 48, vx: d * 520 * rm, vy: 0, keep: true, upd: off }); } off(o); } });
      } else if (k === 1) { // PAPER: a wide wall of water sweeps across the floor
        addHz({ kind: 'wwall', drw: drawWaterWallHz, shape: 'rect', x: W + 10, y: FLOOR - 118, w: 70, h: 118, vx: -620 * rm, vy: 0, keep: true, upd: off });
        sfx.steam();
      } else { // SCISSORS: two water blades that cross on their way to you
        for (const s of [-1, 1]) { const a = Math.atan2((p.y - 60) - (GM.headY + 40), p.x - (GM.xs.w - 100)) + s * 0.32, sp = 640 * rm; addHz({ kind: 'wblade', drw: drawWaterBladeHz, x: GM.xs.w - 100, y: GM.headY + 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 26, pink: s > 0 && Math.random() < 0.5, keep: true, ddy: -s * 380 * rm, upd(o, dt) { o.vy += o.ddy * dt; off(o); } }); }
        sfx.dash();
      }
    });
  };

  // ===== the Gym Guy =====
  // dumbbells rolling and hopping along the floor
  const dumbbells = n => { point('g'); for (let i = 0; i < n; i++) later(b, i * 0.55 / rm, () => {
    addHz({ kind: 'dumbbell', drw: drawDumbbellHz, x: GM.xs.g - 140, y: FLOOR - 160, vx: -rnd(380, 520) * rm, vy: -200, g: 2000, r: 24, pink: i === n - 1 && Math.random() < 0.5, keep: true,
      upd(o) { if (o.y > FLOOR - 22 && o.vy > 0) { o.y = FLOOR - 22; o.vy = Math.abs(o.vy) > 260 ? -Math.abs(o.vy) * 0.45 : 0; if (o.vy) sfx.thud(); } off(o); } });
  }); };
  // protein tubs lobbed at you: they burst into a cloud of powder that hangs in the air for a moment
  const protein = n => { point('g'); for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
    const p = targetP(), s = hand('g'), tx = clamp(p.x + (i - (n - 1) / 2) * 150, 60, W - 60), v = lob(s.x, s.y, tx, FLOOR - 20, 1.0 / Math.sqrt(rm), 1500);
    addHz({ kind: 'ptub', drw: drawTubHz, x: s.x, y: s.y, vx: v.vx, vy: v.vy, g: 1500, r: 20, pink: i === n - 1 && Math.random() < 0.5, keep: true,
      upd(o) { if (floorHit(o, 20)) { o.dead = true; sfx.steam(); const life = 1.5; addHz({ kind: 'powder', drw: drawPowderHz, x: o.x, y: FLOOR - 56, r: 64, life, noMove: true, keep: true, upd(c) { if (c.t > life) c.dead = true; } }); } off(o); } });
    sfx.toot();
  }); };
  // he lifts a barbell and slams it down: shockwaves race both ways, the plates fly off
  const barbell = () => {
    point('g'); b.lift = 0.9 / rm; sfx.whistle();
    later(b, 0.9 / rm, () => {
      game.shake = 16; sfx.boom();
      for (const d of [-1, 1]) addHz({ kind: 'gshock', drw: drawShockHz, shape: 'rect', x: GM.xs.g - 25 + d * 60, y: FLOOR - 60, w: 50, h: 60, vx: d * 620 * rm, vy: 0, keep: true, upd: off });
      for (let i = 0; i < 2; i++) { const v = lob(GM.xs.g - 150, GM.headY - 80, clamp(targetP().x + rnd(-120, 120), 60, W - 60), FLOOR - 20, 1.1 / Math.sqrt(rm), 1500); addHz({ kind: 'gplate', drw: drawPlateHz, x: GM.xs.g - 150, y: GM.headY - 80, vx: v.vx, vy: v.vy, g: 1500, r: 24, pink: i === 1, keep: true, upd(o) { if (floorHit(o, 24)) { o.dead = true; sfx.thud(); puff(o.x, FLOOR - 8, 5); } off(o); } }); }
    });
  };
  // a fan of shaker bottles aimed at you
  const shakers = () => { point('g'); const s = hand('g'), p = targetP(), a0 = Math.atan2((p.y - 60) - s.y, p.x - s.x);
    for (let i = 0; i < 5; i++) { const a = a0 + (i - 2) * 0.2, sp = 540 * rm; addHz({ kind: 'shaker', drw: drawShakerHz, x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 17, pink: i === 2 && Math.random() < 0.5, keep: true, upd: off }); }
    sfx.toot(); };

  // ===== the Pizza Guy =====
  // pizza slices that fly out and come back like boomerangs
  const slices = n => { point('p'); for (let i = 0; i < n; i++) later(b, i * 0.38 / rm, () => {
    const s = hand('p'), p = targetP(), dx = p.x - s.x, dy = (p.y - 60) - s.y, L = Math.hypot(dx, dy) || 1;
    addHz({ kind: 'pslice', drw: drawSliceHz, x: s.x, y: s.y, vx: dx / L * 820 * rm, vy: dy / L * 820 * rm, r: 26, ph: rnd(0, 6), pink: i === n - 1, keep: true, ddx: dx / L, ddy: dy / L,
      upd(o, dt) { o.vx -= o.ddx * 900 * rm * dt; o.vy -= o.ddy * 900 * rm * dt; if (o.t > 2.6) o.dead = true; } });
    sfx.dash();
  }); };
  // black eggs: they crack on the floor into puddles of black goo that stay for a while
  const eggs = n => { point('p'); const p = targetP(); for (let i = 0; i < n; i++) later(b, i * 0.32 / rm, () => {
    const s = hand('p'), tx = clamp(p.x + (i - (n - 1) / 2) * 190 + rnd(-30, 30), 70, W - 70), v = lob(s.x, s.y, tx, FLOOR - 14, 1.0 / Math.sqrt(rm), 1600);
    addHz({ kind: 'begg', drw: drawEggHz, x: s.x, y: s.y, vx: v.vx, vy: v.vy, g: 1600, r: 17, keep: true,
      upd(o) { if (floorHit(o, 14)) { o.dead = true; sfx.shatter(); puff(o.x, FLOOR - 6, 6, '#2a2430', 14); const life = 2.6;
        addHz({ kind: 'goo', drw: drawGooHz, shape: 'rect', x: o.x - 58, y: FLOOR - 16, w: 116, h: 16, harmless: true, noMove: true, keep: true, upd(g) { if (g.harmless && g.t > 0.25) g.harmless = false; if (g.t > life) g.dead = true; } }); } off(o); } });
    sfx.toot();
  }); };
  // pepperoni rain, and a whole pizza rolling along the floor (jump it or shoot it to bits)
  const pizzaRain = () => { point('p');
    for (let i = 0; i < 8; i++) later(b, i * 0.16 / rm, () => { const x = i === 0 ? targetP().x : rnd(60, W - 160); addHz({ kind: 'pepperoni', drw: drawPepperoniHz, x, y: -30, vx: 0, vy: 220 * rm, g: 700 * rm, r: 16, pink: i === 7, keep: true, upd(o) { if (o.y > FLOOR - 10) { o.dead = true; puff(o.x, FLOOR - 6, 3, '#c8323a', 10); } off(o); } }); });
    later(b, 0.5 / rm, () => addHz({ kind: 'pwheel', drw: drawPizzaWheelHz, x: W + 60, y: FLOOR - 46, vx: -420 * rm, vy: 0, r: 46, shootHp: 12, keep: true, onKill(o) { puff(o.x, o.y, 12, '#f6c54a', 24); sfx.shatter(); }, upd: off }));
    sfx.thud(); };

  const PH1 = [() => { divination(); return 2.5; }, () => { dumbbells(3); return 2.6; }, () => { slices(3); return 2.4; },
    () => { rps(); return 2.6; }, () => { protein(3); return 2.5; }, () => { eggs(2); return 2.5; }];
  const PH2 = [() => { barrage(); return 3.0; }, () => { barbell(); return 2.7; }, () => { eggs(3); later(b, 1.0, () => slices(1)); return 2.9; },
    () => { rps(); return 2.5; }, () => { shakers(); later(b, 0.8, () => dumbbells(2)); return 2.8; }, () => { pizzaRain(); return 2.8; }];
  const PH3 = [() => { rps(); eggs(2); return 3.1; }, () => { barbell(); later(b, 0.4, () => slices(2)); return 3.1; }, () => { barrage(); protein(2); return 3.3; },
    () => { divination(); later(b, 0.4, pizzaRain); return 3.2; }, () => { shakers(); later(b, 0.6, rps); return 3.1; }, () => { dumbbells(3); eggs(3); return 3.2; }];
  const FIN = [() => { rps(); later(b, 0.7, () => dumbbells(2)); later(b, 1.3, () => eggs(2)); return 3.3; },
    () => { barrage(); later(b, 0.5, () => protein(2)); later(b, 1.6, () => slices(2)); return 3.5; },
    () => { barbell(); later(b, 0.5, divination); later(b, 1.2, pizzaRain); return 3.4; },
    () => { shakers(); later(b, 0.5, rps); later(b, 1.0, () => eggs(3)); return 3.3; }];
  b.attack = () => {
    const c = b.cycle;
    const list = b.finale ? FIN : b.phase === 1 ? PH1 : b.phase === 2 ? PH2 : PH3;
    b.next = list[(c - 1 + list.length) % list.length]() / rm;
  };
  b.onPhase = n => { if (n === 3) { toast('GO GO GO... all of them at once!'); sfx.announce(); } };
  b.upd = dt => {
    for (const k in b.act) b.act[k] = Math.max(0, b.act[k] - dt);
    b.spirit = Math.max(0, b.spirit - dt); b.lift = Math.max(0, b.lift - dt); b.menace = Math.max(0, b.menace - dt);
    if (b.sign) { b.sign.t -= dt; if (b.sign.t <= 0) b.sign = null; }
    if (b.alive && b.phase === 3 && !b.finale && game && game.diff > 0 && b.hp / b.maxHp <= 0.15) {
      b.finale = true; b.timers = []; b.trans = 2; b.next = 0.4; b.cycle = 0;
      game.shake = 18; game.flashT = 0.3; sfx.announce(); toast('GIMEL TIME! All three together!');
    }
  };
  b.draw = t => drawGimel(b, t);
  return b;
}

// ---------- the art: three friends on a sofa ----------
const GIMEL_LOOK = {
  // glasses, light curly hair, round friendly face, green tee
  w: { skin: '#f0c4a8', shade: '#d9a084', hair: '#9b7448', hairDark: '#6e5030', shirt: '#2e7d4f', brow: '#7d5c36', faceW: 64, faceH: 82, jaw: 0.9 },
  // dark curly fringe, thick brows, a thin moustache, green tee, broad shoulders
  g: { skin: '#e2a982', shade: '#c98d66', hair: '#1e1712', hairDark: '#120d0a', shirt: '#5b7a33', brow: '#1e1712', faceW: 58, faceH: 84, jaw: 1.05 },
  // dark messy hair with a fringe, heavy eyelids, stubble beard, black hoodie with blue strings
  p: { skin: '#eebda0', shade: '#d39e80', hair: '#221a15', hairDark: '#140f0c', shirt: '#1c1c22', brow: '#221a15', faceW: 58, faceH: 86, jaw: 1 }
};
function drawGimel(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR };
  const dyK = b.alive ? 0 : Math.min(1, b.dying / 2.5);
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.4)';
  // the scary "menacing" letters floating around them in the last phases
  if ((b.phase === 3 || b.menace > 0) && b.alive) {
    ctx.save(); ctx.globalAlpha = b.phase === 3 ? 0.85 : 0.7;
    for (let i = 0; i < 7; i++) { const k = (t * 0.45 + i / 7) % 1, x = 600 + (i * 113) % 640, y = 400 - k * 300; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.2); outlinedText(noTr('ゴ'), 0, 0, 40 + (i % 3) * 10, '#9c5bd0', 'center', 'sans-serif', 5); ctx.restore(); }
    ctx.restore();
  }
  for (const k of ['w', 'g', 'p']) {
    const a = b.act[k] > 0 ? Math.min(1, b.act[k] * 3) : 0;
    const X = GM.xs[k] - a * 14 + (b.alive ? 0 : Math.sin(t * 50 + k.charCodeAt(0)) * 3);
    const HY = GM.headY + Math.sin(t * 2 + k.charCodeAt(0)) * 4 - a * 12 + dyK * 110;
    drawGimelGuy(k, X, HY, t, p, b, a);
  }
  drawGimelSofa();
  // the water spirit punching out of the Water Guy
  if (b.spirit > 0 && b.alive) {
    ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 20) * 0.1; const sx = GM.xs.w - 150, sy = GM.headY + 60;
    ell(sx, sy - 70, 34, 38, WATER, 4); ell(sx, sy + 10, 46, 60, WATER, 4);
    for (let i = 0; i < 5; i++) { const ang = Math.PI + (i - 2) * 0.35 + Math.sin(t * 40 + i) * 0.2, d = 60 + Math.sin(t * 50 + i * 2) * 22; ell(sx + Math.cos(ang) * d, sy + Math.sin(ang) * d * 0.6, 14, 12, WATER, 3); }
    ctx.globalAlpha = 1; pieEye(sx - 12, sy - 74, 7, 9, -1, 0, { lw: 2.5 }); pieEye(sx + 10, sy - 74, 7, 9, -1, 0, { lw: 2.5 });
    ctx.restore();
  }
  // rock, paper, scissors
  if (b.sign && b.alive) {
    const lbl = ['ROCK!', 'PAPER!', 'SCISSORS!'][b.sign.k], X = GM.xs.w, Y = GM.headY - 150 + Math.sin(t * 12) * 4;
    rrect(X - 92, Y - 30, 184, 60, 14, '#fffaf0', 5); outlinedText(lbl, X, Y, 34, ['#c8323a', '#3e7cc9', '#4f9a4a'][b.sign.k], 'center', FONT_D, 5, 170);
  }
  ctx.restore();
}
function drawGimelSofa() {
  const L = 548, R = 1262, top = GM.sofaTop;
  shape(() => { ctx.moveTo(L + 30, top); ctx.lineTo(R - 30, top); ctx.quadraticCurveTo(R, top, R, top + 40); ctx.lineTo(R, FLOOR); ctx.lineTo(L, FLOOR); ctx.lineTo(L, top + 40); ctx.quadraticCurveTo(L, top, L + 30, top); ctx.closePath(); }, '#8a3b2a', 5);
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; for (const x of [L + 250, L + 470]) { ctx.beginPath(); ctx.moveTo(x, top + 12); ctx.lineTo(x, top + 96); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(L + 20, top + 10, R - L - 40, 8);
  rrect(L - 26, top + 70, 66, FLOOR - top - 70, 18, '#7a3122', 5); rrect(R - 40, top + 70, 66, FLOOR - top - 70, 18, '#7a3122', 5);
  rrect(L + 30, top + 110, R - L - 60, 58, 14, '#9c4732', 5);
  for (const x of [L + 64, R - 64]) { ctx.fillStyle = INK; ctx.fillRect(x - 6, FLOOR - 14, 12, 14); }
}
function gimelFace(L, X, HY) {
  const w = L.faceW, h = L.faceH, j = L.jaw;
  return () => { ctx.moveTo(X, HY - h); ctx.bezierCurveTo(X + w * 0.75, HY - h, X + w, HY - h * 0.6, X + w, HY - h * 0.05); ctx.bezierCurveTo(X + w, HY + h * 0.6, X + w * 0.7 * j, HY + h * 0.95, X, HY + h); ctx.bezierCurveTo(X - w * 0.7 * j, HY + h * 0.95, X - w, HY + h * 0.6, X - w, HY - h * 0.05); ctx.bezierCurveTo(X - w, HY - h * 0.6, X - w * 0.75, HY - h, X, HY - h); ctx.closePath(); };
}
function drawGimelGuy(k, X, HY, t, p, b, a) {
  const L = GIMEL_LOOK[k], face = gimelFace(L, X, HY), alive = !b || b.alive, ph = b ? b.phase : 1;
  // ---- the body: shoulders and the shirt (it goes down behind the sofa) ----
  const sh = k === 'g' ? 1.12 : 1;
  shape(() => { ctx.moveTo(X - 110 * sh, HY + 150); ctx.quadraticCurveTo(X - 104 * sh, HY + 96, X - 50, HY + 88); ctx.quadraticCurveTo(X, HY + 110, X + 50, HY + 88); ctx.quadraticCurveTo(X + 104 * sh, HY + 96, X + 110 * sh, HY + 150); ctx.lineTo(X + 112 * sh, FLOOR - 40); ctx.lineTo(X - 112 * sh, FLOOR - 40); ctx.closePath(); }, L.shirt, 5);
  if (k === 'p') {
    // the hoodie: a hood around the neck, a zip and two blue strings
    shape(() => { ctx.moveTo(X - 66, HY + 78); ctx.quadraticCurveTo(X, HY + 140, X + 66, HY + 78); ctx.quadraticCurveTo(X + 78, HY + 112, X + 40, HY + 128); ctx.quadraticCurveTo(X, HY + 150, X - 40, HY + 128); ctx.quadraticCurveTo(X - 78, HY + 112, X - 66, HY + 78); ctx.closePath(); }, '#2a2a32', 4);
    ctx.strokeStyle = '#8a8a96'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X, HY + 136); ctx.lineTo(X, FLOOR - 40); ctx.stroke();
    ctx.strokeStyle = '#4a7fc0'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X + s * 30, HY + 118); ctx.quadraticCurveTo(X + s * 40, HY + 170, X + s * 34, HY + 228); ctx.stroke(); }
  } else {
    // a tee: a round collar
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X - 48, HY + 90); ctx.quadraticCurveTo(X, HY + 128, X + 48, HY + 90); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.15; ell(X - 70, HY + 200, 26, 70, '#000', 0); ctx.restore();
  }
  if (k === 'g') { ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(X + s * 40, HY + 160, 34, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); } ctx.restore(); }
  // the neck
  shape(() => { ctx.moveTo(X - 30, HY + 60); ctx.lineTo(X - 34, HY + 98); ctx.quadraticCurveTo(X, HY + 118, X + 34, HY + 98); ctx.lineTo(X + 30, HY + 60); ctx.closePath(); }, L.skin, 4);
  // ---- the arm that throws (raised toward you when it is his turn) ----
  if (a > 0 && alive) {
    const shx = X - 92 * sh, shy = HY + 130, hx = X - 140, hy = HY + 70 - a * 40, cx = X - 150, cy = HY + 150;
    const sleeve = L.shirt;
    hose(shx, shy, cx, cy, hx, hy, 40, INK); hose(shx, shy, cx, cy, hx, hy, 32, L.skin);
    ell(shx - 6, shy + 6, 30, 26, sleeve, 4);
    ell(hx, hy, 20, 18, L.skin, 4);
    if (k === 'w') drawWaterBallHz({ x: hx - 6, y: hy - 26, r: 15, t, pink: false });
    else if (k === 'g') { ctx.save(); ctx.translate(hx, hy - 4); ctx.rotate(-0.4); drawDumbbellHz({ x: 0, y: 0, pink: false }); ctx.restore(); }
    else drawSliceHz({ x: hx - 4, y: hy - 24, r: 20, t: 0, ph: 0, pink: false });
  }
  // the Gym Guy lifts a barbell over his head before the slam
  if (k === 'g' && b && b.lift > 0 && alive) {
    const up = HY - 120 - Math.min(1, (0.9 / b.rm - b.lift) * 3) * 30;
    rrect(X - 170, up - 5, 340, 10, 4, '#9a9aa8', 3);
    for (const s of [-1, 1]) { rrect(X + s * 150 - 12, up - 32, 24, 64, 6, '#3b3a3d', 4); rrect(X + s * 172 - 8, up - 24, 16, 48, 5, '#55545a', 3); }
    for (const s of [-1, 1]) { hose(X + s * 92, HY + 130, X + s * 130, HY, X + s * 100, up + 8, 40, INK); hose(X + s * 92, HY + 130, X + s * 130, HY, X + s * 100, up + 8, 32, L.skin); ell(X + s * 100, up + 6, 18, 16, L.skin, 4); }
  }
  // ---- the head ----
  for (const s of [-1, 1]) { ell(X + s * (L.faceW + 2), HY + 4, 13, 20, L.skin, 4); ell(X + s * (L.faceW + 3), HY + 6, 6, 11, L.shade, 0); }
  shape(face, L.skin, 0);
  ctx.save(); ctx.beginPath(); face(); ctx.clip();
  ctx.globalAlpha = 0.16; ell(X + L.faceW * 0.7, HY + 20, 40, 80, L.shade, 0); ctx.globalAlpha = 1;
  if (k === 'p' || k === 'g') {
    // stubble: a short beard on the Pizza Guy, a lighter one on the Gym Guy
    ctx.globalAlpha = k === 'p' ? 0.34 : 0.2;
    shape(() => { ctx.moveTo(X - L.faceW, HY + 10); ctx.quadraticCurveTo(X - L.faceW * 0.8, HY + L.faceH, X, HY + L.faceH + 6); ctx.quadraticCurveTo(X + L.faceW * 0.8, HY + L.faceH, X + L.faceW, HY + 10); ctx.quadraticCurveTo(X + 40, HY + 52, X, HY + 54); ctx.quadraticCurveTo(X - 40, HY + 52, X - L.faceW, HY + 10); ctx.closePath(); }, '#3a2c24', 0);
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#2a201b';
    for (let i = 0; i < (k === 'p' ? 90 : 50); i++) { const ang = Math.PI * (0.1 + ((i * 37) % 100) / 100 * 0.8), r = 46 + ((i * 13) % 30); ctx.fillRect(X + Math.cos(ang) * r * 1.0, HY + 14 + Math.sin(ang) * r * 0.9, 2, 2); }
  }
  ctx.restore();
  shape(face, null, 4.5);
  // ---- the hair ----
  drawGimelHair(k, L, X, HY, t);
  // ---- eyes, brows, glasses ----
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - HY) / 400, -1, 1);
  const blink = Math.floor(t * 3 + k.charCodeAt(0)) % 17 === 0, angry = ph >= 2, ex = k === 'w' ? 26 : 24, ey = HY - 8;
  for (const s of [-1, 1]) {
    if (!alive) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X + s * ex - 7, ey - 7); ctx.lineTo(X + s * ex + 7, ey + 7); ctx.moveTo(X + s * ex + 7, ey - 7); ctx.lineTo(X + s * ex - 7, ey + 7); ctx.stroke(); continue; }
    pieEye(X + s * ex, ey, k === 'w' ? 9 : 9, k === 'p' ? 8 : 10, lx, ly, { lw: 3, closed: blink, pcol: INK });
    if (k === 'p' && !blink) { ctx.fillStyle = L.skin; ctx.fillRect(X + s * ex - 11, ey - 12, 22, 9); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + s * ex - 10, ey - 3); ctx.quadraticCurveTo(X + s * ex, ey - 6, X + s * ex + 10, ey - 3); ctx.stroke(); }
  }
  const tilt = angry ? 0.26 : k === 'w' ? -0.08 : 0.02, bw = k === 'w' ? 8 : 12;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(X + s * ex, ey - (k === 'w' ? 22 : 20)); ctx.rotate(-s * tilt); rrect(-21, -bw / 2, 42, bw, bw / 2, L.brow, 0); ctx.restore(); }
  if (k === 'w') {
    ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X + s * ex - 22, ey - 15, 44, 30, 8) : ctx.rect(X + s * ex - 22, ey - 15, 44, 30); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(X - 4, ey - 6); ctx.lineTo(X + 4, ey - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X - ex - 22, ey - 8); ctx.lineTo(X - L.faceW, ey - 4); ctx.moveTo(X + ex + 22, ey - 8); ctx.lineTo(X + L.faceW, ey - 4); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.35; for (const s of [-1, 1]) shine(X + s * ex - 10, ey - 6, 5, 3, 0.8, -0.5); ctx.restore();
  }
  // ---- nose and mouth ----
  shape(() => { ctx.moveTo(X - 3, ey + 6); ctx.lineTo(X - 9, ey + 34); ctx.quadraticCurveTo(X + 2, ey + 42, X + 11, ey + 34); ctx.lineTo(X + 6, ey + 8); }, L.shade, 3);
  const my = HY + 50, talk = b && b.mouth > 0 && a > 0;
  if (k === 'g') { ctx.save(); ctx.globalAlpha = 0.6; rrect(X - 20, my - 13, 40, 6, 3, '#2a201b', 0); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (!alive) { ctx.beginPath(); ctx.moveTo(X - 16, my + 4); ctx.quadraticCurveTo(X, my - 6, X + 16, my + 4); ctx.stroke(); }
  else if (talk) ell(X, my + 2, 13, 9, '#5a1a2a', 3.5);
  else if (k === 'w' && !angry) { ctx.beginPath(); ctx.moveTo(X - 18, my - 2); ctx.quadraticCurveTo(X, my + 12, X + 18, my - 2); ctx.stroke(); ctx.save(); ctx.globalAlpha = 0.3; for (const s of [-1, 1]) ell(X + s * 40, HY + 26, 12, 8, '#ff7a7a', 0); ctx.restore(); }
  else if (angry) { ctx.beginPath(); ctx.moveTo(X - 18, my + 4); ctx.quadraticCurveTo(X, my - 4, X + 18, my + 4); ctx.stroke(); }
  else { shape(() => { ctx.moveTo(X - 18, my); ctx.quadraticCurveTo(X, my - 6, X + 18, my); ctx.quadraticCurveTo(X, my + 9, X - 18, my); }, '#c98a7a', 3); }
}
function drawGimelHair(k, L, X, HY, t) {
  const w = L.faceW, h = L.faceH;
  if (k === 'w') {
    // light-brown wavy hair swept up and back: a tall wavy top, a high forehead, short sides
    const top = [[-0.62, 1.06], [-0.38, 1.2], [-0.12, 1.27], [0.14, 1.26], [0.4, 1.18], [0.64, 1.04]];
    const mass = () => {
      ctx.moveTo(X - w + 3, HY - h * 0.28);
      ctx.bezierCurveTo(X - w - 7, HY - h * 0.7, X - w * 0.9, HY - h * 0.98, X + top[0][0] * w, HY - top[0][1] * h);
      for (let i = 1; i < top.length; i++) { const [ax, ay] = top[i - 1], [bx, by] = top[i]; ctx.quadraticCurveTo(X + (ax + bx) / 2 * w, HY - (ay + by) / 2 * h - 15, X + bx * w, HY - by * h); }
      ctx.bezierCurveTo(X + w * 0.9, HY - h * 0.98, X + w + 7, HY - h * 0.7, X + w - 3, HY - h * 0.28);
      // the front edge: a high, wavy hairline
      ctx.lineTo(X + w - 6, HY - h * 0.44);
      ctx.quadraticCurveTo(X + w * 0.62, HY - h * 0.7, X + w * 0.28, HY - h * 0.64);
      ctx.quadraticCurveTo(X + w * 0.05, HY - h * 0.74, X - w * 0.18, HY - h * 0.62);
      ctx.quadraticCurveTo(X - w * 0.55, HY - h * 0.72, X - w + 6, HY - h * 0.44);
      ctx.closePath();
    };
    shape(mass, L.hair, 4);
    // waves and lighter streaks running up and back
    ctx.save(); ctx.beginPath(); mass(); ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x0 = X - w * 0.6 + i * w * 0.24, y0 = HY - h * 0.66;
      ctx.strokeStyle = i % 2 ? '#c9a06a' : L.hairDark; ctx.lineWidth = i % 2 ? 4 : 3; ctx.globalAlpha = i % 2 ? 0.8 : 0.45;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 - 14, y0 - h * 0.2, x0 + 16, y0 - h * 0.38, x0 - 4, y0 - h * 0.6); ctx.stroke();
    }
    ctx.globalAlpha = 0.5; ctx.strokeStyle = L.hairDark; ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) { const cx = X - w * 0.45 + i * w * 0.22, cy = HY - h * (1.0 + (i % 2) * 0.1); ctx.beginPath(); ctx.arc(cx, cy, 9, 0.3, 2.8); ctx.stroke(); }
    ctx.restore();
  } else if (k === 'g') {
    // black curls on top with a loose curly fringe falling onto the forehead; short faded sides
    ctx.save(); ctx.beginPath(); gimelFace(L, X, HY)(); ctx.clip(); ctx.globalAlpha = 0.35; for (const s of [-1, 1]) ell(X + s * (w - 4), HY - 24, 10, 26, '#4a403a', 0); ctx.restore();
    const cap = () => {
      ctx.moveTo(X - w + 3, HY - h * 0.34);
      ctx.bezierCurveTo(X - w - 4, HY - h * 0.9, X - w * 0.5, HY - h * 1.1, X, HY - h * 1.08);
      ctx.bezierCurveTo(X + w * 0.5, HY - h * 1.1, X + w + 4, HY - h * 0.9, X + w - 3, HY - h * 0.34);
      ctx.quadraticCurveTo(X, HY - h * 0.62, X - w + 3, HY - h * 0.34);
      ctx.closePath();
    };
    shape(cap, L.hair, 4);
    const R = mulberry(7311), curls = [];
    // the top of the head: curls of different sizes, a little uneven
    for (let i = 0; i < 16; i++) { const a = Math.PI * (1.08 + R() * 0.84), d = 0.55 + R() * 0.45; curls.push([X + Math.cos(a) * w * 0.95 * d, HY - h * 0.5 + Math.sin(a) * h * 0.55 * d, 9 + R() * 5]); }
    // the fringe: curls hanging down unevenly, one loose curl dropping lower
    const drops = [4, 10, 2, 18, 8, 14, 3];
    for (let i = 0; i < 7; i++) curls.push([X - w * 0.72 + i * w * 0.24, HY - h * 0.5 + drops[i], 10 + (i % 3)]);
    curls.push([X - w * 0.2, HY - h * 0.5 + 22, 7]);
    for (const [cx, cy, r] of curls) ell(cx, cy, r, r * 0.92, L.hair, 2.5);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = '#6a5a50'; ctx.lineWidth = 1.8; for (const [cx, cy, r] of curls) { ctx.beginPath(); ctx.arc(cx + 1, cy, r * 0.5, 0.2, 3.6); ctx.stroke(); } ctx.restore();
  } else {
    // messy dark hair, longer at the sides (over the tops of the ears), a heavy fringe swept to one side in pointed strands
    const mass = () => {
      ctx.moveTo(X + w + 5, HY - h * 0.02);
      // a full, messy top with a few bumps
      ctx.bezierCurveTo(X + w + 18, HY - h * 0.75, X + w * 0.75, HY - h * 1.18, X + w * 0.35, HY - h * 1.2);
      ctx.quadraticCurveTo(X + w * 0.15, HY - h * 1.34, X - w * 0.1, HY - h * 1.22);
      ctx.quadraticCurveTo(X - w * 0.38, HY - h * 1.32, X - w * 0.58, HY - h * 1.14);
      ctx.bezierCurveTo(X - w * 0.95, HY - h * 1.05, X - w - 18, HY - h * 0.75, X - w - 5, HY - h * 0.06);
      // the fringe sweeps across: low over one brow, rising toward the other side, in uneven pointed strands
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const f = i / n, bx = X - w + f * 1.8 * w, tipY = HY - h * (0.3 + f * 0.22) + Math.sin(i * 2.3) * 5;
        ctx.lineTo(bx - 16, tipY); ctx.lineTo(bx + 6, tipY - 16 - (i % 2) * 8);
      }
      ctx.lineTo(X + w * 0.92, HY - h * 0.5);
      ctx.closePath();
    };
    shape(mass, L.hair, 4);
    ctx.save(); ctx.beginPath(); mass(); ctx.clip();
    ctx.strokeStyle = L.hairDark; ctx.lineWidth = 3; ctx.globalAlpha = 0.6; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const f = i / 6, x0 = X - w * 0.8 + i * w * 0.27; ctx.beginPath(); ctx.moveTo(x0 + 34, HY - h * 1.05); ctx.quadraticCurveTo(x0 + 18, HY - h * 0.72, x0 - 12, HY - h * (0.34 + f * 0.2)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const x0 = X - w * 0.4 + i * w * 0.26; ctx.beginPath(); ctx.moveTo(x0 + 18, HY - h * 1.02); ctx.quadraticCurveTo(x0 + 10, HY - h * 0.86, x0, HY - h * 0.72); ctx.stroke(); }
    ctx.restore();
    // a few messy pieces sticking up on top
    for (const [tx, ty, d] of [[X - 18, HY - h * 1.12, -1], [X + 20, HY - h * 1.14, 1]]) shape(() => { ctx.moveTo(tx - 10, ty + 8); ctx.quadraticCurveTo(tx + d * 4, ty - 10, tx + d * 16, ty - 8); ctx.quadraticCurveTo(tx + d * 4, ty, tx + 10, ty + 8); ctx.closePath(); }, L.hair, 3);
  }
}

// ---------- the fight background: the living room of the balloon house, high in the sky ----------
function buildGimelBg() {
  BG.gimel = makeCanvas(); const g = BG.gimel.getContext('2d');
  g.fillStyle = '#e9d6b0'; g.fillRect(0, 0, W, FLOOR);
  // striped wallpaper with little flowers
  g.fillStyle = 'rgba(170,120,80,.18)'; for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 26, FLOOR);
  g.fillStyle = 'rgba(200,90,90,.25)'; for (let x = 43; x < W; x += 60) for (let y = 40; y < FLOOR; y += 80) { g.beginPath(); g.arc(x, y + (x % 120 ? 40 : 0), 5, 0, TAU); g.fill(); }
  g.fillStyle = '#8a5a30'; g.fillRect(0, 0, W, 26); g.fillRect(0, FLOOR - 40, W, 40); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-5, 0, W + 10, 26); g.strokeRect(-5, FLOOR - 40, W + 10, 40);
  // two round windows: clouds and balloon strings outside
  for (const [wx, wy] of [[230, 210], [640, 150]]) {
    const sky = g.createLinearGradient(0, wy - 90, 0, wy + 90); sky.addColorStop(0, '#5aa8ef'); sky.addColorStop(1, '#cfe9ff');
    g.fillStyle = sky; g.beginPath(); g.arc(wx, wy, 90, 0, TAU); g.fill();
    g.fillStyle = '#fbfdff'; for (const [cx, cy, s] of [[wx - 40, wy + 30, 0.6], [wx + 30, wy - 20, 0.5]]) { g.beginPath(); for (const [dx, dy, r] of [[0, 0, 40], [40, -14, 34], [80, 0, 38]]) { g.moveTo(cx + dx * s + r * s, cy + dy * s); g.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); } g.fill(); }
    g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(wx - 50 + i * 32, wy - 90); g.lineTo(wx - 40 + i * 28, wy + 90); g.stroke(); }
    g.strokeStyle = '#8a5a30'; g.lineWidth = 16; g.beginPath(); g.arc(wx, wy, 94, 0, TAU); g.stroke(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(wx, wy, 102, 0, TAU); g.stroke(); g.beginPath(); g.arc(wx, wy, 86, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(wx - 86, wy); g.lineTo(wx + 86, wy); g.moveTo(wx, wy - 86); g.lineTo(wx, wy + 86); g.lineWidth = 6; g.strokeStyle = '#8a5a30'; g.stroke();
  }
  // pictures on the wall: a balloon, a mountain with a waterfall, a pizza
  const frame = (x, y, w, h, fn) => { g.fillStyle = '#fff6e0'; g.fillRect(x, y, w, h); fn(x, y, w, h); g.strokeStyle = '#8a5a30'; g.lineWidth = 10; g.strokeRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 5, y - 5, w + 10, h + 10); };
  frame(900, 90, 120, 90, (x, y, w, h) => { g.fillStyle = '#7fb36a'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.4, y + 20); g.lineTo(x + w * 0.7, y + h * 0.6); g.lineTo(x + w, y + 30); g.lineTo(x + w, y + h); g.fill(); g.fillStyle = '#5ec8f0'; g.fillRect(x + w * 0.38, y + 26, 10, h - 26); });
  frame(1080, 120, 90, 90, (x, y, w, h) => { g.fillStyle = '#f6c54a'; g.beginPath(); g.moveTo(x + w / 2, y + 12); g.lineTo(x + w - 12, y + h - 12); g.lineTo(x + 12, y + h - 12); g.closePath(); g.fill(); g.fillStyle = '#c8323a'; for (const [a, c] of [[0.5, 0.55], [0.4, 0.75], [0.62, 0.72]]) { g.beginPath(); g.arc(x + w * a, y + h * c, 7, 0, TAU); g.fill(); } });
  frame(420, 340, 80, 100, (x, y, w, h) => { g.fillStyle = '#e8413c'; g.beginPath(); g.ellipse(x + w / 2, y + 40, 22, 26, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w / 2, y + 66); g.lineTo(x + w / 2, y + h - 8); g.stroke(); });
  // a lamp and a little side table on the left (where you stand)
  g.fillStyle = '#c9a36a'; g.fillRect(60, FLOOR - 130, 90, 14); g.fillRect(96, FLOOR - 116, 18, 76); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(60, FLOOR - 130, 90, 14); g.strokeRect(96, FLOOR - 116, 18, 76);
  // a wooden floor with a round rug
  const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#b07a44'); fg.addColorStop(1, '#8a5a30');
  g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
  g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 2; for (const y of [640, 672, 704]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = '#b8434a'; g.beginPath(); g.ellipse(420, 668, 300, 40, 0, 0, TAU); g.fill(); g.strokeStyle = '#f1c94a'; g.lineWidth = 5; g.beginPath(); g.ellipse(420, 668, 270, 30, 0, 0, TAU); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
}
buildGimelBg();

// ---------- story portraits: each of the three can speak on his own ----------
const _drawPortraitG = drawPortrait;
drawPortrait = function (who, x, y, t, flip) {
  if (typeof who === 'string' && who.startsWith('gimel_')) {
    const k = who.slice(6), bp = bossPreview('gimel');
    ctx.save(); ctx.beginPath(); ctx.rect(x - 230, y - 260, 460, 430); ctx.clip();
    ctx.translate(x, y + 150); ctx.scale(0.95, 0.95); ctx.translate(-GM.xs[k], -(FLOOR - 40));
    drawGimelGuy(k, GM.xs[k], GM.headY + Math.sin(t * 2) * 4, t, { x: GM.xs[k] - 300, y: FLOOR }, bp, 0);
    ctx.restore();
    return;
  }
  return _drawPortraitG(who, x, y, t, flip);
};

BOSSES.gimel = { make: bossGimel, act: 'Secret Boss', venue: 'The Balloon House', par: 240, quote: 'Three against one. Good luck!', music: 'gimel', color: '#9c5bd0', noDaily: true, storyAct: true };
BASE_HP.gimel = 4000;
SONGS.gimel = { bpm: 178, root: 52, style: 'march', lead: 'square', seed: 6969, dens: 0.84, drums: true,
  prog: [[0, 'min7'], [3, 'maj7'], [5, 'min7'], [7, 'dom7'], [8, 'maj7'], [3, 'maj7'], [1, 'dom7'], [7, 'dom7']] };
Object.assign(SCENES, {
  pre_gimel: [
    ['narr', 'A little house tied to a thousand balloons... and someone is home.'],
    ['gimel_w', 'A visitor? Hold this glass of water. Let us see what kind of aura you have.'],
    ['gimel_g', 'Did you skip leg day? Because you are about to do a LOT of running.'],
    ['gimel_p', 'Grab a slice. And watch out for the black eggs... they are not for eating.'],
    ['gimel', 'Three against one! We are GIMEL, the toughest act in the whole Great Zoo!']
  ],
  post_gimel: [
    ['gimel_w', 'The water spilled over the glass... You are an Enhancer for sure. Respect.'],
    ['gimel_g', 'You earned this protein shake. Same time tomorrow at the gym?'],
    ['gimel_p', 'The last slice is yours. The black eggs stay with me.'],
    ['narr', 'And the balloon house floated a little higher over Frostbite Isle, with three new fans of the show inside.']
  ]
});
buildWorld();

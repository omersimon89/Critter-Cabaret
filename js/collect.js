// ===== Critter Cabaret — collecting stars: rarity, chests, achievements, the Prize Booth =====
'use strict';
const RARITY = {
  common:    { name: 'Common',    col: '#c9b994', glow: '#efe4c8', power: 1.0,  dupe: 1 },
  rare:      { name: 'Rare',      col: '#3e7cc9', glow: '#9cc8ff', power: 1.05, dupe: 2 },
  epic:      { name: 'Epic',      col: '#8a4fd1', glow: '#d2b0ff', power: 1.1,  dupe: 3 },
  legendary: { name: 'Legendary', col: '#e0a020', glow: '#ffe066', power: 1.15, dupe: 5 },
  mythic:    { name: 'Mythic',    col: '#d9324a', glow: '#ff9ab0', power: 1.2,  dupe: 8 }
};
const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];
const CHAR_RARITY = {
  panda: 'common', turtle: 'common', penguin: 'common', hedgehog: 'common', pig: 'common',
  raccoon: 'rare', fox: 'rare', kangaroo: 'rare', croc: 'rare',
  owl: 'epic', elephant: 'epic', monkey: 'epic',
  lion: 'legendary', dragon: 'legendary',
  unicorn: 'mythic'
};
const rarityOf = c => RARITY[CHAR_RARITY[c] || 'common'];
// rarer stars hit harder (baked into their power stat so the select screen shows it)
for (const c in STATS) STATS[c].power = Math.round(STATS[c].power * rarityOf(c).power * 100) / 100;

const CHESTS = {
  wood:   { name: 'Wooden Chest', col: '#a8622e', band: '#5a3418', odds: { common: 70, rare: 25, epic: 5 } },
  silver: { name: 'Silver Chest', col: '#b8c2cc', band: '#6b7390', odds: { common: 40, rare: 38, epic: 17, legendary: 5 } },
  gold:   { name: 'Golden Chest', col: '#f1c94a', band: '#a8762a', odds: { rare: 38, epic: 35, legendary: 21, mythic: 6 } }
};
const ACH = {
  firstWin:   { name: 'Opening Night', desc: 'Win your first fight', chest: 'wood' },
  parry10:    { name: 'Pink Thinker', desc: 'Parry 10 times', chest: 'silver' },
  super5:     { name: 'Show Stopper', desc: 'Use 5 supers', chest: 'wood' },
  flawless:   { name: 'Not a Scratch', desc: 'Beat a boss without getting hit', chest: 'silver' },
  expert:     { name: 'Top Billing', desc: 'Beat a boss on Expert', chest: 'gold' },
  allCoins:   { name: 'Penny Pincher', desc: 'Find every coin on the island', chest: 'gold' },
  challenges: { name: 'Daredevil', desc: 'Complete all 3 challenges', chest: 'silver' },
  collector:  { name: 'Full House', desc: 'Collect 8 different stars', chest: 'gold' },
  finale:     { name: 'Curtain Call', desc: 'Defeat Papa Chill, the Ice King', chest: 'gold' }
};

// ---------- save upgrade: everyone starts with Panko; old saves get chests for what they already beat ----------
if (!save.roster) {
  save.roster = ['panda'];
  save.chests = { wood: 0, silver: 0, gold: 0 };
  const cleared = Object.keys(save.cleared || {}).filter(k => save.cleared[k]);
  for (const k of cleared) save.chests[k === 'storm' ? 'gold' : 'silver']++;
}
save.chests = save.chests || { wood: 0, silver: 0, gold: 0 };
save.ach = save.ach || {};
save.stat = save.stat || { parries: 0, supers: 0 };
save.chDone = save.chDone || {};
persist();
// the secret code (save.allIslands) also lends you every star while it is on
const owns = c => !!save.allIslands || save.roster.includes(c);
const ownedOrder = () => CHAR_ORDER.filter(owns);

let pendingRewards = []; // chests earned during the current fight, shown on the results screen
function giveChest(tier, why) {
  save.chests[tier] = (save.chests[tier] || 0) + 1; persist();
  pendingRewards.push({ tier, why });
  if (typeof toast === 'function') toast('+1 ' + CHESTS[tier].name + (why ? ' · ' + why : ''));
}
function unlockAch(id) {
  if (save.ach[id] || !ACH[id]) return;
  save.ach[id] = true; giveChest(ACH[id].chest, ACH[id].name); sfx.card();
}
function statParry() { save.stat.parries++; if (save.stat.parries >= 10) unlockAch('parry10'); persist(); }
function statSuper() { save.stat.supers++; if (save.stat.supers >= 5) unlockAch('super5'); persist(); }
function checkCollector() { if (save.roster.length >= 8) unlockAch('collector'); }

// rewards for winning a boss fight
function bossChestRewards(g, gr) {
  unlockAch('firstWin');
  if (!save.rewarded[g.type + ':chest']) { save.rewarded[g.type + ':chest'] = true; giveChest(g.type === 'storm' || g.type === 'frost' || g.type === 'shvuta' || g.type === 'gimel' ? 'gold' : 'silver', 'First win'); }
  else giveChest('wood', 'Victory');
  if (gr === 'S' && !save.rewarded[g.type + ':S']) { save.rewarded[g.type + ':S'] = true; giveChest('gold', 'S grade!'); }
  if (g.hits === 0) unlockAch('flawless');
  if (g.diff === 2) unlockAch('expert');
  if (g.type === 'frost') unlockAch('finale');
}

// ---------- opening a chest ----------
function rollChest(tier) {
  const odds = CHESTS[tier].odds; let r = Math.random() * Object.values(odds).reduce((a, b) => a + b, 0), rar = 'common';
  for (const k of RARITY_ORDER) if (odds[k]) { if (r < odds[k]) { rar = k; break; } r -= odds[k]; }
  const pool = CHAR_ORDER.filter(c => CHAR_RARITY[c] === rar && !CHARS[c].special); // special stars are won, never found in chests
  const char = pick(pool);
  const isNew = !owns(char);
  let coins = 0;
  if (isNew) save.roster.push(char); else { coins = RARITY[rar].dupe; save.coins += coins; }
  save.chests[tier]--; persist();
  checkCollector();
  return { tier, char, rar, isNew, coins };
}
function openPrize() { S.menu = 'prize'; S.prizeSel = 0; S.opening = null; sfx.ok(); }
const PRIZE_ROWS = ['wood', 'silver', 'gold'];
function updatePrize(dt) {
  const o = S.opening;
  if (o) {
    o.t += dt;
    if (o.t > 0.9 && !o.burst) { o.burst = true; o.res = rollChest(o.tier); sfx.ko(); burst(W / 2, 330, 30, RARITY[o.res.rar].glow, 520, 'star', 16); if (RARITY_ORDER.indexOf(o.res.rar) >= 3) S.flash = 0.4; }
    if (o.t > 1.4 && (I.p.ok || I.p.jump)) { S.opening = null; sfx.sel(); }
    updParts(dt);
    return;
  }
  if (I.p.up || I.p.left) { S.prizeSel = (S.prizeSel + 2) % 3; sfx.sel(); }
  if (I.p.down || I.p.right) { S.prizeSel = (S.prizeSel + 1) % 3; sfx.sel(); }
  if (I.p.ok || I.p.jump) startOpen(PRIZE_ROWS[S.prizeSel]);
  if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function startOpen(tier) {
  if (!(save.chests[tier] > 0)) { sfx.hurt(); return; }
  S.opening = { tier, t: 0 }; sfx.toot();
}
function drawChest(x, y, s, tier, t, shake, open) {
  const C = CHESTS[tier];
  ctx.save(); ctx.translate(x + (shake ? Math.sin(t * 60) * shake : 0), y); ctx.scale(s, s);
  ell(0, 52, 70, 12, 'rgba(0,0,0,.3)', 0);
  rrect(-60, -10, 120, 62, 8, C.col, 5);
  ctx.fillStyle = C.band; ctx.fillRect(-60, 10, 120, 10); ctx.fillRect(-14, -10, 28, 62);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-60, 10, 120, 10); ctx.strokeRect(-14, -10, 28, 62);
  ctx.save(); if (open) { ctx.translate(-60, -10); ctx.rotate(-1.1); ctx.translate(60, 10); }
  shape(() => { ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-60, -50, 0, -50); ctx.quadraticCurveTo(60, -50, 60, -10); ctx.closePath(); }, C.col, 5);
  ctx.fillStyle = C.band; ctx.fillRect(-14, -48, 28, 38); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-14, -48, 28, 38);
  ctx.restore();
  rrect(-8, -16, 16, 18, 3, '#f1c94a', 3);
  ctx.restore();
}
function drawCharCard(c, x, y, w, h, t, owned) {
  const r = rarityOf(c);
  rrect(x, y, w, h, 10, owned ? CHARS[c].card : '#3a3028', 4);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  if (owned) drawDancer(c, x + w / 2, y + h - 18, h / 170, t, 1);
  else { ctx.globalAlpha = 0.9; ctx.filter = 'brightness(0)'; drawDancer(c, x + w / 2, y + h - 18, h / 170, 0, 1); ctx.filter = 'none'; ctx.globalAlpha = 1; outlinedText('?', x + w / 2, y + h / 2, h * 0.4, '#7a6a50', 'center', FONT_D, 4); }
  ctx.restore();
  ctx.strokeStyle = r.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 9); ctx.stroke();
}
function drawPrize(t) {
  ctx.fillStyle = 'rgba(10,5,0,.7)'; ctx.fillRect(0, 0, W, H);
  const o = S.opening;
  if (o) {
    const k = o.t;
    ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(t * 0.4); ctx.fillStyle = o.res ? RARITY[o.res.rar].glow : '#ffe066'; ctx.globalAlpha = 0.18;
    for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 700, i / 16 * TAU, (i + 0.5) / 16 * TAU); ctx.fill(); }
    ctx.restore();
    if (!o.res) drawChest(W / 2, 380, 1.6, o.tier, t, 3 + k * 8, false);
    else {
      drawChest(W / 2, 520, 1.1, o.tier, t, 0, true);
      const r = o.res, R = RARITY[r.rar], pop = Math.min(1, (k - 0.9) * 4);
      ctx.save(); ctx.translate(W / 2, 300); ctx.scale(pop, pop);
      drawCharCard(r.char, -110, -150, 220, 260, t, true);
      ctx.restore();
      outlinedText(R.name.toUpperCase(), W / 2, 92, 34, R.glow, 'center', FONT_D, 6);
      outlinedText(CHARS[r.char].name + ' the ' + CHARS[r.char].kind, W / 2, 140, 40, '#fff', 'center', FONT_D, 7);
      outlinedText(r.isNew ? 'NEW STAR UNLOCKED!' : `Already in your troupe · +${r.coins} coins`, W / 2, 610, 26, r.isNew ? '#ffe066' : PAPER, 'center', FONT_B, 5);
      if (k > 1.4 && Math.floor(t * 2) % 2) outlinedText(btn('ok') + ' to continue', W / 2, 650, 18, PAPER, 'center', FONT_B, 4);
      hit(0, 0, W, H, () => { if (o.t > 1.4) S.opening = null; });
    }
    drawParts();
    return;
  }
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(60, 30, W - 120, 640, 16, PAPER, 6);
  hit(60, 30, W - 120, 640, () => {});
  outlinedText('THE PRIZE BOOTH', W / 2, 76, 44, '#c8323a', 'center', FONT_D, 0.01);
  // chests to open
  PRIZE_ROWS.forEach((tier, i) => {
    const x = 120 + i * 190, y = 120, n = save.chests[tier] || 0, sel = S.prizeSel === i;
    const hov = hit(x, y, 170, 200, () => { S.prizeSel = i; startOpen(tier); }, true);
    rrect(x, y, 170, 200, 12, sel || hov ? '#ffe066' : '#efdcb4', 4);
    drawChest(x + 85, y + 90, 0.75, tier, t, n && sel ? 1.5 : 0, false);
    outlinedText(CHESTS[tier].name, x + 85, y + 158, 19, INK, 'center', FONT_D, 0.01);
    outlinedText('× ' + n, x + 85, y + 182, 24, n ? '#c8323a' : '#9a8a70', 'center', FONT_D, 0.01);
  });
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Win fights, finish challenges and unlock achievements to earn chests.', 405, 342);
  // collection grid
  outlinedText(`YOUR TROUPE  ${ownedOrder().length} / ${CHAR_ORDER.length}`, 405, 376, 24, '#c8323a', 'center', FONT_D, 0.01);
  CHAR_ORDER.forEach((c, i) => {
    const x = 92 + (i % 9) * 70, y = 392 + Math.floor(i / 9) * 84;
    drawCharCard(c, x, y, 64, 78, t + i, owns(c));
  });
  // achievements
  outlinedText('ACHIEVEMENTS', 960, 120, 26, '#c8323a', 'center', FONT_D, 0.01);
  Object.entries(ACH).forEach(([id, a], i) => {
    const done = save.ach[id], y = 146 + i * 54;
    rrect(760, y, 400, 48, 8, done ? '#cfe8b8' : '#efdcb4', 3);
    ctx.font = `17px ${FONT_D}`; ctx.fillStyle = done ? '#2f6e3a' : INK; ctx.textAlign = 'left'; ctx.fillText((done ? '✔ ' : '') + a.name, 774, y + 16);
    ctx.font = `13px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.fillText(a.desc, 774, y + 36, 260);
    drawChest(1128, y + 26, 0.22, a.chest, t, 0, done);
  });
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(`Arrows pick a chest · ${btn('ok')} open · ${btn('back')} leave · Duplicates turn into coins`, W / 2, 656);
}
function drawPrizeBooth(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 90, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 80, y - 100, 160, 100, 8, '#9c7bb5', 5);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f1c94a' : '#fbf7ee'; ctx.beginPath(); ctx.moveTo(x - 90 + i * 36, y - 100); ctx.lineTo(x - 54 + i * 36, y - 100); ctx.lineTo(x - 72 + i * 36, y - 76); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  drawChest(x, y - 36, 0.42, 'gold', t, Math.sin(t * 3) > 0.7 ? 1 : 0, false);
  const total = (save.chests.wood || 0) + (save.chests.silver || 0) + (save.chests.gold || 0);
  if (total) { ell(x + 70, y - 110, 16, 16, '#c8323a', 3); outlinedText(String(total), x + 70, y - 109, 18, '#fff', 'center', FONT_D, 3); }
  signBoard(x, y - 124, 'PRIZES', 110);
}

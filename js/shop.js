// ===== Critter Cabaret — boss order, coins, two shops, charms, loadout =====
'use strict';
const ACT_ORDER = ['gramophone', 'clock', 'kettle', 'cake', 'magic', 'train', 'flower', 'drum', 'storm'];
const MAIN_ACTS = ACT_ORDER.slice(0, -1);
// save fields added in this update (older saves are upgraded in place)
save.owned = save.owned || [];
save.upgrades = save.upgrades || [];
// weapons were replaced by each star's own attacks: give back any coins spent on them
if (!save.weaponRefund) { const old = { firefly: 4, candle: 4, wildfire: 5, sparkler: 4 }; for (const w of save.owned) save.coins = (save.coins || 0) + (old[w] || 0); save.owned = []; save.weaponRefund = true; }
save.charms = save.charms || [];
save.charm = save.charm === undefined ? null : save.charm;
save.coins = save.coins || 0;
save.coinsGot = save.coinsGot || {};
save.cleared = save.cleared || {};
save.rewarded = save.rewarded || {};
for (const k in save.beaten) if (save.beaten[k]) save.cleared[k] = true;

// a boss opens once the act before it is cleared; the finale needs all five on Regular or Expert
// the island structure: every act on an open island can be played in any order;
// clearing all of them opens the bridge to the next island
const ISLAND_ACTS = [
  { name: 'Curtain Call Isle', acts: ['gramophone', 'clock', 'kettle'] },
  { name: 'Sugarplum Isle', acts: ['cake', 'magic', 'train'] },
  { name: 'Bloom Isle', acts: ['flower', 'drum'] },
  { name: 'Storm Peak', acts: ['storm'] }
];
const islandOfBoss = type => Math.max(0, ISLAND_ACTS.findIndex(i => i.acts.includes(type)));
function islandOpen(i) { return i <= 0 || (islandOpen(i - 1) && ISLAND_ACTS[i - 1].acts.every(k => save.cleared[k])); }
function isUnlocked(type) { return islandOpen(islandOfBoss(type)); }
function lockReason(type) { const i = islandOfBoss(type), prev = ISLAND_ACTS[Math.max(0, i - 1)]; const left = prev.acts.filter(k => !save.cleared[k]).length; return 'Clear every act on ' + prev.name + ' first (' + left + ' left)'; }
const NAMES = { gramophone: 'Gaspard Gramophone', clock: 'Tobias Ticktock', kettle: 'Captain Kettlebelly', cake: 'Marzipan Marge', magic: 'The Great Sockini', train: 'The Puffington Express', flower: 'Dame Dandelion', drum: 'Bruno Boom', storm: 'Baron Von Drizzle' };
const bossName = k => NAMES[k];
function nextAct() { return ACT_ORDER.find(k => isUnlocked(k) && !save.cleared[k]); }

// coin rewards after a win
function fightReward(g, gr) {
  let coins = 0;
  if (!save.rewarded[g.type]) { coins += 3; save.rewarded[g.type] = true; }
  if (['A-', 'A', 'A+', 'S'].includes(gr) && !save.rewarded[g.type + ':A']) { coins += 1; save.rewarded[g.type + ':A'] = true; }
  save.coins += coins;
  return coins;
}

// ---------- shop stock ----------
const CHARMS = {
  heart: { name: 'Spare Heart', desc: '+1 HP. Your attacks do 10% less damage.', price: 3 },
  smoke: { name: 'Smoke Bomb', desc: 'Dashing makes you untouchable.', price: 3 },
  coffee: { name: 'Hot Cocoa', desc: 'The super meter slowly fills by itself.', price: 4 }
};
const UPGRADES = {
  power: { name: 'Star Power', desc: 'Every star hits 15% harder.', price: 4 },
  tempo: { name: 'Quick Tempo', desc: 'Every star attacks 15% faster.', price: 4 },
  luck: { name: 'Lucky Spark', desc: 'Hitting the boss fills the super meter 25% faster.', price: 5 },
  encore: { name: 'Long Encore', desc: 'Supers last 40% longer.', price: 4 }
};
const SHOPS = {
  fuse: { title: "Madame Fuse's Fireworks", keeper: 'Madame Fuse', hello: 'Ooh, a customer! My upgrades make ANY star sparkle.', items: [['u', 'power', 4], ['u', 'tempo', 4], ['u', 'luck', 5], ['u', 'encore', 4]] },
  wagon: { title: 'The Trinket Wagon', keeper: 'Rusty the Wagon', hello: 'Charms, trinkets, lucky odds and ends!', items: [['c', 'heart', 3], ['c', 'smoke', 3], ['c', 'coffee', 4]] }
};
function shopOwned(kind, id) { return kind === 'u' ? save.upgrades.includes(id) : save.charms.includes(id); }
function shopInfo(kind, id) { return kind === 'u' ? UPGRADES[id] : CHARMS[id]; }
function openShop(id) { S.menu = 'shop'; S.shopId = id; S.shopSel = 0; S.shopMsg = SHOPS[id].hello; sfx.ok(); }
function buy(i) {
  const sh = SHOPS[S.shopId], [kind, id, price] = sh.items[i];
  if (shopOwned(kind, id)) { S.shopMsg = 'You already own that one, dear.'; sfx.sel(); return; }
  if (save.coins < price) { S.shopMsg = `That costs ${price} coins. You have ${save.coins}. Find more on the island or win fights!`; sfx.hurt(); return; }
  save.coins -= price;
  if (kind === 'u') save.upgrades.push(id); else { save.charms.push(id); if (!save.charm) save.charm = id; }
  persist(); sfx.card(); sfx.ok();
  S.shopMsg = kind === 'u' ? `Sold! ${shopInfo(kind, id).name} now works for every star.` : `Sold! ${shopInfo(kind, id).name} is yours. Equip it in the Green Room.`;
}
function updateShop() {
  const n = SHOPS[S.shopId].items.length;
  if (I.p.left || I.p.up) { S.shopSel = (S.shopSel + n - 1) % n; sfx.sel(); }
  if (I.p.right || I.p.down) { S.shopSel = (S.shopSel + 1) % n; sfx.sel(); }
  if (I.p.ok || I.p.jump) buy(S.shopSel);
  if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function drawCoin(x, y, r, t) {
  const sx = Math.abs(Math.cos(t * 3));
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, sx), 1);
  ell(0, 0, r, r, '#f1c94a', 3.5); ell(0, 0, r * 0.65, r * 0.65, null, 2);
  ctx.font = `${r}px ${FONT_D}`; ctx.fillStyle = '#a8762a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('W', 0, 1);
  ctx.restore();
}
function drawShop(t) {
  const sh = SHOPS[S.shopId];
  ctx.fillStyle = 'rgba(10,5,0,.65)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(90, 60, W - 180, 600, 16, PAPER, 6);
  hit(90, 60, W - 180, 600, () => {});
  outlinedText(sh.title.toUpperCase(), W / 2, 110, 44, '#c8323a', 'center', FONT_D, 0.01, W - 300);
  drawCoin(W - 220, 112, 18, t); outlinedText('× ' + save.coins, W - 190, 112, 28, INK, 'left', FONT_D, 0.01);
  // the shopkeeper
  if (S.shopId === 'fuse') drawFuse(200, 300, t); else drawWagonKeeper(200, 300, t);
  rrect(110, 330, 190, 110, 10, '#fffaf0', 3);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  wrapText(S.shopMsg, 122, 342, 170, 19);
  ctx.textBaseline = 'middle';
  sh.items.forEach(([kind, id, price], i) => {
    const info = shopInfo(kind, id), owned = shopOwned(kind, id), sel = S.shopSel === i;
    const x = 330, y = 160 + i * 112, w = W - 460, h = 98;
    const hov = hit(x, y, w, h, () => { S.shopSel = i; buy(i); }, true);
    rrect(x, y, w, h, 10, sel || hov ? '#ffe066' : '#efdcb4', 4);
    outlinedText(info.name, x + 24, y + 30, 30, owned ? '#7a6a50' : INK, 'left', FONT_D, 0.01);
    ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText(info.desc, x + 24, y + 68, w - 200);
    ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#7a6a50'; ctx.fillText(kind === 'u' ? 'UPGRADE' : 'CHARM', x + w - 170, y + 26);
    if (owned) outlinedText('OWNED', x + w - 90, y + 58, 26, '#2f6e6b', 'center', FONT_D, 0.01);
    else { drawCoin(x + w - 120, y + 58, 14, t + i); outlinedText(String(price), x + w - 96, y + 58, 28, save.coins >= price ? INK : '#c8323a', 'left', FONT_D, 0.01); }
  });
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('Arrows choose · Z/Enter buy · Esc leave', W / 2, 640);
}
function wrapText(str, x, y, maxW, lh) {
  const words = str.split(' '); let line = '';
  for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = test; }
  if (line) ctx.fillText(line, x, y);
}
// Madame Fuse: a firecracker shopkeeper with a sparkling fuse for hair
function drawFuse(x, y, t) {
  ell(x, y + 4, 40, 9, 'rgba(0,0,0,.25)', 0);
  rrect(x - 30, y - 110, 60, 110, 14, '#c8323a', 5);
  ctx.fillStyle = '#f1c94a'; ctx.fillRect(x - 30, y - 80, 60, 12); ctx.fillRect(x - 30, y - 36, 60, 12);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - 30, y - 80, 60, 12); ctx.strokeRect(x - 30, y - 36, 60, 12);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 110); ctx.quadraticCurveTo(x + 14, y - 130, x + 4, y - 145); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(x + 4 + rnd(-6, 6), y - 148 + rnd(-6, 6)); ctx.rotate(t * 20 + i); star4(0, 0, 7, '#ffe066'); ctx.restore(); }
  pieEye(x - 11, y - 60, 7, 10, 0.4, 0, { lw: 3 }); pieEye(x + 11, y - 60, 7, 10, 0.4, 0, { lw: 3 });
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; for (const ex of [-11, 11]) { ctx.beginPath(); ctx.moveTo(ex + x - 4, y - 72); ctx.lineTo(ex + x - 6, y - 78); ctx.moveTo(ex + x + 3, y - 72); ctx.lineTo(ex + x + 4, y - 78); ctx.stroke(); }
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y - 46, 10, 0.2, Math.PI - 0.2); ctx.stroke();
  const wave = Math.sin(t * 4) * 0.4;
  hose(x + 28, y - 70, x + 50, y - 90, x + 52, y - 110 + wave * 20, 8); glove(x + 52, y - 112 + wave * 20, 10);
  hose(x - 28, y - 70, x - 44, y - 56, x - 46, y - 40, 8); glove(x - 46, y - 38, 10);
}
// Rusty: a talking toy wagon full of trinkets
function drawWagonKeeper(x, y, t) {
  ell(x, y + 4, 60, 10, 'rgba(0,0,0,.25)', 0);
  rrect(x - 60, y - 70, 120, 56, 8, '#c4622d', 5);
  for (const wx of [-36, 36]) { ctx.save(); ctx.translate(x + wx, y - 12); ctx.rotate(t * 2); ell(0, 0, 16, 16, '#3a2614', 4); ctx.strokeStyle = '#d9ad45'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke(); } ctx.restore(); }
  for (const [ix, c] of [[-30, '#9c7bb5'], [0, '#7aa36b'], [30, '#f1c94a']]) ell(x + ix, y - 78 - Math.abs(Math.sin(t * 3 + ix)) * 4, 13, 13, c, 3);
  pieEye(x - 16, y - 44, 7, 10, 0.4, 0, { lw: 3 }); pieEye(x + 16, y - 44, 7, 10, 0.4, 0, { lw: 3 });
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y - 30, 9, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 60, y - 40); ctx.quadraticCurveTo(x - 90, y - 50, x - 96, y - 80); ctx.stroke();
}

// ---------- loadout (the Green Room) ----------
function updateLoadout() {
  const step = I.p.right || I.p.down ? 1 : I.p.left || I.p.up ? -1 : 0;
  if (step) cycleCharm(step);
  if (I.p.ok || I.p.jump || I.p.pause || I.p.dash) { S.menu = null; persist(); sfx.ok(); }
}
function cycleCharm(step) {
  const opts = [null, ...save.charms];
  let i = opts.indexOf(save.charm); i = (i + step + opts.length) % opts.length; save.charm = opts[i];
  persist(); sfx.sel();
}
function drawLoadout(t) {
  ctx.fillStyle = 'rgba(10,5,0,.6)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(W / 2 - 380, 110, 760, 500, 14, PAPER, 6);
  hit(W / 2 - 380, 110, 760, 500, () => {});
  outlinedText('THE GREEN ROOM', W / 2, 156, 44, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('Every star brings their own attacks. Here you pick a charm for the whole troupe.', W / 2, 196);
  const info = save.charm ? CHARMS[save.charm] : { name: 'No charm', desc: save.charms.length ? 'Pick a charm you bought.' : 'Buy charms at the Trinket Wagon.' };
  rrect(W / 2 - 340, 220, 680, 106, 10, '#ffe066', 4);
  hit(W / 2 - 340, 220, 680, 106, () => cycleCharm(1));
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText('CHARM', W / 2 - 316, 244);
  outlinedText('◀  ' + info.name + '  ▶', W / 2, 274, 32, INK, 'center', FONT_D, 0.01);
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(info.desc, W / 2, 308);
  outlinedText('UPGRADES', W / 2, 366, 28, '#c8323a', 'center', FONT_D, 0.01);
  Object.entries(UPGRADES).forEach(([id, u], i) => {
    const own = save.upgrades.includes(id), x = W / 2 - 330 + (i % 2) * 340, y = 392 + Math.floor(i / 2) * 76;
    rrect(x, y, 320, 64, 8, own ? '#cfe8b8' : '#efdcb4', 3);
    outlinedText((own ? '✔ ' : '') + u.name, x + 16, y + 22, 22, own ? '#2f6e6b' : '#7a6a50', 'left', FONT_D, 0.01);
    ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'left'; ctx.fillText(own ? u.desc : 'Sold at Madame Fuse\'s Fireworks', x + 16, y + 48, 290);
  });
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('Arrows change the charm · Enter to close', W / 2, 590);
}

// ---------- the ending ----------
function drawEnding(t) {
  sunburst(t, '#e6b34a', '#d7963a');
  outlinedText('THE END', W / 2, 140, 110, '#c8323a');
  ctx.font = `24px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  ['Baron Von Drizzle has rained himself out.', 'The sun is shining on Curtain Call Isle and the show goes on!', 'Thanks for coming to the Critter Cabaret!'].forEach((l, i) => { ctx.fillStyle = PAPER; ctx.fillText(l, W / 2, 250 + i * 40); });
  CHAR_ORDER.forEach((c, i) => drawDancer(c, W / 2 - 330 + i * 220, 600, 1.5, t + i * 0.4, i % 2 ? -1 : 1));
  if (Math.random() < 0.3) burst(rnd(100, W - 100), rnd(80, 400), 6, pick(['#ffe066', '#c8323a', '#7ec8ff', '#fff']), 260, 'star', 12);
  updParts(1 / 60); drawParts();
  if (Math.floor(t * 2) % 2) outlinedText('Press Enter to return to the island', W / 2, 670, 22, '#ffe066', 'center', FONT_B, 4);
  hit(0, 0, W, H, () => goMap());
}

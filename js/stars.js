// ===== Critter Cabaret — switch to any star you own, any time (map, pause menu, online) =====
'use strict';
function openStarPicker(where) {
  const own = ownedOrder();
  S.picker = { where, sel: Math.max(0, own.indexOf(currentStar())) };
  sfx.ok();
}
function currentStar() { return S.mode === 'netguest' ? (S.onlineChar || 'panda') : (S.chars && S.chars[0]) || 'panda'; }
function chooseStar(c) {
  const where = S.picker && S.picker.where;
  S.picker = null; sfx.card();
  if (where === 'guest') { S.onlineChar = c; try { NET.conn && NET.conn.send({ t: 'char', char: c, level: levelOf(c) }); } catch (e) {} toast('You are now ' + CHARS[c].name); return; }
  S.chars = S.chars || ['panda']; S.chars[0] = c; save.lastStar = c; persist();
  if (typeof NET !== 'undefined' && NET.role === 'host') { S.onlineChar = c; }
  if (where === 'pause' && game && game.players[0]) {
    const p = game.players[0], maxHp = STATS[c].hp + (hasCharm('heart') ? 1 : 0);
    p.char = c; p.hp = Math.min(Math.max(1, p.hp), maxHp); p.shootCd = 0.2;
    puff(p.x, p.y - 60, 10, '#fbf7ee', 22); burst(p.x, p.y - 60, 12, rarityOf(c).glow, 320);
  }
  toast('Now starring: ' + CHARS[c].name);
}
function updateStarPicker() {
  const own = ownedOrder(), pk = S.picker, cols = 5;
  if (I.p.left) { pk.sel = (pk.sel + own.length - 1) % own.length; sfx.sel(); }
  if (I.p.right) { pk.sel = (pk.sel + 1) % own.length; sfx.sel(); }
  if (I.p.up) { pk.sel = Math.max(0, pk.sel - cols); sfx.sel(); }
  if (I.p.down) { pk.sel = Math.min(own.length - 1, pk.sel + cols); sfx.sel(); }
  if (I.p.ok || I.p.jump) chooseStar(own[pk.sel]);
  else if (I.p.pause || I.p.dash || I.p.swap) { S.picker = null; sfx.sel(); }
}
function drawStarPicker(t) {
  const own = ownedOrder(), pk = S.picker, c = own[pk.sel], st = STATS[c], info = CHARS[c], R = rarityOf(c);
  ctx.fillStyle = 'rgba(10,5,0,.72)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.picker = null; });
  rrect(70, 40, W - 140, 630, 16, PAPER, 6);
  hit(70, 40, W - 140, 630, () => {});
  outlinedText('CHANGE YOUR STAR', W / 2, 84, 40, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`You own ${own.length} of ${CHAR_ORDER.length} stars · get more from chests at the Prize Booth`, W / 2, 116);
  // grid of owned stars
  own.forEach((ch, i) => {
    const x = 110 + (i % 5) * 132, y = 140 + Math.floor(i / 5) * 160, sel = i === pk.sel, cur = ch === currentStar();
    if (sel) { rrect(x - 6, y - 6, 132, 152, 14, '#ffe066', 0); }
    drawCharCard(ch, x, y, 120, 116, t + i, true);
    hit(x, y, 120, 140, () => { if (pk.sel === i) chooseStar(ch); else { pk.sel = i; sfx.sel(); } });
    ctx.font = `15px ${FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(CHARS[ch].name + (cur ? ' ★' : ''), x + 60, y + 130);
  });
  // details of the highlighted star
  const dx = 790, dw = 380;
  rrect(dx, 136, dw, 500, 12, info.card, 4);
  ctx.save(); ctx.beginPath(); ctx.roundRect(dx, 136, dw, 220, 12); ctx.clip(); drawDancer(c, dx + dw / 2, 344, 1.6, t, 1); ctx.restore();
  drawLevelBadge(c, dx + 16, 146, 220);
  ctx.font = `12px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'left'; ctx.fillText(levelOf(c) >= MAX_LEVEL ? 'MAX LEVEL' : (save.xp[c] || 0) + ' / ' + LEVEL_XP[levelOf(c)] + ' XP  ·  +' + Math.round((levelMult(levelOf(c)) - 1) * 100) + '% power', dx + 18, 180);
  ctx.strokeStyle = R.col; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(dx + 3, 139, dw - 6, 494, 10); ctx.stroke();
  rrect(dx + 14, 364, dw - 28, 260, 10, PAPER, 3);
  outlinedText(info.name.toUpperCase(), dx + dw / 2, 388, 30, INK, 'center', FONT_D, 0.01);
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = R.col; ctx.textAlign = 'center'; ctx.fillText(R.name.toUpperCase() + ' · the ' + info.kind, dx + dw / 2, 412);
  const col = info.hud, lx = dx + 30, w = dw - 60;
  statRow('HEALTH  ' + st.hp + ' HP', st.hp, lx, 436, w, col);
  statRow('SPEED', statDots(st.speed), lx, 456, w, col);
  statRow('POWER', statDots(st.power), lx, 476, w, col);
  statRow('JUMP', statDots(st.jump), lx, 496, w, col);
  ctx.font = `13px ${FONT_B}`; ctx.textAlign = 'center';
  ctx.fillStyle = '#2f6e3a'; ctx.fillText('+ ' + st.pros, dx + dw / 2, 522, w);
  ctx.fillStyle = '#a3161f'; ctx.fillText('− ' + st.cons, dx + dw / 2, 540, w);
  const kit = KITS[c];
  ctx.fillStyle = INK; ctx.fillText('Attacks: ' + kit.attack + ' / ' + kit.alt.name, dx + dw / 2, 566, w);
  ctx.fillText('EX: ' + kit.ex + '  ·  Super: ' + kit.sup, dx + dw / 2, 586, w);
  ctx.fillStyle = levelOf(c) >= MAX_LEVEL ? '#2f6e3a' : '#7a6a50'; ctx.fillText(talentLine(c), dx + dw / 2, 604, w);
  ctx.fillStyle = '#5a3a1a'; ctx.fillText(btn('ok') + ' choose · ' + btn('back') + ' close', dx + dw / 2, 622, w);
}

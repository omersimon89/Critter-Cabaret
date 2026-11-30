// ===== Critter Cabaret — star levels: every fight gives XP to the star you used =====
'use strict';
const LEVEL_XP = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const MAX_LEVEL = LEVEL_XP.length;
save.xp = save.xp || {};
function levelOf(c) { const xp = save.xp[c] || 0; let l = 1; for (let i = 1; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) l = i + 1; return l; }
// each level adds 3% damage; levels 5 and 10 add a heart
const levelMult = l => 1 + ((l || 1) - 1) * 0.03;
const levelHp = l => ((l || 1) >= 5 ? 1 : 0) + ((l || 1) >= 10 ? 1 : 0);
const powerOf = p => statOf(p).power * levelMult(p && p.level);
function xpProgress(c) { const l = levelOf(c); if (l >= MAX_LEVEL) return 1; const a = LEVEL_XP[l - 1], b = LEVEL_XP[l]; return clamp(((save.xp[c] || 0) - a) / (b - a), 0, 1); }
function giveXp(c, amt) {
  const before = levelOf(c);
  save.xp[c] = (save.xp[c] || 0) + amt; persist();
  const after = levelOf(c);
  if (after > before) { toast(CHARS[c].name + ' reached level ' + after + '!'); sfx.card(); }
  return { char: c, amt, before, after, up: after > before };
}
// how much XP a finished fight is worth
function fightXp(g, won) {
  if (!won) return 15;
  const spec = BOSSES[g.type] || {};
  if (g.daily) return 120;
  if (spec.stage) return 60;
  if (spec.challenge) return g.type === 'tut' ? 40 : 30;
  return 50 + g.diff * 25;
}
function drawLevelBadge(c, x, y, w, lv) {
  lv = lv || levelOf(c);
  rrect(x, y, 46, 22, 6, '#2a1608', 2.5);
  ctx.font = `14px ${FONT_D}`; ctx.fillStyle = '#ffe066'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Lv ' + lv, x + 23, y + 12);
  rrect(x + 52, y + 6, w - 52, 10, 5, 'rgba(27,18,9,.2)', 1.5);
  const k = lv === levelOf(c) ? xpProgress(c) : 1;
  if (k > 0) rrect(x + 52, y + 6, (w - 52) * k, 10, 5, lv >= MAX_LEVEL ? '#f1c94a' : '#7fbf5a', 0);
}
function drawXpResult(R, x, y, t) {
  if (!R.xp) return;
  const X = R.xp;
  outlinedText(`+${X.amt} XP  ·  ${CHARS[X.char].name}`, x, y, 22, '#7fbf5a', 'left', FONT_D, 4);
  if (X.up) outlinedText(`LEVEL UP!  Lv ${X.after}`, x, y + 30, 26, '#ffe066', 'left', FONT_D, 5);
}

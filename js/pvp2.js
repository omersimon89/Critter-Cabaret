// ===== Critter Cabaret — more PvP modes: Stock Battle, Critter Football, King of the Crown =====
'use strict';
const PVP_MODES = [
  { id: 'stock', name: 'Stock Battle', desc: '3 lives each. Last star standing wins.' },
  { id: 'football', name: 'Critter Football', desc: 'Shoot or bump the giant ball into the other goal. First to 3 goals wins!' },
  { id: 'crown', name: 'King of the Crown', desc: 'Grab the crown and keep it. First to hold it for 30 seconds wins!' }
];
const pvpModeOf = () => PVP_MODES.find(m => m.id === S.pvpMode) || PVP_MODES[0];
const teamOf = p => p.idx === 1 ? 1 : 0; // football: P1 (+P3) defend the left goal, P2 the right
const GOAL_H = 200, GOAL_W = 70;

// ---------- set-up ----------
const _setupArena = setupArena;
setupArena = function (g) {
  _setupArena(g);
  g.pvpMode = pvpModeOf().id;
  if (g.pvpMode === 'football') {
    g.plats = [{ x: W / 2, baseY: 330, y: 330, prevY: 330, w: 240, ph: 0, dx: 0, amp: 0 }];
    g.scores = [0, 0]; g.goalT = 0;
    resetBall(g);
    g.players.forEach(p => { p.stocks = 99; });
  } else if (g.pvpMode === 'crown') {
    g.crown = { x: W / 2, y: 200, vy: 0, holder: -1 };
    g.players.forEach(p => { p.score = 0; p.stocks = 99; });
  }
};
function resetBall(g) {
  g.ball = { x: W / 2, y: 160, vx: rnd(-60, 60), vy: 0, r: 44, spin: 0 };
  const xs = [260, W - 260, 400];
  g.players.forEach((p, i) => { p.x = xs[i]; p.y = FLOOR; p.vx = 0; p.vy = 0; p.facing = teamOf(p) ? -1 : 1; });
}
// in football nobody gets hurt; in Crown mode you just respawn
const _pvpHit = pvpHit;
pvpHit = function (q, dmg, owner) {
  const g = game;
  if (g.pvpMode === 'football') return;
  if (g.pvpMode === 'crown') {
    if (!q || q.dead || q.respawnT > 0 || q.inv > 0 || q.superT > 0) return;
    q.pvpHp -= dmg; q.hurtFace = 0.3;
    if (owner) addMeter(dmg / 60, owner);
    if (q.pvpHp <= 0) {
      if (g.crown.holder === q.idx) { g.crown.holder = -1; g.crown.x = q.x; g.crown.y = q.y - 80; g.crown.vy = -400; part({ type: 'text', text: 'CROWN DROPPED!', x: q.x, y: q.y - 150, size: 24, color: '#ffe066', life: 1.2 }); }
      q.dead = true; q.deadT = 0; q.respawnT = 1.4; burst(q.x, q.y - 60, 12, CHARS[q.char].shot[1], 380); sfx.boom();
    }
    return;
  }
  _pvpHit(q, dmg, owner);
};

// ---------- every frame ----------
function pvpModeUpdate(dt) {
  const g = game; if (!g || !g.pvp) return;
  if (g.pvpMode === 'football') {
    const b = g.ball;
    if (g.goalT > 0) { g.goalT -= dt; if (g.goalT <= 0) resetBall(g); return; }
    if (g.state !== 'fight') return;
    b.vy += 1300 * dt; b.vx *= Math.pow(0.6, dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt * 0.03;
    if (b.y > FLOOR - b.r) { b.y = FLOOR - b.r; b.vy = -Math.abs(b.vy) * 0.72; if (Math.abs(b.vy) < 60) b.vy = 0; }
    if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.6; }
    for (const pl of g.plats) if (b.x > pl.x - pl.w / 2 && b.x < pl.x + pl.w / 2 && b.y + b.r > pl.y && b.y < pl.y && b.vy > 0) { b.y = pl.y - b.r; b.vy = -Math.abs(b.vy) * 0.7; }
    // goals (the ball has to roll in low; above the crossbar it bounces back)
    for (const side of [0, 1]) {
      const inX = side === 0 ? b.x < GOAL_W : b.x > W - GOAL_W;
      if (inX && b.y > FLOOR - GOAL_H) { const team = side === 0 ? 1 : 0; g.scores[team]++; g.goalT = 1.6; sfx.ko(); g.shake = 16; part({ type: 'text', text: 'GOAL!', x: W / 2, y: 220, size: 80, color: '#ffe066', life: 1.5 }); burst(b.x, b.y, 24, '#ffe066', 500, 'star', 14); if (g.scores[team] >= 3) { g.winner = g.players.find(p => teamOf(p) === team).idx; knockout(); } return; }
      if (inX) { b.x = side === 0 ? GOAL_W + b.r : W - GOAL_W - b.r; b.vx = -b.vx * 0.8; }
    }
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
    // bump it with your body
    for (const p of g.players) {
      if (p.dead) continue;
      const cx = p.x, cy = p.y - 45, dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d < b.r + 34 && d > 0) { const nx = dx / d, ny = dy / d; b.x = cx + nx * (b.r + 34); b.y = cy + ny * (b.r + 34); const push = 420 + Math.abs(p.vx) * 0.8 + (p.dashT > 0 ? 500 : 0); b.vx = nx * push + p.vx * 0.4; b.vy = Math.min(b.vy, ny * push - 260); sfx.thud(); }
    }
    // or shoot it
    for (const bl of g.bullets) { if (bl.dead) continue; if ((bl.x - b.x) ** 2 + (bl.y - b.y) ** 2 < (b.r + bl.r) ** 2) { b.vx += bl.vx * 0.05 * Math.min(3, bl.dmg / 3 + 0.5); b.vy += bl.vy * 0.05 - 60; bl.dead = true; } }
    // time limit: after 3 minutes the leader wins (a tie keeps going until the next goal)
    if (g.time > 180 && g.scores[0] !== g.scores[1]) { const team = g.scores[0] > g.scores[1] ? 0 : 1; g.winner = g.players.find(p => teamOf(p) === team).idx; knockout(); }
  } else if (g.pvpMode === 'crown') {
    const c = g.crown;
    if (g.state !== 'fight') return;
    if (c.holder < 0) {
      c.vy += 1400 * dt; c.y += c.vy * dt; if (c.y > FLOOR - 24) { c.y = FLOOR - 24; c.vy = 0; }
      for (const pl of g.plats) if (c.x > pl.x - pl.w / 2 && c.x < pl.x + pl.w / 2 && c.y + 24 > pl.y && c.y < pl.y && c.vy >= 0) { c.y = pl.y - 24; c.vy = 0; }
      for (const p of g.players) if (!p.dead && p.respawnT <= 0 && Math.hypot(p.x - c.x, p.y - 50 - c.y) < 56) { c.holder = p.idx; sfx.card(); toast(CHARS[p.char].name + ' has the crown!'); break; }
    } else {
      const h = g.players.find(p => p.idx === c.holder);
      if (!h || h.dead) { c.holder = -1; return; }
      h.score += dt; c.x = h.x; c.y = h.y - 150;
      if (h.score >= 30) { g.winner = h.idx; knockout(); }
    }
  }
}
function pvpModeDraw(t) {
  const g = game; if (!g || !g.pvp) return;
  if (g.pvpMode === 'football') {
    for (const side of [0, 1]) {
      const x0 = side === 0 ? 0 : W - GOAL_W;
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 2;
      for (let y = FLOOR - GOAL_H; y < FLOOR; y += 18) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + GOAL_W, y); ctx.stroke(); }
      for (let x = x0; x <= x0 + GOAL_W; x += 18) { ctx.beginPath(); ctx.moveTo(x, FLOOR - GOAL_H); ctx.lineTo(x, FLOOR); ctx.stroke(); }
      ctx.restore();
      const post = side === 0 ? GOAL_W : W - GOAL_W;
      rrect(post - 6, FLOOR - GOAL_H - 6, 12, GOAL_H + 6, 4, '#fbf7ee', 4);
      rrect(side === 0 ? 0 : W - GOAL_W, FLOOR - GOAL_H - 8, GOAL_W, 12, 4, '#fbf7ee', 4);
    }
    const b = g.ball;
    if (b) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.spin); ell(0, 0, b.r, b.r, '#fbf7ee', 5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.save(); ctx.translate(Math.cos(a) * b.r * 0.55, Math.sin(a) * b.r * 0.55); ell(0, 0, b.r * 0.22, b.r * 0.22, INK, 0); ctx.restore(); } ell(0, 0, b.r * 0.26, b.r * 0.26, '#c8323a', 2); ctx.restore(); }
  } else if (g.pvpMode === 'crown' && g.crown) {
    const c = g.crown, bob = c.holder >= 0 ? Math.sin(t * 5) * 4 : 0;
    ctx.save(); ctx.translate(c.x, c.y + bob);
    if (c.holder < 0) { ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.2; ell(0, 16, 40, 10, '#ffe066', 0); ctx.globalAlpha = 1; }
    shape(() => { ctx.moveTo(-26, 14); ctx.lineTo(-26, -10); ctx.lineTo(-13, 2); ctx.lineTo(0, -18); ctx.lineTo(13, 2); ctx.lineTo(26, -10); ctx.lineTo(26, 14); ctx.closePath(); }, '#f1c94a', 4);
    for (const [x, col] of [[-13, '#c8323a'], [0, '#3e7cc9'], [13, '#7aa36b']]) ell(x, 6, 4, 4, col, 1.5);
    ctx.restore();
  }
}
// scoreboard for the new modes (the stock HUD stays as it was)
const _drawPvpHud = drawPvpHud;
drawPvpHud = function (g, t) {
  if (g.pvpMode !== 'football') _drawPvpHud(g, t);
  if (g.pvpMode === 'football' && g.scores) {
    rrect(W / 2 - 170, 12, 340, 64, 12, PAPER, 4);
    const names = [0, 1].map(team => g.players.filter(p => teamOf(p) === team).map(p => CHARS[p.char].name).join(' + '));
    outlinedText(`${g.scores[0]}  :  ${g.scores[1]}`, W / 2, 42, 34, INK, 'center', FONT_D, 0.01);
    ctx.font = `12px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(names[0] + '  vs  ' + names[1] + '  ·  ' + Math.max(0, Math.ceil(180 - g.time)) + 's', W / 2, 66, 320);
    g.players.forEach((p, i) => { const x = [24, W - 204, W / 2 - 90][i]; rrect(x, H - 50, 180, 36, 10, PAPER, 3); outlinedText('P' + (i + 1) + ' ' + CHARS[p.char].name + (teamOf(p) ? ' ▶' : ' ◀'), x + 90, H - 32, 16, CHARS[p.char].hud, 'center', FONT_D, 0.01, 170); });
  }
  if (g.pvpMode === 'crown') {
    rrect(W / 2 - 200, 12, 400, 64, 12, PAPER, 4);
    outlinedText('KING OF THE CROWN · first to 30s', W / 2, 32, 18, '#c8323a', 'center', FONT_D, 0.01);
    ctx.font = `15px ${FONT_D}`; ctx.textAlign = 'center';
    g.players.forEach((p, i) => { ctx.fillStyle = CHARS[p.char].hud; ctx.fillText(`P${i + 1} ${Math.floor(p.score || 0)}s${g.crown && g.crown.holder === p.idx ? ' ♛' : ''}`, W / 2 - 130 + i * 130, 58); });
  }
};
// hook the modes into the arena "boss"
const _arenaMake = BOSSES.arena.make;
BOSSES.arena.make = rm => {
  const b = _arenaMake(rm), up = b.upd, dr = b.draw;
  b.upd = dt => { up(dt); pvpModeUpdate(dt); };
  b.draw = t => { pvpModeDraw(t); if (!game || game.pvpMode !== 'football') dr(t); };
  return b;
};

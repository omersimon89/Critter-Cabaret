// ===== Critter Cabaret — strong enemies that roam the island. Touch one to fight it! =====
'use strict';
const WANDERERS = [
  { id: 'w_gear', name: 'Rogue Gearsy', kind: 'gear', home: { x: 960, y: 1160 }, hp: 850, desc: 'A runaway toy robot. Hops and shoots.' },
  { id: 'w_cloud', name: 'Stormlet', kind: 'cloud', home: { x: 900, y: 580 }, hp: 1100, desc: 'A grumpy little storm cloud. Rain and lightning!' },
  { id: 'w_bush', name: 'Brambleback', kind: 'bush', home: { x: 2300, y: 1640 }, hp: 1200, desc: 'A walking thorn bush. Watch the ground!' },
  { id: 'w_beetle', name: 'Bully Beetle', kind: 'beetle', home: { x: 2470, y: 340 }, hp: 1150, desc: 'Charges across the arena. Jump over it!' }
];
const WANDER_RESPAWN = 180000; // 3 minutes after you beat one
save.wanderDefeat = save.wanderDefeat || {};
function wanderAway(w) { const d = save.wanderDefeat && save.wanderDefeat[w.id]; return d && Date.now() - d < WANDER_RESPAWN; }
function wanderPos(w, t) { const ph = w.home.x * 0.01; return { x: w.home.x + Math.cos(t * 0.35 + ph) * 90, y: w.home.y + Math.sin(t * 0.5 + ph) * 50 }; }

// ---------- on the map ----------
function wanderUpdate() {
  if (S.menu || W_ST.dialog || S.picker) return;
  for (const w of WANDERERS) {
    if (wanderAway(w) || !islandOpen(Math.max(0, islandAt(w.home.x, w.home.y)))) continue;
    const p = wanderPos(w, T);
    if (Math.hypot(p.x - W_ST.x, p.y - W_ST.y) < 48) { sfx.announce(); toast(w.name + ' attacks!'); startFight(w.id, 1); return; }
  }
}
function wanderItems(items, t) {
  for (const w of WANDERERS) {
    if (wanderAway(w) || !islandOpen(Math.max(0, islandAt(w.home.x, w.home.y)))) continue;
    const p = wanderPos(w, t);
    items.push({ y: p.y, d: () => {
      ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.15; ell(p.x, p.y + 4, 52, 16, '#c8323a', 0); ctx.restore();
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(0.45, 0.45); ctx.translate(-p.x, -p.y);
      drawWanderBody(w.kind, { x: p.x, y: p.y, face: Math.sin(t * 0.35) > 0 ? 1 : -1, t }, t, 0);
      ctx.restore();
      outlinedText('!', p.x, p.y - 120 + Math.sin(t * 5) * 5, 34, '#c8323a', 'center', FONT_D, 5);
      if (Math.hypot(p.x - W_ST.x, p.y - W_ST.y) < 200) { rrect(p.x - 90, p.y + 14, 180, 26, 8, PAPER, 3); ctx.font = `14px ${FONT_D}`; ctx.fillStyle = '#c8323a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w.name + ' · touch to fight', p.x, p.y + 28, 170); }
    } });
  }
}

// ---------- the creatures ----------
function drawWanderBody(kind, m, t, flash) {
  ctx.save(); ctx.translate(m.x, m.y); ctx.scale(m.face > 0 ? -1 : 1, 1);
  if (flash > 0) ctx.filter = 'brightness(1.7)';
  ell(0, 4, 70, 10, 'rgba(0,0,0,.3)', 0);
  if (kind === 'gear') {
    ctx.restore(); drawGearsy(m, { flash }, t); return;
  } else if (kind === 'cloud') {
    const hy = (m.hover || 0) - 120;
    cloudPuffs(0, hy, 0.55, '#6b7390', 2.5);
    pieEye(-28, hy - 6, 14, 18, -1, 0.4); pieEye(14, hy - 6, 14, 18, -1, 0.4);
    brow(-28, hy - 30, 24, 0.4, 5); brow(14, hy - 30, 24, -0.4, 5);
    ell(-8, hy + 28, 16, 7, '#2a1f3a', 3);
    for (let i = 0; i < 4; i++) { const rx = -40 + i * 26, ry = hy + 60 + ((t * 120 + i * 20) % 40); ctx.strokeStyle = '#7ec8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); ctx.stroke(); }
  } else if (kind === 'bush') {
    const w = Math.sin(t * 8) * 6;
    for (const lx of [-26, 26]) { hose(lx, -20, lx + 4, -10, lx + w * (lx > 0 ? 1 : -1), 0, 8, '#5a3d24'); }
    for (const [x, y, r] of [[-40, -70, 40], [30, -80, 44], [-4, -110, 46], [0, -54, 50]]) ell(x, y, r, r * 0.9, '#4f8f3a', 4);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; shape(() => { const x = Math.cos(a) * 62, y = -80 + Math.sin(a) * 56; ctx.moveTo(x - 5, y); ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.lineTo(x + 5, y); }, '#e0d6a0', 2); }
    pieEye(-24, -88, 12, 16, -1, 0.3); pieEye(10, -88, 12, 16, -1, 0.3);
    brow(-24, -110, 22, 0.4, 5); brow(10, -110, 22, -0.4, 5);
    ell(-8, -58, 18, 7, '#5b0f12', 3);
    ell(32, -112, 6, 6, '#c8323a', 2); ell(-44, -60, 6, 6, '#c8323a', 2);
  } else if (kind === 'beetle') {
    const run = m.charging ? Math.sin(t * 40) * 6 : Math.sin(t * 8) * 3;
    for (let k = -1; k <= 1; k++) { hose(k * 26, -24, k * 30 - 10, -8, k * 28 - 16 + run * (k % 2 ? 1 : -1), 0, 6); }
    ell(10, -54, 66, 44, '#3e4a6b', 5);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, -98); ctx.lineTo(10, -12); ctx.stroke();
    shine(-10, -80, 26, 10, 0.3, -0.3);
    ell(-58, -40, 28, 24, '#2a3046', 4);
    shape(() => { ctx.moveTo(-74, -54); ctx.quadraticCurveTo(-110, -70, -112, -100); ctx.quadraticCurveTo(-96, -76, -70, -64); ctx.closePath(); }, '#2a3046', 3);
    pieEye(-64, -46, 8, 10, -1, 0, { lw: 2 });
    brow(-64, -60, 16, 0.5, 4);
  }
  ctx.restore();
}

// ---------- the fights (one screen, the creature attacks on its own pattern) ----------
function mkWander(spec) {
  return () => {
    const b = stageBoss(spec.id, spec.name, { m: { x: W - 260, y: FLOOR, vx: 0, vy: 0, onGround: true, face: -1, hopT: 1.2, shotT: 2, act: 1.5, hover: 0, charging: false, chargeT: 0 } });
    const m = b.m, k = spec.kind;
    b.hurt = () => {
      if (k === 'cloud') return [{ x: m.x - 8, y: m.y - 120 + m.hover, r: 92 }];
      if (k === 'bush') return [{ x: m.x, y: m.y - 80, r: 78 }];
      if (k === 'beetle') return [{ x: m.x, y: m.y - 52, r: 68 }];
      return [{ x: m.x, y: m.y - 70, r: 62 }];
    };
    b.contact = () => k === 'cloud' ? [] : k === 'beetle' ? [{ x: m.x, y: m.y - 46, r: 56 }] : [{ x: m.x, y: m.y - 60, r: 54 }];
    b.upd = dt => {
      const g = game; if (!g) return;
      if (!b.alive) { if (!b.marked) { b.marked = true; (save.wanderDefeat = save.wanderDefeat || {})[spec.id] = Date.now(); persist(); } return; }
      if (g.state !== 'fight') return;
      const p = targetP(), rage = b.hp < b.maxHp * 0.5 ? 1.35 : 1;
      if (!m.charging) m.face = Math.sign(p.x - m.x) || -1;
      m.act -= dt * rage;
      if (k === 'gear') {
        m.hopT -= dt * rage; m.shotT -= dt * rage;
        if (m.onGround && m.hopT <= 0) { m.hopT = 1.3; m.vy = -950; m.vx = m.face * rnd(240, 380); m.onGround = false; sfx.jump(); }
        if (!m.onGround) { m.vy += 2200 * dt; m.x = clamp(m.x + m.vx * dt, 80, W - 80); m.y += m.vy * dt; if (m.y >= FLOOR) { m.y = FLOOR; m.onGround = true; g.shake = 9; sfx.thud(); for (const d of [-1, 1]) addHz({ kind: 'drumwave', shape: 'rect', x: m.x - 30, y: FLOOR - 50, w: 60, h: 50, vx: d * 460, vy: 0, life: 2.4 }); } }
        if (m.shotT <= 0) { m.shotT = 1.8; const a0 = Math.atan2(p.y - 60 - (m.y - 90), p.x - m.x); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.2; addHz({ kind: 'pollen', x: m.x + Math.cos(a) * 50, y: m.y - 90, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, r: 11, pink: i === 0 && Math.random() < 0.3 }); } sfx.toot(); }
      } else if (k === 'cloud') {
        m.x = W / 2 + 120 + Math.sin(b.t * 0.6) * 360; m.hover = -120 + Math.sin(b.t * 1.4) * 30;
        if (m.act <= 0) {
          m.act = 2;
          if (Math.random() < 0.5) { for (let i = 0; i < 7; i++) later(b, i * 0.12, () => addHz({ kind: 'raindrop', x: clamp(p.x + rnd(-260, 260), 30, W - 30), y: m.y - 80 + m.hover, vx: 0, vy: 620, r: 10, pink: Math.random() < 0.15, upd(o) { if (o.y > FLOOR - 8) { o.dead = true; puff(o.x, FLOOR, 1, '#a8d8ff', 8); } } })); }
          else for (const x of [p.x, p.x + rnd(-300, 300)]) addHz({ kind: 'bolt', shape: 'rect', x: clamp(x, 40, W - 40) - 35, y: 0, w: 70, h: FLOOR, noMove: true, keep: true, harmless: true, upd(o) { if (o.harmless && o.t > 0.75) { o.harmless = false; game.shake = 8; game.flashT = Math.max(game.flashT, 0.1); sfx.boom(); } if (o.t > 1.1) o.dead = true; } });
        }
      } else if (k === 'bush') {
        m.x = clamp(m.x + m.face * 60 * rage * dt, 100, W - 100);
        if (m.act <= 0) {
          m.act = 2.2;
          if (Math.random() < 0.55) { const xs = [clamp(p.x, 60, W - 60), rnd(60, W - 60)]; xs.forEach((x, i) => later(b, i * 0.3, () => addHz({ kind: 'thorn', shape: 'rect', x: x - 26, y: FLOOR - 300, w: 52, h: 300, harmless: true, noMove: true, keep: true, on: false, upd(o) { if (!o.on && o.t > 0.85) { o.on = true; o.onAt = o.t; o.harmless = false; game.shake = 5; sfx.thud(); } if (o.on && o.t > 1.55) o.dead = true; } }))); }
          else { for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.95 + i / 8 * Math.PI * 0.9; addHz({ kind: 'pollen', x: m.x, y: m.y - 110, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, g: 400, r: 11, pink: i === 4 }); } sfx.toot(); }
        }
      } else if (k === 'beetle') {
        if (m.charging) {
          m.chargeT -= dt;
          if (m.chargeT <= 0) { m.x += m.face * 1000 * rage * dt; if ((m.face > 0 && m.x > W - 90) || (m.face < 0 && m.x < 90)) { m.x = clamp(m.x, 90, W - 90); m.charging = false; m.act = 1.6; g.shake = 10; sfx.boom(); } }
          else m.x += Math.sin(b.t * 60) * 2;
        } else if (m.act <= 0) {
          if (Math.random() < 0.6) { m.charging = true; m.chargeT = 0.6; m.face = m.x > W / 2 ? -1 : 1; sfx.whistle(); }
          else { m.act = 1.5; for (let i = -1; i <= 1; i++) { const a = Math.atan2(p.y - 60 - (m.y - 60), p.x - m.x) + i * 0.25; addHz({ kind: 'pollen', x: m.x + m.face * 60, y: m.y - 60, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, r: 11 }); } sfx.toot(); }
        }
      }
    };
    b.draw = t => drawWanderBody(k, m, t, b.flash);
    return b;
  };
}
// a sunny meadow stage for these fights
(function buildFieldBg() {
  const c = makeCanvas(), g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, FLOOR); sky.addColorStop(0, '#8fd0e8'); sky.addColorStop(1, '#e9f4e0');
  g.fillStyle = sky; g.fillRect(0, 0, W, FLOOR);
  g.fillStyle = '#fff1a8'; g.beginPath(); g.arc(1080, 120, 60, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#b6d97a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(i * 220, FLOOR - 30, 220, 150, 0, Math.PI, TAU); g.fill(); }
  g.fillStyle = '#93bf63'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(i * 170 + 60, FLOOR, 150, 80, 0, Math.PI, TAU); g.fill(); }
  g.fillStyle = '#7a5a3a'; g.fillRect(0, FLOOR, W, H - FLOOR); g.fillStyle = '#7fbf5a'; g.fillRect(0, FLOOR, W, 16);
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
  for (const w of WANDERERS) BG[w.id] = c;
})();
for (const w of WANDERERS) { BOSSES[w.id] = { make: mkWander(w), act: 'Island Brawl', venue: w.name, par: 90, quote: 'It will be back in 3 minutes... stronger than ever!', music: 'drum', color: '#c8323a', stage: true, wander: true }; BASE_HP[w.id] = w.hp; }

// ===== Critter Cabaret — every star's own attacks: a main attack, an EX move and a unique super =====
'use strict';
// shop upgrades bought at Madame Fuse's (shared by every character)
const hasUp = u => (save.upgrades || []).includes(u);
const dmgMult = () => (hasUp('power') ? 1.15 : 1) * (hasCharm('heart') ? 0.9 : 1);

const KITS = {
  panda: {
    attack: 'Bamboo Toss', ex: 'Bamboo Fan', sup: 'Bamboo Grove', rate: 0.13, superType: 'erupt',
    desc: 'Spinning bamboo sticks. Steady and reliable.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1300, vy: dy * 1300, dmg: 4.6, r: 13, kind: 'bamboo', life: 1.3 }); },
    exFire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.16; addBullet({ x: mx, y: my, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, dmg: 7, r: 20, kind: 'bamboo', big: 1, life: 1.5 }); } }
  },
  turtle: {
    attack: 'Water Squirt', ex: 'Shell Spin', sup: 'Tidal Wave', rate: 0.06, superType: 'wave',
    desc: 'A fast water stream with medium range.',
    fire(p, dx, dy, mx, my) { const a = Math.atan2(dy, dx) + rnd(-0.05, 0.05); addBullet({ x: mx, y: my, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, dmg: 2.3, r: 11, kind: 'water', life: 0.48 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 820, vy: dy * 820 - 200, g: 1300, bounce: 1, dmg: 5, r: 26, kind: 'shell', life: 3, pierce: 0.12, hits: 8 }); }
  },
  fox: {
    attack: 'Foxfire', ex: "Will-o'-Wisps", sup: 'Nine Flames', rate: 0.12, superType: 'barrage', homing: true,
    desc: 'Blue flames that chase the target. Weaker, never miss.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 800, vy: dy * 800, dmg: 3.4, r: 12, kind: 'foxfire', life: 2.2, homing: 6 }); },
    exFire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = 0; i < 4; i++) { const a = a0 + (i - 1.5) * 0.6; addBullet({ x: mx, y: my, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, dmg: 9, r: 22, kind: 'foxfire', big: 1, life: 2.6, homing: 5 }); } }
  },
  penguin: {
    attack: 'Snowballs', ex: 'Ice Block', sup: 'Blizzard', rate: 0.2, superType: 'rain', rainKind: 'icicle',
    desc: 'Heavy snowballs in a gentle arc.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1000, vy: dy * 1000 - 120, g: 700, dmg: 6.5, r: 14, kind: 'snowball', life: 1.6 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 900, vy: dy * 900, dmg: 22, r: 30, kind: 'iceblock', life: 1.6, split: 6 }); }
  },
  elephant: {
    attack: 'Peanut Popper', ex: 'Trumpet Blast', sup: 'Stampede', rate: 0.18, superType: 'quake',
    desc: 'A short-range spray of peanuts. Huge damage up close.',
    fire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.15 + rnd(-0.03, 0.03); addBullet({ x: mx, y: my, vx: Math.cos(a) * 1150, vy: Math.sin(a) * 1150, dmg: 2.6, r: 11, kind: 'peanut', life: 0.4 }); } },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 700, vy: dy * 700, dmg: 5, r: 50, kind: 'trumpet', life: 1.4, pierce: 0.1, hits: 8 }); }
  },
  owl: {
    attack: 'Feather Darts', ex: 'Moon Orb', sup: 'Moonbeam', rate: 0.12, superType: 'beam',
    desc: 'Twin feather darts that fly the whole stage.',
    fire(p, dx, dy, mx, my) { for (const s of [-1, 1]) addBullet({ x: mx - dy * s * 7, y: my + dx * s * 7, vx: dx * 1600, vy: dy * 1600, dmg: 2.3, r: 10, kind: 'feather', life: 1.1 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 380, vy: dy * 380, dmg: 4, r: 40, kind: 'moonorb', life: 3.2, pierce: 0.25, hits: 9 }); }
  },
  raccoon: {
    attack: 'Junk Toss', ex: 'Trash Can Bomb', sup: 'Garbage Day', rate: 0.16, superType: 'rain', rainKind: 'junk',
    desc: 'Throws whatever is lying around. Every hit is a surprise.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 950, vy: dy * 950 - 160, g: 600, dmg: rnd(3, 6), r: 14, kind: 'junk', variant: rint(0, 3), life: 1.7 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 800, vy: dy * 800 - 380, g: 1100, dmg: 34, r: 28, kind: 'trashcan', life: 2.2, split: 4 }); }
  },
  kangaroo: {
    attack: 'Boxing Jab', ex: 'Rocket Glove', sup: 'Knockout Combo', rate: 0.22, superType: 'barrage',
    desc: 'Heavy punches with a very short reach.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1500, vy: dy * 1500, dmg: 7.5, r: 22, kind: 'glove', life: 0.19 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1100, vy: dy * 1100, dmg: 36, r: 30, kind: 'rocket', life: 1.6 }); }
  }
};

// ---------- supers: each type plays out differently while the star is invulnerable ----------
function startSuper(p) {
  p.superT = 1.6 * (hasUp('encore') ? 1.4 : 1) * talentSuper(p); p.superTick = 0; p.waveX = p.x; p.waveOn = ((game && game.kitOverride) || KITS[p.char]).superType === 'wave';
}
function updateSuper(p, dt) {
  const g = game, kit = g.kitOverride || KITS[p.char], b = g.boss, type = kit.superType;
  p.superTick -= dt;
  const tick = d => { if (p.superTick <= 0) { p.superTick = d; return true; } return false; };
  const bx = b.alive ? b.x : W * 0.75;
  if (type === 'beam') {
    const beam = { x: p.facing > 0 ? p.x + 30 : p.x - 30 - 1400, y: p.y - 130, w: 1400, h: 120 };
    p.beam = beam;
    if (b.alive && b.hurt().some(c => circRect(c, beam))) { damageBoss(105 * dt * dmgMult() * powerOf(p), true, p); if (Math.random() < 0.4) burst(clamp(b.x - 120, 0, W), rnd(beam.y, beam.y + beam.h), 2, CHARS[p.char].shot[0], 200); }
    for (const o of g.hz) if (o.shootHp > 0 && hzHit(o, beam)) { o.dead = true; o.onKill && o.onKill(o); puff(o.x, o.y, 5); }
    if (g.pvp) for (const q of g.players) if (q !== p && rectRect(playerBox(q), beam)) pvpHit(q, 70 * dt * powerOf(p), p);
  } else if (type === 'erupt') {
    if (tick(0.08)) { addBullet({ x: clamp(bx + rnd(-190, 190), 40, W - 40), y: FLOOR + 20, vx: 0, vy: -1500, dmg: 9, r: 26, kind: kit.eruptKind || 'bamboo', big: 2, life: 0.9 }); g.shake = 4; }
  } else if (type === 'wave') {
    p.waveX += p.facing * 760 * dt;
    const rect = { x: p.waveX - 90, y: FLOOR - 270, w: 180, h: 270 };
    if (b.alive && b.hurt().some(c => circRect(c, rect))) damageBoss(115 * dt * dmgMult() * powerOf(p), true, p);
    if (g.pvp) for (const q of g.players) if (q !== p && rectRect(playerBox(q), rect)) pvpHit(q, 75 * dt * powerOf(p), p);
    for (const o of g.hz) if (o.shootHp > 0 && hzHit(o, rect)) { o.dead = true; o.onKill && o.onKill(o); puff(o.x, o.y, 5, '#bfe8ff'); }
    if (Math.random() < 0.5) part({ type: 'puff', x: p.waveX + rnd(-80, 80), y: FLOOR - rnd(150, 270), vx: p.facing * 300, vy: -80, color: '#e8f7ff', size: 14, life: 0.4 });
  } else if (type === 'barrage') {
    if (tick(0.1)) {
      const a = rnd(-0.25, 0.25), mx = p.x + p.facing * 40, my = p.y - 70;
      addBullet(kit.homing
        ? { x: mx, y: my, vx: Math.cos(a) * 700 * p.facing, vy: -500 + rnd(-200, 200), dmg: 9, r: 24, kind: 'foxfire', big: 1, life: 2.6, homing: 7 }
        : { x: mx, y: my + rnd(-40, 40), vx: p.facing * 1400, vy: 0, dmg: 9, r: 26, kind: kit.barKind || 'glove', big: 1, life: 1.2 });
    }
  } else if (type === 'rain') {
    if (tick(0.07)) addBullet({ x: clamp(bx + rnd(-230, 230), 30, W - 30), y: -40, vx: rnd(-40, 40), vy: 1300, dmg: 8, r: 18, kind: kit.rainKind, variant: rint(0, 3), life: 1.2, fromSky: true });
  } else if (type === 'quake') {
    if (tick(0.22)) { addBullet({ x: p.x + p.facing * 60, y: FLOOR - 70, vx: p.facing * 1000, vy: 0, dmg: 7, r: 70, kind: 'shock', life: 1.4, pierce: 0.12, hits: 3 }); g.shake = 12; sfx.thud(); }
  }
}
// pieces that fly off when an ice block or trash can breaks
function splitBullet(bl) {
  for (let i = 0; i < bl.split; i++) {
    const a = i / bl.split * TAU;
    addBullet({ x: bl.x, y: bl.y, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, dmg: 2, r: 9, kind: bl.kind === 'iceblock' ? 'iceshard' : 'junk', variant: i % 4, life: 0.5, tint: bl.tint });
  }
  burst(bl.x, bl.y, 10, bl.kind === 'iceblock' ? '#e8f7ff' : '#c9b27a', 380);
}

// ---------- art for every attack ----------
function drawSuperWave(p, t) {
  const x = p.waveX;
  ctx.save();
  shape(() => { ctx.moveTo(x - 110 * p.facing, FLOOR); ctx.quadraticCurveTo(x - 90 * p.facing, FLOOR - 200, x + 40 * p.facing, FLOOR - 270); ctx.quadraticCurveTo(x + 110 * p.facing, FLOOR - 250, x + 70 * p.facing, FLOOR - 190); ctx.quadraticCurveTo(x + 40 * p.facing, FLOOR - 230, x + 10 * p.facing, FLOOR - 190); ctx.lineTo(x + 100 * p.facing, FLOOR); ctx.closePath(); }, (KITS[p.char] && KITS[p.char].waveCol) || '#4aa3ff', 5);
  ctx.globalAlpha = 0.6; for (let i = 0; i < 5; i++) ell(x + rnd(-60, 60) * p.facing, FLOOR - rnd(40, 220), rnd(8, 16), rnd(5, 9), '#e8f7ff', 0);
  ctx.restore();
}
function drawKitBullet(b, t) {
  const k = b.kind;
  if (!['bamboo', 'water', 'shell', 'foxfire', 'snowball', 'iceblock', 'iceshard', 'icicle', 'peanut', 'trumpet', 'feather', 'moonorb', 'junk', 'trashcan', 'glove', 'rocket', 'shock'].includes(k)) return false;
  const a = Math.atan2(b.vy, b.vx);
  ctx.save(); ctx.translate(b.x, b.y);
  switch (k) {
    case 'bamboo': {
      const L = b.big === 2 ? 60 : b.big ? 34 : 24;
      ctx.rotate(b.big === 2 ? -Math.PI / 2 : b.t * 18);
      rrect(-L, -5 - (b.big ? 3 : 0), L * 2, 10 + (b.big ? 6 : 0), 5, '#7fbf5a', 3);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; for (const s of [-L / 2, 0, L / 2]) { ctx.beginPath(); ctx.moveTo(s, -6); ctx.lineTo(s, 6); ctx.stroke(); }
      if (b.big === 2) shape(() => { ctx.moveTo(L - 4, 0); ctx.quadraticCurveTo(L + 20, -18, L + 30, -4); ctx.quadraticCurveTo(L + 14, 2, L - 4, 0); }, '#4f8f3a', 2);
      break;
    }
    case 'water': ctx.rotate(a); ctx.globalAlpha = 0.9; ell(0, 0, 14, 8, '#7ec8ff', 2.5); ell(3, -2, 5, 3, '#e8f7ff', 0); break;
    case 'shell': {
      ctx.rotate(b.t * 14);
      ell(0, 0, b.r, b.r * 0.8, '#8a5a2b', 4);
      ctx.strokeStyle = 'rgba(40,20,5,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; ctx.lineTo(Math.cos(q) * b.r * 0.5, Math.sin(q) * b.r * 0.4); } ctx.closePath(); ctx.stroke();
      break;
    }
    case 'foxfire': {
      const r = b.r, fl = Math.sin(t * 30 + b.x) * 3;
      ctx.rotate(a + Math.PI / 2);
      ctx.globalAlpha = 0.35; ell(0, 0, r * 1.6, r * 1.6, '#4aa3ff', 0); ctx.globalAlpha = 1;
      shape(() => { ctx.moveTo(-r * 0.8, -r * 0.2); ctx.quadraticCurveTo(-r, r * 0.9, 0, r * 1.8 + fl); ctx.quadraticCurveTo(r, r * 0.9, r * 0.8, -r * 0.2); ctx.quadraticCurveTo(0, -r, -r * 0.8, -r * 0.2); }, '#4aa3ff', 2.5);
      ell(0, 0, r * 0.4, r * 0.5, '#e8f7ff', 0);
      break;
    }
    case 'snowball': ell(0, 0, b.r, b.r, '#fbfdff', 3); ell(-4, -4, b.r * 0.35, b.r * 0.3, '#ffffff', 0); ctx.globalAlpha = 0.25; ell(3, 4, b.r * 0.6, b.r * 0.45, '#7ec8ff', 0); break;
    case 'iceblock': ctx.rotate(b.t * 4); rrect(-b.r, -b.r, b.r * 2, b.r * 2, 8, '#bfe8ff', 4); shine(-b.r * 0.4, -b.r * 0.4, b.r * 0.35, b.r * 0.15, 0.7); break;
    case 'iceshard': case 'icicle': {
      ctx.rotate(k === 'icicle' ? 0 : a + Math.PI / 2);
      const s = k === 'icicle' ? b.r * 1.6 : b.r;
      shape(() => { ctx.moveTo(-s * 0.45, -s); ctx.lineTo(s * 0.45, -s); ctx.lineTo(0, s); ctx.closePath(); }, '#bfe8ff', 3);
      break;
    }
    case 'peanut': ctx.rotate(a + b.t * 10); ell(-5, 0, 7, 6, '#d9b779', 2.5); ell(5, 0, 7, 6, '#d9b779', 2.5); break;
    case 'trumpet': {
      ctx.rotate(a);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(-i * 14, 0, b.r * 0.4, b.r * (1 - i * 0.2), 0, -1.1, 1.1); ctx.stroke(); ctx.strokeStyle = i % 2 ? '#ffe066' : '#f3e3c3'; ctx.lineWidth = 4.5; ctx.stroke(); }
      break;
    }
    case 'feather': ctx.rotate(a); shape(() => { ctx.moveTo(-16, 0); ctx.quadraticCurveTo(0, -8, 16, 0); ctx.quadraticCurveTo(0, 8, -16, 0); }, '#f6ecd8', 2.5); ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(14, 0); ctx.stroke(); break;
    case 'moonorb': {
      ctx.globalAlpha = 0.3; ell(0, 0, b.r * 1.4 + Math.sin(t * 8) * 4, b.r * 1.4 + Math.sin(t * 8) * 4, '#fff6c8', 0); ctx.globalAlpha = 1;
      ell(0, 0, b.r, b.r, '#fff1a8', 4); ell(-b.r * 0.3, -b.r * 0.2, b.r * 0.2, b.r * 0.2, 'rgba(200,170,90,.5)', 0); ell(b.r * 0.25, b.r * 0.3, b.r * 0.14, b.r * 0.14, 'rgba(200,170,90,.5)', 0);
      break;
    }
    case 'junk': {
      ctx.rotate(b.t * 12); const v = b.variant || 0, s = b.r / 14;
      ctx.scale(s, s);
      if (v === 0) { rrect(-8, -12, 16, 24, 3, '#c9c9c9', 2.5); ctx.fillStyle = '#c8323a'; ctx.fillRect(-8, -4, 16, 8); }
      else if (v === 1) { rrect(-6, -6, 12, 18, 3, '#7aa36b', 2.5); rrect(-3, -14, 6, 9, 2, '#7aa36b', 2.5); }
      else if (v === 2) { shape(() => { ctx.moveTo(-6, -14); ctx.lineTo(4, -14); ctx.lineTo(4, 4); ctx.lineTo(12, 8); ctx.lineTo(8, 14); ctx.lineTo(-6, 8); ctx.closePath(); }, '#9c7bb5', 2.5); }
      else { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); for (let i = -6; i <= 6; i += 6) { ctx.moveTo(i, -6); ctx.lineTo(i, 6); } ctx.stroke(); ctx.strokeStyle = '#f6ecd8'; ctx.lineWidth = 2; ctx.stroke(); }
      break;
    }
    case 'trashcan': ctx.rotate(b.t * 6); rrect(-18, -16, 36, 34, 5, '#9aa3ad', 4); ell(0, -18, 22, 6, '#c9d0d6', 3.5); ctx.strokeStyle = 'rgba(27,18,9,.5)'; ctx.lineWidth = 2; for (const s of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(s, -12); ctx.lineTo(s, 14); ctx.stroke(); } break;
    case 'glove': case 'rocket': {
      ctx.rotate(a);
      if (k === 'rocket') { shape(() => { ctx.moveTo(-14, -8); ctx.lineTo(-44 - Math.sin(t * 40) * 6, 0); ctx.lineTo(-14, 8); ctx.closePath(); }, '#ff9a1f', 3); }
      const s = b.big || k === 'rocket' ? 1.4 : 1;
      ctx.scale(s, s);
      rrect(-14, -5, 10, 10, 2, '#fbf7ee', 2.5);
      ell(4, 0, 14, 12, '#c8323a', 3.5); ell(0, -10, 6, 5, '#c8323a', 3); shine(6, -4, 5, 3, 0.5);
      break;
    }
    case 'shock': {
      ctx.scale(b.vx > 0 ? 1 : -1, 1);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(-i * 22, 30, 40, 70 - i * 14, 0, -1.6, -0.1); ctx.stroke(); ctx.strokeStyle = i % 2 ? '#c9b27a' : '#e9dcc0'; ctx.lineWidth = 5; ctx.stroke(); }
      break;
    }
  }
  ctx.restore();
  return true;
}

// ---------- second regular attack for every star (swap with the swap key: Q / Y / O / Num 2) ----------
const ALTS = {
  panda:    { name: 'Dumpling Lob', desc: 'Slow, heavy dumplings in a high arc.', rate: 0.3,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 820, vy: dy * 820 - 420, g: 1400, dmg: 11, r: 16, kind: 'dumpling', life: 2 }); } },
  turtle:   { name: 'Bubble Burst', desc: 'Floaty bubbles that drift toward the boss and hit twice.', rate: 0.2,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 460, vy: dy * 460 - 40, dmg: 4.2, r: 16, kind: 'bubble', life: 2.6, homing: 2, pierce: 0.25, hits: 2 }); } },
  fox:      { name: 'Tail Sparks', desc: 'A short burst of four sparks. Great up close.', rate: 0.2,
    fire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = 0; i < 4; i++) { const a = a0 + (i - 1.5) * 0.12; addBullet({ x: mx, y: my, vx: Math.cos(a) * 1250, vy: Math.sin(a) * 1250, dmg: 2.6, r: 10, kind: 'tailspark', life: 0.32 }); } } },
  penguin:  { name: 'Ice Spray', desc: 'A rapid cone of ice. Short range.', rate: 0.07,
    fire(p, dx, dy, mx, my) { const a = Math.atan2(dy, dx) + rnd(-0.2, 0.2); addBullet({ x: mx, y: my, vx: Math.cos(a) * 1000, vy: Math.sin(a) * 1000, dmg: 2.7, r: 10, kind: 'iceshard', life: 0.3 }); } },
  elephant: { name: 'Water Cannon', desc: 'One big slow-firing blast of water.', rate: 0.38,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1150, vy: dy * 1150, dmg: 15, r: 20, kind: 'bigwater', life: 1.3 }); } },
  owl:      { name: 'Hoot Rings', desc: 'Slow sound rings that pass through and hit three times.', rate: 0.32,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 700, vy: dy * 700, dmg: 3.6, r: 24, kind: 'hoot', life: 1.8, pierce: 0.15, hits: 3 }); } },
  raccoon:  { name: 'Bottle Caps', desc: 'Fast caps that bounce off walls and floor.', rate: 0.12,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1200, vy: dy * 1200, dmg: 3.3, r: 9, kind: 'cap', life: 1.4, bounce: 1, g: 400 }); } },
  kangaroo: { name: 'Pouch Boomerang', desc: 'Flies out far and comes back, hitting twice.', rate: 0.3,
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1150, vy: dy * 1150, dmg: 5.2, r: 18, kind: 'boomer', life: 3, pierce: 0.18, hits: 2, ret: 720, dx, dy }); } }
};
for (const k in ALTS) KITS[k].alt = ALTS[k];
const attackName = (char, i) => i ? KITS[char].alt.name : KITS[char].attack;

function drawAltBullet(b, t) {
  const k = b.kind;
  if (!['dumpling', 'bubble', 'tailspark', 'bigwater', 'hoot', 'cap', 'boomer'].includes(k)) return false;
  const a = Math.atan2(b.vy, b.vx);
  ctx.save(); ctx.translate(b.x, b.y);
  if (k === 'dumpling') {
    ctx.rotate(b.t * 5);
    shape(() => { ctx.moveTo(-16, 6); ctx.quadraticCurveTo(-16, -14, 0, -16); ctx.quadraticCurveTo(16, -14, 16, 6); ctx.quadraticCurveTo(0, 12, -16, 6); }, '#fbf3e0', 3.5);
    ctx.strokeStyle = 'rgba(120,90,50,.6)'; ctx.lineWidth = 2; for (const s of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(s, -14); ctx.quadraticCurveTo(s * 0.6, -6, s * 0.4, 0); ctx.stroke(); }
  } else if (k === 'bubble') {
    ctx.globalAlpha = 0.85; ell(0, 0, b.r, b.r, 'rgba(190,232,255,.35)', 3); shine(-b.r * 0.35, -b.r * 0.35, b.r * 0.3, b.r * 0.18, 0.8);
  } else if (k === 'tailspark') {
    ctx.rotate(t * 20); star4(0, 0, 10, '#ffb347');
  } else if (k === 'bigwater') {
    ctx.rotate(a); ell(0, 0, 26, 16, '#4aa3ff', 3.5); ell(6, -4, 9, 5, '#e8f7ff', 0);
    ctx.globalAlpha = 0.5; ell(-26, 0, 14, 8, '#7ec8ff', 0);
  } else if (k === 'hoot') {
    ctx.rotate(a);
    for (let i = 0; i < 2; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(-i * 10, 0, 10, b.r - i * 6, 0, -1.2, 1.2); ctx.stroke(); ctx.strokeStyle = '#fff1a8'; ctx.lineWidth = 3; ctx.stroke(); }
  } else if (k === 'cap') {
    ctx.rotate(b.t * 20); ell(0, 0, b.r, b.r, '#c8323a', 3); ctx.strokeStyle = '#f6ecd8'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(q) * b.r * 0.5, Math.sin(q) * b.r * 0.5); ctx.lineTo(Math.cos(q) * b.r * 0.9, Math.sin(q) * b.r * 0.9); ctx.stroke(); }
  } else if (k === 'boomer') {
    ctx.rotate(b.t * 18);
    shape(() => { ctx.moveTo(-18, -4); ctx.quadraticCurveTo(0, -12, 18, -4); ctx.lineTo(14, 4); ctx.quadraticCurveTo(0, -2, -14, 4); ctx.closePath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(4, 2, -4, 18); ctx.lineTo(4, 16); ctx.quadraticCurveTo(10, 2, 4, -8); ctx.closePath(); }, '#a8622e', 3);
  }
  ctx.restore();
  return true;
}

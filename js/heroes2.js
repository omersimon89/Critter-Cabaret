// ===== Critter Cabaret — seven more stars (original designs), their attacks and art =====
'use strict';
Object.assign(CHARS, {
  hedgehog: { name: 'Prickles', kind: 'Hedgehog',  blurb: 'A spiky little speedster.',              shot: ['#f1dcb0', '#8a5a33'], hud: '#8a5a33', card: '#6b4424' },
  pig:      { name: 'Truffle',  kind: 'Pig',       blurb: 'A muddy farmhand in a bowler hat.',      shot: ['#c98a4b', '#7a4a26'], hud: '#c96a60', card: '#a8524a' },
  croc:     { name: 'Snap',     kind: 'Crocodile', blurb: 'All smiles. Big, big teeth.',            shot: ['#d9e6a0', '#5f9a4a'], hud: '#4a7a3a', card: '#3f6e34' },
  monkey:   { name: 'Coco',     kind: 'Monkey',    blurb: 'A bellhop who never drops a banana.',    shot: ['#ffe066', '#c9a24a'], hud: '#8a5a33', card: '#7a4a26' },
  lion:     { name: 'Leonard',  kind: 'Lion',      blurb: 'The king of the cabaret stage.',          shot: ['#ffe066', '#d9a441'], hud: '#b8862e', card: '#a8762a' },
  dragon:   { name: 'Ember',    kind: 'Dragon',    blurb: 'A pocket-sized dragon with a hot temper.', shot: ['#ffe066', '#ff7a1a'], hud: '#d9532f', card: '#a8322a' },
  unicorn:  { name: 'Stardust', kind: 'Unicorn',   blurb: 'The rarest star of all. Pure magic.',     shot: ['#fff6c8', '#9b6bff'], hud: '#9b6bff', card: '#5a3d8a' }
});
CHAR_ORDER.push('hedgehog', 'pig', 'croc', 'monkey', 'lion', 'dragon', 'unicorn');
Object.assign(SPECIES, {
  hedgehog: { body: '#8a5a33', belly: '#f1dcb0', shoe: '#3a2614', arm: INK },
  pig:      { body: '#e8a898', belly: '#f6cfc4', shoe: '#5a2a14', arm: '#c98a80' },
  croc:     { body: '#5f9a4a', belly: '#d9e6a0', shoe: '#3a2614', arm: '#4a7a3a' },
  monkey:   { body: '#8a5a33', belly: '#e9c9a0', shoe: '#c8323a', arm: '#6b4424' },
  lion:     { body: '#d9a441', belly: '#f1dcb0', shoe: '#7a2a1c', arm: '#b8862e' },
  dragon:   { body: '#d9532f', belly: '#f1c94a', shoe: '#5a2a14', arm: '#b8432a' },
  unicorn:  { body: '#fbf7ee', belly: '#ffffff', shoe: '#c9a24a', arm: '#d9d2c2' }
});
Object.assign(STATS, {
  hedgehog: { hp: 3, speed: 1.15, jump: 1.05, power: 0.92, dash: 1.1, pros: 'Very quick · Long dash', cons: 'Light hitter' },
  pig:      { hp: 4, speed: 0.9,  jump: 0.95, power: 1.0,  dash: 0.95, pros: '4 HP · Sturdy', cons: 'A bit slow' },
  croc:     { hp: 4, speed: 0.95, jump: 0.9,  power: 1.1,  dash: 1.0, pros: '4 HP · Strong bite', cons: 'Low jump · Short-range bite' },
  monkey:   { hp: 3, speed: 1.15, jump: 1.2,  power: 1.05, dash: 1.05, pros: 'Fast · Jumps high', cons: 'Only 3 HP' },
  lion:     { hp: 4, speed: 1.05, jump: 1.05, power: 1.12, dash: 1.1, pros: 'Great at everything', cons: 'Roar has medium range' },
  dragon:   { hp: 4, speed: 1.0,  jump: 1.1,  power: 1.18, dash: 1.0, glide: true, pros: 'Glides on wings · Huge power', cons: 'Fire breath is short-range' },
  unicorn:  { hp: 4, speed: 1.1,  jump: 1.15, power: 1.15, dash: 1.1, glide: true, pros: 'Homing magic · Glides · Top stats', cons: 'Super hard to find' }
});

const k = (o) => o; // readability helper
Object.assign(KITS, {
  hedgehog: k({ attack: 'Quill Shot', ex: 'Spike Ball', sup: 'Quill Storm', rate: 0.1, superType: 'barrage', barKind: 'quill', desc: 'Fast, thin quills. Long range.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1700, vy: dy * 1700, dmg: 3.2, r: 9, kind: 'quill', life: 1 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 850, vy: dy * 850 - 150, g: 1300, bounce: 1, dmg: 6, r: 26, kind: 'spikeball', life: 3, pierce: 0.12, hits: 7 }); },
    alt: { name: 'Quill Spread', desc: 'Three quills in a fan. Short range.', rate: 0.15,
      fire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.16; addBullet({ x: mx, y: my, vx: Math.cos(a) * 1400, vy: Math.sin(a) * 1400, dmg: 2.6, r: 9, kind: 'quill', life: 0.38 }); } } } }),
  pig: k({ attack: 'Mud Splat', ex: 'Truffle Bomb', sup: 'Mud Geysers', rate: 0.22, superType: 'erupt', eruptKind: 'mud', desc: 'Heavy mud balls in an arc.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 950, vy: dy * 950 - 200, g: 900, dmg: 7.5, r: 15, kind: 'mud', life: 1.8 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 800, vy: dy * 800 - 300, g: 1000, dmg: 26, r: 26, kind: 'truffle', life: 2, split: 5 }); },
    alt: { name: 'Acorn Pops', desc: 'Quick little acorns. Straight and steady.', rate: 0.12,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1300, vy: dy * 1300, dmg: 3.8, r: 10, kind: 'acorn', life: 1.2 }); } } }),
  croc: k({ attack: 'Chomp', ex: 'Tail Whip', sup: 'Swamp Wave', rate: 0.2, superType: 'wave', waveCol: '#5f9a4a', desc: 'Snapping jaws. Huge damage, short reach.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1300, vy: dy * 1300, dmg: 7.6, r: 24, kind: 'chomp', life: 0.24 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 900, vy: dy * 900, dmg: 7, r: 48, kind: 'tailwhip', life: 0.9, pierce: 0.1, hits: 6 }); },
    alt: { name: 'Tooth Toss', desc: 'Throws loose teeth in an arc. Longer range.', rate: 0.17,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1100, vy: dy * 1100 - 150, g: 700, dmg: 4.6, r: 10, kind: 'tooth', life: 1.6 }); } } }),
  monkey: k({ attack: 'Banana Boomerang', ex: 'Banana Bunch', sup: 'Coconut Shower', rate: 0.22, superType: 'rain', rainKind: 'coconut', desc: 'Bananas fly out and come back.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1200, vy: dy * 1200, dmg: 4.6, r: 15, kind: 'banana', life: 3, pierce: 0.16, hits: 2, ret: 760, dx, dy }); },
    exFire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.18, ddx = Math.cos(a), ddy = Math.sin(a); addBullet({ x: mx, y: my, vx: ddx * 1100, vy: ddy * 1100, dmg: 6, r: 18, kind: 'banana', life: 3, pierce: 0.16, hits: 2, ret: 700, dx: ddx, dy: ddy }); } },
    alt: { name: 'Coconut Lob', desc: 'Slow, heavy coconuts in a high arc.', rate: 0.32,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 820, vy: dy * 820 - 450, g: 1400, dmg: 12, r: 16, kind: 'coconut', life: 2 }); } } }),
  lion: k({ attack: 'Roar Blast', ex: 'Mighty Roar', sup: 'Royal Roar', rate: 0.16, superType: 'beam', desc: 'Sound waves that pass through and hit twice.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1000, vy: dy * 1000, dmg: 3.4, r: 22, kind: 'hoot', life: 0.85, pierce: 0.15, hits: 2 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 750, vy: dy * 750, dmg: 7, r: 60, kind: 'trumpet', life: 1.4, pierce: 0.1, hits: 8 }); },
    alt: { name: 'Claw Swipe', desc: 'Three slashes up close. Very strong.', rate: 0.24,
      fire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.2; addBullet({ x: mx, y: my, vx: Math.cos(a) * 1200, vy: Math.sin(a) * 1200, dmg: 4.8, r: 18, kind: 'claw', life: 0.24 }); } } } }),
  dragon: k({ attack: 'Fire Breath', ex: 'Inferno Ball', sup: 'Volcano', rate: 0.05, superType: 'erupt', eruptKind: 'flame', desc: 'A roaring flame. Very short range.',
    fire(p, dx, dy, mx, my) { const a = Math.atan2(dy, dx) + rnd(-0.12, 0.12); addBullet({ x: mx, y: my, vx: Math.cos(a) * 800, vy: Math.sin(a) * 800, dmg: 2.1, r: 16, kind: 'wild', life: 0.3 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 900, vy: dy * 900, dmg: 26, r: 32, kind: 'ex', life: 1.6, split: 6 }); },
    alt: { name: 'Fireballs', desc: 'Bouncing fireballs in an arc.', rate: 0.26,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 760, vy: dy * 760 - 360, g: 1500, dmg: 9.5, r: 15, kind: 'bomb', life: 2 }); } } }),
  unicorn: k({ attack: 'Star Bolts', ex: 'Wish Star', sup: 'Shooting Stars', rate: 0.11, superType: 'rain', rainKind: 'star', desc: 'Homing stars that never miss.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 950, vy: dy * 950, dmg: 3.4, r: 12, kind: 'star', life: 2.2, homing: 7 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 600, vy: dy * 600, dmg: 7, r: 34, kind: 'star', big: 1, life: 3, homing: 4, pierce: 0.15, hits: 6 }); },
    alt: { name: 'Prism Shot', desc: 'Three rainbow shots that pass through.', rate: 0.2,
      fire(p, dx, dy, mx, my) { const a0 = Math.atan2(dy, dx); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.1; addBullet({ x: mx, y: my, vx: Math.cos(a) * 1300, vy: Math.sin(a) * 1300, dmg: 2.8, r: 11, kind: 'prism', variant: i + 1, life: 1, pierce: 0.2, hits: 2 }); } } } })
});

// ---------- art: backs, heads and projectiles ----------
function drawBack2(sp, bodyTop, bodyBot, hy, t) {
  if (sp === 'hedgehog') {
    for (let i = 0; i < 6; i++) { const y = bodyTop - 26 + i * 14; shape(() => { ctx.moveTo(-8, y - 8); ctx.lineTo(-34 + Math.abs(i - 2.5) * 3, y); ctx.lineTo(-8, y + 8); ctx.closePath(); }, '#5a3d24', 3); }
  } else if (sp === 'pig') {
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, bodyBot - 10); ctx.bezierCurveTo(-28, bodyBot - 22, -30, bodyBot - 2, -20, bodyBot - 6); ctx.stroke();
    ctx.strokeStyle = '#e8a898'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (sp === 'croc') {
    shape(() => { ctx.moveTo(-10, bodyBot - 20); ctx.quadraticCurveTo(-40, bodyBot - 10, -58, bodyBot + 2); ctx.quadraticCurveTo(-34, bodyBot + 2, -6, bodyBot - 2); ctx.closePath(); }, '#5f9a4a', 4);
    for (let i = 0; i < 3; i++) shape(() => { const x = -22 - i * 10, y = bodyBot - 14 + i * 4; ctx.moveTo(x - 4, y); ctx.lineTo(x, y - 7); ctx.lineTo(x + 4, y); }, '#4a7a3a', 2);
  } else if (sp === 'monkey') {
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, bodyBot - 8); ctx.bezierCurveTo(-44, bodyBot, -40, bodyBot - 50 + Math.sin(t * 3) * 6, -24, bodyBot - 40); ctx.stroke();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.stroke();
  } else if (sp === 'lion') {
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-12, bodyBot - 8); ctx.quadraticCurveTo(-40, bodyBot - 4 + Math.sin(t * 3) * 6, -44, bodyBot - 26); ctx.stroke();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2.5; ctx.stroke();
    ell(-45, bodyBot - 30, 7, 9, '#a8622e', 3);
  } else if (sp === 'dragon') {
    const flap = Math.sin(t * 8) * 0.25;
    ctx.save(); ctx.translate(-6, bodyTop + 6); ctx.rotate(-0.4 + flap);
    shape(() => { ctx.moveTo(0, 0); ctx.lineTo(-30, -30); ctx.lineTo(-26, -8); ctx.lineTo(-40, -6); ctx.lineTo(-24, 6); ctx.lineTo(-30, 18); ctx.closePath(); }, '#f19a2a', 3.5);
    ctx.restore();
    shape(() => { ctx.moveTo(-10, bodyBot - 14); ctx.quadraticCurveTo(-40, bodyBot - 4, -50, bodyBot + 4); ctx.lineTo(-56, bodyBot - 6); ctx.lineTo(-48, bodyBot - 6); ctx.quadraticCurveTo(-30, bodyBot - 12, -8, bodyBot - 4); ctx.closePath(); }, '#d9532f', 3.5);
  } else if (sp === 'unicorn') {
    const cols = ['#ff7a7a', '#ffb347', '#ffe066', '#8fd17a', '#7ec8ff', '#b48cff'];
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, bodyBot - 12 + i); ctx.quadraticCurveTo(-34, bodyBot - 20 + i * 4 + Math.sin(t * 4 + i) * 4, -42, bodyBot + i * 3); ctx.stroke(); });
  }
}
function drawHead2(sp, hy, p, t) {
  if (!['hedgehog', 'pig', 'croc', 'monkey', 'lion', 'dragon', 'unicorn'].includes(sp)) return false;
  if (sp === 'hedgehog') {
    for (let i = 0; i < 5; i++) { const a = Math.PI * 0.55 + i * 0.32; shape(() => { ctx.moveTo(Math.cos(a - 0.2) * 20, hy + Math.sin(a - 0.2) * 20 - 6); ctx.lineTo(Math.cos(a) * 40, hy + Math.sin(a) * 36 - 10); ctx.lineTo(Math.cos(a + 0.2) * 20, hy + Math.sin(a + 0.2) * 20 - 6); ctx.closePath(); }, '#5a3d24', 3); }
    headBall(0, hy, 23, 22, '#8a5a33');
    shape(() => { ctx.moveTo(-2, hy - 14); ctx.quadraticCurveTo(22, hy - 10, 36, hy + 6); ctx.quadraticCurveTo(18, hy + 22, -2, hy + 16); ctx.closePath(); }, '#f1dcb0', 4);
    ell(36, hy + 5, 4.5, 4, INK, 0);
    ell(-6, hy - 18, 6, 6, '#8a5a33', 3);
    animalFace(p, t, 8, 19, hy - 4, hy + 13);
  } else if (sp === 'pig') {
    for (const [ex, rot] of [[-14, -0.5], [10, 0.4]]) { ctx.save(); ctx.translate(ex, hy - 18); ctx.rotate(rot); shape(() => { ctx.moveTo(-8, 4); ctx.lineTo(0, -12); ctx.lineTo(8, 4); ctx.closePath(); }, '#e8a898', 3.5); ctx.restore(); }
    headBall(2, hy, 26, 23, '#e8a898');
    ell(26, hy + 6, 9, 8, '#f0b8a8', 3.5); ell(24, hy + 6, 1.8, 2.5, INK, 0); ell(29, hy + 6, 1.8, 2.5, INK, 0);
    animalFace(p, t, 4, 15, hy - 6, hy + 15);
    ctx.save(); ctx.translate(0, hy - 20); ctx.rotate(-0.1);
    ell(0, 4, 22, 5, '#1b1b26', 3); shape(() => { ctx.moveTo(-13, 4); ctx.quadraticCurveTo(-13, -14, 0, -14); ctx.quadraticCurveTo(13, -14, 13, 4); ctx.closePath(); }, '#1b1b26', 3);
    ctx.restore();
  } else if (sp === 'croc') {
    shape(() => { ctx.moveTo(-20, hy - 6); ctx.quadraticCurveTo(-18, hy - 22, 6, hy - 18); ctx.lineTo(42, hy - 4); ctx.quadraticCurveTo(48, hy + 4, 40, hy + 10); ctx.lineTo(-10, hy + 18); ctx.quadraticCurveTo(-24, hy + 12, -20, hy - 6); }, '#5f9a4a', 5);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, hy + 6); ctx.lineTo(40, hy + 4); ctx.stroke();
    for (let x = 6; x < 38; x += 8) shape(() => { ctx.moveTo(x, hy + 5); ctx.lineTo(x + 3, hy + 11); ctx.lineTo(x + 6, hy + 5); ctx.closePath(); }, '#fbf7ee', 1.5);
    ell(40, hy - 4, 2, 2, INK, 0);
    for (const ex of [0, 14]) ell(ex, hy - 18, 8, 8, '#5f9a4a', 3.5);
    if (p.dead) animalFace(p, t, 0, 14, hy - 18, 0); else { pieEye(0, hy - 18, 5, 6.5, 0.8, p.aimY || 0, { lw: 2 }); pieEye(14, hy - 18, 5, 6.5, 0.8, p.aimY || 0, { lw: 2 }); }
  } else if (sp === 'monkey') {
    ell(-22, hy + 2, 10, 11, '#8a5a33', 4); ell(-22, hy + 2, 5, 6, '#e9c9a0', 0);
    headBall(2, hy, 24, 23, '#8a5a33');
    shape(() => { ctx.moveTo(10, hy - 16); ctx.quadraticCurveTo(-4, hy - 18, -2, hy - 2); ctx.quadraticCurveTo(-4, hy + 18, 14, hy + 18); ctx.quadraticCurveTo(30, hy + 18, 28, hy + 2); ctx.quadraticCurveTo(30, hy - 18, 10, hy - 16); }, '#e9c9a0', 3.5);
    animalFace(p, t, 6, 18, hy - 5, hy + 10);
    ctx.save(); ctx.translate(2, hy - 22); ctx.rotate(0.15);
    rrect(-11, -12, 22, 14, 3, '#c8323a', 3); ctx.fillStyle = '#f1c94a'; ctx.fillRect(-11, -2, 22, 3); ell(0, -13, 3, 3, '#f1c94a', 1.5);
    ctx.restore();
  } else if (sp === 'lion') {
    const n = 12;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.3; ell(Math.cos(a) * 26, hy + Math.sin(a) * 26, 12, 12, '#a8622e', 3.5); }
    headBall(2, hy, 24, 23, '#d9a441');
    shape(() => { ctx.moveTo(6, hy + 2); ctx.quadraticCurveTo(24, hy - 2, 30, hy + 8); ctx.quadraticCurveTo(20, hy + 20, 6, hy + 16); ctx.closePath(); }, '#f1dcb0', 3.5);
    shape(() => { ctx.moveTo(24, hy + 1); ctx.lineTo(32, hy + 1); ctx.lineTo(28, hy + 7); ctx.closePath(); }, '#5a2a14', 2);
    animalFace(p, t, 4, 16, hy - 6, hy + 13);
    ctx.save(); ctx.translate(2, hy - 26);
    shape(() => { ctx.moveTo(-12, 4); ctx.lineTo(-12, -8); ctx.lineTo(-6, -2); ctx.lineTo(0, -12); ctx.lineTo(6, -2); ctx.lineTo(12, -8); ctx.lineTo(12, 4); ctx.closePath(); }, '#f1c94a', 2.5);
    ell(0, 0, 2.5, 2.5, '#c8323a', 1.5);
    ctx.restore();
  } else if (sp === 'dragon') {
    for (const [ex, rot] of [[-10, -0.5], [6, -0.1]]) { ctx.save(); ctx.translate(ex, hy - 18); ctx.rotate(rot); shape(() => { ctx.moveTo(-5, 4); ctx.quadraticCurveTo(-4, -10, 2, -18); ctx.quadraticCurveTo(4, -8, 5, 4); ctx.closePath(); }, '#f6ecd8', 3); ctx.restore(); }
    headBall(0, hy, 24, 22, '#d9532f');
    shape(() => { ctx.moveTo(4, hy - 4); ctx.quadraticCurveTo(28, hy - 8, 36, hy + 6); ctx.quadraticCurveTo(26, hy + 20, 4, hy + 16); ctx.closePath(); }, '#e86a3f', 4);
    ell(30, hy + 2, 2, 2, INK, 0);
    animalFace(p, t, 2, 14, hy - 7, hy + 13);
    if (Math.sin(t * 2) > 0.8) part({ type: 'puff', x: p.x + (p.facing || 1) * 36, y: p.y + hy + 2, vx: (p.facing || 1) * 30, vy: -40, color: '#9a9088', size: 5, life: 0.5 });
  } else if (sp === 'unicorn') {
    const cols = ['#ff7a7a', '#ffb347', '#ffe066', '#8fd17a', '#7ec8ff', '#b48cff'];
    cols.forEach((c, i) => ell(-16 + i * 2, hy - 12 + i * 5, 9, 7, c, 2, -0.5));
    headBall(2, hy, 23, 22, '#fbf7ee');
    ell(22, hy + 8, 12, 10, '#fbf7ee', 4); ell(28, hy + 9, 1.8, 2.5, INK, 0);
    shape(() => { ctx.moveTo(-2, hy - 18); ctx.lineTo(10, hy - 50); ctx.lineTo(10, hy - 16); ctx.closePath(); }, '#f1c94a', 3);
    ctx.strokeStyle = 'rgba(120,80,20,.6)'; ctx.lineWidth = 1.5; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1 + i * 2, hy - 18 - i * 8); ctx.lineTo(10, hy - 22 - i * 8); ctx.stroke(); }
    animalFace(p, t, 2, 13, hy - 6, hy + 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const ex of [2, 13]) { ctx.beginPath(); ctx.moveTo(ex + 4, hy - 14); ctx.lineTo(ex + 8, hy - 18); ctx.stroke(); }
  }
  return true;
}
function drawNewBullet(b, t) {
  const k = b.kind;
  if (!['quill', 'spikeball', 'mud', 'truffle', 'acorn', 'chomp', 'tailwhip', 'tooth', 'banana', 'coconut', 'claw', 'star', 'prism', 'flame'].includes(k)) return false;
  const a = Math.atan2(b.vy, b.vx);
  ctx.save(); ctx.translate(b.x, b.y);
  if (k === 'quill') { ctx.rotate(a); shape(() => { ctx.moveTo(-14, -2.5); ctx.lineTo(14, 0); ctx.lineTo(-14, 2.5); ctx.closePath(); }, '#5a3d24', 2); ctx.fillStyle = '#f1dcb0'; ctx.fillRect(-14, -2, 6, 4); }
  else if (k === 'spikeball') { ctx.rotate(b.t * 12); shape(() => { for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, r = i % 2 ? b.r * 0.65 : b.r; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); }, '#5a3d24', 3); ell(0, 0, b.r * 0.45, b.r * 0.45, '#8a5a33', 0); }
  else if (k === 'mud' || k === 'truffle') { ctx.rotate(b.t * 6); shape(() => { for (let i = 0; i < 9; i++) { const q = i / 9 * TAU, r = b.r * (i % 2 ? 0.8 : 1.05); ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); }, k === 'mud' ? '#7a4a26' : '#3a2614', 3); shine(-b.r * 0.3, -b.r * 0.3, b.r * 0.25, b.r * 0.15, 0.35); }
  else if (k === 'acorn') { ctx.rotate(b.t * 10); ell(0, 3, 8, 9, '#c98a4b', 2.5); rrect(-9, -8, 18, 7, 3, '#7a4a26', 2.5); }
  else if (k === 'chomp') { ctx.rotate(a); const o = Math.abs(Math.sin(b.t * 40)) * 10; shape(() => { ctx.moveTo(-16, -o - 2); ctx.lineTo(16, -2); ctx.lineTo(-16, -o - 14); ctx.closePath(); ctx.moveTo(-16, o + 2); ctx.lineTo(16, 2); ctx.lineTo(-16, o + 14); ctx.closePath(); }, '#fbf7ee', 3); }
  else if (k === 'tailwhip') { ctx.rotate(a); for (let i = 0; i < 3; i++) { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-i * 16, 0, b.r * (1 - i * 0.2), -1.1, 1.1); ctx.stroke(); ctx.strokeStyle = i % 2 ? '#5f9a4a' : '#d9e6a0'; ctx.lineWidth = 5; ctx.stroke(); } }
  else if (k === 'tooth') { ctx.rotate(b.t * 12); shape(() => { ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(0, 9); ctx.closePath(); }, '#fbf7ee', 2.5); }
  else if (k === 'banana') { ctx.rotate(b.t * 16); const s = b.r / 15; ctx.scale(s, s); shape(() => { ctx.moveTo(-16, -4); ctx.quadraticCurveTo(0, 16, 16, -4); ctx.quadraticCurveTo(0, 6, -16, -4); }, '#ffe066', 3); ell(-16, -4, 2.5, 2.5, '#5a3d24', 0); }
  else if (k === 'coconut') { ctx.rotate(b.t * 6); ell(0, 0, b.r, b.r, '#6b4424', 3.5); for (const [x, y] of [[-4, -3], [4, -3], [0, 4]]) ell(x, y, 2, 2, '#3a2614', 0); }
  else if (k === 'claw') { ctx.rotate(a); ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const o of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(-14, o - 4); ctx.quadraticCurveTo(0, o + 4, 14, o); ctx.stroke(); } }
  else if (k === 'star') { ctx.rotate(t * 8); const r = b.big ? b.r : b.r; ctx.globalAlpha = 0.35; ell(0, 0, r * 1.5, r * 1.5, '#b48cff', 0); ctx.globalAlpha = 1; star4(0, 0, r, '#fff6c8'); star4(0, 0, r * 0.45, '#ffe066'); }
  else if (k === 'prism') { ctx.rotate(a); shape(() => { ctx.moveTo(-12, 0); ctx.lineTo(0, -6); ctx.lineTo(12, 0); ctx.lineTo(0, 6); ctx.closePath(); }, ['#ff7a7a', '#ffe066', '#7ec8ff'][b.variant || 0], 2.5); }
  else if (k === 'flame') { ctx.rotate(-Math.PI / 2); ctx.scale(1.6, 1.6); drawFlame(0, 12, 1, t + b.x, 0); }
  ctx.restore();
  return true;
}

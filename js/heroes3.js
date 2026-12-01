// ===== Critter Cabaret — ten more stars (original designs): Pablo the dog, Sebastian the cat, Enrique the parrot and friends =====
'use strict';
const NEW3 = ['dog', 'cat', 'parrot', 'rabbit', 'frog', 'bear', 'bat', 'koala', 'wolf', 'phoenix'];
Object.assign(CHARS, {
  dog:     { name: 'Pablo',     kind: 'Dog',     blurb: 'A loyal pup with a red collar and a golden bone tag.', shot: ['#fbf3e0', '#c98a4b'], hud: '#a8622e', card: '#8a5a33' },
  cat:     { name: 'Sebastian', kind: 'Cat',     blurb: 'A tuxedo cat in a top hat. Always the gentleman.',     shot: ['#ff9ab0', '#c8323a'], hud: '#3a3040', card: '#2a2430' },
  parrot:  { name: 'Enrique',   kind: 'Parrot',  blurb: 'A loud, proud parrot who never forgets a tune.',        shot: ['#ffe066', '#2e8a4a'], hud: '#d9324a', card: '#a8243a' },
  rabbit:  { name: 'Clover',    kind: 'Rabbit',  blurb: 'A carrot-crunching bunny with springy feet.',          shot: ['#ffb347', '#ff7a1a'], hud: '#7aa36b', card: '#5f8a4a' },
  frog:    { name: 'Jasper',    kind: 'Frog',    blurb: 'A crooner from the lily pond.',                        shot: ['#e9f0b0', '#7aa36b'], hud: '#4f8f3a', card: '#3f6e34' },
  bear:    { name: 'Barnaby',   kind: 'Bear',    blurb: 'A big softie with a honey pot and a mean hug.',        shot: ['#ffd15a', '#d99a1a'], hud: '#7a4a26', card: '#5a3418' },
  bat:     { name: 'Velvet',    kind: 'Bat',     blurb: 'A midnight singer who sees with her ears.',            shot: ['#d2b0ff', '#8a4fd1'], hud: '#4a3a5a', card: '#3a2a4a' },
  koala:   { name: 'Gumdrop',   kind: 'Koala',   blurb: 'A sleepy koala who throws a mean gumnut.',             shot: ['#c9e6a0', '#5f9a4a'], hud: '#6b7390', card: '#5a6280' },
  wolf:    { name: 'Luna',      kind: 'Wolf',    blurb: 'A silver wolf who howls at the moon on cue.',          shot: ['#e8f7ff', '#7ec8ff'], hud: '#5a6270', card: '#3a4250' },
  phoenix: { name: 'Blaze',     kind: 'Phoenix', blurb: 'A legendary firebird. Rises from every fall.',         shot: ['#ffe066', '#ff7a1a'], hud: '#d9532f', card: '#a8322a' }
});
CHAR_ORDER.push(...NEW3);
Object.assign(SPECIES, {
  dog:     { body: '#c98a4b', belly: '#fbf3e0', shoe: '#3a2614', arm: '#a8703a' },
  cat:     { body: '#1d1a1c', belly: '#fbf7ee', shoe: '#fbf7ee', arm: INK },
  parrot:  { body: '#d9324a', belly: '#ffe066', shoe: '#3e7cc9', arm: '#2e8a4a' },
  rabbit:  { body: '#c9b8a6', belly: '#fbf7ee', shoe: '#7aa36b', arm: '#a8968a' },
  frog:    { body: '#7aa36b', belly: '#e9f0b0', shoe: '#c8323a', arm: '#5f8a4a' },
  bear:    { body: '#7a4a26', belly: '#d9a46a', shoe: '#3a2614', arm: '#5a3418' },
  bat:     { body: '#4a3a5a', belly: '#9c7bb5', shoe: '#1d1a1c', arm: '#3a2a4a' },
  koala:   { body: '#9aa3ad', belly: '#e9e4f0', shoe: '#5a3d24', arm: '#7d858f' },
  wolf:    { body: '#8a93a0', belly: '#e9eef2', shoe: '#2a2f3a', arm: '#6b7380' },
  phoenix: { body: '#ff7a1a', belly: '#ffe066', shoe: '#c8323a', arm: '#d9532f' }
});
const STATS3 = {
  dog:     { hp: 4, speed: 1.08, jump: 1.0,  power: 1.0,  dash: 1.05, pros: '4 HP · Quick on his paws', cons: 'No special tricks' },
  cat:     { hp: 3, speed: 1.12, jump: 1.15, power: 1.05, dash: 1.1,  pros: 'Nimble · Jumps high · Fast', cons: 'Only 3 HP' },
  parrot:  { hp: 3, speed: 1.0,  jump: 1.05, power: 1.08, dash: 1.0,  glide: true, pros: 'Glides · Sound rings pass through', cons: 'Only 3 HP' },
  rabbit:  { hp: 3, speed: 1.1,  jump: 1.2,  power: 0.92, dash: 1.0,  pros: 'Jumps very high · Quick', cons: 'Weaker hits' },
  frog:    { hp: 3, speed: 1.0,  jump: 1.25, power: 1.0,  dash: 0.95, pros: 'Huge jump · Strong tongue', cons: 'Tongue has short reach' },
  bear:    { hp: 5, speed: 0.82, jump: 0.9,  power: 1.2,  dash: 0.9,  pros: '5 HP · Heavy hits', cons: 'Slow · Low jump' },
  bat:     { hp: 3, speed: 1.05, jump: 1.0,  power: 1.0,  dash: 1.1,  glide: true, pros: 'Glides on wings · Echoes hit twice', cons: 'Only 3 HP' },
  koala:   { hp: 4, speed: 0.92, jump: 0.95, power: 1.05, dash: 1.0,  pros: '4 HP · Steady', cons: 'A bit slow' },
  wolf:    { hp: 4, speed: 1.15, jump: 1.1,  power: 1.12, dash: 1.15, pros: 'Fast · Strong · Long dash', cons: 'Bite has short reach' },
  phoenix: { hp: 4, speed: 1.1,  jump: 1.15, power: 1.15, dash: 1.1,  glide: true, pros: 'Glides · Homing flames · Top stats', cons: 'Super hard to find' }
};
Object.assign(CHAR_RARITY, { rabbit: 'common', frog: 'common', dog: 'rare', bat: 'rare', koala: 'rare', cat: 'epic', parrot: 'epic', bear: 'epic', wolf: 'legendary', phoenix: 'mythic' });
// rarer stars hit harder (the same bonus the first fifteen got in collect.js)
for (const c in STATS3) { STATS3[c].power = Math.round(STATS3[c].power * rarityOf(c).power * 100) / 100; STATS[c] = STATS3[c]; }
Object.assign(TALENTS, {
  dog:     { id: 'parryHeal',  name: 'Good Boy',       desc: 'Every 3rd parry heals 1 HP' },
  cat:     { id: 'crit15',     name: 'Lucky Whiskers', desc: '15% of hits do double damage' },
  parrot:  { id: 'longSuper',  name: 'Encore Squawk',  desc: 'Supers last 50% longer' },
  rabbit:  { id: 'jump',       name: 'Super Hop',      desc: 'Jumps 15% higher' },
  frog:    { id: 'secondLife', name: 'Lucky Lily Pad', desc: 'Once per fight, a knockout leaves you with 1 HP' },
  bear:    { id: 'hp',         name: 'Hibernate',      desc: '+1 extra HP' },
  bat:     { id: 'fastDash',   name: 'Night Flight',   desc: 'Dash recharges twice as fast' },
  koala:   { id: 'shield',     name: 'Thick Fur',      desc: 'The first hit in every fight is blocked' },
  wolf:    { id: 'crit20',     name: 'Alpha Howl',     desc: '20% of hits do double damage' },
  phoenix: { id: 'secondLife', name: 'Rebirth',        desc: 'Once per fight, a knockout leaves you with 1 HP' }
});

// ---------- attacks ----------
const fan = (dx, dy, n, step, f) => { const a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * step; f(Math.cos(a), Math.sin(a), i); } };
Object.assign(KITS, {
  dog: { attack: 'Bone Toss', ex: 'Big Bark', sup: 'Puppy Pile', rate: 0.17, superType: 'barrage', barKind: 'bone', desc: 'Spinning bones in a low arc. Steady damage.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1150, vy: dy * 1150 - 120, g: 500, dmg: 5.4, r: 14, kind: 'bone', life: 1.6 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 760, vy: dy * 760, dmg: 6, r: 56, kind: 'trumpet', life: 1.4, pierce: 0.1, hits: 8 }); },
    alt: { name: 'Tennis Ball', desc: 'Bouncy balls that bounce off walls and floor.', rate: 0.2,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1100, vy: dy * 1100, g: 900, bounce: 1, dmg: 4.4, r: 12, kind: 'tball', life: 2 }); } } },
  cat: { attack: 'Yarn Ball', ex: 'Nine Lives', sup: 'Moonlight Serenade', rate: 0.14, superType: 'beam', desc: 'Yarn balls that curve a little toward the boss.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1100, vy: dy * 1100, dmg: 4.2, r: 13, kind: 'yarn', life: 1.6, homing: 2.5 }); },
    exFire(p, dx, dy, mx, my) { fan(dx, dy, 9, 0.09, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 1100, vy: cy * 1100, dmg: 4.5, r: 16, kind: 'yarn', big: 1, life: 1.4, homing: 3 })); },
    alt: { name: 'Scratch', desc: 'Three quick scratches up close. Very strong.', rate: 0.2,
      fire(p, dx, dy, mx, my) { fan(dx, dy, 3, 0.2, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 1200, vy: cy * 1200, dmg: 4.4, r: 18, kind: 'claw', life: 0.24 })); } } },
  parrot: { attack: 'Squawk Rings', ex: 'Tropical Twister', sup: 'Fruit Salad', rate: 0.18, superType: 'rain', rainKind: 'fruit', desc: 'Loud rings that pass through and hit twice.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1000, vy: dy * 1000, dmg: 3.6, r: 20, kind: 'hoot', life: 1, pierce: 0.15, hits: 2 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 500, vy: dy * 500, dmg: 4, r: 44, kind: 'twister', life: 2.6, pierce: 0.2, hits: 10 }); },
    alt: { name: 'Seed Spitter', desc: 'A fast stream of seeds. Long range.', rate: 0.07,
      fire(p, dx, dy, mx, my) { const a = Math.atan2(dy, dx) + rnd(-0.06, 0.06); addBullet({ x: mx, y: my, vx: Math.cos(a) * 1600, vy: Math.sin(a) * 1600, dmg: 1.9, r: 8, kind: 'seed', life: 0.9 }); } } },
  rabbit: { attack: 'Carrot Darts', ex: 'Carrot Volley', sup: 'Carrot Rain', rate: 0.11, superType: 'rain', rainKind: 'carrot', desc: 'Fast, straight carrots. Long range.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1500, vy: dy * 1500, dmg: 3.4, r: 11, kind: 'carrot', life: 1 }); },
    exFire(p, dx, dy, mx, my) { fan(dx, dy, 6, 0.12, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 1300, vy: cy * 1300, dmg: 6, r: 16, kind: 'carrot', big: 1, life: 1.2 })); },
    alt: { name: 'Clover Toss', desc: 'Lucky clovers that drift toward the boss.', rate: 0.22,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 650, vy: dy * 650, dmg: 4.6, r: 14, kind: 'leaf', variant: 1, life: 2.4, homing: 4 }); } } },
  frog: { attack: 'Tongue Lash', ex: 'Fly Swarm', sup: 'Pond Splash', rate: 0.19, superType: 'wave', waveCol: '#7aa36b', desc: 'A sticky tongue. Huge damage, short reach.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1400, vy: dy * 1400, dmg: 7.4, r: 20, kind: 'tongue', life: 0.22 }); },
    exFire(p, dx, dy, mx, my) { fan(dx, dy, 6, 0.5, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 600, vy: cy * 600, dmg: 7, r: 14, kind: 'fly', life: 2.8, homing: 6 })); },
    alt: { name: 'Lily Pads', desc: 'Lily pads that skip along the floor.', rate: 0.24,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1000, vy: dy * 1000 - 100, g: 1200, bounce: 1, dmg: 5.2, r: 16, kind: 'lily', life: 2 }); } } },
  bear: { attack: 'Honey Pot', ex: 'Beehive Bomb', sup: 'Honey Geysers', rate: 0.26, superType: 'erupt', eruptKind: 'honey', desc: 'Heavy honey pots in an arc.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 900, vy: dy * 900 - 260, g: 1000, dmg: 10, r: 16, kind: 'honey', life: 2 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 760, vy: dy * 760 - 300, g: 1000, dmg: 30, r: 28, kind: 'honey', big: 1, life: 2.2, split: 6 }); },
    alt: { name: 'Salmon Slap', desc: 'A flying fish. Medium range, strong.', rate: 0.28,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1200, vy: dy * 1200, dmg: 9, r: 18, kind: 'fish', life: 0.6 }); } } },
  bat: { attack: 'Echo Pulse', ex: 'Moon Drop', sup: 'Midnight Beam', rate: 0.15, superType: 'beam', desc: 'Echoes that pass through and hit twice.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1200, vy: dy * 1200, dmg: 3.2, r: 18, kind: 'hoot', life: 0.8, pierce: 0.15, hits: 2 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 420, vy: dy * 420, dmg: 4, r: 40, kind: 'moonorb', life: 3, pierce: 0.25, hits: 9 }); },
    alt: { name: 'Night Darts', desc: 'Three purple darts in a fan.', rate: 0.16,
      fire(p, dx, dy, mx, my) { fan(dx, dy, 3, 0.12, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 1500, vy: cy * 1500, dmg: 2.4, r: 9, kind: 'seed', variant: 1, life: 0.7 })); } } },
  koala: { attack: 'Gumnut Toss', ex: 'Big Snooze', sup: 'Leaf Storm', rate: 0.14, superType: 'rain', rainKind: 'leaf', desc: 'Quick gumnuts. Straight and steady.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1300, vy: dy * 1300, dmg: 4.4, r: 11, kind: 'acorn', life: 1.2 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 820, vy: dy * 820 - 300, g: 1000, dmg: 28, r: 24, kind: 'coconut', life: 2, split: 5 }); },
    alt: { name: 'Leaf Spread', desc: 'Three leaves in a fan. Short range.', rate: 0.15,
      fire(p, dx, dy, mx, my) { fan(dx, dy, 3, 0.18, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 1200, vy: cy * 1200, dmg: 2.8, r: 12, kind: 'leaf', life: 0.45 })); } } },
  wolf: { attack: 'Moon Fang', ex: 'Full Moon', sup: 'Pack Charge', rate: 0.17, superType: 'quake', desc: 'Fast bites. Strong, short reach.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1400, vy: dy * 1400, dmg: 6.6, r: 22, kind: 'chomp', life: 0.25 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 520, vy: dy * 520, dmg: 6, r: 46, kind: 'moonorb', life: 2.6, pierce: 0.2, hits: 9 }); },
    alt: { name: 'Howl', desc: 'A long howl that passes through and hits three times.', rate: 0.3,
      fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 800, vy: dy * 800, dmg: 3.8, r: 26, kind: 'hoot', life: 1.6, pierce: 0.15, hits: 3 }); } } },
  phoenix: { attack: 'Flame Feathers', ex: 'Rebirth Blast', sup: 'Firestorm', rate: 0.12, superType: 'erupt', eruptKind: 'flame', desc: 'Burning feathers that chase the boss.',
    fire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 1000, vy: dy * 1000, dmg: 3.8, r: 12, kind: 'ember', life: 2, homing: 6 }); },
    exFire(p, dx, dy, mx, my) { addBullet({ x: mx, y: my, vx: dx * 900, vy: dy * 900, dmg: 28, r: 32, kind: 'ex', life: 1.6, split: 8 }); },
    alt: { name: 'Fire Spread', desc: 'Five short flames in a fan.', rate: 0.2,
      fire(p, dx, dy, mx, my) { fan(dx, dy, 5, 0.13, (cx, cy) => addBullet({ x: mx, y: my, vx: cx * 950, vy: cy * 950, dmg: 2.4, r: 15, kind: 'wild', life: 0.35 })); } } }
});

// ---------- art: things behind the body (tails, wings) ----------
const _drawBack2 = drawBack2;
drawBack2 = function (sp, bodyTop, bodyBot, hy, t) {
  if (!NEW3.includes(sp)) return _drawBack2(sp, bodyTop, bodyBot, hy, t);
  const tail = (col, w, wag) => { ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 4; ctx.beginPath(); ctx.moveTo(-12, bodyBot - 10); ctx.quadraticCurveTo(-36, bodyBot - 14 + wag, -40, bodyBot - 40 + wag); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  const wing = (col, pts) => { const flap = Math.sin(t * 8) * 0.22; ctx.save(); ctx.translate(-6, bodyTop + 8); ctx.rotate(-0.35 + flap); shape(() => { ctx.moveTo(0, 0); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.closePath(); }, col, 3.5); ctx.restore(); };
  if (sp === 'dog') tail('#c98a4b', 6, Math.sin(t * 14) * 8);
  else if (sp === 'cat') tail('#1d1a1c', 6, Math.sin(t * 3) * 10);
  else if (sp === 'wolf') { shape(() => { ctx.moveTo(-10, bodyBot - 14); ctx.quadraticCurveTo(-44, bodyBot - 20 + Math.sin(t * 4) * 5, -50, bodyBot - 2); ctx.quadraticCurveTo(-30, bodyBot + 2, -8, bodyBot - 4); ctx.closePath(); }, '#8a93a0', 4); ell(-48, bodyBot - 4, 6, 5, '#e9eef2', 0); }
  else if (sp === 'rabbit') ell(-17, bodyBot - 10, 9, 9, '#fbf7ee', 3.5);
  else if (sp === 'bear') ell(-16, bodyBot - 8, 6, 6, '#7a4a26', 3);
  else if (sp === 'koala') ell(-15, bodyBot - 8, 5, 5, '#9aa3ad', 3);
  else if (sp === 'parrot') { wing('#2e8a4a', [[-34, -10], [-40, 14], [-28, 30], [-10, 22]]); shape(() => { ctx.moveTo(-8, bodyBot - 6); ctx.lineTo(-30, bodyBot + 20); ctx.lineTo(-18, bodyBot + 22); ctx.lineTo(-4, bodyBot); ctx.closePath(); }, '#3e7cc9', 3); }
  else if (sp === 'bat') wing('#3a2a4a', [[-26, -26], [-34, -6], [-48, -8], [-40, 10], [-50, 22], [-12, 20]]);
  else if (sp === 'phoenix') {
    wing('#ff9a1f', [[-30, -30], [-30, -10], [-46, -10], [-34, 6], [-44, 20], [-10, 18]]);
    for (let i = 0; i < 3; i++) shape(() => { const y = bodyBot - 8 + i * 6; ctx.moveTo(-8, y); ctx.quadraticCurveTo(-30, y + 6 + Math.sin(t * 6 + i) * 5, -46 + i * 4, y + 18); ctx.quadraticCurveTo(-26, y + 4, -6, y + 4); ctx.closePath(); }, ['#ffe066', '#ff9a1f', '#d9532f'][i], 2.5);
  }
};

// ---------- art: heads ----------
const _drawHead2 = drawHead2;
drawHead2 = function (sp, hy, p, t) {
  if (!NEW3.includes(sp)) return _drawHead2(sp, hy, p, t);
  if (sp === 'dog') {
    headBall(2, hy, 24, 23, '#c98a4b');
    shape(() => { ctx.moveTo(8, hy + 2); ctx.quadraticCurveTo(30, hy - 2, 36, hy + 8); ctx.quadraticCurveTo(30, hy + 20, 8, hy + 18); ctx.closePath(); }, '#fbf3e0', 4);
    ell(35, hy + 4, 5.5, 4.5, INK, 0);
    ell(-2, hy - 8, 9, 8, '#8a5a33', 0); // a brown patch over one eye
    animalFace(p, t, 4, 16, hy - 6, hy + 13);
    // floppy ears at the back of the head (clear of the eyes)
    for (const [ex, rot] of [[-20, 0.45], [-8, 0.2]]) { ctx.save(); ctx.translate(ex, hy - 16); ctx.rotate(rot + Math.sin(t * 6) * 0.06); shape(() => { ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-12, 16, -4, 30); ctx.quadraticCurveTo(6, 28, 8, 4); ctx.closePath(); }, '#6b4424', 3.5); ctx.restore(); }
    // red collar with a golden bone tag
    rrect(-14, hy + 20, 30, 7, 3, '#c8323a', 2.5);
    ctx.save(); ctx.translate(4, hy + 31); rrect(-6, -2.5, 12, 5, 2, '#f1c94a', 1.5); ell(-6, -2, 2.5, 2.5, '#f1c94a', 1.5); ell(-6, 2, 2.5, 2.5, '#f1c94a', 1.5); ell(6, -2, 2.5, 2.5, '#f1c94a', 1.5); ell(6, 2, 2.5, 2.5, '#f1c94a', 1.5); ctx.restore();
  } else if (sp === 'cat') {
    for (const [ex, rot] of [[-14, -0.3], [12, 0.25]]) { ctx.save(); ctx.translate(ex, hy - 16); ctx.rotate(rot); shape(() => { ctx.moveTo(-10, 6); ctx.lineTo(0, -18); ctx.lineTo(10, 6); ctx.closePath(); }, '#1d1a1c', 4); shape(() => { ctx.moveTo(-5, 3); ctx.lineTo(0, -9); ctx.lineTo(5, 3); ctx.closePath(); }, '#ff9ab0', 0); ctx.restore(); }
    headBall(2, hy, 25, 23, '#1d1a1c');
    shape(() => { ctx.moveTo(4, hy + 2); ctx.quadraticCurveTo(22, hy - 4, 32, hy + 8); ctx.quadraticCurveTo(22, hy + 20, 4, hy + 16); ctx.closePath(); }, '#fbf7ee', 3);
    shape(() => { ctx.moveTo(27, hy + 3); ctx.lineTo(33, hy + 3); ctx.lineTo(30, hy + 8); ctx.closePath(); }, '#ff9ab0', 2);
    if (p.dead) animalFace(p, t, 4, 16, hy - 6, 0, { xcol: '#fbf7ee' });
    else { pieEye(4, hy - 6, 5.5, 8, 0.8, p.aimY || 0, { lw: 0, white: '#e8f08a' }); pieEye(16, hy - 6, 5.5, 8, 0.8, p.aimY || 0, { lw: 0, white: '#e8f08a' }); }
    ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 1.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(26, hy + 10); ctx.lineTo(44, hy + 8 + s * 5); ctx.stroke(); }
    // top hat and monocle
    ctx.save(); ctx.translate(0, hy - 22); ctx.rotate(-0.12);
    ell(0, 2, 24, 5, '#1b1b26', 3); rrect(-14, -24, 28, 26, 3, '#1b1b26', 3); ctx.fillStyle = '#c8323a'; ctx.fillRect(-14, -6, 28, 5);
    ctx.restore();
    ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(16, hy - 6, 9, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(16, hy + 3); ctx.quadraticCurveTo(14, hy + 14, 8, hy + 20); ctx.stroke();
  } else if (sp === 'parrot') {
    for (let i = 0; i < 3; i++) shape(() => { ctx.moveTo(-6 + i * 6, hy - 18); ctx.quadraticCurveTo(-14 + i * 4, hy - 36 - i * 2, -22 + i * 6, hy - 40 + i * 4); ctx.quadraticCurveTo(-8 + i * 6, hy - 30, 2 + i * 6, hy - 18); ctx.closePath(); }, ['#2e8a4a', '#ffe066', '#3e7cc9'][i], 2.5);
    headBall(2, hy, 24, 23, '#d9324a');
    ell(8, hy - 4, 10, 11, '#fbf7ee', 0);
    // a big curved beak
    shape(() => { ctx.moveTo(18, hy - 8); ctx.quadraticCurveTo(42, hy - 10, 40, hy + 14); ctx.quadraticCurveTo(34, hy + 6, 18, hy + 8); ctx.closePath(); }, '#f1dc8a', 3.5);
    shape(() => { ctx.moveTo(18, hy + 6); ctx.quadraticCurveTo(30, hy + 8, 32, hy + 16); ctx.quadraticCurveTo(22, hy + 18, 16, hy + 12); ctx.closePath(); }, '#3a2614', 3);
    animalFace(p, t, 2, 12, hy - 6, 0, { noMouth: true });
    // little green bow tie
    shape(() => { ctx.moveTo(2, hy + 24); ctx.lineTo(-8, hy + 18); ctx.lineTo(-8, hy + 30); ctx.closePath(); ctx.moveTo(2, hy + 24); ctx.lineTo(12, hy + 18); ctx.lineTo(12, hy + 30); ctx.closePath(); }, '#2e8a4a', 2.5);
  } else if (sp === 'rabbit') {
    for (const [ex, rot] of [[-10, -0.18], [6, 0.12]]) { ctx.save(); ctx.translate(ex, hy - 18); ctx.rotate(rot + Math.sin(t * 3 + ex) * 0.05); ell(0, -20, 8, 24, '#c9b8a6', 4); ell(0, -18, 4, 16, '#ffb0c0', 0); ctx.restore(); }
    headBall(2, hy, 24, 22, '#c9b8a6');
    ell(20, hy + 8, 12, 9, '#fbf7ee', 0);
    ell(30, hy + 3, 4, 3.5, '#ff7a9a', 2);
    animalFace(p, t, 4, 16, hy - 6, hy + 12);
    rrect(18, hy + 13, 9, 7, 2, '#fbf7ee', 2); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(22.5, hy + 13); ctx.lineTo(22.5, hy + 20); ctx.stroke();
  } else if (sp === 'frog') {
    for (const ex of [-2, 18]) { ell(ex, hy - 14, 12, 12, '#7aa36b', 4.5); }
    ell(6, hy + 2, 30, 20, '#7aa36b', 5);
    ell(10, hy + 10, 22, 9, '#e9f0b0', 0);
    if (p.dead) animalFace(p, t, -2, 18, hy - 14, 0);
    else { pieEye(-2, hy - 14, 7, 8, 0.8, p.aimY || 0, { lw: 0 }); pieEye(18, hy - 14, 7, 8, 0.8, p.aimY || 0, { lw: 0 }); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, hy + 4); ctx.quadraticCurveTo(12, hy + (p.hurtFace > 0 ? 2 : 18), 34, hy + 4); ctx.stroke();
    // a little red bow tie
    shape(() => { ctx.moveTo(6, hy + 24); ctx.lineTo(-4, hy + 18); ctx.lineTo(-4, hy + 30); ctx.closePath(); ctx.moveTo(6, hy + 24); ctx.lineTo(16, hy + 18); ctx.lineTo(16, hy + 30); ctx.closePath(); }, '#c8323a', 2.5);
  } else if (sp === 'bear') {
    for (const ex of [-17, 15]) { ell(ex, hy - 20, 10, 10, '#7a4a26', 4); ell(ex, hy - 20, 5, 5, '#d9a46a', 0); }
    headBall(1, hy, 27, 25, '#7a4a26');
    ell(18, hy + 8, 13, 10, '#d9a46a', 3.5);
    ell(26, hy + 3, 5.5, 4.5, INK, 0);
    animalFace(p, t, 2, 14, hy - 6, hy + 14);
    // sailor neckerchief
    shape(() => { ctx.moveTo(-14, hy + 22); ctx.lineTo(18, hy + 22); ctx.lineTo(2, hy + 36); ctx.closePath(); }, '#3e7cc9', 3);
  } else if (sp === 'bat') {
    for (const [ex, rot] of [[-14, -0.35], [12, 0.3]]) { ctx.save(); ctx.translate(ex, hy - 16); ctx.rotate(rot); shape(() => { ctx.moveTo(-10, 6); ctx.lineTo(-2, -26); ctx.lineTo(10, 6); ctx.closePath(); }, '#4a3a5a', 4); shape(() => { ctx.moveTo(-5, 3); ctx.lineTo(-1, -14); ctx.lineTo(5, 3); ctx.closePath(); }, '#c9a0d0', 0); ctx.restore(); }
    headBall(2, hy, 23, 22, '#4a3a5a');
    ell(14, hy + 6, 12, 9, '#9c7bb5', 0);
    ell(26, hy + 3, 3.5, 3, INK, 0);
    animalFace(p, t, 4, 16, hy - 6, hy + 11);
    for (const fx of [10, 18]) shape(() => { ctx.moveTo(fx - 2, hy + 14); ctx.lineTo(fx + 2, hy + 14); ctx.lineTo(fx, hy + 20); ctx.closePath(); }, '#fbf7ee', 1.5);
  } else if (sp === 'koala') {
    for (const ex of [-22, 20]) { ell(ex, hy - 10, 15, 14, '#9aa3ad', 4.5); ell(ex, hy - 9, 9, 8, '#e9e4f0', 0); }
    headBall(0, hy, 25, 23, '#9aa3ad');
    animalFace(p, t, -1, 23, hy - 8, 0, { noMouth: true });
    ell(11, hy + 5, 7, 10, '#2a2a30', 3);
    shine(9, hy + 1, 2.5, 2, 0.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(11, hy + 17, 5, 0.3, Math.PI - 0.3); ctx.stroke();
    // a sprig of eucalyptus behind one ear
    shape(() => { ctx.moveTo(-26, hy - 22); ctx.quadraticCurveTo(-36, hy - 36, -22, hy - 40); ctx.quadraticCurveTo(-20, hy - 30, -26, hy - 22); }, '#5f9a4a', 2.5);
  } else if (sp === 'wolf') {
    for (const [ex, rot] of [[-14, -0.25], [10, 0.2]]) { ctx.save(); ctx.translate(ex, hy - 18); ctx.rotate(rot); shape(() => { ctx.moveTo(-9, 6); ctx.lineTo(0, -22); ctx.lineTo(9, 6); ctx.closePath(); }, '#8a93a0', 4); shape(() => { ctx.moveTo(-4, 3); ctx.lineTo(0, -11); ctx.lineTo(4, 3); ctx.closePath(); }, '#3a4250', 0); ctx.restore(); }
    headBall(0, hy, 24, 23, '#8a93a0');
    shape(() => { ctx.moveTo(4, hy); ctx.quadraticCurveTo(30, hy - 6, 40, hy + 6); ctx.quadraticCurveTo(32, hy + 18, 4, hy + 18); ctx.closePath(); }, '#e9eef2', 4);
    ell(39, hy + 4, 5, 4, INK, 0);
    animalFace(p, t, 4, 16, hy - 7, hy + 13);
    // a crescent moon pendant
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, hy + 22); ctx.quadraticCurveTo(2, hy + 30, 12, hy + 22); ctx.stroke();
    ell(2, hy + 30, 5, 5, '#f1c94a', 2); ell(4, hy + 28, 4, 4, '#8a93a0', 0);
  } else if (sp === 'phoenix') {
    for (let i = 0; i < 4; i++) { const fl = Math.sin(t * 10 + i) * 3; shape(() => { ctx.moveTo(-14 + i * 7, hy - 16); ctx.quadraticCurveTo(-20 + i * 6, hy - 34 - fl, -12 + i * 8, hy - 44 - fl + i * 3); ctx.quadraticCurveTo(-6 + i * 7, hy - 30, -4 + i * 7, hy - 16); ctx.closePath(); }, ['#d9532f', '#ff7a1a', '#ff9a1f', '#ffe066'][i], 2.5); }
    headBall(2, hy, 23, 22, '#ff7a1a');
    ell(8, hy + 4, 12, 12, '#ffe066', 0);
    shape(() => { ctx.moveTo(18, hy - 4); ctx.lineTo(38, hy + 3); ctx.lineTo(18, hy + 10); ctx.closePath(); }, '#f1c94a', 3);
    animalFace(p, t, 2, 13, hy - 6, 0, { noMouth: true });
    if (Math.random() < 0.15) part({ type: 'star', x: p.x + rnd(-20, 20), y: p.y + hy - 30, vx: rnd(-30, 30), vy: -80, color: pick(['#ffe066', '#ff9a1f']), size: 5, life: 0.5 });
  }
  return true;
};

// ---------- art: the new projectiles ----------
const NEW3_SHOTS = ['bone', 'tball', 'yarn', 'twister', 'fruit', 'seed', 'carrot', 'leaf', 'tongue', 'lily', 'fly', 'honey', 'fish', 'ember'];
const _drawNewBullet = drawNewBullet;
drawNewBullet = function (b, t) {
  const k = b.kind;
  if (!NEW3_SHOTS.includes(k)) return _drawNewBullet(b, t);
  const a = Math.atan2(b.vy, b.vx), s = b.big ? 1.4 : 1;
  ctx.save(); ctx.translate(b.x, b.y);
  if (k === 'bone') { ctx.rotate(b.t * 14); ctx.scale(s, s); rrect(-12, -3.5, 24, 7, 3, '#fbf3e0', 2.5); for (const x of [-12, 12]) for (const y of [-4, 4]) ell(x, y, 4.5, 4.5, '#fbf3e0', 2.5); }
  else if (k === 'tball') { ctx.rotate(b.t * 10); ell(0, 0, b.r, b.r, '#d9f060', 3); ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-b.r, 0, b.r * 0.9, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(b.r, 0, b.r * 0.9, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); }
  else if (k === 'yarn') { ctx.rotate(b.t * 8); ell(0, 0, b.r, b.r, '#ff7a9a', 3); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.8, b.r * 0.35, i * 1, 0, TAU); ctx.stroke(); } ctx.strokeStyle = '#ff7a9a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-b.r, 0); ctx.quadraticCurveTo(-b.r - 10, 8, -b.r - 16, 2); ctx.stroke(); }
  else if (k === 'twister') { for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#2e8a4a' : '#ffe066'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(Math.sin(t * 12 + i) * 6, -b.r + i * b.r * 0.6, b.r * (0.4 + i * 0.2), 8, 0, 0, TAU); ctx.stroke(); } }
  else if (k === 'fruit') { const v = b.variant || 0; ctx.rotate(b.t * 4); ell(0, 0, b.r, b.r, ['#ff9a1f', '#d9324a', '#ffe066', '#7aa36b'][v], 3.5); shape(() => { ctx.moveTo(0, -b.r); ctx.quadraticCurveTo(8, -b.r - 10, 14, -b.r - 4); ctx.quadraticCurveTo(6, -b.r, 0, -b.r); }, '#4f8f3a', 2); }
  else if (k === 'seed') { ctx.rotate(a); ell(0, 0, 7, 4, b.variant ? '#9b6bff' : '#f1dc8a', 2); }
  else if (k === 'carrot') { ctx.rotate(k === 'carrot' && b.fromSky ? Math.PI / 2 : a); ctx.scale(s, s); shape(() => { ctx.moveTo(-14, -6); ctx.lineTo(16, 0); ctx.lineTo(-14, 6); ctx.closePath(); }, '#ff8a1f', 2.5); for (const y of [-4, 0, 4]) shape(() => { ctx.moveTo(-14, y); ctx.lineTo(-24, y - 4); ctx.lineTo(-22, y + 2); ctx.closePath(); }, '#5f9a4a', 1.5); }
  else if (k === 'leaf') { ctx.rotate(b.t * 6 + (b.variant || 0)); if (b.variant === 1) { for (let i = 0; i < 3; i++) { const q = i / 3 * TAU; ell(Math.cos(q) * 7, Math.sin(q) * 7, 7, 7, '#5fbf4a', 2); } } else shape(() => { ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -10, 12, 0); ctx.quadraticCurveTo(0, 10, -12, 0); }, '#7aa36b', 2.5); }
  else if (k === 'tongue') { ctx.rotate(a); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(12, 0); ctx.stroke(); ctx.strokeStyle = '#ff7a9a'; ctx.lineWidth = 6; ctx.stroke(); ell(14, 0, 9, 8, '#ff7a9a', 3); }
  else if (k === 'lily') { ctx.rotate(b.t * 5); shape(() => { ctx.moveTo(0, 0); ctx.arc(0, 0, b.r, 0.4, TAU - 0.1); ctx.closePath(); }, '#5f9a4a', 3); ell(-2, -2, 4, 4, '#ff9ab0', 1.5); }
  else if (k === 'fly') { const w = Math.sin(t * 50) * 4; ell(-3, -6 - w, 5, 7, 'rgba(230,240,255,.8)', 1.5); ell(3, -6 + w, 5, 7, 'rgba(230,240,255,.8)', 1.5); ell(0, 0, 6, 5, '#2a2a30', 2); }
  else if (k === 'honey') { if (b.big === 2) ctx.scale(1.6, 2.2); else ctx.rotate(b.t * 5); const r = b.big === 1 ? 22 : 14; rrect(-r, -r * 0.8, r * 2, r * 1.8, r * 0.5, '#d99a1a', 3.5); ell(0, -r * 0.85, r * 0.9, r * 0.3, '#ffd15a', 3); ctx.fillStyle = '#ffd15a'; ctx.fillRect(-r * 0.5, -r * 0.6, r * 0.3, r * 0.8); }
  else if (k === 'fish') { ctx.rotate(a); ctx.scale(b.vx < 0 ? 1 : 1, 1); shape(() => { ctx.moveTo(-20, 0); ctx.quadraticCurveTo(0, -12, 18, 0); ctx.quadraticCurveTo(0, 12, -20, 0); }, '#ff9a8a', 3); shape(() => { ctx.moveTo(-18, 0); ctx.lineTo(-28, -8); ctx.lineTo(-28, 8); ctx.closePath(); }, '#ff9a8a', 2.5); ell(10, -2, 2, 2, INK, 0); }
  else if (k === 'ember') { const r = b.r; ctx.rotate(a + Math.PI / 2); ctx.globalAlpha = 0.35; ell(0, 0, r * 1.6, r * 1.6, '#ff9a1f', 0); ctx.globalAlpha = 1; shape(() => { ctx.moveTo(-r * 0.7, -r * 0.2); ctx.quadraticCurveTo(-r, r, 0, r * 1.8); ctx.quadraticCurveTo(r, r, r * 0.7, -r * 0.2); ctx.quadraticCurveTo(0, -r, -r * 0.7, -r * 0.2); }, '#ff7a1a', 2.5); ell(0, 0, r * 0.4, r * 0.5, '#ffe066', 0); }
  ctx.restore();
  return true;
};

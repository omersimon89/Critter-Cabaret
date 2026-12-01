// ===== Critter Cabaret — the playable animal stars (original rubber-hose designs) =====
'use strict';
const CHARS = {
  panda:   { name: 'Panko',  kind: 'Panda',   blurb: 'A cheerful panda with a red bow tie.',       shot: ['#ffe066', '#ff9a1f'], hud: '#c8323a', card: '#a31d27' },
  turtle:  { name: 'Shelby', kind: 'Turtle',  blurb: 'A slow talker in a straw boater. Quick shot!', shot: ['#c8ff6a', '#4f9d3a'], hud: '#3f7d34', card: '#3f7d34' },
  fox:     { name: 'Fennel', kind: 'Fox',     blurb: 'A sly fox in a green scarf.',                shot: ['#ffd1a0', '#ff7a1a'], hud: '#c4622d', card: '#c4622d' },
  penguin: { name: 'Pebble', kind: 'Penguin', blurb: 'A tiny sailor who waddles with style.',       shot: ['#bfe8ff', '#4aa3ff'], hud: '#2f6e9e', card: '#2f6e9e' },
  elephant:{ name: 'Tuba',   kind: 'Elephant', blurb: 'A big-hearted elephant in a tiny red fez.',  shot: ['#f1dc8a', '#d9b779'], hud: '#6b7390', card: '#6b7390' },
  owl:     { name: 'Olive',  kind: 'Owl',     blurb: 'A wise night owl with a sharp aim.',          shot: ['#fff1a8', '#c9a24a'], hud: '#8a5a33', card: '#5a3d6b' },
  raccoon: { name: 'Rascal', kind: 'Raccoon', blurb: 'A masked scamp who throws whatever he finds.', shot: ['#e9dcc0', '#9aa3ad'], hud: '#4a4d55', card: '#4a4d55' },
  kangaroo:{ name: 'Kip',    kind: 'Kangaroo', blurb: 'A bouncy boxer with a mean right hook.',     shot: ['#ffd1a0', '#c8323a'], hud: '#c98a4b', card: '#a8622e' }
};
const CHAR_ORDER = ['panda', 'turtle', 'fox', 'penguin', 'elephant', 'owl', 'raccoon', 'kangaroo'];
// strengths and weaknesses: hp = hearts, the rest multiply the base values (1 = average)
const STATS = {
  panda:    { hp: 3, speed: 1.0,  jump: 1.0,  power: 1.0,  dash: 1.0,  pros: 'Good at everything', cons: 'Not the best at anything' },
  turtle:   { hp: 4, speed: 0.85, jump: 0.92, power: 1.0,  dash: 0.9,  shellDash: true, pros: '4 HP · Untouchable while dashing (shell)', cons: 'Slow walker · Short jumps' },
  fox:      { hp: 3, speed: 1.18, jump: 1.06, power: 0.88, dash: 1.15, pros: 'Fastest runner · Long dash', cons: 'Weaker hits' },
  penguin:  { hp: 3, speed: 1.0,  jump: 0.88, power: 1.05, dash: 1.4,  pros: 'Belly-slide dash goes very far', cons: 'Low jump' },
  elephant: { hp: 5, speed: 0.72, jump: 0.84, power: 1.3,  dash: 0.8,  pros: 'Most HP (5) · Hits the hardest', cons: 'Slowest · Lowest jump · Short dash' },
  owl:      { hp: 2, speed: 1.0,  jump: 1.1,  power: 1.12, dash: 1.0,  glide: true, pros: 'Hold jump to glide · Strong hits', cons: 'Only 2 HP' },
  raccoon:  { hp: 3, speed: 1.1,  jump: 1.0,  power: 0.95, dash: 1.0,  meter: 1.35, pros: 'Super meter fills 35% faster · Quick', cons: 'Slightly weaker hits' },
  kangaroo: { hp: 3, speed: 1.02, jump: 1.25, power: 1.15, dash: 1.0,  pros: 'Highest jump · Strong punches', cons: 'Main attack has very short reach' }
};
const statOf = p => STATS[p && p.char] || STATS.panda;
// 1-5 dots for the select screen
const statDots = v => clamp(Math.round((v - 0.7) / 0.13) + 1, 1, 5);
const SPECIES = {
  panda:   { body: '#1d1a1c', belly: '#fbf7ee', shoe: '#c8323a', arm: INK },
  turtle:  { body: '#7fbf5a', belly: '#f1dc8a', shoe: '#7a4a26', arm: '#4f8f3a' },
  fox:     { body: '#e2742f', belly: '#fbf7ee', shoe: '#3a2614', arm: INK },
  penguin: { body: '#1f2433', belly: '#fbf7ee', shoe: '#f19a2a', arm: INK },
  elephant:{ body: '#9aa3ad', belly: '#c9d0d6', shoe: '#5a2a14', arm: '#7d858f' },
  owl:     { body: '#8a5a33', belly: '#f1dcb0', shoe: '#e0a030', arm: '#6b4424' },
  raccoon: { body: '#7d7f86', belly: '#d9d9d9', shoe: '#2a1f3a', arm: INK },
  kangaroo:{ body: '#c98a4b', belly: '#f1dcb0', shoe: '#7a4a26', arm: '#a8703a' }
};
function drawHero(p, t, opts = {}) {
  if (p.plane && typeof drawPlane === 'function') { drawPlane(p, t); return; }
  const sp = SPECIES[p.char] ? p.char : 'panda';
  drawAnimal(p, t, opts, sp);
}
// a round head with soft shading underneath and a shine on top
function headBall(x, y, rx, ry, col) {
  ell(x, y, rx, ry, col, 0);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip();
  ctx.globalAlpha = 0.17; ell(x - rx * 0.5, y + ry * 0.8, rx * 1.15, ry * 0.7, INK, 0);
  ctx.restore();
  ell(x, y, rx, ry, null, 5);
  shine(x - rx * 0.38, y - ry * 0.55, rx * 0.3, ry * 0.16, 0.42, -0.45);
}
// arms and legs with an ink outline, so coloured limbs read clearly
function limb(x1, y1, cx, cy, x2, y2, w, col) {
  if (col === INK) { hose(x1, y1, cx, cy, x2, y2, w + 1, INK); return; }
  hose(x1, y1, cx, cy, x2, y2, w + 4, INK); hose(x1, y1, cx, cy, x2, y2, w - 0.5, col);
}
// a pear-shaped torso with a belly patch, soft shading on the back and a shine on the front
function drawTorso(cy, tw, th, body, belly) {
  const top = cy - th, bot = cy + th;
  const path = () => { ctx.moveTo(0, top); ctx.bezierCurveTo(tw * 0.95, top, tw * 1.18, bot - th * 0.45, tw * 0.92, bot - 3); ctx.quadraticCurveTo(0, bot + 6, -tw * 0.92, bot - 3); ctx.bezierCurveTo(-tw * 1.18, bot - th * 0.45, -tw * 0.95, top, 0, top); ctx.closePath(); };
  shape(path, body, 0);
  ctx.save(); ctx.beginPath(); path(); ctx.clip();
  ell(4, cy + 3, tw * 0.64, th - 5, belly, 0);
  ctx.globalAlpha = 0.2; ell(-tw * 1.05, cy + 6, tw * 0.75, th * 1.3, INK, 0);
  ctx.restore();
  shape(path, null, 4.5);
  shine(tw * 0.4, top + th * 0.5, 3.5, 8, 0.38, -0.25);
}
// a shared rubber-hose body; each species supplies its own head, back and extras
function drawAnimal(p, t, opts, sp) {
  const S_ = SPECIES[sp];
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.inv > 0 && !p.superT && Math.floor(p.inv * 18) % 2 === 0) ctx.globalAlpha = 0.35;
  const f = p.facing || 1;
  ctx.scale(f, 1);
  const sq = p.sq || 0;
  let sx = 1 - sq * 0.6, sy = 1 + sq;
  if (p.dashT > 0) { sx *= 1.2; sy *= 0.88; ctx.rotate(0.18); }
  if (p.parryT > 0) ctx.rotate((0.22 - p.parryT) * 28);
  ctx.scale(sx, sy);
  const air = !p.onGround && !opts.idle, run = Math.abs(p.vx) > 5 && p.onGround && p.dashT <= 0;
  const duck = p.duck, ph = (p.runT || 0) * 13;
  const bob = run ? Math.abs(Math.sin(ph)) * -4 : Math.sin(t * 5 + CHAR_ORDER.indexOf(sp)) * 1.5;
  const bodyTop = duck ? -48 : -70 + bob, bodyBot = duck ? -12 : -24 + bob;
  const hy = bodyTop - 24;
  // things behind the body: tail or shell
  if (sp === 'fox') {
    const wag = Math.sin(t * 6) * 0.25;
    ctx.save(); ctx.translate(-14, bodyBot - 6); ctx.rotate(-0.9 + wag);
    shape(() => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -30, -4, -52); ctx.quadraticCurveTo(14, -40, 12, 0); ctx.closePath(); }, '#e2742f', 4);
    shape(() => { ctx.moveTo(-4, -52); ctx.quadraticCurveTo(-8, -40, -2, -36); ctx.quadraticCurveTo(8, -38, 7, -44); ctx.closePath(); }, '#fbf7ee', 3);
    ctx.restore();
  } else if (sp === 'panda') {
    ell(-15, bodyBot - 10, 7, 7, '#1d1a1c', 3);
  } else if (sp === 'penguin') {
    shape(() => { ctx.moveTo(-10, bodyBot); ctx.lineTo(-24, bodyBot + 4); ctx.lineTo(-12, bodyBot - 10); ctx.closePath(); }, '#1f2433', 3);
  } else if (sp === 'raccoon') {
    // ringed tail
    ctx.save(); ctx.translate(-14, bodyBot - 8); ctx.rotate(-1.0 + Math.sin(t * 4) * 0.2);
    ctx.beginPath(); ctx.ellipse(0, -24, 10, 26, 0, 0, TAU); ctx.fillStyle = '#7d7f86'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#2a2a30'; for (let k = 0; k < 4; k++) ctx.fillRect(-12, -46 + k * 12, 24, 6); ctx.restore();
    ell(0, -24, 10, 26, null, 4);
    ctx.restore();
  } else if (sp === 'kangaroo') {
    // thick tail for balance
    shape(() => { ctx.moveTo(-10, bodyBot - 14); ctx.quadraticCurveTo(-40, bodyBot - 4, -46, bodyBot + 8); ctx.quadraticCurveTo(-30, bodyBot + 6, -6, bodyBot); ctx.closePath(); }, '#c98a4b', 4);
  } else if (sp === 'elephant') {
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, bodyBot - 10); ctx.quadraticCurveTo(-24, bodyBot - 4, -22, bodyBot + 4); ctx.stroke();
  }
  if (typeof drawBack2 === 'function') drawBack2(sp, bodyTop, bodyBot, hy, t);
  // legs + shoes
  let fA, fB;
  if (air) { fA = [-12, -14]; fB = [12, -22]; }
  else if (duck) { fA = [-16, 0]; fB = [16, 0]; }
  else if (run) { fA = [Math.sin(ph) * 20, -Math.max(0, Math.cos(ph)) * 12]; fB = [-Math.sin(ph) * 20, -Math.max(0, -Math.cos(ph)) * 12]; }
  else { fA = [-9, 0]; fB = [9, 0]; }
  for (const [fx, fy] of [fA, fB]) {
    limb(fx > 0 ? 6 : -6, bodyBot + 2, fx * 0.4 + 6, (bodyBot + fy) / 2, fx, fy - 6, 7, S_.arm);
    if (sp === 'penguin') shape(() => { ctx.moveTo(fx - 6, fy - 3); ctx.lineTo(fx + 18, fy - 3); ctx.lineTo(fx + 12, fy - 10); ctx.lineTo(fx - 4, fy - 10); ctx.closePath(); }, S_.shoe, 3);
    else {
      ell(fx + 5, fy - 5, 13, 7.5, S_.shoe, 3.5);
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(fx + 5, fy - 5, 10, 4.5, 0, 0.35, Math.PI - 0.35); ctx.stroke(); // the sole
      shine(fx + 9, fy - 8, 5, 2, 0.4, 0);
    }
  }
  // back arm
  const sh = bodyTop + 12, swing = run ? Math.sin(ph) * 14 : 0;
  limb(-10, sh, -20, sh + 10, -22 - swing, sh + 22, 7, S_.arm);
  glove(-22 - swing, sh + 24, 8, Math.PI / 2); // the cuff points back up the arm
  if (sp === 'kangaroo') ell(-22 - swing, sh + 24, 11, 10, '#c8323a', 3.5);
  // turtle shell sits on the back
  if (sp === 'turtle') {
    ctx.save(); ctx.translate(-10, (bodyTop + bodyBot) / 2);
    ell(0, 0, 22, (bodyBot - bodyTop) / 2 + 8, '#8a5a2b', 4.5);
    ctx.strokeStyle = 'rgba(40,20,5,.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(10, 0); ctx.lineTo(6, 14); ctx.lineTo(-6, 14); ctx.lineTo(-10, 0); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
  // torso + belly
  const tw = sp === 'penguin' ? 20 : 17;
  drawTorso((bodyTop + bodyBot) / 2, tw, (bodyBot - bodyTop) / 2 + 4, S_.body, S_.belly);
  if (sp === 'turtle') { ctx.strokeStyle = 'rgba(120,90,20,.6)'; ctx.lineWidth = 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-4, (bodyTop + bodyBot) / 2 + k * 9); ctx.lineTo(12, (bodyTop + bodyBot) / 2 + k * 9); ctx.stroke(); } }
  // neckwear
  if (sp === 'panda') shape(() => { ctx.moveTo(2, bodyTop + 2); ctx.lineTo(-9, bodyTop - 5); ctx.lineTo(-9, bodyTop + 9); ctx.closePath(); ctx.moveTo(2, bodyTop + 2); ctx.lineTo(13, bodyTop - 5); ctx.lineTo(13, bodyTop + 9); ctx.closePath(); }, '#c8323a', 3);
  if (sp === 'fox') { rrect(-14, bodyTop - 4, 30, 10, 5, '#4f8f3a', 3); shape(() => { ctx.moveTo(-10, bodyTop + 4); ctx.lineTo(-18, bodyTop + 22); ctx.lineTo(-6, bodyTop + 18); ctx.closePath(); }, '#4f8f3a', 3); }
  if (sp === 'owl') { ctx.strokeStyle = 'rgba(107,68,36,.7)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { const yy = bodyTop + 14 + k * 9; ctx.beginPath(); ctx.moveTo(-2, yy); ctx.lineTo(4, yy + 4); ctx.lineTo(10, yy); ctx.stroke(); } }
  if (sp === 'kangaroo') { ctx.strokeStyle = 'rgba(120,70,30,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, bodyBot - 14); ctx.quadraticCurveTo(5, bodyBot - 6, 14, bodyBot - 14); ctx.stroke(); }
  if (sp === 'raccoon') rrect(-13, bodyTop - 3, 28, 8, 4, '#c8323a', 2.5);
  if (sp === 'penguin') { shape(() => { ctx.moveTo(-14, bodyTop - 2); ctx.lineTo(16, bodyTop - 2); ctx.lineTo(4, bodyTop + 12); ctx.closePath(); }, '#3e7c99', 3); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-10, bodyTop + 1, 22, 2); }
  // head
  drawAnimalHead(sp, hy, p, t);
  // gun arm
  let ax = p.aimX ?? 1, ay = p.aimY ?? 0;
  if (opts.idle) { ax = 0.6; ay = 0.4; }
  const lax = ax * f, hx = 10 + lax * 28, hy2 = sh + 4 + ay * 28;
  limb(8, sh, 10 + lax * 14, sh + 8 + ay * 10, hx, hy2, 7, S_.arm);
  glove(hx, hy2, 9, Math.atan2(ay, lax), true);
  if (typeof drawHeldSword === 'function' && game && game.kitOverride && game.players && game.players.includes(p)) drawHeldSword(hx, hy2, Math.atan2(ay, lax), p.shootT > 0);
  if (sp === 'kangaroo') { ell(hx + lax * 4, hy2 + ay * 4, 12, 11, '#c8323a', 3.5); shine(hx + lax * 4 + 3, hy2 + ay * 4 - 4, 4, 2, 0.5); }
  if (p.shootT > 0) { ctx.save(); ctx.translate(hx + lax * 22, hy2 + ay * 22); ctx.rotate(t * 30); star4(0, 0, 13, CHARS[sp].shot[0]); ctx.restore(); }
  ctx.restore();
  if (p.dashT > 0) {
    ctx.save(); ctx.strokeStyle = 'rgba(27,18,9,.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const yy = p.y - 20 - i * 22; ctx.beginPath(); ctx.moveTo(p.x - f * 40, yy); ctx.lineTo(p.x - f * (90 + i * 15), yy); ctx.stroke(); }
    ctx.restore();
  }
  if (p.parryT > 0) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = PINK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y - 60, 58, 0, TAU); ctx.stroke(); ctx.restore(); }
}
function animalFace(p, t, e1, e2, ey, mouthY, opts = {}) {
  if (p.dead) {
    ctx.strokeStyle = opts.xcol || INK; ctx.lineWidth = 4;
    for (const ex of [e1, e2]) { ctx.beginPath(); ctx.moveTo(ex - 5, ey - 5); ctx.lineTo(ex + 5, ey + 5); ctx.moveTo(ex + 5, ey - 5); ctx.lineTo(ex - 5, ey + 5); ctx.stroke(); }
    return;
  }
  const blink = (Math.floor(t * 10 + e1) % 39) === 0;
  pieEye(e1, ey, 6, 9, 0.8, p.aimY || 0, { lw: 3, closed: blink });
  pieEye(e2, ey, 6, 9, 0.8, p.aimY || 0, { lw: 3, closed: blink });
  // rosy cheek
  ctx.save(); ctx.globalAlpha = 0.32; ell(e2 + 8, ey + 12, 5.5, 3.5, '#ff5a6e', 0); ctx.restore();
  if (opts.noMouth) return;
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
  if (p.hurtFace > 0) { ctx.moveTo(e1, mouthY + 4); ctx.quadraticCurveTo((e1 + e2) / 2 + 2, mouthY - 2, e2 + 3, mouthY + 4); }
  else { ctx.moveTo(e1 - 2, mouthY); ctx.quadraticCurveTo((e1 + e2) / 2 + 2, mouthY + 9, e2 + 4, mouthY); }
  ctx.stroke();
}
function drawAnimalHead(sp, hy, p, t) {
  if (typeof drawHead2 === 'function' && drawHead2(sp, hy, p, t)) return;
  if (sp === 'panda') {
    for (const ex of [-16, 14]) ell(ex, hy - 22, 10, 10, '#1d1a1c', 4);
    headBall(0, hy, 27, 25, '#fbf7ee');
    ell(6, hy - 3, 8, 11, '#1d1a1c', 0, -0.3); ell(19, hy - 3, 7, 10, '#1d1a1c', 0, 0.3);
    if (p.dead) animalFace(p, t, 6, 19, hy - 3, 0, { xcol: '#fbf7ee' });
    else { pieEye(6, hy - 3, 4.5, 7, 0.8, p.aimY || 0, { lw: 0 }); pieEye(19, hy - 3, 4.2, 6.5, 0.8, p.aimY || 0, { lw: 0 }); }
    ell(22, hy + 7, 5, 4, '#1d1a1c', 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
    if (p.hurtFace > 0) { ctx.moveTo(8, hy + 17); ctx.quadraticCurveTo(14, hy + 12, 21, hy + 17); } else { ctx.moveTo(8, hy + 13); ctx.quadraticCurveTo(15, hy + 20, 23, hy + 13); }
    ctx.stroke();
  } else if (sp === 'turtle') {
    headBall(4, hy + 2, 26, 23, '#7fbf5a');
    animalFace(p, t, 6, 18, hy - 2, hy + 12);
    ell(25, hy + 3, 2, 2, INK, 0);
    // straw boater hat
    ctx.save(); ctx.translate(2, hy - 18); ctx.rotate(-0.1);
    ell(0, 2, 30, 6, '#e8c46a', 3.5);
    rrect(-18, -14, 36, 16, 4, '#e8c46a', 3.5);
    ctx.fillStyle = '#c8323a'; ctx.fillRect(-18, -4, 36, 5); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-18, -4, 36, 5);
    ctx.restore();
  } else if (sp === 'fox') {
    for (const [ex, rot] of [[-14, -0.35], [12, 0.3]]) { ctx.save(); ctx.translate(ex, hy - 18); ctx.rotate(rot); shape(() => { ctx.moveTo(-10, 6); ctx.lineTo(0, -22); ctx.lineTo(10, 6); ctx.closePath(); }, '#e2742f', 4); shape(() => { ctx.moveTo(-5, 3); ctx.lineTo(0, -12); ctx.lineTo(5, 3); ctx.closePath(); }, '#3a2614', 0); ctx.restore(); }
    headBall(0, hy, 25, 23, '#e2742f');
    shape(() => { ctx.moveTo(-4, hy + 4); ctx.quadraticCurveTo(14, hy - 4, 34, hy + 6); ctx.quadraticCurveTo(20, hy + 22, -2, hy + 20); ctx.closePath(); }, '#fbf7ee', 4);
    ell(33, hy + 5, 5, 4, INK, 0);
    animalFace(p, t, 5, 17, hy - 6, hy + 13);
  } else if (sp === 'penguin') {
    headBall(0, hy, 25, 24, '#1f2433');
    shape(() => { ctx.moveTo(-2, hy - 12); ctx.quadraticCurveTo(10, hy - 20, 22, hy - 12); ctx.quadraticCurveTo(26, hy + 4, 18, hy + 16); ctx.quadraticCurveTo(6, hy + 22, -2, hy + 12); ctx.quadraticCurveTo(-6, hy, -2, hy - 12); }, '#fbf7ee', 0);
    animalFace(p, t, 6, 17, hy - 4, 0, { noMouth: true });
    shape(() => { ctx.moveTo(18, hy + 3); ctx.lineTo(34, hy + 7); ctx.lineTo(18, hy + 12); ctx.closePath(); }, '#f19a2a', 3);
    // sailor cap
    ctx.save(); ctx.translate(-2, hy - 20);
    ell(0, 0, 22, 9, '#fbf7ee', 3.5); rrect(-16, -8, 32, 9, 3, '#3e7c99', 3);
    ctx.restore();
  } else if (sp === 'elephant') {
    // big floppy ears behind the head
    const flap = Math.sin(t * 3) * 0.08;
    for (const [ex, s] of [[-22, 1], [20, 0.8]]) { ctx.save(); ctx.translate(ex, hy); ctx.rotate(flap * (ex < 0 ? -1 : 1)); ell(0, 2, 18 * s, 24 * s, '#9aa3ad', 4.5); ell(0, 3, 11 * s, 16 * s, '#e0b0b0', 0); ctx.restore(); }
    headBall(2, hy, 25, 24, '#9aa3ad');
    // curling trunk
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(18, hy + 2); ctx.quadraticCurveTo(36, hy + 10, 34, hy + 26); ctx.quadraticCurveTo(32, hy + 34, 40, hy + 32); ctx.stroke();
    ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 8; ctx.stroke();
    animalFace(p, t, 4, 16, hy - 6, hy + 13, { noMouth: true });
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, hy + 12, 6, 0.3, Math.PI - 0.3); ctx.stroke();
    // tiny red fez
    ctx.save(); ctx.translate(-2, hy - 22); ctx.rotate(-0.15);
    shape(() => { ctx.moveTo(-10, 4); ctx.lineTo(-7, -12); ctx.lineTo(7, -12); ctx.lineTo(10, 4); ctx.closePath(); }, '#c8323a', 3);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(8, -14, 10, -4); ctx.stroke(); ell(10, -3, 2.5, 2.5, '#f1c94a', 1.5);
    ctx.restore();
  } else if (sp === 'owl') {
    for (const ex of [-14, 14]) shape(() => { ctx.moveTo(ex - 8, hy - 16); ctx.lineTo(ex + (ex < 0 ? -6 : 6), hy - 34); ctx.lineTo(ex + 8, hy - 18); ctx.closePath(); }, '#8a5a33', 3.5);
    headBall(2, hy, 27, 25, '#8a5a33');
    // facial discs around the eyes
    for (const ex of [-4, 16]) ell(ex, hy - 2, 12, 13, '#f1dcb0', 2.5);
    if (p.dead) animalFace(p, t, -4, 16, hy - 2, 0);
    else { pieEye(-4, hy - 2, 7.5, 9, 0.8, p.aimY || 0, { lw: 2.5, white: '#fff6c8' }); pieEye(16, hy - 2, 7.5, 9, 0.8, p.aimY || 0, { lw: 2.5, white: '#fff6c8' }); }
    shape(() => { ctx.moveTo(4, hy + 6); ctx.lineTo(12, hy + 6); ctx.lineTo(8, hy + 16); ctx.closePath(); }, '#e0a030', 2.5);
  } else if (sp === 'raccoon') {
    for (const ex of [-16, 12]) ell(ex, hy - 20, 9, 9, '#7d7f86', 4);
    headBall(2, hy, 26, 24, '#7d7f86');
    shape(() => { ctx.moveTo(4, hy + 2); ctx.quadraticCurveTo(18, hy - 2, 32, hy + 6); ctx.quadraticCurveTo(22, hy + 20, 2, hy + 18); ctx.closePath(); }, '#e9e9e9', 3.5);
    // the bandit mask
    rrect(-6, hy - 12, 32, 16, 8, '#1d1a1c', 0);
    if (p.dead) animalFace(p, t, 4, 17, hy - 4, 0, { xcol: '#fbf7ee' });
    else { pieEye(4, hy - 4, 5, 7, 0.8, p.aimY || 0, { lw: 0 }); pieEye(17, hy - 4, 5, 7, 0.8, p.aimY || 0, { lw: 0 }); }
    ell(31, hy + 6, 4.5, 4, INK, 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, hy + 13); ctx.quadraticCurveTo(18, hy + 18, 26, hy + 12); ctx.stroke();
    // newsboy cap
    ctx.save(); ctx.translate(2, hy - 20); ctx.rotate(-0.12);
    shape(() => { ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-18, -12, 4, -12); ctx.quadraticCurveTo(22, -10, 20, 4); ctx.closePath(); }, '#7a5a3a', 3.5);
    shape(() => { ctx.moveTo(10, 2); ctx.quadraticCurveTo(28, 0, 32, 6); ctx.quadraticCurveTo(20, 8, 10, 6); ctx.closePath(); }, '#5a3d24', 3);
    ctx.restore();
  } else if (sp === 'kangaroo') {
    for (const [ex, rot] of [[-12, -0.25], [8, 0.15]]) { ctx.save(); ctx.translate(ex, hy - 20); ctx.rotate(rot); ell(0, -10, 7, 17, '#c98a4b', 4); ell(0, -10, 3.5, 11, '#e0b0b0', 0); ctx.restore(); }
    headBall(0, hy, 23, 22, '#c98a4b');
    shape(() => { ctx.moveTo(6, hy - 2); ctx.quadraticCurveTo(26, hy - 6, 34, hy + 6); ctx.quadraticCurveTo(26, hy + 18, 6, hy + 14); ctx.closePath(); }, '#d9a46a', 4);
    ell(33, hy + 3, 4, 3.5, INK, 0);
    animalFace(p, t, 2, 14, hy - 6, hy + 12);
  }
}
// the revive wisp a fallen partner leaves behind (parry it to bring them back)
function drawWisp(o, t) {
  ctx.save(); ctx.translate(o.x, o.y + Math.sin(o.t * 3) * 6);
  ctx.globalAlpha = 0.85;
  shape(() => { ctx.moveTo(-20, 10); ctx.quadraticCurveTo(-26, -20, 0, -40); ctx.quadraticCurveTo(26, -20, 20, 10); ctx.quadraticCurveTo(10, 26 + Math.sin(o.t * 8) * 6, 0, 18); ctx.quadraticCurveTo(-10, 26 - Math.sin(o.t * 8) * 6, -20, 10); }, PINK, 4);
  pieEye(-7, -12, 5, 7, 0, -0.5, { lw: 2 }); pieEye(7, -12, 5, 7, 0, -0.5, { lw: 2 });
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -2, 5, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore();
}
// small head icon for the death-card progress track
function drawHeroIcon(char, x, y, t) {
  const fake = { char, x, y: y + 58, vx: 0, vy: 0, onGround: true, facing: 1, hp: 3, inv: 0, aimX: 1, aimY: 0, runT: 0, sq: 0 };
  ctx.save(); ctx.translate(x, y); ctx.scale(0.5, 0.5); ctx.translate(-x, -y); drawHero(fake, t, { idle: true }); ctx.restore();
}

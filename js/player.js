// ===== Critter Cabaret — player physics and combat (1 to 3 players); each star's attacks live in kits.js =====
'use strict';
let game = null;
let curOwner = null; // the player currently firing (bullets & meter go to them)

function addBullet(o) {
  o.t = 0; o.dead = false; o.owner = curOwner;
  if (curOwner) o.tint = CHARS[curOwner.char].shot;
  game.bullets.push(o); return o;
}
const hasCharm = c => save.charm === c;

function makePlayer(idx, char, x, level) {
  level = level || levelOf(char);
  return { idx, char, x, level, y: FLOOR, vx: 0, vy: 0, onGround: true, facing: 1, duck: false, lock: false, dashT: 0, dashCd: 0, airDashed: false,
    inv: 0, hp: (STATS[char] || STATS.panda).hp + (hasCharm('heart') ? 1 : 0) + levelHp(level), parryT: 0, attack: 0, canParry: true, coyote: 0, jumpBuf: 0, jumpHeld: false, shootCd: 0, shootT: 0, alt: false, meter: 0,
    exT: 0, superT: 0, runT: 0, sq: 0, aimX: 1, aimY: 0, plat: null, dropT: 0, dead: false, deadT: 0, hurtFace: 0, beam: null, waveX: 0, waveOn: false, superTick: 0 };
}
const alivePlayers = () => game.players.filter(p => !p.dead);
const lookP = () => (game && game.players && (alivePlayers()[0] || game.players[0])) || { x: 300, y: FLOOR };
const playerBox = p => { if (p.plane) return { x: p.x - 34, y: p.y - 58, w: 72, h: 46 }; const h = p.duck ? 46 : 86; return { x: p.x - 17, y: p.y - h, w: 34, h }; };
const parryBox = p => ({ x: p.x - 48, y: p.y - 128, w: 96, h: 136 });
function circRect(c, r) {
  const nx = clamp(c.x, r.x, r.x + r.w), ny = clamp(c.y, r.y, r.y + r.h);
  return (c.x - nx) ** 2 + (c.y - ny) ** 2 < c.r * c.r;
}
const rectRect = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function hzHit(o, box) {
  if (o.dead || o.harmless) return false;
  return o.shape === 'rect' ? rectRect(o, box) : circRect(o, box);
}
function hzHitCircle(o, c) {
  if (o.shape === 'rect') return circRect(c, o);
  return (o.x - c.x) ** 2 + (o.y - c.y) ** 2 < (o.r + c.r) ** 2;
}
function addMeter(v, p) {
  p = p || curOwner || game.players[0];
  if (!p || p.dead) return;
  const before = Math.floor(p.meter);
  p.meter = Math.min(5, p.meter + v);
  if (Math.floor(p.meter) > before) sfx.card();
}

function updatePlayer(p, dt, inp) {
  const g = game;
  if (p.dead) { p.deadT += dt; return; }
  curOwner = p;
  const h = inp.h, pr = inp.p;
  p.inv = Math.max(0, p.inv - dt); p.dashCd -= dt; p.shootCd -= dt; p.shootT -= dt; p.parryT -= dt; p.hurtFace -= dt; p.swapT -= dt;
  const st = statOf(p);
  p.sq *= Math.pow(0.0005, dt);
  if (hasCharm('coffee') && g.state === 'fight') addMeter(0.045 * dt, p);
  if (p.hp <= 1 && Math.random() < 0.15) part({ type: 'ember', x: p.x + rnd(-6, 6), y: p.y - 130, vx: rnd(-20, 20), vy: rnd(-90, -40), color: CHARS[p.char].shot[1], size: 3, life: 0.6 });

  // ---- super: every star has its own (see kits.js) ----
  if (p.superT > 0) {
    p.superT -= dt; p.vx = 0; p.vy = 0;
    updateSuper(p, dt);
    if (p.superT <= 0) { p.beam = null; p.waveOn = false; }
    return;
  }
  // ---- EX recoil hover ----
  if (p.exT > 0) { p.exT -= dt; p.vy = 0; p.x = clamp(p.x - p.facing * 90 * dt, xLo(g), xHi(g)); return; }
  if (g.flight) { updatePlane(p, dt, inp); return; }
  if (g.rhythm) { p.vx = 0; p.vy = 0; p.onGround = true; return; } // the rap battle is played with the arrow keys (bosses6.js)

  const ax = (h.right ? 1 : 0) - (h.left ? 1 : 0), ay = (h.down ? 1 : 0) - (h.up ? 1 : 0);
  p.lock = !!h.lock;
  if (ax && p.dashT <= 0) p.facing = ax;
  p.duck = !!h.down && p.onGround && !p.lock && p.dashT <= 0;

  if (pr.dash && p.dashCd <= 0 && p.dashT <= 0 && (p.onGround || !p.airDashed)) {
    p.dashT = 0.19 * Math.sqrt(st.dash); p.dashCd = talentDashCd(p); if (ax) p.facing = ax;
    if (!p.onGround) p.airDashed = true;
    p.duck = false; sfx.dash(); puff(p.x - p.facing * 20, p.y - 20, 4);
  }
  if (p.onGround) { p.coyote = 0.09; p.canParry = true; } else p.coyote -= dt;
  if (pr.jump) p.jumpBuf = 0.13; else p.jumpBuf -= dt;
  if (p.jumpBuf > 0 && p.coyote > 0 && p.dashT <= 0) {
    if (h.down && p.plat) { p.dropT = 0.25; p.plat = null; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.y += 3; }
    else { p.vy = -1010 * st.jump * talentJump(p); p.onGround = false; p.coyote = 0; p.jumpBuf = 0; p.jumpHeld = true; p.plat = null; p.sq = 0.22; sfx.jump(); puff(p.x, p.y, 3, '#e9dcc0', 12); }
  } else if (pr.jump && !p.onGround && p.coyote <= 0 && p.canParry) {
    p.parryT = 0.22; p.canParry = false; p.jumpBuf = 0;
  }
  if (p.jumpHeld && !h.jump && p.vy < 0) { p.vy *= 0.45; p.jumpHeld = false; }
  if (p.vy >= 0) p.jumpHeld = false;

  if (p.dashT > 0) {
    p.dashT -= dt; p.vx = p.facing * 1080 * Math.sqrt(st.dash); p.vy = 0;
    if (Math.random() < 0.5) part({ type: 'line', x: p.x, y: p.y - rnd(10, 90), vx: p.facing * 900, vy: 0, color: 'rgba(27,18,9,.5)', life: 0.15 });
  } else {
    p.vx = ((p.lock && p.onGround) || p.duck) ? 0 : ax * 430 * st.speed * talentSpeed(p);
    p.vy = Math.min(1500, p.vy + 2700 * dt);
    // the owl glides: hold jump while falling
    if (st.glide && h.jump && !p.onGround && p.vy > 200) { p.vy = 200; if (Math.random() < 0.2) part({ type: 'puff', x: p.x + rnd(-20, 20), y: p.y - 40, vx: 0, vy: -20, color: '#f1dcb0', size: 6, life: 0.4 }); }
  }
  if (p.plat && p.onGround) { p.x += p.plat.dx; p.y = p.plat.y; }
  const yBefore = p.y;
  p.x = clamp(p.x + (p.vx + (p.dashT > 0 ? 0 : g.wind || 0)) * dt, xLo(g), xHi(g));
  p.y += p.vy * dt;
  const was = p.onGround; p.onGround = false; p.dropT -= dt;
  if (p.y >= FLOOR && yBefore <= FLOOR + 2 && !inGap(g, p.x)) { p.y = FLOOR; if (p.vy > 0) p.vy = 0; p.onGround = true; p.plat = null; if (g.scroll && !inGap(g, p.x - 40) && !inGap(g, p.x + 40)) p.safeX = p.x; }
  else if (p.vy >= 0 && p.dropT <= 0) {
    for (const pl of g.plats) {
      if (p.x > pl.x - pl.w / 2 - 8 && p.x < pl.x + pl.w / 2 + 8 && yBefore <= pl.y + 2 && p.y >= pl.y) { p.y = pl.y; p.vy = 0; p.onGround = true; p.plat = pl; break; }
    }
  }
  if (!p.onGround) p.plat = null;
  if ((g.scroll || g.noFloor) && p.y > FLOOR + 220) fellInPit(p);
  if (!was && p.onGround) { p.sq = -0.2; p.airDashed = false; sfx.land(); puff(p.x, p.y, 3, '#e9dcc0', 10); }
  if (p.onGround) p.airDashed = false;
  if (p.onGround && Math.abs(p.vx) > 5) { p.runT += dt; if (Math.random() < 0.08) puff(p.x - p.facing * 10, p.y - 4, 1, '#e9dcc0', 8); }

  let dx, dy;
  // a mouse aims anywhere: the star faces and shoots toward the pointer
  const ma = inp.mouseAim;
  if (ma) {
    if (ma.dir) { dx = ma.dir[0]; dy = ma.dir[1]; }
    else { dx = ma.x - (p.x - (g.scroll ? g.scroll.camX : 0)); dy = ma.y - (p.y - (p.duck ? 32 : 60)); }
    if (!dx && !dy) dx = p.facing;
    if (p.dashT <= 0 && Math.abs(dx) > (ma.dir ? 0.05 : 4)) p.facing = dx > 0 ? 1 : -1;
  }
  else if (p.duck) { dx = p.facing; dy = 0; }
  else if (p.lock || !p.onGround) { dx = ax; dy = ay; if (!dx && !dy) dx = p.facing; if (p.onGround && dy > 0 && !dx) { dy = 0; dx = p.facing; } }
  else if (h.up) { dx = ax; dy = -1; }
  else { dx = p.facing; dy = 0; }
  const len = Math.hypot(dx, dy); dx /= len; dy /= len;
  p.aimX = dx; p.aimY = dy;
  const mx = p.x + dx * 46, my = p.y - (p.duck ? 32 : 60) + dy * 44;
  const kit = g.kitOverride || KITS[p.char] || KITS.panda; // the pirate fight hands everyone a cutlass instead
  if (pr.swap) { p.attack ^= 1; p.swapT = 1.4; sfx.sel(); }
  const att = p.attack ? kit.alt : kit;
  if (h.shoot && p.shootCd <= 0 && p.dashT <= 0) { att.fire(p, dx, dy, mx, my); p.shootCd = att.rate / (hasUp('tempo') ? 1.15 : 1); p.shootT = 0.07; p.alt = !p.alt; sfx.shoot(); }
  if (pr.ex && p.dashT <= 0 && p.meter >= 1) {
    if (p.meter >= 5) {
      if (p.idx === 0) { rumble(500, 0.6, 1); if (typeof statSuper === 'function') statSuper(); }
      startSuper(p); p.meter = 0; g.cardsUsed += 5; p.inv = Math.max(p.inv, p.superT + 0.4); p.vy = 0; p.dashT = 0;
      sfx.sup(); g.shake = 18; g.flashT = 0.25; part({ type: 'text', text: kit.sup.toUpperCase() + '!', x: p.x, y: p.y - 170, size: 42, color: '#ffe066', life: 1.2 });
    } else {
      p.meter -= 1; g.cardsUsed++; kit.exFire(p, dx, dy, mx, my); p.exT = 0.26; p.vy = 0;
      sfx.ex(); g.shake = 8; burst(mx, my, 8, CHARS[p.char].shot[1], 260);
    }
  }
}

function hurtPlayer(p) {
  const g = game;
  if (p.inv > 0 || p.superT > 0 || p.dead || g.state !== 'fight') return;
  if (p.dashT > 0 && (hasCharm('smoke') || statOf(p).shellDash)) return;
  if (talentBlocksHit(p)) return;
  p.hp--; p.inv = 2.0; p.hurtFace = 0.6; g.hits++;
  if (p.idx === 0) rumble(260, 0.9, 0.6);
  g.freeze = 0.12; g.shake = 14; sfx.hurt();
  burst(p.x, p.y - 60, 10, CHARS[p.char].shot[1], 380);
  if (p.hp <= 0) { if (talentSavesLife(p)) return; killPlayer(p); return; }
  p.vy = -520; p.onGround = false; p.dashT = 0; p.exT = 0;
}
function killPlayer(p) {
  const g = game;
  p.dead = true; p.deadT = 0; p.beam = null; p.superT = 0;
  puff(p.x, p.y - 110, 12, '#8a8378', 24); sfx.boom();
  if (alivePlayers().length) {
    // co-op: leave a pink wisp that the partner can parry to revive
    addHz({ kind: 'wisp', drw: drawWisp, pink: true, noDamage: true, keep: true, noMove: true, x: p.x, y: p.y - 80, r: 26, who: p,
      upd(o, dt) { o.y -= 32 * dt; o.x += Math.sin(o.t * 1.5) * 30 * dt; if (o.y < -60) o.dead = true; },
      onParry(o) { o.dead = true; const q = o.who; q.dead = false; q.hp = 1; q.inv = 2.2; q.x = clamp(o.x, 40, W - 40); q.y = Math.min(FLOOR, o.y + 100); q.vy = -300; q.onGround = false; part({ type: 'text', text: 'BACK IN THE SHOW!', x: o.x, y: o.y - 40, size: 30, color: '#ffe066', life: 1.2 }); } });
    part({ type: 'text', text: 'PARRY THE WISP!', x: p.x, y: p.y - 160, size: 28, color: PINK, life: 1.6 });
    return;
  }
  g.state = 'dead'; g.stT = 0; g.slow = 0.4;
  Music.stop();
}
function doParry(o, p) {
  const g = game;
  if (o.onParry) o.onParry(o); else o.dead = true;
  burst(o.x || p.x, o.y || p.y, 14, PINK, 420);
  part({ type: 'ring', x: p.x, y: p.y - 60, size: 120, color: PINK, life: 0.35 });
  p.vy = -900; p.jumpHeld = false; p.parryT = 0; p.canParry = true; p.airDashed = false;
  p.inv = Math.max(p.inv, 0.25);
  addMeter(1, p); g.parries++; g.freeze = 0.2; sfx.parry();
  if (p.idx === 0 && typeof statParry === 'function') statParry();
  talentOnParry(p);
}

function updateBullets(dt) {
  const g = game, b = g.boss;
  for (const bl of g.bullets) {
    bl.t += dt;
    if (bl.homing && b.alive) {
      const hs = b.hurt(); let best = null, bd = 1e9;
      for (const c of hs) { const d = (c.x - bl.x) ** 2 + (c.y - bl.y) ** 2; if (d < bd) { bd = d; best = c; } }
      for (const o of g.hz) if (o.shootHp > 0 && !o.dead) { const d = (o.x - bl.x) ** 2 + (o.y - bl.y) ** 2; if (d < bd) { bd = d; best = o; } }
      if (best) {
        const sp = Math.hypot(bl.vx, bl.vy), cur = Math.atan2(bl.vy, bl.vx), want = Math.atan2(best.y - bl.y, best.x - bl.x);
        let da = want - cur; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        const na = cur + clamp(da, -bl.homing * dt, bl.homing * dt);
        bl.vx = Math.cos(na) * sp; bl.vy = Math.sin(na) * sp;
      }
    }
    if (bl.g) bl.vy += bl.g * dt;
    if (bl.ret) { bl.vx -= bl.dx * bl.ret * dt; bl.vy -= bl.dy * bl.ret * dt; }
    if (bl.hitCd > 0) bl.hitCd -= dt;
    bl.x += bl.vx * dt; bl.y += bl.vy * dt;
    if (bl.bounce) { if (bl.y > FLOOR - bl.r) { bl.y = FLOOR - bl.r; bl.vy = -Math.abs(bl.vy) * 0.85; } if (bl.x < bl.r || bl.x > W - bl.r) { bl.vx = -bl.vx; bl.x = clamp(bl.x, bl.r, W - bl.r); } }
    const camX = g.scroll ? g.scroll.camX : 0;
    if (bl.t > bl.life || bl.x < camX - 60 || bl.x > camX + W + 60 || (bl.y < -60 && !bl.fromSky) || bl.y > H + 60) { bl.dead = true; continue; }
    if (bl.y > FLOOR + 6 && bl.vy > 0 && !bl.bounce && !g.flight && !inGap(g, bl.x)) { bl.dead = true; puff(bl.x, FLOOR, 1, '#e9dcc0', 8); continue; }
    for (const o of g.hz) {
      if (o.shootHp > 0 && !o.dead && hzHitCircle(o, bl)) {
        o.shootHp -= bl.dmg; o.flash = 0.06; bl.dead = true; sfx.hit();
        if (o.shootHp <= 0) { o.dead = true; o.onKill && o.onKill(o); puff(o.x, o.y, 6); burst(o.x, o.y, 5, '#ffe066', 250); addMeter(0.1, bl.owner); }
        break;
      }
    }
    if (g.pvp && !bl.dead) { for (const q of g.players) { if (q === bl.owner || q.dead) continue; if (circRect(bl, playerBox(q))) { pvpHit(q, bl.dmg * powerOf(bl.owner) * 2.2, bl.owner); sfx.hit(); if (bl.pierce && --bl.hits > 0) bl.hitCd = bl.pierce; else bl.dead = true; break; } } if (bl.dead) continue; }
    if (bl.dead || !b.alive) continue;
    if (bl.hitCd > 0) continue;
    for (const c of b.hurt()) {
      if ((c.x - bl.x) ** 2 + (c.y - bl.y) ** 2 < (c.r + bl.r) ** 2) {
        damageBoss(bl.dmg * dmgMult() * powerOf(bl.owner) * critRoll(bl.owner, bl.x, bl.y), false, bl.owner); sfx.hit();
        if (bl.pierce && --bl.hits > 0) bl.hitCd = bl.pierce; else { bl.dead = true; if (bl.split) splitBullet(bl); }
        const col = bl.tint ? bl.tint[0] : '#ffe066';
        burst(bl.x, bl.y, bl.kind === 'ex' ? 10 : 2, bl.kind === 'ex' ? '#ff9a1f' : col, bl.kind === 'ex' ? 400 : 160, 'star', bl.kind === 'ex' ? 14 : 7);
        if (bl.kind === 'ex') { g.shake = 10; sfx.boom(); }
        break;
      }
    }
  }
  g.bullets = g.bullets.filter(x => !x.dead);
}
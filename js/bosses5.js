// ===== Critter Cabaret — five more acts on Jamboree Isle (original designs) =====
// Judge Tipsy Scales (you fight standing on his two pans), Babushka Belle, Maxwell Magnet, Toasty McCrumb and Queen Honeybun.
'use strict';
const lob = (sx, sy, tx, ty, T, gg) => ({ vx: (tx - sx) / T, vy: (ty - sy - 0.5 * gg * T * T) / T });
const aimAt = (sx, sy, p, sp) => { const dx = p.x - sx, dy = (p.y - 60) - sy, L = Math.hypot(dx, dy) || 1; return { vx: dx / L * sp, vy: dy / L * sp }; };
function stripes(x, y, w, h, cols, n) { for (let i = 0; i < n; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x + i * w / n, y, w / n + 1, h); } }

// =================================================================
// ACT IX — JUDGE TIPSY SCALES: a giant balance over a chasm. Hop between his pans while things rain down.
// The heavier pan sinks; leave a pan at the bottom too long and it sprouts spikes.
// =================================================================
const SC = { px: 640, py: 165, arm: 245, chain: 265, panW: 280 };
function scaleSetup(g) {
  g.noFloor = true;
  g.plats = [-1, 1].map(s => ({ x: SC.px + s * SC.arm, baseY: SC.py + SC.chain, y: SC.py + SC.chain, prevY: SC.py + SC.chain, w: SC.panW, ph: 0, dx: 0, amp: 0, noDraw: true, side: s }));
  g.players.forEach((p, i) => { p.x = SC.px - SC.arm - 70 + i * 70; p.y = g.plats[0].y; p.onGround = true; p.plat = g.plats[0]; });
  // falling into the chasm costs a heart; you drop back onto the higher (safer) pan
  g.safeSpot = () => { const pl = g.plats[0].y < g.plats[1].y ? g.plats[0] : g.plats[1]; return { x: pl.x, y: pl.y - 280 }; };
}
const scalePan = side => game.plats.find(pl => pl.side === side);
function drawWeightHz(o, t) {
  const pl = game && scalePan(o.side);
  if (o.t < o.wait) { if (pl) { ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(o.t * 30) * 0.2; ell(o.x, pl.y - 4, 34, 9, INK, 0); ctx.restore(); outlinedText('!', o.x, pl.y - 60, 34, '#ffe066', 'center', FONT_D, 4); } return; }
  ctx.save(); ctx.translate(o.x, o.y); if (o.landed && o.t > o.landT + 3.5) ctx.globalAlpha = Math.max(0, 1 - (o.t - o.landT - 3.5) * 2);
  shape(() => { ctx.moveTo(-26, 26); ctx.lineTo(-18, -16); ctx.lineTo(18, -16); ctx.lineTo(26, 26); ctx.closePath(); }, o.pink ? PINK : '#5a6270', 4);
  rrect(-10, -28, 20, 14, 6, null, 4);
  ctx.font = `14px ${FONT_D}`; ctx.fillStyle = '#e9eef2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(noTr(o.mass > 2 ? '5T' : '1T'), 0, 8);
  ctx.restore();
}
function drawScaleCoinHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(Math.abs(Math.cos(t * 6 + o.ph)) * 0.8 + 0.2, 1); ell(0, 0, o.r, o.r, o.pink ? PINK : '#f1c94a', 3); ell(0, 0, o.r * 0.6, o.r * 0.6, null, 2); ctx.restore(); }
function drawFeatherHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.t * 3 + o.ph) * 0.7); if (o.flash > 0) ctx.filter = 'brightness(2)'; shape(() => { ctx.moveTo(0, -26); ctx.quadraticCurveTo(14, 0, 0, 26); ctx.quadraticCurveTo(-14, 0, 0, -26); }, o.pink ? PINK : '#fbf7ee', 3); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 30); ctx.stroke(); ctx.restore(); }
function drawPanSpikeHz(o) { ctx.save(); if (o.harmless) ctx.globalAlpha = 0.45 + Math.sin(o.t * 40) * 0.3; const n = Math.floor(o.w / 22); for (let i = 0; i < n; i++) { const x = o.x + 11 + i * 22, h = o.harmless ? 10 : o.h; shape(() => { ctx.moveTo(x - 10, o.y + o.h); ctx.lineTo(x, o.y + o.h - h); ctx.lineTo(x + 10, o.y + o.h); ctx.closePath(); }, '#e9eef2', 2.5); } ctx.restore(); }
function drawGavelHz(o) {
  const a = o.ang, hx = SC.px + Math.sin(a) * o.len, hy = SC.py + Math.cos(a) * o.len;
  ctx.save(); if (o.harmless) ctx.globalAlpha = 0.55;
  ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(SC.px, SC.py); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 9; ctx.stroke();
  ctx.translate(hx, hy); ctx.rotate(-a); rrect(-62, -34, 124, 68, 14, '#6b4424', 5); ctx.fillStyle = '#d9ad45'; ctx.fillRect(-46, -34, 12, 68); ctx.fillRect(34, -34, 12, 68); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-46, -34, 12, 68); ctx.strokeRect(34, -34, 12, 68);
  ctx.restore();
}
function bossScale(rm) {
  const b = baseBoss({ type: 'scale', name: 'Judge Tipsy Scales', x: SC.px, rm, tilt: 0, bias: 0, biasT: 0, heavyT: 0, spikeCd: 0, wN: 0 });
  b.hurt = () => [{ x: SC.px, y: SC.py - 6, r: 86 }, { x: SC.px, y: 360, r: 56 }];
  b.contact = () => [];
  const sideOf = p => (p && p.plat && p.plat.side) || (p && p.x > SC.px ? 1 : -1);
  const weights = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.55 / rm, () => {
      const p = targetP(), side = i % 2 ? -sideOf(p) : sideOf(p), pl = scalePan(side), big = Math.random() < 0.3;
      addHz({ kind: 'weight', drw: drawWeightHz, side, x: pl.x + rnd(-100, 100), y: -60, vx: 0, vy: 0, r: 26, mass: big ? 3 : 2, wait: 0.6 / rm, keep: true, harmless: true, noMove: true, pink: ++b.wN % 4 === 0,
        upd(o, dt) {
          const pan = scalePan(o.side);
          if (o.t < o.wait) return;
          if (!o.landed) {
            if (o.harmless && !o.fell) { o.harmless = false; o.fell = true; }
            o.vy += 1700 * dt; o.y += o.vy * dt;
            if (pan && Math.abs(o.x - pan.x) < pan.w / 2 && o.y + 26 >= pan.y && o.vy > 0) { o.landed = true; o.landT = o.t; o.harmless = true; o.relX = o.x - pan.x; game.shake = 6; sfx.thud(); puff(o.x, pan.y, 4); }
            if (o.y > H + 120) o.dead = true;
          } else { o.y = pan.y - 26; o.x = pan.x + o.relX; if (o.t > o.landT + 4) o.dead = true; }
        } });
    });
  };
  const coins = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.16 / rm, () => {
      addHz({ kind: 'scoin', drw: drawScaleCoinHz, x: rnd(260, 1020), y: -30, vx: rnd(-30, 30), vy: rnd(200, 320) * rm, g: 900, r: 14, ph: rnd(0, 6), pink: i % 5 === 4, keep: true,
        upd(o) { for (const pl of game.plats) if (!o.bounced && o.vy > 0 && Math.abs(o.x - pl.x) < pl.w / 2 && o.y + o.r >= pl.y && o.y < pl.y + 20) { o.bounced = true; o.vy = -480; o.y = pl.y - o.r; sfx.card(); } if (o.y > H + 60) o.dead = true; } });
    });
  };
  const feathers = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.35, () => addHz({ kind: 'feather', drw: drawFeatherHz, x: rnd(260, 1020), y: -30, vx: 0, vy: 0, r: 16, ph: rnd(0, 6), shootHp: 2, keep: true, pink: i === n - 1,
      upd(o, dt) { const p = targetP(); o.vy = 120 * rm; o.vx = clamp((p.x - o.x) * 0.6, -90, 90) + Math.sin(o.t * 2.5 + o.ph) * 80; if (o.y > H + 40) o.dead = true; } }));
  };
  const lean = (side, dur) => { b.bias = side * 0.2; b.biasT = dur; b.mouth = 1; sfx.toot(); };
  const gavel = () => {
    const dir = Math.random() < 0.5 ? 1 : -1;
    b.mouth = 1;
    addHz({ kind: 'gavel', drw: drawGavelHz, shape: 'circle', x: SC.px, y: SC.py + 330, r: 52, len: 330, ang: -dir * 1.15, harmless: true, noMove: true, keep: true,
      upd(o, dt) {
        const wind = 0.7 / rm, swing = 1.2 / rm;
        if (o.t < wind) o.ang = -dir * (1.15 + Math.sin(o.t * 20) * 0.03);
        else { o.harmless = false; const k = clamp((o.t - wind) / swing, 0, 1); o.ang = -dir * 1.15 + dir * 2.3 * (k * k * (3 - 2 * k)); if (k >= 1) o.dead = true; }
        o.x = SC.px + Math.sin(o.ang) * o.len; o.y = SC.py + Math.cos(o.ang) * o.len;
      } });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { weights(3); b.next = 2.8 / rm; } else { coins(10); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { weights(4); lean(Math.random() < 0.5 ? 1 : -1, 2.4); b.next = 3.0 / rm; }
      else if (k === 2) { feathers(5); coins(6); b.next = 3.0 / rm; }
      else { weights(2); coins(8); b.next = 2.8 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { gavel(); later(b, 1.0, () => coins(6)); b.next = 3.0 / rm; }
      else if (k === 2) { weights(4); feathers(3); lean(Math.random() < 0.5 ? 1 : -1, 2); b.next = 3.2 / rm; }
      else { gavel(); later(b, 1.5, () => weights(2)); b.next = 3.2 / rm; }
    }
  };
  b.upd = dt => {
    if (!game || !game.plats.length) return;
    b.biasT -= dt; if (b.biasT <= 0) b.bias = 0;
    // weigh what is on each pan: stars count 1, weights 2 or 3
    const mass = { '-1': 0, '1': 0 };
    for (const p of game.players) if (!p.dead && p.plat) mass[p.plat.side] += 1;
    for (const o of game.hz) if (o.kind === 'weight' && o.landed && !o.dead) mass[o.side] += o.mass;
    const target = b.alive ? clamp((mass['1'] - mass['-1']) * 0.085 + b.bias, -0.27, 0.27) : 0;
    b.tilt += (target - b.tilt) * Math.min(1, dt * 1.6);
    for (const pl of game.plats) pl.baseY = SC.py + SC.chain + Math.sin(b.tilt) * SC.arm * pl.side;
    // a pan held at the bottom too long sprouts spikes and tips its weights into the chasm
    b.spikeCd -= dt;
    if (Math.abs(b.tilt) > 0.22 && b.alive) b.heavyT += dt; else b.heavyT = 0;
    if (b.heavyT > 0.7 && b.spikeCd <= 0 && game.state === 'fight') {
      const side = b.tilt > 0 ? 1 : -1; b.spikeCd = 3; b.heavyT = 0;
      addHz({ kind: 'panspike', drw: drawPanSpikeHz, shape: 'rect', side, x: 0, y: 0, w: SC.panW - 30, h: 34, harmless: true, noMove: true, keep: true,
        upd(o) { const pl = scalePan(o.side); o.x = pl.x - o.w / 2; o.y = pl.y - o.h; if (o.harmless && o.t > 0.55 / rm) { o.harmless = false; sfx.shatter(); for (const w of game.hz) if (w.kind === 'weight' && w.landed && w.side === o.side) { w.landed = false; w.vy = -200; w.harmless = true; w.relX += 0; w.y -= 10; w.vx = w.side * 200; w.upd = function (q, d) { q.x += q.vx * d; q.vy += 1700 * d; q.y += q.vy * d; if (q.y > H + 100) q.dead = true; }; } } if (o.t > 1.7) o.dead = true; } });
    }
  };
  b.draw = t => drawScaleBoss(b, t);
  return b;
}
function drawScaleBoss(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR };
  const tilt = b.tilt, ca = Math.cos(tilt), sa = Math.sin(tilt);
  const dying = b.alive ? 0 : Math.min(1, b.dying / 2.5);
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  // the brass column, down into the chasm
  const cg = ctx.createLinearGradient(SC.px - 40, 0, SC.px + 40, 0); cg.addColorStop(0, '#a8762a'); cg.addColorStop(0.5, '#f1c94a'); cg.addColorStop(1, '#a8762a');
  shape(() => { ctx.moveTo(SC.px - 30, SC.py + 60); ctx.lineTo(SC.px + 30, SC.py + 60); ctx.lineTo(SC.px + 46, H + 10); ctx.lineTo(SC.px - 46, H + 10); ctx.closePath(); }, cg, 5);
  for (const y of [300, 420, 540]) rrect(SC.px - 44, y, 88, 18, 8, '#d9ad45', 4);
  // pans: chains from the beam ends, a shallow brass bowl
  const panY = side => { const pl = game && game.type === 'scale' && scalePan(side); return pl ? pl.y : SC.py + SC.chain; };
  for (const side of [-1, 1]) {
    const ex = SC.px + side * SC.arm * ca, ey = SC.py + side * SC.arm * sa, px = SC.px + side * SC.arm, py = panY(side);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (const off of [-SC.panW / 2 + 16, 0, SC.panW / 2 - 16]) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(px + off, py - 4); ctx.stroke(); }
    ctx.strokeStyle = '#d9ad45'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); for (const off of [-SC.panW / 2 + 16, 0, SC.panW / 2 - 16]) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(px + off, py - 4); ctx.stroke(); } ctx.setLineDash([]);
    shape(() => { ctx.moveTo(px - SC.panW / 2 - 6, py); ctx.quadraticCurveTo(px, py + 70, px + SC.panW / 2 + 6, py); ctx.closePath(); }, '#d9ad45', 5);
    ell(px, py, SC.panW / 2 + 6, 9, '#f1c94a', 4);
    shine(px - SC.panW / 4, py + 18, 40, 6, 0.4, 0.1);
  }
  // the beam (his arms) with white gloves holding the chains
  ctx.save(); ctx.translate(SC.px, SC.py); ctx.rotate(tilt);
  rrect(-SC.arm - 10, -12, SC.arm * 2 + 20, 24, 12, '#d9ad45', 5);
  for (const side of [-1, 1]) { ell(side * SC.arm, 6, 18, 16, '#ffffff', 4); }
  ctx.restore();
  // the judge's head on top of the pivot
  const X = SC.px, Y = SC.py - 10 + Math.sin(t * 2) * 3 + dying * 30;
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) ell(X + sx * 74, Y - 40 + k * 26, 22, 16, '#fbf7ee', 3.5); // wig curls
  ell(X, Y - 54, 70, 34, '#fbf7ee', 4);
  headBall(X, Y, 72, 76, '#f1c94a');
  ctx.strokeStyle = 'rgba(120,80,20,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 60, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - Y) / 300, -1, 1);
  if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-26, 26]) { ctx.beginPath(); ctx.moveTo(X + ex - 10, Y - 18); ctx.lineTo(X + ex + 10, Y + 2); ctx.moveTo(X + ex + 10, Y - 18); ctx.lineTo(X + ex - 10, Y + 2); ctx.stroke(); } }
  else for (const ex of [-26, 26]) pieEye(X + ex, Y - 8, 14, 18, lx, ly, { lw: 3.5 });
  // eyebrows tip with the scale
  for (const ex of [-26, 26]) { ctx.save(); ctx.translate(X + ex, Y - 34); ctx.rotate(tilt * 1.5 + (b.phase === 3 ? (ex < 0 ? 0.3 : -0.3) : 0)); rrect(-16, -4, 32, 8, 4, INK, 0); ctx.restore(); }
  // moustache and mouth
  ell(X, Y + 34, 20, 6 + b.mouth * 14, '#5a1a2a', 3.5);
  shape(() => { ctx.moveTo(X, Y + 22); ctx.quadraticCurveTo(X - 30, Y + 12, X - 58, Y + 28); ctx.quadraticCurveTo(X - 30, Y + 30, X, Y + 28); ctx.quadraticCurveTo(X + 30, Y + 30, X + 58, Y + 28); ctx.quadraticCurveTo(X + 30, Y + 12, X, Y + 22); }, '#fbf7ee', 3);
  // a little bow tie and the pivot pin
  shape(() => { ctx.moveTo(X, Y + 74); ctx.lineTo(X - 22, Y + 64); ctx.lineTo(X - 22, Y + 84); ctx.closePath(); ctx.moveTo(X, Y + 74); ctx.lineTo(X + 22, Y + 64); ctx.lineTo(X + 22, Y + 84); ctx.closePath(); }, '#9c3b8a', 3);
  ell(SC.px, SC.py + 10, 12, 12, '#a8762a', 3);
  ctx.restore();
}

// =================================================================
// ACT X — BABUSHKA BELLE: a nesting doll who pops open into a smaller, faster doll each phase
// =================================================================
const DOLL_COLS = ['#c8323a', '#2f5e9e', '#4f8f3a'];
function drawSpoonHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 12); rrect(-4, -4, 34, 8, 4, o.pink ? PINK : '#c98a4b', 3); ell(-12, 0, 13, 10, o.pink ? PINK : '#c98a4b', 3); ctx.fillStyle = '#c8323a'; ctx.fillRect(14, -2, 10, 4); ctx.restore(); }
function drawMiniDollHz(o) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(1.8)'; drawDollShape(0, 0, 0.24, '#e8925a', 0, false); ctx.restore(); }
function drawShellHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot + o.t * o.spin); ctx.globalAlpha = Math.max(0, 1 - o.t / 1.4); shape(() => { ctx.arc(0, 0, o.r, Math.PI, 0); ctx.closePath(); }, o.col, 4); ctx.restore(); }
function drawPetalHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 8); for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ell(0, -8, 5, 8, o.pink ? PINK : '#ffe066', 2); } ell(0, 0, 4, 4, '#c8323a', 1.5); ctx.restore(); }
function drawDollWaveHz(o) { ctx.save(); shape(() => { ctx.moveTo(o.x, o.y + o.h); ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 10, o.x + o.w, o.y + o.h); ctx.closePath(); }, '#e9dcc0', 3); ctx.restore(); }
// one matryoshka: body, head with a kerchief, a painted face and a flower on the apron
function drawDollShape(x, y, s, col, t, open, look) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(() => { ctx.moveTo(-70, 0); ctx.bezierCurveTo(-120, -60, -110, -170, -66, -200); ctx.bezierCurveTo(-90, -250, -60, -320, 0, -320); ctx.bezierCurveTo(60, -320, 90, -250, 66, -200); ctx.bezierCurveTo(110, -170, 120, -60, 70, 0); ctx.closePath(); }, col, 6);
  ell(0, -100, 62, 80, '#fbf3e0', 4);
  // the big painted flower
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.3; ell(Math.cos(a) * 24, -100 + Math.sin(a) * 24, 16, 16, i % 2 ? '#c8323a' : '#f1c94a', 3); }
  ell(0, -100, 14, 14, '#4f8f3a', 3);
  for (const sx of [-1, 1]) { ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx * 20, -60); ctx.quadraticCurveTo(sx * 40, -40, sx * 30, -24); ctx.stroke(); }
  // face
  ell(0, -238, 52, 50, '#fde6d0', 4);
  shape(() => { ctx.moveTo(-50, -250); ctx.quadraticCurveTo(-30, -296, 0, -286); ctx.quadraticCurveTo(30, -296, 50, -250); ctx.quadraticCurveTo(30, -270, 0, -268); ctx.quadraticCurveTo(-30, -270, -50, -250); }, '#5a3418', 3);
  ctx.save(); ctx.globalAlpha = 0.5; for (const sx of [-1, 1]) ell(sx * 28, -222, 12, 9, '#ff5a6e', 0); ctx.restore();
  const lk = look || { x: -1, y: 0.2 };
  for (const sx of [-1, 1]) pieEye(sx * 18, -242, 9, 12, lk.x, lk.y, { lw: 2.5 });
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -224, 12, 0.3, Math.PI - 0.3); ctx.stroke();
  ell(0, -222, 5, 4, '#c8323a', 0);
  // the kerchief edge
  ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -238, 64, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  if (open) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, -170); ctx.lineTo(100, -170); ctx.stroke(); }
  ctx.restore();
}
function bossDoll(rm) {
  const b = baseBoss({ type: 'doll', name: 'Babushka Belle', x: 980, y: FLOOR, home: 980, rm, hop: null, dash: null, wob: 0, spN: 0 });
  const S_ = () => [1, 0.74, 0.52][b.phase - 1];
  b.hurt = () => [{ x: b.x, y: b.y - 170 * S_(), r: 125 * S_() }];
  b.contact = () => [{ x: b.x, y: b.y - 130 * S_(), r: 96 * S_() }];
  const spoons = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.38 / rm, () => {
      const p = targetP(), sx = b.x - 60 * S_(), sy = b.y - 280 * S_(), v = lob(sx, sy, clamp(p.x + rnd(-40, 40), 40, 900), FLOOR - 20, 1.0 / Math.sqrt(rm), 1400);
      addHz({ kind: 'spoon', drw: drawSpoonHz, x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1400, r: 16, pink: ++b.spN % 3 === 0, upd(o) { if (o.y > FLOOR - 10 && o.vy > 0) { o.dead = true; puff(o.x, FLOOR, 3); } } });
      b.wob = 1; sfx.toot();
    });
  };
  const minis = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.8 / rm, () => addHz({ kind: 'minidoll', drw: drawMiniDollHz, x: b.x - 80 * S_(), y: FLOOR, vx: -250 * rm, vy: -400, g: 1800, r: 26, shootHp: 6, keep: true,
      onKill(o) { puff(o.x, o.y - 30, 8); sfx.shatter(); },
      upd(o) { if (o.y > FLOOR) { o.y = FLOOR; o.vy = -rnd(420, 620); sfx.land(); } if (o.x < -60) o.dead = true; } }));
  };
  const waves = () => { for (const d of [-1, 1]) addHz({ kind: 'dwave', drw: drawDollWaveHz, shape: 'rect', x: b.x + d * 60 - 30, y: FLOOR - 44, w: 60, h: 44, vx: d * 520 * rm, vy: 0, keep: true, upd(o) { if (o.x < -80 || o.x > W + 80) o.dead = true; } }); };
  const hop = (to, slam) => { b.hop = { t: 0, from: b.x, to, dur: 0.95 / rm, slam }; sfx.jump(); };
  const petals = () => { const n = 9, gap = rint(1, n - 2); for (let i = 0; i < n; i++) { if (i === gap) continue; const a = Math.PI + 0.15 + i / (n - 1) * 0.9 - 0.45, sp = 360 * rm; addHz({ kind: 'petal', drw: drawPetalHz, x: b.x - 30, y: b.y - 120 * S_(), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 300, r: 13, pink: i === (gap + 4) % n }); } sfx.toot(); };
  b.attack = () => {
    const c = b.cycle, p = targetP();
    if (b.phase === 1) {
      if (c % 2) { spoons(3); b.next = 2.4 / rm; } else { minis(2); later(b, 0.6, () => spoons(1)); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { hop(clamp(p.x, 140, 900), true); later(b, 1.6 / rm, () => hop(b.home, false)); b.next = 3.4 / rm; }
      else if (k === 2) { spoons(4); b.next = 2.6 / rm; }
      else { minis(2); spoons(2); b.next = 2.8 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { b.wob = 1.2; later(b, 0.5 / rm, () => { b.dash = { t: 0, dur: 1.4 / rm }; sfx.dash(); }); b.next = 2.8 / rm; }
      else if (k === 2) { petals(); later(b, 0.7, petals); b.next = 2.6 / rm; }
      else { hop(clamp(p.x, 140, 900), true); later(b, 1.4 / rm, () => hop(b.home, true)); minis(1); b.next = 3.4 / rm; }
    }
  };
  b.onPhase = n => {
    // the top half of the doll flies off and a smaller doll is inside
    const col = DOLL_COLS[n - 2], s = [1, 0.74][n - 2];
    for (const d of [-1, 1]) addHz({ kind: 'shell', drw: drawShellHz, x: b.x + d * 30, y: b.y - 200 * s, vx: d * 260, vy: -700, g: 1600, r: 90 * s, col, rot: 0, spin: d * 4, harmless: true, life: 1.4 });
    b.hop = null; b.dash = null; b.x = b.home; b.y = FLOOR;
  };
  b.upd = dt => {
    b.wob = Math.max(0, b.wob - dt * 2);
    if (b.hop) {
      const h = b.hop; h.t += dt; const k = clamp(h.t / h.dur, 0, 1);
      b.x = lerp(h.from, h.to, k); b.y = FLOOR - Math.sin(k * Math.PI) * 320 * (0.6 + S_() * 0.4);
      if (k >= 1) { b.y = FLOOR; b.hop = null; game.shake = 10; sfx.thud(); puff(b.x, FLOOR, 8); if (h.slam) waves(); }
    }
    if (b.dash) {
      const d = b.dash; d.t += dt; const k = clamp(d.t / d.dur, 0, 1);
      b.x = b.home - Math.sin(k * Math.PI) * (b.home - 120); if (Math.random() < 0.4) puff(b.x + 40, FLOOR - 10, 1);
      if (k >= 1) { b.dash = null; b.x = b.home; }
    }
  };
  b.draw = t => {
    const p = game ? lookP() : { x: 300, y: FLOOR };
    ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
    ell(b.x, FLOOR + 6, 110 * S_(), 14, 'rgba(0,0,0,.3)', 0);
    const wob = Math.sin(t * 30) * b.wob * 0.06 + Math.sin(t * 2) * 0.03 + (b.alive ? 0 : Math.sin(t * 40) * 0.08);
    ctx.translate(b.x, b.y); ctx.rotate(wob); ctx.translate(-b.x, -b.y);
    const s = S_(), lk = { x: clamp((p.x - b.x) / 400, -1, 1), y: clamp((p.y - b.y + 240 * s) / 300, -1, 1) };
    drawDollShape(b.x, b.y, s, DOLL_COLS[b.phase - 1], t, b.phase < 3, lk);
    ctx.restore();
  };
  return b;
}

// =================================================================
// ACT XI — MAXWELL MAGNET: a horseshoe magnet who pulls you in, pushes you away and flings nuts and bolts
// =================================================================
function drawNutHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 10); if (o.bolt) { rrect(-16, -4, 32, 8, 2, o.pink ? PINK : '#9aa3ad', 3); rrect(-20, -9, 8, 18, 2, o.pink ? PINK : '#6b7380', 3); } else { shape(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); } ctx.closePath(); }, o.pink ? PINK : '#9aa3ad', 3); ell(0, 0, o.r * 0.4, o.r * 0.4, '#3a3631', 2); } ctx.restore(); }
function drawSparkHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * o.r * 1.2, Math.sin(a) * o.r * 1.2); ctx.stroke(); } ell(0, 0, o.r * 0.6, o.r * 0.6, '#fff6c8', 3); ctx.restore(); }
function drawAnvilHz(o) {
  ctx.save();
  if (o.harmless) { ctx.globalAlpha = 0.4 + Math.sin(o.t * 30) * 0.25; ell(o.x + o.w / 2, FLOOR + 3, 46, 9, INK, 0); ctx.restore(); if (o.y < 0) return; ctx.save(); }
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  shape(() => { ctx.moveTo(-46, -20); ctx.lineTo(46, -20); ctx.quadraticCurveTo(40, -2, 20, 0); ctx.lineTo(22, 20); ctx.lineTo(34, 30); ctx.lineTo(-34, 30); ctx.lineTo(-22, 20); ctx.lineTo(-20, 0); ctx.quadraticCurveTo(-60, -6, -46, -20); ctx.closePath(); }, '#3a3e46', 4);
  ctx.restore();
}
function bossMagnet(rm) {
  const b = baseBoss({ type: 'magnet', name: 'Maxwell Magnet', x: 1000, rm, pullT: 0, pullDir: 1, glow: 0, nN: 0 });
  b.hurt = () => [{ x: b.x + 110, y: FLOOR - 230, r: 115 }, { x: b.x - 30, y: FLOOR - 360, r: 58 }, { x: b.x - 30, y: FLOOR - 100, r: 58 }];
  b.contact = () => [{ x: b.x + 110, y: FLOOR - 230, r: 95 }, { x: b.x - 30, y: FLOOR - 100, r: 50 }];
  const pull = (dur, dir) => { b.pullT = dur; b.pullDir = dir; b.glow = 1; sfx.steam(); };
  const junk = (n, gap) => {
    for (let i = 0; i < n; i++) later(b, i * gap / rm, () => {
      const low = Math.random() < 0.55;
      addHz({ kind: 'nut', drw: drawNutHz, x: -30, y: low ? FLOOR - 26 : FLOOR - 150, vx: 520 * rm, vy: 0, r: low ? 22 : 18, bolt: !low, pink: ++b.nN % 4 === 0, keep: true, upd(o) { if (o.x > b.x - 40) { o.dead = true; puff(o.x, o.y, 3, '#c9c9c9', 12); } } });
    });
  };
  const bolts = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.35 / rm, () => {
      const p = targetP(), sx = b.x - 40, sy = FLOOR - 360, v = lob(sx, sy, clamp(p.x + rnd(-50, 50), 40, 880), FLOOR - 20, 0.95 / Math.sqrt(rm), 1500);
      addHz({ kind: 'nut', drw: drawNutHz, x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1500, r: 16, bolt: i % 2 === 1, pink: ++b.nN % 3 === 0, upd(o) { if (o.y > FLOOR - 12 && o.vy > 0) { o.dead = true; sfx.thud(); } } });
      b.glow = 0.5;
    });
  };
  const sparks = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.6 / rm, () => addHz({ kind: 'spark', drw: drawSparkHz, x: b.x - 60, y: FLOOR - 22, vx: -470 * rm, vy: 0, r: 20, keep: true, upd(o) { o.y = FLOOR - 22 - Math.abs(Math.sin(o.t * 9)) * 30; if (o.x < -50) o.dead = true; } }));
  };
  const anvils = xs => xs.forEach((x, i) => later(b, i * 0.3, () => addHz({ kind: 'anvil', drw: drawAnvilHz, shape: 'rect', x: clamp(x, 60, 880) - 46, y: -120, w: 92, h: 60, harmless: true, noMove: true, keep: true,
    upd(o, dt) { if (o.t > 0.75 / rm) { o.harmless = false; if (!o.stuck) o.y += 1600 * dt; } if (!o.stuck && o.y + o.h >= FLOOR) { o.y = FLOOR - o.h; o.stuck = o.t; game.shake = 9; sfx.boom(); puff(o.x + 46, FLOOR, 6); } if (o.stuck && o.t - o.stuck > 0.5) o.dead = true; } })));
  b.attack = () => {
    const c = b.cycle, p = targetP();
    if (b.phase === 1) {
      if (c % 2) { pull(2.6, 1); junk(4, 0.55); b.next = 3.2 / rm; } else { bolts(3); b.next = 2.4 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { pull(2.4, -1); sparks(3); b.next = 3.0 / rm; }
      else if (k === 2) { pull(2.6, 1); junk(4, 0.5); bolts(1); b.next = 3.2 / rm; }
      else { bolts(4); b.next = 2.6 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { anvils([p.x, p.x - 180, p.x + 180]); pull(1.6, 1); b.next = 3.0 / rm; }
      else if (k === 2) { pull(2.6, -1); sparks(3); bolts(2); b.next = 3.2 / rm; }
      else { pull(2.4, 1); junk(5, 0.45); later(b, 1.2, () => anvils([targetP().x])); b.next = 3.4 / rm; }
    }
  };
  b.upd = dt => {
    b.pullT = Math.max(0, b.pullT - dt); b.glow = Math.max(0, b.glow - dt * 1.5);
    if (game) game.wind = b.pullT > 0 && b.alive ? b.pullDir * 230 * rm : 0;
    if (game && b.pullT > 0 && Math.random() < 0.6) { const dir = b.pullDir, y = rnd(FLOOR - 400, FLOOR - 20); part({ type: 'line', x: dir > 0 ? 0 : b.x - 60, y, vx: dir * 1100, vy: 0, color: dir > 0 ? 'rgba(126,200,255,.55)' : 'rgba(255,120,120,.55)', life: 0.5 }); }
  };
  b.draw = t => {
    const p = game ? lookP() : { x: 300, y: FLOOR }, X = b.x + (b.alive ? 0 : Math.sin(t * 50) * 4), cy = FLOOR - 230, R = 130, th = 76;
    ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
    ell(X + 60, FLOOR + 6, 160, 16, 'rgba(0,0,0,.3)', 0);
    // the horseshoe: two arms reaching left, joined by a curve on the right
    const body = b.phase === 3 ? '#a3161f' : '#c8323a';
    shape(() => { ctx.moveTo(X - 60, cy - R - th / 2); ctx.lineTo(X + 110, cy - R - th / 2); ctx.arc(X + 110, cy, R + th / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(X - 60, cy + R + th / 2); ctx.lineTo(X - 60, cy + R - th / 2); ctx.lineTo(X + 110, cy + R - th / 2); ctx.arc(X + 110, cy, R - th / 2, Math.PI / 2, -Math.PI / 2, true); ctx.lineTo(X - 60, cy - R + th / 2); ctx.closePath(); }, body, 6);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(X + 110, cy, R + 20, -Math.PI / 2 + 0.3, -0.2); ctx.stroke(); ctx.restore();
    // silver poles that glow while he pulls or pushes
    for (const s of [-1, 1]) {
      const py = cy + s * R;
      rrect(X - 120, py - th / 2, 64, th, 8, b.pullT > 0 ? (b.pullDir > 0 ? '#bfe8ff' : '#ffd0d0') : '#c9d0d6', 5);
      outlinedText(noTr(s < 0 ? 'N' : 'S'), X - 88, py + 2, 30, INK, 'center', FONT_D, 0.01);
      if (b.pullT > 0 && Math.random() < 0.5) { ctx.strokeStyle = b.pullDir > 0 ? '#7ec8ff' : '#ff7a7a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X - 120, py, 20 + Math.random() * 40, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); }
    }
    // the face on the curve
    const fx = X + 240, fy = cy, lx = clamp((p.x - fx) / 500, -1, 1), ly = clamp((p.y - 60 - fy) / 300, -1, 1);
    if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const ex of [-17, 17]) { ctx.beginPath(); ctx.moveTo(fx + ex - 8, fy - 34); ctx.lineTo(fx + ex + 8, fy - 18); ctx.moveTo(fx + ex + 8, fy - 34); ctx.lineTo(fx + ex - 8, fy - 18); ctx.stroke(); } }
    else for (const ex of [-17, 17]) pieEye(fx + ex, fy - 26, 12, 16, lx, ly, { lw: 3 });
    for (const ex of [-17, 17]) { ctx.save(); ctx.translate(fx + ex, fy - 50); ctx.rotate(b.phase === 3 ? (ex < 0 ? 0.35 : -0.35) : 0); rrect(-12, -3, 24, 6, 3, INK, 0); ctx.restore(); }
    ell(fx, fy + 30, 13, 6 + b.glow * 10, '#5a1a2a', 3);
    shape(() => { ctx.moveTo(fx, fy + 6); ctx.quadraticCurveTo(fx - 22, fy - 2, fx - 38, fy + 14); ctx.quadraticCurveTo(fx - 22, fy + 16, fx, fy + 14); ctx.quadraticCurveTo(fx + 22, fy + 16, fx + 38, fy + 14); ctx.quadraticCurveTo(fx + 22, fy - 2, fx, fy + 6); }, '#2a1f1a', 3);
    // a tiny engineer's cap
    ctx.save(); ctx.translate(X + 150, cy - R - th / 2 - 6); ctx.rotate(0.15); rrect(-36, -26, 72, 28, [14, 14, 0, 0], '#2f5e9e', 4); rrect(-40, -4, 54, 10, 4, '#1f3e6e', 3); ctx.restore();
    ctx.restore();
  };
  return b;
}

// =================================================================
// ACT XII — TOASTY McCRUMB: a chrome toaster with popping toast, spinning butter knives and hot jam
// =================================================================
function drawToastHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 8); rrect(-20, -18, 40, 36, [14, 14, 4, 4], o.burnt ? '#4a3018' : '#e0a050', 3.5); rrect(-14, -12, 28, 26, [10, 10, 3, 3], o.pink ? PINK : o.burnt ? '#2a1a0c' : '#f6d9a0', 0); ctx.restore(); }
function drawKnifeHz(o) { ctx.save(); ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.rotate(o.t * 16); rrect(-30, -6, 44, 12, 6, '#d9dde2', 3); rrect(14, -5, 22, 10, 4, '#7a4a26', 3); ctx.restore(); }
function drawJamHz(o) { ctx.save(); if (o.puddle) { ctx.globalAlpha = Math.min(1, (o.life - o.t) * 2); ell(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2 + 2, '#a3161f', 3); shine(o.x + o.w * 0.3, o.y + 4, 14, 3, 0.4, 0); } else { ctx.translate(o.x, o.y); ell(0, 0, o.r, o.r * 0.85, o.pink ? PINK : '#c8323a', 3); shine(-5, -5, 5, 3, 0.6); } ctx.restore(); }
function drawCrumbHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 6); ctx.globalAlpha = 0.4; ell(0, 0, o.r * 1.6, o.r * 1.6, '#ff9a1f', 0); ctx.globalAlpha = 1; shape(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = o.r * (i % 2 ? 0.7 : 1); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }, o.pink ? PINK : '#3a2614', 3); ctx.restore(); }
function bossToaster(rm) {
  const b = baseBoss({ type: 'toaster', name: 'Toasty McCrumb', x: 990, rm, pop: 0, lever: 0, hot: 0, tN: 0 });
  b.hurt = () => [{ x: b.x, y: FLOOR - 160, r: 150 }];
  b.contact = () => [{ x: b.x, y: FLOOR - 120, r: 130 }];
  const toast = (n, burnt) => {
    for (let i = 0; i < n; i++) later(b, i * 0.4 / rm, () => {
      const p = targetP(), sx = b.x + (i % 2 ? 50 : -50), sy = FLOOR - 300, v = lob(sx, sy, clamp(p.x + rnd(-50, 50), 40, 880), FLOOR - 18, 1.1 / Math.sqrt(rm), 1500);
      addHz({ kind: 'toast', drw: drawToastHz, x: sx, y: sy, vx: v.vx, vy: v.vy - 200, g: 1500 * 1.25, r: 20, burnt, pink: ++b.tN % 3 === 0, upd(o) { if (o.y > FLOOR - 12 && o.vy > 0) { o.dead = true; puff(o.x, FLOOR, 3, '#e0a050', 10); } } });
      b.pop = 1; sfx.toot();
    });
  };
  const knives = list => list.forEach((high, i) => later(b, i * 0.85 / rm, () => {
    b.lever = 1; sfx.dash();
    addHz({ kind: 'knife', drw: drawKnifeHz, shape: 'rect', x: b.x - 160, y: high ? FLOOR - 112 : FLOOR - 52, w: 60, h: 36, vx: -560 * rm, vy: 0, keep: true, upd(o) { if (o.x < -80) o.dead = true; } });
  }));
  const jam = n => {
    for (let i = 0; i < n; i++) later(b, i * 0.45 / rm, () => {
      const p = targetP(), sx = b.x - 80, sy = FLOOR - 260, v = lob(sx, sy, clamp(p.x + rnd(-80, 80), 60, 860), FLOOR - 12, 1.0 / Math.sqrt(rm), 1400);
      addHz({ kind: 'jam', drw: drawJamHz, x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1400, r: 16, pink: i === n - 1, keep: true,
        upd(o) { if (!o.puddle && o.y > FLOOR - 12 && o.vy > 0) { o.puddle = true; o.shape = 'rect'; o.x -= 55; o.y = FLOOR - 14; o.w = 110; o.h = 14; o.noMove = true; o.pink = false; o.life = o.t + 2.4; sfx.thud(); } } });
    });
  };
  const crumbs = () => {
    b.hot = 1.4; sfx.boom();
    for (let w = 0; w < 3; w++) later(b, 0.4 + w * 0.5 / rm, () => {
      const n = 12, gap = rint(1, n - 2);
      for (let i = 0; i < n; i++) { if (i === gap) continue; addHz({ kind: 'crumb', drw: drawCrumbHz, x: 40 + i * (840 / (n - 1)) + rnd(-20, 20), y: -30, vx: 0, vy: 320 * rm, r: 12, pink: i === (gap + 5) % n, upd(o) { if (o.y > FLOOR - 6) { o.dead = true; puff(o.x, FLOOR, 1, '#ff9a1f', 8); } } }); }
    });
  };
  b.attack = () => {
    const c = b.cycle;
    if (b.phase === 1) {
      if (c % 2) { toast(3, false); b.next = 2.5 / rm; } else { knives([false, Math.random() < 0.5, false]); b.next = 3.0 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { jam(3); b.next = 2.8 / rm; }
      else if (k === 2) { knives([Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5]); toast(1, false); b.next = 3.2 / rm; }
      else { toast(4, false); b.next = 2.6 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { crumbs(); b.next = 3.2 / rm; }
      else if (k === 2) { toast(4, true); jam(1); b.next = 2.8 / rm; }
      else { knives([false, true, false, true]); later(b, 1.0, () => jam(2)); b.next = 3.6 / rm; }
    }
  };
  b.upd = dt => {
    b.pop = Math.max(0, b.pop - dt * 3); b.lever = Math.max(0, b.lever - dt * 3); b.hot = Math.max(0, b.hot - dt);
    if (game && (b.phase === 3 || b.hot > 0) && Math.random() < 0.15) part({ type: 'puff', x: b.x + rnd(-70, 70), y: FLOOR - 300, vx: rnd(-20, 20), vy: -rnd(60, 120), color: 'rgba(60,50,45,.6)', size: 16, life: 1 });
  };
  b.draw = t => {
    const p = game ? lookP() : { x: 300, y: FLOOR }, X = b.x + (b.alive ? 0 : Math.sin(t * 50) * 4), top = FLOOR - 290 + Math.sin(t * 3) * 3;
    ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
    ell(X, FLOOR + 6, 170, 16, 'rgba(0,0,0,.3)', 0);
    // little stubby feet
    for (const fx of [-100, 100]) rrect(X + fx - 22, FLOOR - 26, 44, 26, [4, 4, 10, 10], '#3a3631', 4);
    // toast peeking out of the slots
    for (const sx of [-55, 55]) { const up = 30 + b.pop * 50; rrect(X + sx - 34, top - up, 68, up + 20, [16, 16, 0, 0], b.phase === 3 ? '#4a3018' : '#e0a050', 4); }
    // chrome body with reflections
    const cg = ctx.createLinearGradient(X - 160, 0, X + 160, 0); cg.addColorStop(0, '#8f979f'); cg.addColorStop(0.3, '#f3f6f8'); cg.addColorStop(0.55, '#b9c1c8'); cg.addColorStop(1, '#6f777f');
    rrect(X - 160, top, 320, FLOOR - 26 - top, 50, cg, 6);
    if (b.phase === 3) { ctx.save(); ctx.globalAlpha = 0.35; rrect(X - 160, top, 320, FLOOR - 26 - top, 50, '#2a1a0c', 0); ctx.restore(); }
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(X - 120, top + 30, 14, FLOOR - top - 110);
    for (const sx of [-55, 55]) rrect(X + sx - 40, top - 4, 80, 18, 8, '#2a2a30', 4);
    if (b.hot > 0) for (const sx of [-55, 55]) { ctx.save(); ctx.globalAlpha = 0.85; drawFlame(X + sx, top - 10, 2.2, t + sx, 0); ctx.restore(); }
    // the lever on the side
    rrect(X + 160, top + 80 + b.lever * 70, 46, 22, 8, '#c8323a', 4);
    // face
    const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - (top + 120)) / 300, -1, 1);
    if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-50, 50]) { ctx.beginPath(); ctx.moveTo(X + ex - 14, top + 100); ctx.lineTo(X + ex + 14, top + 128); ctx.moveTo(X + ex + 14, top + 100); ctx.lineTo(X + ex - 14, top + 128); ctx.stroke(); } }
    else for (const ex of [-50, 50]) pieEye(X + ex, top + 114, 22, 28, lx, ly, { lw: 4, pcol: b.phase === 3 ? '#7a0d10' : INK });
    for (const ex of [-50, 50]) { ctx.save(); ctx.translate(X + ex, top + 74); ctx.rotate(b.phase === 3 ? (ex < 0 ? 0.35 : -0.35) : 0); rrect(-24, -5, 48, 10, 5, INK, 0); ctx.restore(); }
    shape(() => { ctx.moveTo(X - 70, top + 170); ctx.quadraticCurveTo(X, top + 230 + b.pop * 20, X + 70, top + 170); ctx.quadraticCurveTo(X, top + 190, X - 70, top + 170); }, '#5a1a2a', 4);
    rrect(X - 50, top + 172, 100, 14, 3, '#fbfdff', 2);
    ctx.restore();
  };
  return b;
}

// =================================================================
// ACT XIII — QUEEN HONEYBUN: the bee queen, with worker bees, honey drops and stinger volleys
// =================================================================
function drawWorkerBeeHz(o, t) { ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(1.8)'; ctx.scale(o.vx > 0 ? -1 : 1, 1); ctx.globalAlpha = 0.7; for (const s of [-1, 1]) ell(4, -12, 9, 6 + Math.sin(t * 60) * 3, '#e8f7ff', 1.5, s * 0.5); ctx.globalAlpha = 1; ell(0, 0, 18, 13, '#f1c94a', 3); ctx.fillStyle = INK; ctx.fillRect(-4, -12, 5, 24); ctx.fillRect(6, -11, 4, 22); pieEye(-10, -3, 4, 5, -1, 0, { lw: 1.5 }); ctx.restore(); }
function drawHoneyHz(o) { ctx.save(); if (o.puddle) { ctx.globalAlpha = Math.min(1, (o.life - o.t) * 2); ell(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2 + 2, '#d99a1a', 3); } else { ctx.translate(o.x, o.y); shape(() => { ctx.moveTo(0, -o.r * 1.6); ctx.quadraticCurveTo(o.r * 1.1, 0, 0, o.r); ctx.quadraticCurveTo(-o.r * 1.1, 0, 0, -o.r * 1.6); }, o.pink ? PINK : '#f1b42a', 3); } ctx.restore(); }
function drawStingerHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy, o.vx)); shape(() => { ctx.moveTo(16, 0); ctx.lineTo(-12, -6); ctx.lineTo(-12, 6); ctx.closePath(); }, o.pink ? PINK : '#3a3631', 2.5); ctx.restore(); }
function drawCombHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 3); shape(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); } ctx.closePath(); }, o.pink ? PINK : '#f1b42a', 3); ell(0, 0, o.r * 0.45, o.r * 0.45, '#d99a1a', 0); ctx.restore(); }
function bossBee(rm) {
  const b = baseBoss({ type: 'bee', name: 'Queen Honeybun', x: 960, y: 300, rm, hx: 960, hy: 300, sting: 0, bN: 0 });
  b.hurt = () => [{ x: b.x, y: b.y, r: 110 }];
  b.contact = () => [{ x: b.x, y: b.y + 10, r: 85 }];
  const bees = n => { for (let i = 0; i < n; i++) later(b, i * 0.5 / rm, () => { addHz({ kind: 'wbee', drw: drawWorkerBeeHz, x: b.x - 60, y: b.y + 40, vx: -200, vy: 0, r: 18, shootHp: 3, keep: true, life: 8,
    onKill(o) { puff(o.x, o.y, 5, '#f1c94a', 12); },
    upd(o, dt) { const p = targetP(), dx = p.x - o.x, dy = (p.y - 60) - o.y, L = Math.hypot(dx, dy) || 1, sp = 170 * rm; o.vx += (dx / L * sp - o.vx) * Math.min(1, dt * 1.5); o.vy += (dy / L * sp - o.vy) * Math.min(1, dt * 1.5); o.vy += Math.sin(o.t * 8) * 20; } }); sfx.toot(); }); };
  const honey = n => { for (let i = 0; i < n; i++) later(b, i * 0.3 / rm, () => addHz({ kind: 'honey', drw: drawHoneyHz, x: rnd(60, 880), y: -30, vx: 0, vy: 260 * rm, g: 500, r: 14, pink: i === n - 1, keep: true,
    upd(o) { if (!o.puddle && o.y > FLOOR - 12) { o.puddle = true; o.shape = 'rect'; o.x -= 50; o.y = FLOOR - 14; o.w = 100; o.h = 14; o.noMove = true; o.pink = false; o.life = o.t + 2.2; } } })); };
  const stingers = (volleys, spread) => {
    b.sting = 0.6 / rm;
    for (let v = 0; v < volleys; v++) later(b, 0.6 / rm + v * 0.4 / rm, () => {
      const p = targetP(), base = aimAt(b.x - 40, b.y + 60, p, 600 * rm), a0 = Math.atan2(base.vy, base.vx), sp = Math.hypot(base.vx, base.vy);
      for (let i = -spread; i <= spread; i++) { const a = a0 + i * 0.16; addHz({ kind: 'sting', drw: drawStingerHz, x: b.x - 40, y: b.y + 60, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 10, pink: v === volleys - 1 && i === 0 }); }
      sfx.shoot();
    });
  };
  const combs = () => { for (let w = 0; w < 3; w++) later(b, w * 0.55 / rm, () => { const n = 11, gap = rint(1, n - 2); for (let i = 0; i < n; i++) { if (i === gap) continue; addHz({ kind: 'comb', drw: drawCombHz, x: 40 + i * 84 + rnd(-15, 15), y: -30, vx: 0, vy: 330 * rm, r: 16, pink: i === (gap + 5) % n }); } sfx.shatter(); }); };
  b.attack = () => {
    const c = b.cycle;
    b.hx = rnd(860, 1050); b.hy = rnd(200, 360);
    if (b.phase === 1) {
      if (c % 2) { bees(3); b.next = 2.8 / rm; } else { honey(5); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { stingers(3, 1); b.next = 2.8 / rm; }
      else if (k === 2) { bees(3); honey(3); b.next = 3.0 / rm; }
      else { stingers(2, 2); b.next = 2.6 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { combs(); b.next = 3.2 / rm; }
      else if (k === 2) { bees(4); stingers(2, 1); b.next = 3.2 / rm; }
      else { honey(4); stingers(2, 2); b.next = 3.0 / rm; }
    }
  };
  b.upd = dt => {
    b.sting = Math.max(0, b.sting - dt);
    if (b.alive) { b.x += (b.hx - b.x) * Math.min(1, dt * 1.2); b.y += (b.hy + Math.sin(b.t * 2.5) * 24 - b.y) * Math.min(1, dt * 2); }
    else b.y += 120 * dt;
  };
  b.draw = t => {
    const p = game ? lookP() : { x: 300, y: FLOOR }, X = b.x, Y = b.y;
    ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(1.5)';
    ell(X, FLOOR + 6, 90, 12, 'rgba(0,0,0,.22)', 0);
    // wings
    ctx.save(); ctx.globalAlpha = 0.75; const fl = Math.sin(t * 40) * 0.25;
    for (const [dx, s] of [[30, 1], [70, 0.8]]) { ctx.save(); ctx.translate(X + dx, Y - 70); ctx.rotate(-0.5 + fl); ell(0, -50 * s, 40 * s, 70 * s, '#e8f7ff', 4); ctx.restore(); }
    ctx.restore();
    // striped body and stinger
    shape(() => { ctx.moveTo(X + 150, Y + 40); ctx.lineTo(X + 190, Y + 70); ctx.lineTo(X + 140, Y + 70); ctx.closePath(); }, '#3a3631', 3);
    ctx.save(); ctx.beginPath(); ctx.ellipse(X + 70, Y + 40, 100, 70, 0.15, 0, TAU); ctx.clip();
    stripes(X - 40, Y - 40, 230, 160, ['#f1c94a', '#1b1209'], 7);
    ctx.restore();
    ell(X + 70, Y + 40, 100, 70, null, 5, 0.15);
    // head with a crown and lashes
    headBall(X - 50, Y - 10, 72, 68, '#f1c94a');
    const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - Y) / 300, -1, 1);
    if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const ex of [-80, -36]) { ctx.beginPath(); ctx.moveTo(X + ex - 10, Y - 30); ctx.lineTo(X + ex + 10, Y - 10); ctx.moveTo(X + ex + 10, Y - 30); ctx.lineTo(X + ex - 10, Y - 10); ctx.stroke(); } }
    else for (const ex of [-80, -36]) { pieEye(X + ex, Y - 18, 14, 18, lx, ly, { lw: 3.5, pcol: b.phase === 3 ? '#7a0d10' : INK }); ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(X + ex + k * 7, Y - 36); ctx.lineTo(X + ex + k * 10, Y - 44); ctx.stroke(); } }
    ctx.save(); ctx.globalAlpha = 0.4; ell(X - 96, Y + 16, 12, 8, '#ff5a6e', 0); ell(X - 22, Y + 16, 12, 8, '#ff5a6e', 0); ctx.restore();
    ell(X - 58, Y + 26, 14, 6 + b.sting * 10, '#5a1a2a', 3);
    for (const ax of [-76, -30]) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X + ax, Y - 72); ctx.quadraticCurveTo(X + ax - 10, Y - 110, X + ax - 24, Y - 116); ctx.stroke(); ell(X + ax - 26, Y - 118, 8, 8, '#1b1209', 0); }
    ctx.save(); ctx.translate(X - 52, Y - 76); rrect(-30, -6, 60, 14, 4, '#f1c94a', 3); for (const sx of [-22, 0, 22]) shape(() => { ctx.moveTo(sx - 8, -4); ctx.lineTo(sx, -24); ctx.lineTo(sx + 8, -4); ctx.closePath(); }, '#f1c94a', 3); ell(0, 0, 5, 5, '#c8323a', 2); ctx.restore();
    // little legs
    for (const lxp of [20, 60, 100]) { ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X + lxp, Y + 100); ctx.lineTo(X + lxp - 10, Y + 126 + Math.sin(t * 6 + lxp) * 4); ctx.stroke(); }
    ctx.restore();
  };
  return b;
}

// ---------- the five backdrops ----------
function buildBackgrounds5() {
  const mk = (id, top, bot, floorA, floorB, extra) => {
    BG[id] = makeCanvas(); const g = BG[id].getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
    extra(g);
    if (floorA) { const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, floorA); fg.addColorStop(1, floorB); g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke(); }
  };
  // the courtroom over a chasm
  mk('scale', '#3a2147', '#7a4a8a', null, null, g => {
    for (const x of [90, 290, 990, 1190]) { g.fillStyle = '#c9b2d8'; g.fillRect(x - 34, 0, 68, H); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x - 34, -10, 68, H + 20); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - 20, 0, 8, H); }
    for (const x of [190, 1090]) { g.fillStyle = '#ffe9a8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 60, 380); g.lineTo(x - 60, 120); g.quadraticCurveTo(x, 40, x + 60, 120); g.lineTo(x + 60, 380); g.closePath(); g.fill(); g.stroke(); }
    const ch = g.createLinearGradient(0, 560, 0, H); ch.addColorStop(0, 'rgba(20,10,30,0)'); ch.addColorStop(1, '#0e0716'); g.fillStyle = ch; g.fillRect(0, 520, W, H - 520);
    g.fillStyle = 'rgba(200,170,230,.18)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(i * 180 + 60, H - 30, 150, 30, 0, 0, TAU); g.fill(); }
  });
  // the toy shop
  mk('doll', '#f6d9a0', '#e8b070', '#a8622e', '#7a4a26', g => {
    for (let y = 120; y < FLOOR - 40; y += 150) { g.fillStyle = '#8a5a33'; g.fillRect(0, y, W, 18); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-5, y, W + 10, 18); for (let x = 60; x < W; x += 140) { g.fillStyle = pick(['#c8323a', '#2f5e9e', '#4f8f3a', '#f1c94a']); g.beginPath(); g.ellipse(x, y - 34, 22, 34, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fde6d0'; g.beginPath(); g.arc(x, y - 48, 12, 0, TAU); g.fill(); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let x = 0; x < W; x += 80) g.fillRect(x, 0, 40, FLOOR);
  });
  // the scrapyard workshop
  mk('magnet', '#4a5168', '#8b93ad', '#6f6a62', '#3a3631', g => {
    for (let i = 0; i < 12; i++) { const x = i * 120 + 20, h = 80 + (i * 53) % 140; g.fillStyle = ['#7d7f86', '#9aa3ad', '#6b7380'][i % 3]; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 60, FLOOR); g.lineTo(x - 20, FLOOR - h); g.lineTo(x + 50, FLOOR - h + 30); g.lineTo(x + 80, FLOOR); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,230,100,.5)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 220, 60); g.lineTo(i * 220 + 40, 100); g.lineTo(i * 220 + 20, 110); g.lineTo(i * 220 + 60, 150); g.stroke(); }
  });
  // the breakfast diner
  mk('toaster', '#fbe3c8', '#f6c890', '#e9dcc0', '#c9b27a', g => {
    for (let y = 0; y < FLOOR; y += 60) for (let x = (y / 60) % 2 * 30; x < W; x += 60) { g.fillStyle = 'rgba(200,50,58,.18)'; g.fillRect(x, y, 30, 30); }
    g.fillStyle = '#c8323a'; g.fillRect(0, FLOOR - 130, W, 20); g.fillStyle = '#fbf7ee'; g.fillRect(0, FLOOR - 110, W, 110); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-5, FLOOR - 130, W + 10, 130);
    for (const x of [200, 520]) { g.fillStyle = '#7ec8ff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 220, 90, 70, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 50, 190, 16, 50); }
  });
  // inside the royal hive
  mk('bee', '#f6c84a', '#d9952a', '#c98a2a', '#8a5a1a', g => {
    g.strokeStyle = 'rgba(122,74,38,.45)'; g.lineWidth = 6;
    for (let y = 0; y < FLOOR; y += 52) for (let x = (Math.floor(y / 52) % 2) * 45; x < W; x += 90) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); } g.closePath(); g.stroke(); }
    g.fillStyle = 'rgba(255,240,180,.35)'; g.beginPath(); g.ellipse(W / 2, 200, 420, 160, 0, 0, TAU); g.fill();
  });
}
buildBackgrounds5();
const _drawBgLive5 = drawBgLive;
drawBgLive = function (type, t) {
  _drawBgLive5(type, t);
  if (type === 'scale') { ctx.save(); ctx.fillStyle = 'rgba(230,210,255,.5)'; for (let i = 0; i < 30; i++) { const x = (i * 131 + t * 15) % W, y = 560 + ((i * 47 + t * 20) % 160); ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); } ctx.restore(); }
  if (type === 'bee') { ctx.save(); for (let i = 0; i < 6; i++) { const x = (i * 230 + t * 60) % (W + 100) - 50, y = 120 + Math.sin(t * 2 + i) * 40 + i * 50; ctx.fillStyle = '#1b1209'; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); } ctx.restore(); }
};
Object.assign(DRW, { weight: drawWeightHz, scoin: drawScaleCoinHz, feather: drawFeatherHz, panspike: drawPanSpikeHz, gavel: drawGavelHz, spoon: drawSpoonHz, minidoll: drawMiniDollHz, shell: drawShellHz, petal: drawPetalHz, dwave: drawDollWaveHz,
  nut: drawNutHz, spark: drawSparkHz, anvil: drawAnvilHz, toast: drawToastHz, knife: drawKnifeHz, jam: drawJamHz, crumb: drawCrumbHz, wbee: drawWorkerBeeHz, honey: drawHoneyHz, sting: drawStingerHz, comb: drawCombHz });

Object.assign(BOSSES, {
  scale: { make: bossScale, setup: scaleSetup, act: 'Act IX', venue: 'The Courthouse', par: 170, quote: 'Order! Order! Every star gets weighed in my court!', music: 'scale', color: '#7a4a8a' },
  doll: { make: bossDoll, act: 'Act X', venue: 'The Toy Shop', par: 160, quote: 'There is always a little more of me inside, dear!', music: 'doll', color: '#c8323a' },
  magnet: { make: bossMagnet, act: 'Act XI', venue: 'The Scrapyard', par: 165, quote: 'You will find me simply... irresistible!', music: 'magnet', color: '#6b7390' },
  toaster: { make: bossToaster, act: 'Act XII', venue: 'The Breakfast Diner', par: 160, quote: 'Rise and shine! You are toast!', music: 'toaster', color: '#e0a050' },
  bee: { make: bossBee, act: 'Act XIII', venue: 'The Royal Hive', par: 170, quote: 'Bow before the queen, or bee-ware the sting!', music: 'bee', color: '#d99a1a' }
});
Object.assign(BASE_HP, { scale: 3000, doll: 3100, magnet: 3200, toaster: 3100, bee: 3300 });
Object.assign(SONGS, {
  scale: { bpm: 140, root: 57, style: 'stride', lead: 'square', seed: 1313, dens: 0.72, drums: true, prog: [[0, 'min7'], [5, 'min7'], [7, 'dom7'], [0, 'min6'], [8, 'maj7'], [5, 'min7'], [2, 'dom7'], [7, 'dom7']] },
  doll: { bpm: 176, root: 60, style: 'march', lead: 'triangle', seed: 1414, dens: 0.78, drums: true, prog: [[0, 'min6'], [5, 'min6'], [7, 'dom7'], [0, 'min6'], [3, 'maj6'], [8, 'maj7'], [7, 'dom7'], [7, 'dom7']] },
  magnet: { bpm: 186, root: 52, style: 'march', lead: 'sawtooth', seed: 1515, dens: 0.82, drums: true, prog: [[0, 'dom7'], [0, 'dom7'], [5, 'dom7'], [0, 'dom7'], [7, 'dom7'], [5, 'dom7'], [0, 'dom7'], [7, 'dom7']] },
  toaster: { bpm: 168, root: 62, style: 'stride', lead: 'square', seed: 1616, dens: 0.76, drums: true, prog: [[0, 'maj6'], [9, 'min7'], [2, 'min7'], [7, 'dom7'], [0, 'maj6'], [5, 'maj6'], [2, 'dom7'], [7, 'dom7']] },
  bee: { bpm: 190, root: 59, style: 'stride', lead: 'triangle', seed: 1717, dens: 0.84, drums: true, prog: [[0, 'maj7'], [2, 'min7'], [4, 'min7'], [5, 'maj7'], [0, 'maj7'], [9, 'min7'], [2, 'min7'], [7, 'dom7']] }
});

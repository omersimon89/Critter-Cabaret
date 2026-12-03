// ===== Critter Cabaret — SECRET: Frostbite Isle, the Ice Palace and Papa Chill, the Ice King =====
// The island hides under a snow cloud in the north-west. Beating Baron Von Drizzle (or the secret code) opens a frozen bridge from Storm Peak.
'use strict';
const ICE_I = ISLANDS.length;
const ICE = { id: 'ice', secret: true, grass: '#eaf5fc', light: 'rgba(255,255,255,.65)', dark: 'rgba(130,180,220,.3)', hub: { x: 360, y: 520 },
  blobs: [[340, 450, 255, 215], [185, 265, 125, 92]] };
ISLANDS.push(ICE);
ISLAND_ACTS.push({ name: 'Frostbite Isle', acts: ['frost'] });
const ICE_BRIDGE = { from: 3, to: ICE_I, a: { x: 745, y: 470 }, b: { x: 540, y: 470 }, secret: true };
BRIDGES.push(ICE_BRIDGE);
const FROST_NODE = { id: 'frost', boss: 'frost', secret: true, x: 300, y: 360, label: 'The Ice Palace', r: 110, draw: (n, t) => drawIcePalace(n, t) };
NODES.push(FROST_NODE);
NAMES.frost = 'Papa Chill, the Ice King';

// ---------- the map: the island is painted with its own random numbers, so the other islands keep their layout ----------
const iceCurve = (a, b) => [a, { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.15, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.1 }, b];
const _buildWorld = buildWorld;
buildWorld = function () {
  ISLANDS.splice(ISLANDS.indexOf(ICE), 1); BRIDGES.splice(BRIDGES.indexOf(ICE_BRIDGE), 1); NODES.splice(NODES.indexOf(FROST_NODE), 1);
  try { _buildWorld(); } finally { ISLANDS.push(ICE); BRIDGES.push(ICE_BRIDGE); NODES.push(FROST_NODE); }
  const icePaths = [iceCurve(ICE.hub, { x: FROST_NODE.x, y: FROST_NODE.y + FROST_NODE.r * 0.6 }), iceCurve(ICE.hub, ICE_BRIDGE.b)];
  const stormPath = iceCurve(ISLANDS[3].hub, ICE_BRIDGE.a);
  PATHS.push(...icePaths, stormPath);
  // no trees on the new path across Storm Peak
  const nearCurve = (cv, x, y, d) => { for (let k = 0; k <= 1; k += 0.04) { const q = qpt(cv[0], cv[1], cv[2], k); if (Math.hypot(q.x - x, q.y - y) < d) return true; } return false; };
  TREES = TREES.filter(tr => !nearCurve(stormPath, tr.x, tr.y, 70));
  paintIceIsland(icePaths, stormPath);
  // snowy pines, ice crystals and two snowmen
  const R = mulberry(5151); let n = 0, tries = 0;
  const pond = { x: 500, y: 330 };
  const free = (x, y, d) => inBlobs(ICE.blobs, x, y, 0.85) && Math.hypot(x - FROST_NODE.x, y - FROST_NODE.y) > FROST_NODE.r + d + 40 && Math.hypot(x - ICE.hub.x, y - ICE.hub.y) > 140 && !icePaths.some(cv => nearCurve(cv, x, y, 60)) && Math.hypot(x - pond.x, y - pond.y) > 100 && Math.hypot(x - ICE_BRIDGE.b.x, y - ICE_BRIDGE.b.y) > 90 && !TREES.some(tr => tr.isl === ICE_I && Math.hypot(tr.x - x, tr.y - y) < 80);
  while (n < 16 && tries++ < 1200) {
    const x = 60 + R() * 560, y = 160 + R() * 520;
    if (!free(x, y, 30)) continue;
    TREES.push({ x, y, r: 26 + R() * 16, kind: R() < 0.55 ? 'snowpine' : 'crystal', ph: R() * 6, tone: R(), isl: ICE_I }); n++;
  }
  for (const [x, y] of [[470, 600], [170, 420]]) if (free(x, y, 10)) PROPS.push({ kind: 'snowman', x, y, r: 20 });
  SOLIDS = solids();
};
function paintIceIsland(icePaths, stormPath) {
  const g = worldCanvas.getContext('2d'), R = mulberry(9191), bl = ICE.blobs;
  for (const [m, a] of [[1.22, 0.14], [1.13, 0.2], [1.06, 0.26]]) { g.fillStyle = `rgba(215,240,255,${a})`; landPath(g, m, bl); g.fill(); }
  // ice floes drifting off the coast
  for (let i = 0; i < 40; i++) {
    const [cx, cy, rx, ry] = bl[i % 2], a = R() * TAU, k = 1.12 + R() * 0.25, x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    if (inBlobs(LAND, x, y, 1.12) || inBlobs(bl, x, y, 1.08) || x < 20 || y < 20) continue;
    const s = 10 + R() * 18; g.fillStyle = '#eef8fe'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath();
    for (let q = 0; q < 6; q++) { const aa = q / 6 * TAU + R() * 0.4; g.lineTo(x + Math.cos(aa) * s, y + Math.sin(aa) * s * 0.6); }
    g.closePath(); g.fill(); g.stroke();
  }
  // icy cliffs, foam and a snowy shore
  g.save(); g.translate(0, 26); g.fillStyle = '#4f86ad'; landPath(g, 1.0, bl); g.fill(); g.restore();
  g.save(); g.translate(0, 14); g.fillStyle = '#86bddc'; landPath(g, 1.0, bl); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 7; g.setLineDash([18, 12]); for (const [cx, cy, rx, ry] of bl) { g.beginPath(); g.ellipse(cx, cy + 30, rx * 1.01, ry * 1.01, 0, 0.15, Math.PI - 0.15); g.stroke(); } g.setLineDash([]);
  // icicles hanging from the cliff edge
  for (const [cx, cy, rx, ry] of bl) for (let a = 0.2; a < Math.PI - 0.2; a += 0.12) { const x = cx + Math.cos(a) * rx * 1.01, y = cy + Math.sin(a) * ry * 1.01 + 22, L = 10 + R() * 16; g.fillStyle = '#e8f7ff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x, y + L); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 10; for (const [cx, cy, rx, ry] of bl) { g.beginPath(); g.ellipse(cx, cy, rx * 1.02, ry * 1.02, 0, 0, TAU); g.stroke(); }
  g.fillStyle = '#cfe4f2'; landPath(g, 1.02, bl); g.fill();
  g.fillStyle = ICE.grass; landPath(g, 0.965, bl); g.fill();
  g.save(); landPath(g, 0.965, bl); g.clip();
  for (let k = 0; k < 30; k++) { const [cx, cy, rx, ry] = bl[k % 2]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2, r = 70 + R() * 180; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < 0.55 ? ICE.light : ICE.dark); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // snow drifts, sparkles and a frozen pond
  for (let k = 0; k < 10; k++) { const [cx, cy, rx, ry] = bl[k % 2]; const x = cx + (R() - 0.5) * rx * 1.6, y = cy + (R() - 0.5) * ry * 1.6; g.strokeStyle = 'rgba(110,160,200,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 60 + R() * 40, 18, 0, Math.PI + 0.3, TAU - 0.3); g.stroke(); }
  for (let k = 0; k < 260; k++) { const [cx, cy, rx, ry] = bl[k % 2]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2; g.fillStyle = k % 3 ? 'rgba(255,255,255,.95)' : 'rgba(150,200,235,.8)'; g.beginPath(); g.arc(x, y, k % 7 ? 2 : 3.5, 0, TAU); g.fill(); }
  const px = 500, py = 330;
  g.fillStyle = '#cfe4f2'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py, 70, 40, 0, 0, TAU); g.fill(); g.stroke();
  const pg = g.createRadialGradient(px - 20, py - 10, 6, px, py, 70); pg.addColorStop(0, '#e8f7ff'); pg.addColorStop(1, '#7fb3d4');
  g.fillStyle = pg; g.beginPath(); g.ellipse(px, py, 58, 31, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px - 30, py - 4); g.lineTo(px - 8, py + 6); g.lineTo(px + 14, py - 8); g.moveTo(px - 8, py + 6); g.lineTo(px - 2, py + 22); g.stroke();
  g.restore();
  // packed-snow paths and a frosty plaza
  const strokeP = (list, w, col, cap) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap || 'round'; for (const [a, c, b] of list) { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke(); } };
  const plaza = (r, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(ICE.hub.x, ICE.hub.y, r, r * 0.72, 0, 0, TAU); g.fill(); };
  strokeP(icePaths, 58, INK); plaza(91, INK);
  strokeP(icePaths, 48, '#a9c9de'); plaza(86, '#a9c9de');
  strokeP(icePaths, 30, '#d6e8f4'); plaza(72, '#d6e8f4');
  g.save(); g.translate(ICE.hub.x, ICE.hub.y); g.scale(1, 0.72); g.strokeStyle = '#7fb3d4'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.moveTo(0, -24); g.lineTo(-9, -32); g.moveTo(0, -24); g.lineTo(9, -32); g.stroke(); }
  g.restore();
  // the old path across Storm Peak toward the cliff (a hint that something is out there)
  const st = ISLANDS[3].hub, d = Math.hypot(stormPath[2].x - st.x, stormPath[2].y - st.y), k0 = 96 / d;
  const sp = [{ x: st.x + (stormPath[1].x - st.x) * k0 * 2, y: st.y + (stormPath[1].y - st.y) * k0 * 2 }, stormPath[1], stormPath[2]];
  strokeP([sp], 58, INK, 'butt'); strokeP([sp], 48, '#c9a46a', 'butt'); strokeP([sp], 30, '#dcbb80', 'butt');
}
// the frozen bridge only exists once the island is open
const _drawWorldLife = drawWorldLife;
drawWorldLife = function (t) {
  _drawWorldLife(t);
  if (!islandOpen(ICE_I)) return;
  const br = ICE_BRIDGE, ang = Math.atan2(br.b.y - br.a.y, br.b.x - br.a.x), L = Math.hypot(br.b.x - br.a.x, br.b.y - br.a.y);
  ctx.save(); ctx.translate(br.a.x, br.a.y); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-20, 26, L + 40, 18);
  rrect(-24, -34, L + 48, 68, 10, '#bfe2f5', 5);
  ctx.globalAlpha = 0.6; for (let x = -10; x < L + 20; x += 34) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x + 14, 26); ctx.stroke(); } ctx.globalAlpha = 1;
  for (const side of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-20, side * 34); ctx.lineTo(L + 20, side * 34); ctx.stroke(); ctx.strokeStyle = '#e8f7ff'; ctx.lineWidth = 3; ctx.stroke(); for (let x = -20; x <= L + 20; x += 50) shape(() => { ctx.moveTo(x - 6, side * 34); ctx.lineTo(x + 6, side * 34); ctx.lineTo(x, side * 34 + 16); ctx.closePath(); }, '#e8f7ff', 2); }
  ctx.restore();
  // gentle snowfall over the island
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 50; i++) { const x = 90 + ((i * 137 + t * 14) % 500), y = 180 + ((i * 89 + t * 40) % 500); if (inBlobs(ICE.blobs, x, y, 1)) { ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 6, y, 2.5, 0, TAU); ctx.fill(); } }
};
// a thick snow cloud hides the island until it opens (no sign, no padlock: it is a secret)
function drawSecretFog(il, t) {
  ctx.save();
  ctx.fillStyle = '#dfe9f2'; landPath(ctx, 1.2, il.blobs); ctx.fill();
  cloudPuffs(230, 150, 1.25, '#dfe9f2', 0); // over the tallest spire
  for (const [cx, cy, rx, ry] of il.blobs) {
    const s = rx / 125;
    for (let k = 0; k < 3; k++) cloudPuffs(cx + Math.sin(t * 0.3 + k * 2) * 20 + (k - 1) * rx * 0.35, cy + (k - 1) * ry * 0.25, s * (1.05 - k * 0.12), k === 1 ? '#f2f7fb' : '#dfe9f2', 0);
  }
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 40; i++) { const x = 60 + ((i * 131 + t * 18) % 560), y = 140 + ((i * 71 + t * 30) % 560); ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// open the island: announce it once
const _updateWorld = updateWorld;
updateWorld = function (dt) {
  if (islandOpen(ICE_I) && !save.frostSeen) { save.frostSeen = true; persist(); toast('Brrr... a frozen bridge appeared beside Storm Peak!'); sfx.card(); }
  return _updateWorld(dt);
};
const _onLand = onLand;
onLand = function (x, y, m = 0.93) { return _onLand(x, y, m) || (islandOpen(ICE_I) && inBlobs(ICE.blobs, x, y, m)); };
const _drawTree = drawTree;
drawTree = function (tr, t) {
  if (tr.kind === 'snowpine') {
    const sway = Math.sin(t * 1.5 + tr.ph) * 2, { x, y, r } = tr;
    ell(x, y + 4, r * 0.8, r * 0.25, 'rgba(0,0,0,.2)', 0);
    rrect(x - 6, y - 26, 12, 28, 3, '#6b4424', 3);
    for (let k = 0; k < 3; k++) {
      const w = r * (1.05 - k * 0.25), ty = y - 18 - k * r * 0.55, top = ty - r * 0.75;
      shape(() => { ctx.moveTo(x - w, ty); ctx.lineTo(x + sway * (k + 1) * 0.3, top); ctx.lineTo(x + w, ty); ctx.closePath(); }, '#2f6e5a', 4);
      shape(() => { ctx.moveTo(x - w * 0.62, ty - r * 0.3); ctx.lineTo(x + sway * (k + 1) * 0.3, top); ctx.lineTo(x + w * 0.62, ty - r * 0.3); ctx.quadraticCurveTo(x, ty - r * 0.18, x - w * 0.62, ty - r * 0.3); ctx.closePath(); }, '#fbfdff', 2.5);
    }
    return;
  }
  if (tr.kind === 'crystal') {
    const { x, y, r } = tr, glow = 0.5 + Math.sin(t * 2 + tr.ph) * 0.2;
    ell(x, y + 4, r * 0.7, r * 0.22, 'rgba(0,0,0,.2)', 0);
    ctx.save(); ctx.globalAlpha = glow * 0.4; ell(x, y - r * 0.8, r * 1.2, r * 1.1, '#bfe8ff', 0); ctx.restore();
    for (const [dx, h, w, rot] of [[-r * 0.45, r * 1.2, r * 0.32, -0.3], [r * 0.45, r * 1.1, r * 0.3, 0.32], [0, r * 1.8, r * 0.42, 0]]) {
      ctx.save(); ctx.translate(x + dx, y); ctx.rotate(rot);
      shape(() => { ctx.moveTo(-w, 0); ctx.lineTo(-w, -h * 0.75); ctx.lineTo(0, -h); ctx.lineTo(w, -h * 0.75); ctx.lineTo(w, 0); ctx.closePath(); }, '#bfe2f5', 3.5);
      ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.1); ctx.lineTo(-w * 0.5, -h * 0.72); ctx.lineTo(-w * 0.1, -h * 0.85); ctx.lineTo(-w * 0.1, -h * 0.1); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    return;
  }
  _drawTree(tr, t);
};
const _drawWorldProp = drawWorldProp;
drawWorldProp = function (p, t) {
  if (p.kind !== 'snowman') { _drawWorldProp(p, t); return; }
  const { x, y } = p;
  ell(x, y + 4, 26, 8, 'rgba(0,0,0,.2)', 0);
  ell(x, y - 18, 24, 22, '#fbfdff', 4); ell(x, y - 52, 17, 16, '#fbfdff', 4);
  for (const k of [0, 1]) ell(x, y - 26 + k * 12, 2.5, 2.5, INK, 0);
  pieEye(x - 6, y - 56, 3.5, 4.5, 0, 0, { lw: 1.5 }); pieEye(x + 6, y - 56, 3.5, 4.5, 0, 0, { lw: 1.5 });
  shape(() => { ctx.moveTo(x, y - 50); ctx.lineTo(x + 16, y - 47); ctx.lineTo(x, y - 45); ctx.closePath(); }, '#ff8a1f', 1.5);
  rrect(x - 17, y - 40, 34, 7, 3, '#c8323a', 2);
  ctx.strokeStyle = '#6b4424'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 20, y - 26); ctx.lineTo(x - 40, y - 40 + Math.sin(t * 3) * 4); ctx.moveTo(x + 20, y - 26); ctx.lineTo(x + 38, y - 36); ctx.stroke();
};
// the Ice Palace on the map
function drawIcePalace(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 140, 22, 'rgba(0,0,0,.22)', 0);
  ell(x, y - 2, 130, 26, '#fbfdff', 4);
  const wall = '#cfe8f7', roof = '#6aa6cf';
  for (const sx of [-1, 1]) {
    rrect(x + sx * 105 - 26, y - 190, 52, 190, 6, wall, 4.5);
    shape(() => { ctx.moveTo(x + sx * 105 - 34, y - 188); ctx.lineTo(x + sx * 105, y - 270); ctx.lineTo(x + sx * 105 + 34, y - 188); ctx.closePath(); }, roof, 4.5);
    rrect(x + sx * 105 - 9, y - 150, 18, 26, [9, 9, 0, 0], '#fff6c8', 3);
  }
  rrect(x - 82, y - 150, 164, 150, 6, wall, 5);
  for (let i = 0; i < 6; i++) rrect(x - 82 + i * 28, y - 166, 20, 18, 3, wall, 3.5);
  rrect(x - 30, y - 230, 60, 82, 6, '#e0f1fb', 4.5);
  shape(() => { ctx.moveTo(x - 40, y - 228); ctx.lineTo(x, y - 330); ctx.lineTo(x + 40, y - 228); ctx.closePath(); }, roof, 4.5);
  // a snowflake flag on the main spire
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 330); ctx.lineTo(x, y - 365); ctx.stroke();
  shape(() => { ctx.moveTo(x, y - 365); ctx.quadraticCurveTo(x + 20, y - 360 + Math.sin(t * 5) * 4, x + 36, y - 356); ctx.lineTo(x, y - 345); ctx.closePath(); }, '#3e7cc9', 2.5);
  // glowing windows and a big frosted door
  for (const wx of [-56, 40]) rrect(x + wx, y - 120, 18, 30, [9, 9, 0, 0], '#fff6c8', 3);
  ell(x, y - 196, 14, 14, '#fff6c8', 3);
  rrect(x - 30, y - 80, 60, 80, [30, 30, 0, 0], '#2f5e9e', 4.5);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 76); ctx.lineTo(x, y); ctx.stroke();
  // icicles along the walls
  for (let i = 0; i < 9; i++) { const ix = x - 80 + i * 20, L = 8 + (i % 3) * 5; shape(() => { ctx.moveTo(ix - 4, y - 150); ctx.lineTo(ix + 4, y - 150); ctx.lineTo(ix, y - 150 + L); ctx.closePath(); }, '#e8f7ff', 1.5); }
  // sparkles
  for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * 1.6, sx = x + Math.cos(a) * 140, sy = y - 160 + Math.sin(a * 1.4) * 90; ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 3); star4(0, 0, 6 + Math.sin(t * 6 + i) * 2, '#fbfdff'); ctx.restore(); }
  signBoard(x, y - 22, 'ICE PALACE', 130);
}

// =================================================================
// SECRET ACT — PAPA CHILL, THE ICE KING
// He leans over his ice bar, hands on the counter, and runs the show from up there.
// =================================================================
const PC = { x: 640, headY: 165, counterY: 352 };
function drawSnowballHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 5); ell(0, 0, o.r, o.r, o.pink ? PINK : '#fbfdff', 3.5); ctx.globalAlpha = 0.25; ell(o.r * 0.25, o.r * 0.3, o.r * 0.7, o.r * 0.55, o.pink ? '#a0306a' : '#7fb3d4', 0); ctx.globalAlpha = 1; shine(-o.r * 0.35, -o.r * 0.35, o.r * 0.25, o.r * 0.15, 0.7); ctx.restore(); }
function drawIceSpikeHz(o) {
  ctx.save();
  const cx = o.x + o.w / 2;
  if (o.harmless) {
    // a crack and a glint on the floor first
    ctx.globalAlpha = 0.45 + Math.sin(o.t * 40) * 0.25; ell(cx, FLOOR + 2, o.w * 0.6, 9, '#bfe8ff', 0);
    ctx.globalAlpha = 1; ctx.strokeStyle = '#7fb3d4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 24, FLOOR - 2); ctx.lineTo(cx - 6, FLOOR - 8); ctx.lineTo(cx + 8, FLOOR - 1); ctx.lineTo(cx + 26, FLOOR - 7); ctx.stroke();
  } else {
    const k = Math.min(1, (o.t - 0.8 / (game && game.boss ? game.boss.rm : 1)) * 9), top = FLOOR - o.h * Math.max(0.2, k);
    for (const [dx, s] of [[-20, 0.7], [20, 0.75], [0, 1]]) shape(() => { ctx.moveTo(cx + dx - 18 * s, FLOOR); ctx.lineTo(cx + dx, FLOOR - (FLOOR - top) * s); ctx.lineTo(cx + dx + 18 * s, FLOOR); ctx.closePath(); }, '#d8f0fc', 3.5);
    shine(cx - 4, top + 30, 4, 18, 0.6, 0);
  }
  ctx.restore();
}
function drawIcicleHz(o) {
  ctx.save();
  const cx = o.x + o.w / 2;
  if (o.harmless) { ctx.globalAlpha = 0.4 + Math.sin(o.t * 40) * 0.25; ell(cx, FLOOR + 3, 34, 8, '#bfe8ff', 0); ctx.globalAlpha = 1; }
  shape(() => { ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.w, o.y); ctx.lineTo(cx, o.y + o.h); ctx.closePath(); }, o.pink ? PINK : '#d8f0fc', 3.5);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(o.x + 6, o.y + 4); ctx.lineTo(o.x + 12, o.y + 4); ctx.lineTo(cx - 2, o.y + o.h * 0.7); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawSnowmanHz(o) {
  ctx.save(); ctx.translate(o.x, o.y); if (o.flash > 0) ctx.filter = 'brightness(1.6)';
  const f = o.vx > 0 ? 1 : -1; ctx.scale(f, 1);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-34 - i * 14, 20 - i * 10); ctx.lineTo(-60 - i * 18, 20 - i * 10); ctx.stroke(); }
  ell(0, 4, 30, 28, '#fbfdff', 4); ell(2, -36, 21, 19, '#fbfdff', 4);
  ell(4, -6, 3, 3, INK, 0); ell(4, 8, 3, 3, INK, 0);
  pieEye(-4, -40, 4.5, 6, 1, 0, { lw: 2 }); pieEye(10, -40, 4.5, 6, 1, 0, { lw: 2 });
  shape(() => { ctx.moveTo(10, -33); ctx.lineTo(30, -30); ctx.lineTo(10, -27); ctx.closePath(); }, '#ff8a1f', 2);
  rrect(-20, -22, 42, 9, 4, '#3e7cc9', 2.5);
  // a little waiter's bow tie and tray
  shape(() => { ctx.moveTo(2, -12); ctx.lineTo(-8, -17); ctx.lineTo(-8, -7); ctx.closePath(); ctx.moveTo(2, -12); ctx.lineTo(12, -17); ctx.lineTo(12, -7); ctx.closePath(); }, '#c8323a', 2);
  ctx.restore();
}
function drawIceBoltHz(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.atan2(o.vy || 1, o.vx || 0)); ctx.globalAlpha = 0.35; ell(-10, 0, o.r * 1.8, o.r * 0.9, '#bfe8ff', 0); ctx.globalAlpha = 1; shape(() => { ctx.moveTo(-o.r * 1.5, 0); ctx.lineTo(0, -o.r * 0.7); ctx.lineTo(o.r * 1.3, 0); ctx.lineTo(0, o.r * 0.7); ctx.closePath(); }, o.pink ? PINK : '#bfe8ff', 3); ctx.restore(); }
function drawIceWaveHz(o) {
  ctx.save();
  for (let i = 0; i < 4; i++) { const sx = o.x + 6 + i * 14, h = o.h * (0.65 + ((i * 37) % 10) / 28); shape(() => { ctx.moveTo(sx - 9, o.y + o.h); ctx.lineTo(sx, o.y + o.h - h); ctx.lineTo(sx + 9, o.y + o.h); ctx.closePath(); }, i % 2 ? '#bfe2f5' : '#e8f7ff', 3); }
  ctx.restore();
}
function drawFlakeHz(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const arms = () => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); } ctx.stroke(); };
  arms(); ctx.strokeStyle = o.pink ? PINK : '#e8f7ff'; ctx.lineWidth = 3; arms();
  ctx.restore();
}
Object.assign(DRW, { psnow: drawSnowballHz, icicle2: drawIcicleHz, snowman: drawSnowmanHz, icebolt: drawIceBoltHz, icewave: drawIceWaveHz, flake: drawFlakeHz });

function bossFrost(rm) {
  const b = baseBoss({ type: 'frost', name: 'Papa Chill, the Ice King', x: PC.x, rm, snowN: 0, liftL: 0, liftR: 0, glint: 0, slam: 0, blow: 0, lean: 0, angry: 0 });
  b.hurt = () => [{ x: b.x + b.lean, y: PC.headY, r: 100 }, { x: b.x, y: 290, r: 120 }];
  b.contact = () => [];
  const handPos = side => ({ x: b.x + side * 210, y: PC.counterY - 18 });
  // A) snowballs tossed from one hand, landing where you stand
  const snowballs = n => {
    const side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) later(b, i * 0.42 / rm, () => {
      if (side < 0) b.liftL = 1; else b.liftR = 1;
      const s = handPos(side), p = targetP(), T = 1.05 / Math.sqrt(rm), gg = 1400, tx = clamp(p.x + rnd(-60, 60), 60, W - 60), ty = FLOOR - 18;
      const pink = ++b.snowN % 3 === 0;
      addHz({ kind: 'psnow', drw: drawSnowballHz, x: s.x, y: s.y - 40, vx: (tx - s.x) / T, vy: (ty - (s.y - 40) - 0.5 * gg * T * T) / T, g: gg, r: 20, pink, keep: true,
        upd(o) { if (o.y > FLOOR - 18 && o.vy > 0) { o.dead = true; puff(o.x, FLOOR - 6, 5, '#fbfdff', 16); sfx.thud(); } } });
      sfx.toot();
    });
  };
  // B) icicles from the ceiling, with a glint on the floor first
  const icicles = xs => {
    xs.forEach((x, i) => later(b, i * 0.18, () => {
      addHz({ kind: 'icicle2', drw: drawIcicleHz, shape: 'rect', x: clamp(x, 40, W - 40) - 16, y: -10, w: 32, h: 100, harmless: true, noMove: true, keep: true, pink: i === 2 && Math.random() < 0.5,
        upd(o, dt) {
          if (o.t > 0.75 / rm) { o.harmless = false; if (!o.stuck) o.y += 1700 * dt; }
          if (!o.stuck && o.y + o.h >= FLOOR + 6) { o.y = FLOOR + 6 - o.h; o.stuck = o.t; game.shake = 5; sfx.shatter(); puff(o.x + 16, FLOOR, 5, '#e8f7ff', 14); }
          if (o.stuck && o.t - o.stuck > 0.35) o.dead = true;
        } });
    }));
  };
  // C) snowman waiters sliding across the floor (jump them or knock them out)
  const snowmen = (n, from) => {
    for (let i = 0; i < n; i++) later(b, i * 1.1 / rm, () => {
      const dir = from || (Math.random() < 0.5 ? 1 : -1);
      addHz({ kind: 'snowman', drw: drawSnowmanHz, x: dir > 0 ? -50 : W + 50, y: FLOOR - 32, vx: dir * 360 * rm, vy: 0, r: 32, shootHp: 10, keep: true,
        onKill(o) { puff(o.x, o.y - 20, 10, '#fbfdff', 22); sfx.shatter(); },
        upd(o) { if ((o.vx > 0 && o.x > W + 80) || (o.vx < 0 && o.x < -80)) o.dead = true; } });
    });
  };
  // D) a flash off his glasses, then ice bolts from both lenses
  const glasses = volleys => {
    b.glint = 0.7 / rm;
    for (let v = 0; v < volleys; v++) later(b, 0.7 / rm + v * 0.45 / rm, () => {
      const p = targetP();
      for (const sx of [-1, 1]) {
        const ox = b.x + b.lean + sx * 43, oy = PC.headY - 18, dx = p.x - ox, dy = (p.y - 60) - oy, L = Math.hypot(dx, dy) || 1, sp = 520 * rm;
        addHz({ kind: 'icebolt', drw: drawIceBoltHz, x: ox, y: oy, vx: dx / L * sp, vy: dy / L * sp, r: 14, pink: v === volleys - 1 && sx > 0 });
      }
      b.glint = 0.15; sfx.toot();
    });
  };
  // E) he slams the counter: two ice waves race out along the floor
  const slam = () => {
    b.slam = 0.75 / rm; b.liftL = b.liftR = 1.4;
    later(b, 0.75 / rm, () => {
      game.shake = 14; sfx.boom();
      for (const d of [-1, 1]) addHz({ kind: 'icewave', drw: drawIceWaveHz, shape: 'rect', x: b.x + d * 70 - 30, y: FLOOR - 74, w: 60, h: 74, vx: d * 540 * rm, vy: 0, keep: true, upd(o) { if (o.x < -100 || o.x > W + 40) o.dead = true; } });
    });
  };
  // F) blizzard breath: fans of snowflakes with one gap to slip through
  const blizzard = waves => {
    b.blow = waves * 0.55 / rm + 0.4;
    for (let w = 0; w < waves; w++) later(b, 0.4 + w * 0.55 / rm, () => {
      const n = 13, gap = rint(2, n - 3), ox = b.x + b.lean, oy = PC.headY + 62;
      for (let i = 0; i < n; i++) {
        if (i === gap || i === gap + 1) continue;
        const a = Math.PI * 0.1 + (i / (n - 1)) * Math.PI * 0.8;
        addHz({ kind: 'flake', drw: drawFlakeHz, x: ox, y: oy, vx: Math.cos(a) * 300 * rm, vy: Math.sin(a) * 300 * rm, r: 13, pink: i === (gap + 6) % n });
      }
      sfx.shatter();
    });
  };
  // G) ice spikes burst out of the floor one after another; one spot stays safe
  const spikes = () => {
    const n = 8, gap = rint(1, n - 2), dir = Math.random() < 0.5 ? 1 : -1;
    for (let j = 0; j < n; j++) {
      const i = dir > 0 ? j : n - 1 - j;
      if (i === gap) continue;
      later(b, j * 0.11 / rm, () => addHz({ kind: 'icespike', drw: drawIceSpikeHz, shape: 'rect', x: 40 + i * 155, y: FLOOR - 130, w: 70, h: 130, harmless: true, noMove: true, keep: true,
        upd(o) { const at = 0.8 / rm; if (o.harmless && o.t > at) { o.harmless = false; sfx.shatter(); game.shake = Math.max(game.shake, 5); } if (o.t > at + 0.55) o.dead = true; } }));
    }
    sfx.steam();
  };
  // H) a giant rolling snowball that chases you: shoot it apart or keep running
  const globe = () => {
    const from = b.x + (Math.random() < 0.5 ? -260 : 260);
    addHz({ kind: 'bigsnow', drw: drawSnowballHz, x: from, y: FLOOR - 46, vx: 0, vy: 0, r: 46, shootHp: 22, keep: true,
      onKill(o) { puff(o.x, o.y, 14, '#fbfdff', 26); sfx.shatter(); },
      upd(o, dt) { const p = targetP(); o.vx += clamp(p.x - o.x, -1, 1) * 520 * rm * dt; o.vx = clamp(o.vx, -330 * rm, 330 * rm); if (o.t > 6.5) { o.dead = true; puff(o.x, o.y, 10, '#fbfdff', 20); } } });
    sfx.thud();
  };
  // the last stretch: ABSOLUTE ZERO. Everything comes faster and in pairs
  const ZERO_AT = 0.15;
  b.attack = () => {
    const c = b.cycle, p = targetP();
    if (b.zero) {
      const k = c % 4;
      if (k === 1) { blizzard(2); later(b, 1.4 / rm, spikes); b.next = 3.0 / rm; }
      else if (k === 2) { globe(); glasses(2); b.next = 2.8 / rm; }
      else if (k === 3) { slam(); later(b, 0.9, () => snowballs(3)); later(b, 1.6, () => icicles([targetP().x, rnd(60, W - 60), rnd(60, W - 60), rnd(60, W - 60)])); b.next = 3.0 / rm; }
      else { spikes(); later(b, 1.2 / rm, () => blizzard(1)); b.next = 2.7 / rm; }
      return;
    }
    if (b.phase === 2 && c % 4 === 3) { spikes(); b.next = 2.8 / rm; return; }
    if (b.phase === 3 && c % 4 === 3) { globe(); later(b, 1.0, spikes); b.next = 3.4 / rm; return; }
    if (b.phase === 1) {
      if (c % 2) { snowballs(3); b.next = 2.4 / rm; } else { icicles([p.x, rnd(60, W - 60), rnd(60, W - 60), rnd(60, W - 60)]); b.next = 2.6 / rm; }
    } else if (b.phase === 2) {
      const k = c % 3;
      if (k === 1) { glasses(3); b.next = 2.8 / rm; }
      else if (k === 2) { icicles([p.x - 140, p.x, p.x + 140, rnd(60, W - 60), rnd(60, W - 60)]); snowmen(1); b.next = 3.0 / rm; }
      else { snowmen(2); snowballs(2); b.next = 3.0 / rm; }
    } else {
      const k = c % 3;
      if (k === 1) { slam(); later(b, 1.3, () => icicles([targetP().x, rnd(60, W - 60), rnd(60, W - 60)])); b.next = 3.2 / rm; }
      else if (k === 2) { blizzard(3); b.next = 3.3 / rm; }
      else { glasses(2); snowballs(2); later(b, 1.2, slam); b.next = 3.6 / rm; }
    }
  };
  b.onPhase = n => { b.angry = n === 3 ? 1 : 0.4; puff(b.x, PC.headY, 12, '#e8f7ff', 26); };
  b.upd = dt => {
    if (b.alive && b.phase === 3 && !b.zero && game && game.diff > 0 && b.hp / b.maxHp <= ZERO_AT) {
      b.zero = true; b.timers = []; b.trans = 2; b.next = 0.4; b.cycle = 0; b.angry = 1;
      game.shake = 18; game.flashT = 0.3; sfx.announce(); toast('ABSOLUTE ZERO!');
      puff(b.x, PC.headY, 20, '#e8f7ff', 34);
    }
    b.liftL = Math.max(0, b.liftL - dt * 3); b.liftR = Math.max(0, b.liftR - dt * 3);
    b.glint = Math.max(0, b.glint - dt); b.slam = Math.max(0, b.slam - dt); b.blow = Math.max(0, b.blow - dt);
    const p = game ? lookP() : null; if (p) b.lean += (clamp((p.x - b.x) * 0.05, -26, 26) - b.lean) * Math.min(1, dt * 2);
    if (game && Math.random() < dt * 2.5) part({ type: 'puff', x: b.x + b.lean + rnd(-20, 20), y: PC.headY + 70, vx: rnd(-30, 30), vy: rnd(10, 40), color: 'rgba(230,245,255,.8)', size: 10, life: 0.8 });
  };
  b.draw = t => drawPapaChill(b, t);
  return b;
}

// ---------- the art: Papa Chill leaning over his ice bar ----------
function drawPapaChill(b, t) {
  const p = game ? lookP() : { x: 300, y: FLOOR };
  const dyK = b.alive ? 0 : Math.min(1, b.dying / 2.5);
  const bob = Math.sin(t * 2) * 4 + dyK * 160, X = b.x + b.lean + (b.alive ? 0 : Math.sin(t * 50) * 4), HY = PC.headY + bob, CY = PC.counterY;
  const coat = b.angry >= 1 ? '#1f4a80' : '#2f5e9e', skin = '#dceef8', hair = '#2a1f1a';
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.5)';
  // ---- coat, shoulders and fur collar ----
  shape(() => { ctx.moveTo(X - 230, CY + 40); ctx.quadraticCurveTo(X - 250, HY + 120, X - 150, HY + 95); ctx.quadraticCurveTo(X, HY + 70, X + 150, HY + 95); ctx.quadraticCurveTo(X + 250, HY + 120, X + 230, CY + 40); ctx.closePath(); }, coat, 5);
  ctx.save(); ctx.globalAlpha = 0.2; shape(() => { ctx.moveTo(X - 230, CY + 40); ctx.quadraticCurveTo(X - 250, HY + 120, X - 150, HY + 95); ctx.lineTo(X - 120, CY + 40); ctx.closePath(); }, INK, 0); ctx.restore();
  shape(() => { ctx.moveTo(X - 70, HY + 100); ctx.lineTo(X, CY + 10); ctx.lineTo(X + 70, HY + 100); ctx.closePath(); }, '#5aa0d0', 3.5); // lapels
  shape(() => { ctx.moveTo(X - 30, HY + 104); ctx.lineTo(X, CY - 6); ctx.lineTo(X + 30, HY + 104); ctx.closePath(); }, '#fbfdff', 3); // shirt
  shape(() => { ctx.moveTo(X, HY + 112); ctx.lineTo(X - 22, HY + 102); ctx.lineTo(X - 22, HY + 124); ctx.closePath(); ctx.moveTo(X, HY + 112); ctx.lineTo(X + 22, HY + 102); ctx.lineTo(X + 22, HY + 124); ctx.closePath(); }, '#7ec8ff', 3); // bow tie
  // icicle epaulettes
  for (const sx of [-1, 1]) { rrect(X + sx * 175 - 36, HY + 92, 72, 18, 8, '#e8f7ff', 3.5); for (let i = 0; i < 5; i++) shape(() => { const ix = X + sx * 175 - 30 + i * 15; ctx.moveTo(ix - 5, HY + 108); ctx.lineTo(ix + 5, HY + 108); ctx.lineTo(ix, HY + 124 + (i % 2) * 8); ctx.closePath(); }, '#bfe2f5', 2); }
  // white fur collar
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.1125); ell(X + Math.cos(a) * 88, HY + 92 + Math.sin(a) * -14, 22, 16, '#fbfdff', 3.5); }
  // ---- the head ----
  drawChillHead(b, X, HY, t, p, skin, hair);
  // ---- the ice bar he leans on ----
  const top = CY, L = 250, R = W - 250;
  const fg = ctx.createLinearGradient(0, top, 0, FLOOR); fg.addColorStop(0, '#a9d6ef'); fg.addColorStop(1, '#5f9cc8');
  shape(() => { ctx.moveTo(L - 10, top + 22); ctx.lineTo(R + 10, top + 22); ctx.lineTo(R - 10, FLOOR); ctx.lineTo(L + 10, FLOOR); ctx.closePath(); }, fg, 5);
  // carved frost panels with snowflakes
  for (let i = 0; i < 5; i++) {
    const px = L + 40 + i * ((R - L - 80) / 5) + 6, pw = (R - L - 80) / 5 - 12;
    rrect(px, top + 50, pw, FLOOR - top - 80, [40, 40, 6, 6], 'rgba(255,255,255,.18)', 3);
    ctx.save(); ctx.translate(px + pw / 2, top + 140); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.moveTo(0, -20); ctx.lineTo(-9, -28); ctx.moveTo(0, -20); ctx.lineTo(9, -28); ctx.stroke(); }
    ctx.restore();
  }
  if (b.angry >= 1) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 40, top + 30); ctx.lineTo(X - 10, top + 90); ctx.lineTo(X - 30, top + 130); ctx.lineTo(X + 4, top + 190); ctx.stroke(); }
  rrect(L - 30, top, R - L + 60, 34, 16, '#e8f7ff', 5);
  shine(L + 120, top + 10, 80, 5, 0.6, 0); shine(R - 160, top + 10, 50, 4, 0.5, 0);
  for (let x = L - 10; x < R + 20; x += 36) { const len = 10 + ((x * 7) % 14); shape(() => { ctx.moveTo(x - 6, top + 32); ctx.lineTo(x + 6, top + 32); ctx.lineTo(x, top + 32 + len); ctx.closePath(); }, '#d8f0fc', 2); }
  // ---- arms and big gloved hands resting on the bar ----
  for (const sx of [-1, 1]) {
    const lift = (sx < 0 ? b.liftL : b.liftR) * 70 + (b.slam > 0 ? Math.sin(b.slam * 20) * 6 : 0);
    const hx = X + sx * 210, hy = CY - 6 - lift + (b.alive ? 0 : dyK * 40);
    const shx = X + sx * 160, shy = HY + 118;
    hose(shx, shy, X + sx * 270, (shy + hy) / 2, hx + sx * 12, hy - 20, 42, INK); hose(shx, shy, X + sx * 270, (shy + hy) / 2, hx + sx * 12, hy - 20, 34, coat);
    ell(hx + sx * 8, hy - 24, 30, 20, '#fbfdff', 4); // fur cuff
    // the glove, fingers drumming on the counter
    ell(hx, hy, 40, 28, '#ffffff', 5);
    for (let f = 0; f < 4; f++) { const fx = hx - sx * 6 + (f - 1.5) * 18 * -sx, tap = Math.max(0, Math.sin(t * 9 - f * 0.8)) * (lift ? 0 : 6); ell(fx, hy + 20 - tap, 9, 13, '#ffffff', 4); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; for (const o of [-12, 12]) { ctx.beginPath(); ctx.moveTo(hx + o, hy - 14); ctx.lineTo(hx + o, hy + 2); ctx.stroke(); }
  }
  ctx.restore();
}
function drawChillHead(b, X, HY, t, p, skin, hair) {
  const angry = b.angry >= 1, talk = b.mouth > 0 || b.blow > 0;
  // curly hair at the back, frosty tips, a few icicles
  for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i * 0.075), rx = 100, ry = 104; ell(X + Math.cos(a) * rx * 0.92, HY - 8 + Math.sin(a) * ry * 0.86, 24, 22, hair, 4); }
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) ell(X + sx * (92 - k * 4), HY - 22 + k * 22, 18, 20, hair, 4);
  // ears
  for (const sx of [-1, 1]) { ell(X + sx * 96, HY + 6, 16, 24, skin, 4); ell(X + sx * 96, HY + 8, 7, 12, '#b8d7ea', 0); }
  // the face
  ell(X, HY + 6, 92, 104, skin, 0);
  ctx.save(); ctx.beginPath(); ctx.ellipse(X, HY + 6, 92, 104, 0, 0, TAU); ctx.clip();
  ctx.globalAlpha = 0.16; ell(X - 50, HY + 80, 90, 60, '#2f5e9e', 0); ctx.globalAlpha = 1;
  // stubble along the jaw
  ctx.fillStyle = 'rgba(42,31,26,.28)'; for (let i = 0; i < 90; i++) { const a = Math.PI * (0.12 + (i % 30) / 30 * 0.76), r = 70 + (i % 3) * 9; ctx.fillRect(X + Math.cos(a) * r * 0.95, HY + 20 + Math.sin(a) * r, 2.5, 2.5); }
  // short beard on the chin and round the mouth
  shape(() => { ctx.moveTo(X - 52, HY + 52); ctx.quadraticCurveTo(X - 46, HY + 108, X, HY + 114); ctx.quadraticCurveTo(X + 46, HY + 108, X + 52, HY + 52); ctx.quadraticCurveTo(X + 30, HY + 84, X, HY + 86); ctx.quadraticCurveTo(X - 30, HY + 84, X - 52, HY + 52); ctx.closePath(); }, 'rgba(42,31,26,.8)', 0);
  ctx.restore();
  ell(X, HY + 6, 92, 104, null, 5);
  // frosty fringe of curls on the forehead
  for (let i = 0; i < 9; i++) { const x = X - 76 + i * 19, y = HY - 82 + Math.abs(i - 4) * 4; ell(x, y, 19, 17, hair, 3.5); }
  for (let i = 0; i < 9; i++) { const x = X - 78 + i * 19, y = HY - 92 + Math.abs(i - 4) * 4; ell(x, y, 7, 4, '#eaf6fd', 0); }
  for (const sx of [-1, 1]) shape(() => { ctx.moveTo(X + sx * 104, HY + 10); ctx.lineTo(X + sx * 96, HY + 10); ctx.lineTo(X + sx * 100, HY + 34); ctx.closePath(); }, '#d8f0fc', 2);
  // rosy, chilly cheeks
  ctx.save(); ctx.globalAlpha = 0.3; for (const sx of [-1, 1]) ell(X + sx * 56, HY + 36, 18, 11, '#ff7a9a', 0); ctx.restore();
  // eyebrows
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(X + sx * 44, HY - 40); ctx.rotate(sx * (angry ? 0.28 : -0.08)); rrect(-26, -6, 52, 12, 6, hair, 0); ctx.restore(); }
  // eyes behind thick rectangular glasses
  const lx = clamp((p.x - X) / 500, -1, 1), ly = clamp((p.y - 60 - HY) / 400, -1, 1);
  const blink = Math.floor(t * 3) % 17 === 0;
  for (const sx of [-1, 1]) {
    if (!b.alive) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X + sx * 43 - 10, HY - 24); ctx.lineTo(X + sx * 43 + 10, HY - 4); ctx.moveTo(X + sx * 43 + 10, HY - 24); ctx.lineTo(X + sx * 43 - 10, HY - 4); ctx.stroke(); }
    else pieEye(X + sx * 43, HY - 14, 13, 15, lx, ly, { lw: 3, closed: blink, pcol: angry ? '#1f4a80' : INK });
  }
  for (const sx of [-1, 1]) {
    const gx = X + sx * 43;
    ctx.save(); ctx.globalAlpha = 0.25 + b.glint * 0.9; rrect(gx - 32, HY - 36, 64, 44, 10, b.glint > 0 ? '#e8f7ff' : '#9fd0ec', 0); ctx.restore();
    rrect(gx - 32, HY - 36, 64, 44, 10, null, 7);
    ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 20, HY - 28); ctx.lineTo(gx - 6, HY - 30); ctx.moveTo(gx - 24, HY - 18); ctx.lineTo(gx + 2, HY - 32); ctx.stroke(); ctx.restore();
    if (b.glint > 0) { ctx.save(); ctx.translate(gx + 18, HY - 30); ctx.rotate(t * 6); star4(0, 0, 10 + b.glint * 14, '#ffffff'); ctx.restore(); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X - 11, HY - 20); ctx.quadraticCurveTo(X, HY - 28, X + 11, HY - 20); ctx.moveTo(X - 75, HY - 22); ctx.lineTo(X - 94, HY - 8); ctx.moveTo(X + 75, HY - 22); ctx.lineTo(X + 94, HY - 8); ctx.stroke();
  // nose
  shape(() => { ctx.moveTo(X - 4, HY - 6); ctx.quadraticCurveTo(X - 20, HY + 26, X - 10, HY + 32); ctx.quadraticCurveTo(X + 4, HY + 38, X + 16, HY + 30); ctx.quadraticCurveTo(X + 20, HY + 22, X + 8, HY + 18); }, '#c8e2f2', 3.5);
  // moustache and the big grin
  const open = talk ? 24 : 12;
  shape(() => { ctx.moveTo(X - 48, HY + 50); ctx.quadraticCurveTo(X, HY + 50 + open * 2.2, X + 48, HY + 50); ctx.quadraticCurveTo(X, HY + 62, X - 48, HY + 50); }, '#5a1a2a', 4);
  ctx.save(); ctx.beginPath(); ctx.moveTo(X - 48, HY + 50); ctx.quadraticCurveTo(X, HY + 50 + open * 2.2, X + 48, HY + 50); ctx.quadraticCurveTo(X, HY + 62, X - 48, HY + 50); ctx.clip();
  rrect(X - 44, HY + 48, 88, 16, 3, '#fbfdff', 2); ctx.strokeStyle = 'rgba(27,18,9,.45)'; ctx.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(X + k * 11, HY + 50); ctx.lineTo(X + k * 11, HY + 64); ctx.stroke(); }
  ctx.restore();
  shape(() => { ctx.moveTo(X - 46, HY + 46); ctx.quadraticCurveTo(X - 24, HY + 34, X, HY + 42); ctx.quadraticCurveTo(X + 24, HY + 34, X + 46, HY + 46); ctx.quadraticCurveTo(X + 24, HY + 50, X, HY + 48); ctx.quadraticCurveTo(X - 24, HY + 50, X - 46, HY + 46); ctx.closePath(); }, hair, 2);
  // icy breath when he blows
  if (b.blow > 0) { ctx.save(); ctx.globalAlpha = 0.6; ell(X, HY + 80, 30 + Math.sin(t * 30) * 4, 16, '#e8f7ff', 0); ctx.restore(); }
  // the crown of ice
  ctx.save(); ctx.translate(X, HY - 104);
  rrect(-70, -6, 140, 24, 8, '#bfe2f5', 4);
  const spikes = [[-58, 44], [-29, 62], [0, 86], [29, 62], [58, 44]];
  for (const [sx, h] of spikes) shape(() => { ctx.moveTo(sx - 15, 0); ctx.lineTo(sx, -h); ctx.lineTo(sx + 15, 0); ctx.closePath(); }, '#d8f0fc', 4);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; for (const [sx, h] of spikes) { ctx.beginPath(); ctx.moveTo(sx - 8, -2); ctx.lineTo(sx - 1, -h * 0.85); ctx.lineTo(sx - 2, -2); ctx.closePath(); ctx.fill(); }
  ell(0, 6, 11, 11, '#3e7cc9', 3); ell(-36, 6, 6, 6, '#7ec8ff', 2.5); ell(36, 6, 6, 6, '#7ec8ff', 2.5);
  if (b.angry >= 1) { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-29, -50); ctx.lineTo(-24, -30); ctx.lineTo(-31, -16); ctx.stroke(); }
  ctx.restore();
}

// ---------- the Ice Palace hall (fight background) ----------
function buildFrostBg() {
  BG.frost = makeCanvas(); const g = BG.frost.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, FLOOR); gr.addColorStop(0, '#16304f'); gr.addColorStop(1, '#5f9cc8');
  g.fillStyle = gr; g.fillRect(0, 0, W, FLOOR);
  // a huge snowflake rose window glowing behind the king
  const wg = g.createRadialGradient(W / 2, 200, 30, W / 2, 200, 300); wg.addColorStop(0, 'rgba(230,247,255,.95)'); wg.addColorStop(1, 'rgba(160,210,240,.25)');
  g.fillStyle = wg; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 200, 270, 0, TAU); g.fill(); g.stroke();
  g.save(); g.translate(W / 2, 200); g.strokeStyle = 'rgba(95,156,200,.55)'; g.lineWidth = 10; g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -250); for (const d of [80, 150, 210]) { g.moveTo(0, -d); g.lineTo(-40, -d - 40); g.moveTo(0, -d); g.lineTo(40, -d - 40); } g.stroke(); }
  g.restore();
  // ice pillars and banners
  for (const px of [70, 230, W - 230, W - 70]) {
    const pg = g.createLinearGradient(px - 40, 0, px + 40, 0); pg.addColorStop(0, '#7fb3d4'); pg.addColorStop(0.5, '#e0f1fb'); pg.addColorStop(1, '#7fb3d4');
    g.fillStyle = pg; g.fillRect(px - 38, 0, 76, FLOOR); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(px - 38, -10, 76, FLOOR + 10);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(px - 22, 0, 8, FLOOR);
  }
  for (const bx of [150, W - 150]) {
    g.fillStyle = '#2f5e9e'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(bx - 40, 40); g.lineTo(bx + 40, 40); g.lineTo(bx + 40, 250); g.lineTo(bx, 220); g.lineTo(bx - 40, 250); g.closePath(); g.fill(); g.stroke();
    g.save(); g.translate(bx, 130); g.strokeStyle = '#e8f7ff'; g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28); g.stroke(); } g.restore();
  }
  // icicle fringe along the ceiling
  for (let x = 0; x < W; x += 28) { const L = 18 + ((x * 13) % 30); g.fillStyle = '#d8f0fc'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 2, 0); g.lineTo(x + 26, 0); g.lineTo(x + 12, L); g.closePath(); g.fill(); g.stroke(); }
  // polished ice floor
  const fg = g.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#d8eef9'); fg.addColorStop(1, '#8fc1e0');
  g.fillStyle = fg; g.fillRect(0, FLOOR, W, H - FLOOR);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = (i * 97) % W; g.beginPath(); g.moveTo(x, FLOOR + 20 + (i % 4) * 22); g.lineTo(x + 60, FLOOR + 30 + (i % 4) * 22); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, FLOOR); g.lineTo(W, FLOOR); g.stroke();
}
buildFrostBg();
const _drawBgLive = drawBgLive;
drawBgLive = function (type, t) {
  _drawBgLive(type, t);
  if (type !== 'frost') return;
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 70; i++) { const x = (i * 97 + Math.sin(t + i) * 30 + t * 20) % W, y = (i * 61 + t * 70) % FLOOR; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, TAU); ctx.fill(); }
  ctx.restore();
};
BOSSES.frost = { make: bossFrost, act: 'Grand Finale', venue: 'The Ice Palace', par: 185, quote: "Chill out, kid... it's only absolute zero!", music: 'frost', color: '#5aa0d0' };
BASE_HP.frost = 3800;
SONGS.frost = { bpm: 160, root: 54, style: 'stride', lead: 'triangle', seed: 1212, dens: 0.78, drums: true,
  prog: [[0, 'min7'], [5, 'min7'], [10, 'dom7'], [3, 'maj7'], [8, 'maj7'], [2, 'min7'], [7, 'dom7'], [7, 'dom7']] };
Object.assign(SCENES, {
  // the grand finale: Papa Chill sent the Baron to steal the Golden Spotlight
  pre_frost: [
    ['frost', 'Well, well... the little star who blew away my Baron. How refreshing.'],
    ['hero', 'Papa Chill! Give back the Golden Spotlight!'],
    ['frost', 'Its warm glow kept melting my palace, kid. So I sent the Baron to fetch it... and put it on ice!'],
    ['frost', 'Chill out. Nobody beats Papa Chill at his own bar. Nobody!']
  ],
  post_frost: [
    ['frost', 'Brr-avo... You melted my icy old heart. Take your Spotlight, kid.'],
    ['hero', 'Come to the Cabaret, both of you! There is room on stage for everyone.'],
    ['narr', 'And so the Golden Spotlight shone again, brighter than ever before.']
  ]
});
// once the Baron is beaten, the map points the way to the Ice Palace
const _nextActF = nextAct;
nextAct = function () { const n = _nextActF(); return n || (islandOpen(ICE_I) && !save.cleared.frost ? 'frost' : n); };
buildWorld();

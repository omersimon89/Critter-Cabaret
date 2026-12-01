// ===== Critter Cabaret — Jamboree Isle: a sixth island east of Bloom Isle with five new acts =====
// It opens (by a bridge from Bloom Isle) once every act on Bloom Isle is cleared. Its scenery uses its own random numbers.
'use strict';
const JAM_I = ISLANDS.length;
const JAM = { id: 'jamboree', grass: '#a8d070', light: 'rgba(255,245,170,.45)', dark: 'rgba(70,130,50,.3)', hub: { x: 3850, y: 960 },
  // the hive's corner overlaps the main island, so you can walk there (no separate islets)
  blobs: [[3820, 880, 480, 430], [4150, 1310, 280, 220]] };
ISLANDS.push(JAM);
const JAM_ACTS = ['scale', 'doll', 'magnet', 'toaster', 'bee'];
ISLAND_ACTS.push({ name: 'Jamboree Isle', acts: JAM_ACTS, after: 2 });
ACT_ORDER.push(...JAM_ACTS);
Object.assign(NAMES, { scale: 'Judge Tipsy Scales', doll: 'Babushka Belle', magnet: 'Maxwell Magnet', toaster: 'Toasty McCrumb', bee: 'Queen Honeybun' });
const JAM_BRIDGE = { from: 2, to: JAM_I, a: { x: 3040, y: 700 }, b: { x: 3440, y: 720 } };
BRIDGES.push(JAM_BRIDGE);
const JAM_NODES = [
  { id: 'scale', boss: 'scale', x: 3700, y: 560, label: 'The Courthouse', r: 100, draw: (n, t) => drawCourthouse(n, t) },
  { id: 'doll', boss: 'doll', x: 4080, y: 620, label: 'The Toy Shop', r: 95, draw: (n, t) => drawToyShop(n, t) },
  { id: 'magnet', boss: 'magnet', x: 4180, y: 1010, label: 'The Scrapyard', r: 100, draw: (n, t) => drawScrapyard(n, t) },
  { id: 'toaster', boss: 'toaster', x: 3620, y: 1100, label: 'The Breakfast Diner', r: 100, draw: (n, t) => drawDiner(n, t) },
  { id: 'bee', boss: 'bee', x: 4200, y: 1340, label: 'The Royal Hive', r: 95, draw: (n, t) => drawHive(n, t) }
];
NODES.push(...JAM_NODES);

// ---------- building the map (the older islands keep exactly the layout they had) ----------
const _buildWorldJ = buildWorld;
buildWorld = function () {
  ISLANDS.splice(ISLANDS.indexOf(JAM), 1); BRIDGES.splice(BRIDGES.indexOf(JAM_BRIDGE), 1); for (const n of JAM_NODES) NODES.splice(NODES.indexOf(n), 1);
  try { _buildWorldJ(); } finally { ISLANDS.splice(JAM_I, 0, JAM); BRIDGES.push(JAM_BRIDGE); NODES.push(...JAM_NODES); }
  const jPaths = [...JAM_NODES.map(n => iceCurve(JAM.hub, { x: n.x, y: n.y + n.r * 0.6 })), iceCurve(JAM.hub, JAM_BRIDGE.b)];
  const bloomPath = iceCurve(ISLANDS[2].hub, JAM_BRIDGE.a);
  PATHS.push(...jPaths, bloomPath);
  const nearCv = (cv, x, y, d) => { for (let k = 0; k <= 1; k += 0.04) { const q = qpt(cv[0], cv[1], cv[2], k); if (Math.hypot(q.x - x, q.y - y) < d) return true; } return false; };
  TREES = TREES.filter(tr => !nearCv(bloomPath, tr.x, tr.y, 70));
  paintJamboree(jPaths, bloomPath);
  // trees, flowers and a few coins of its own
  const R = mulberry(6262), bl = JAM.blobs;
  const free = (x, y, d) => inBlobs(bl, x, y, 0.86) && !JAM_NODES.some(n => Math.hypot(n.x - x, n.y - y) < n.r + d + 50) && Math.hypot(x - JAM.hub.x, y - JAM.hub.y) > 150 && !jPaths.some(cv => nearCv(cv, x, y, 62)) && Math.hypot(x - JAM_BRIDGE.b.x, y - JAM_BRIDGE.b.y) > 100 && !TREES.some(tr => tr.isl === JAM_I && Math.hypot(tr.x - x, tr.y - y) < 85) && !PROPS.some(p => Math.hypot(p.x - x, p.y - y) < 110);
  PROPS.push({ kind: 'balloons', x: 3990, y: 1210, r: 18 });
  let n = 0, tries = 0;
  while (n < 26 && tries++ < 3000) {
    const x = 3300 + R() * 1250, y = 420 + R() * 1250;
    if (!free(x, y, 30)) continue;
    const coast = !inBlobs(bl, x, y, 0.72), r = R();
    TREES.push({ x, y, r: 28 + R() * 20, kind: coast ? (r < 0.6 ? 'palm' : 'bush') : r < 0.55 ? 'round' : r < 0.8 ? 'bush' : 'pine', ph: R() * 6, tone: R(), isl: JAM_I }); n++;
  }
  for (let i = 0, c = 0; i < 400 && c < 3; i++) { const x = 3300 + R() * 1250, y = 420 + R() * 1250; if (!free(x, y, 10)) continue; COINS.push({ id: 'j' + c, x, y }); c++; }
  SOLIDS = solids();
};
function paintJamboree(jPaths, bloomPath) {
  const g = worldCanvas.getContext('2d'), R = mulberry(7373), bl = JAM.blobs;
  const allLand = [...LAND, ...bl];
  // waves and rocks in the new stretch of sea
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 300; i++) { const x = GEN_W - 60 + R() * (WW - GEN_W + 60), y = R() * WH; if (inBlobs(allLand, x, y, 1.1)) continue; const s = 0.6 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12 * s, y - 7 * s, x + 24 * s, y); g.quadraticCurveTo(x + 36 * s, y + 7 * s, x + 48 * s, y); g.stroke(); }
  for (const [m, a] of [[1.2, 0.12], [1.12, 0.18], [1.06, 0.22]]) { g.fillStyle = `rgba(150,225,215,${a})`; landPath(g, m, bl); g.fill(); }
  // the wooden bridge from Bloom Isle
  { const br = JAM_BRIDGE, ang = Math.atan2(br.b.y - br.a.y, br.b.x - br.a.x), L = Math.hypot(br.b.x - br.a.x, br.b.y - br.a.y);
    g.save(); g.translate(br.a.x, br.a.y); g.rotate(ang);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-20, 26, L + 40, 18);
    for (let x = 30; x < L; x += 90) { g.fillStyle = '#5a3418'; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(x - 7, 30, 14, 40); g.strokeRect(x - 7, 30, 14, 40); }
    g.fillStyle = INK; g.fillRect(-24, -34, L + 48, 68); g.fillStyle = '#a8703a'; g.fillRect(-20, -30, L + 40, 60);
    g.strokeStyle = 'rgba(40,20,5,.55)'; g.lineWidth = 2; for (let x = -10; x < L + 20; x += 18) { g.beginPath(); g.moveTo(x, -30); g.lineTo(x, 30); g.stroke(); }
    for (const side of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-20, side * 34); g.lineTo(L + 20, side * 34); g.stroke(); g.strokeStyle = '#d9b779'; g.lineWidth = 3; g.stroke(); for (let x = -20; x <= L + 20; x += 60) { g.fillStyle = '#7a4a26'; g.beginPath(); g.arc(x, side * 34, 7, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } }
    g.restore(); }
  // cliffs, foam, beach, grass
  g.save(); g.translate(0, 26); g.fillStyle = '#7a4a26'; landPath(g, 1.0, bl); g.fill(); g.restore();
  g.save(); g.translate(0, 14); g.fillStyle = '#9a6236'; landPath(g, 1.0, bl); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 7; g.setLineDash([18, 12]); for (const [cx, cy, rx, ry] of bl) { g.beginPath(); g.ellipse(cx, cy + 30, rx * 1.01, ry * 1.01, 0, 0.15, Math.PI - 0.15); g.stroke(); } g.setLineDash([]);
  g.strokeStyle = INK; g.lineWidth = 10; for (const [cx, cy, rx, ry] of bl) { g.beginPath(); g.ellipse(cx, cy, rx * 1.02, ry * 1.02, 0, 0, TAU); g.stroke(); }
  g.fillStyle = '#ecd59a'; landPath(g, 1.02, bl); g.fill();
  g.fillStyle = JAM.grass; landPath(g, 0.965, bl); g.fill();
  g.save(); landPath(g, 0.965, bl); g.clip();
  for (let k = 0; k < 40; k++) { const [cx, cy, rx, ry] = bl[k % bl.length]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2, r = 80 + R() * 200; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < 0.55 ? JAM.light : JAM.dark); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 700; i++) {
    const [cx, cy, rx, ry] = bl[i % bl.length], x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2, k = i % 3;
    if (k === 0) { g.strokeStyle = 'rgba(50,90,30,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y - 9); g.moveTo(x + 3, y); g.lineTo(x + 3, y - 11); g.stroke(); }
    else if (k === 1) { g.fillStyle = pick(['#f6ecd8', '#f1c94a', '#c8323a', '#9c7bb5', '#7ec8ff', '#ff9ab0']); g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x, y, 18, 8, 0, 0, TAU); g.fill(); }
  }
  g.restore();
  // dirt paths and a festive plaza at the hub
  const strokeP = (list, w, col, cap) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap || 'round'; for (const [a, c, b] of list) { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke(); } };
  const plaza = (r, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(JAM.hub.x, JAM.hub.y, r, r * 0.72, 0, 0, TAU); g.fill(); };
  strokeP(jPaths, 58, INK); plaza(91, INK);
  strokeP(jPaths, 48, '#c9a46a'); plaza(86, '#c9a46a');
  strokeP(jPaths, 30, '#dcbb80'); plaza(72, '#dcbb80');
  g.save(); g.translate(JAM.hub.x, JAM.hub.y); g.scale(1, 0.72);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#c8323a' : '#f1c94a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 56, i / 12 * TAU, (i + 1) / 12 * TAU); g.closePath(); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.stroke(); g.fillStyle = '#fbf7ee'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.stroke();
  g.restore();
  const st = ISLANDS[2].hub, d = Math.hypot(bloomPath[2].x - st.x, bloomPath[2].y - st.y), k0 = 96 / d;
  const sp = [{ x: st.x + (bloomPath[1].x - st.x) * k0 * 2, y: st.y + (bloomPath[1].y - st.y) * k0 * 2 }, bloomPath[1], bloomPath[2]];
  strokeP([sp], 58, INK, 'butt'); strokeP([sp], 48, '#c9a46a', 'butt'); strokeP([sp], 30, '#dcbb80', 'butt');
}
const _onLandJ = onLand;
onLand = function (x, y, m = 0.93) { return _onLandJ(x, y, m) || inBlobs(JAM.blobs, x, y, m); };
const _drawWorldPropJ = drawWorldProp;
drawWorldProp = function (p, t) {
  if (p.kind !== 'balloons') { _drawWorldPropJ(p, t); return; }
  const { x, y } = p;
  ell(x, y + 4, 24, 7, 'rgba(0,0,0,.2)', 0);
  rrect(x - 22, y - 30, 44, 30, 6, '#c8323a', 3.5); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(x - 22, y - 20, 44, 8);
  ['#c8323a', '#f1c94a', '#3e7cc9', '#7aa36b', '#9c7bb5'].forEach((c, i) => { const bx = x - 40 + i * 20, by = y - 110 - (i % 2) * 24 + Math.sin(t * 2 + i) * 5; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(bx, by + 18); ctx.stroke(); ell(bx, by, 14, 17, c, 3); shine(bx - 4, by - 6, 3, 5, 0.6); });
};

// ---------- the five venues ----------
function drawCourthouse(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 130, 20, 'rgba(0,0,0,.25)', 0);
  for (let s = 0; s < 3; s++) rrect(x - 120 + s * 10, y - 12 - s * 12, 240 - s * 20, 14, 3, '#e9e3d6', 3);
  rrect(x - 100, y - 168, 200, 132, 4, '#f6f1e6', 4.5);
  for (let i = 0; i < 5; i++) { const cx = x - 80 + i * 40; rrect(cx - 9, y - 160, 18, 122, 4, '#ffffff', 3); ctx.strokeStyle = 'rgba(27,18,9,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 3, y - 156); ctx.lineTo(cx - 3, y - 42); ctx.moveTo(cx + 3, y - 156); ctx.lineTo(cx + 3, y - 42); ctx.stroke(); }
  shape(() => { ctx.moveTo(x - 118, y - 166); ctx.lineTo(x, y - 236); ctx.lineTo(x + 118, y - 166); ctx.closePath(); }, '#f6f1e6', 4.5);
  // a golden scale in the gable, tipping back and forth
  const tl = Math.sin(t * 1.6) * 0.25;
  ctx.save(); ctx.translate(x, y - 206); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 22); ctx.stroke(); ctx.rotate(tl);
  rrect(-34, -4, 68, 6, 3, '#d9ad45', 2.5); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 32, 0); ctx.lineTo(s * 32, 12); ctx.stroke(); ell(s * 32, 14, 10, 4, '#d9ad45', 2); }
  ctx.restore();
  rrect(x - 20, y - 86, 40, 50, [20, 20, 0, 0], '#7a4a8a', 4);
  signBoard(x, y - 260, 'COURT', 100);
}
function drawToyShop(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 120, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 105, y - 150, 210, 150, 6, '#f6d9a0', 5);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 115, y - 190, 230, 44); ctx.clip(); stripes(x - 115, y - 190, 230, 44, ['#c8323a', '#fbf7ee'], 10); ctx.restore();
  shape(() => { ctx.moveTo(x - 115, y - 190); ctx.lineTo(x + 115, y - 190); ctx.lineTo(x + 115, y - 146); ctx.lineTo(x - 115, y - 146); ctx.closePath(); }, null, 4.5);
  for (let i = 0; i < 10; i++) shape(() => { const sx = x - 115 + i * 23; ctx.moveTo(sx, y - 146); ctx.quadraticCurveTo(sx + 11.5, y - 128, sx + 23, y - 146); }, i % 2 ? '#fbf7ee' : '#c8323a', 2.5);
  rrect(x - 90, y - 112, 110, 70, 6, '#bfe8ff', 4);
  DOLL_COLS.forEach((c, i) => drawDollShape(x - 70 + i * 34, y - 46, 0.16 - i * 0.025, c, t, false));
  rrect(x + 36, y - 96, 48, 96, [20, 20, 0, 0], '#5a3418', 4);
  signBoard(x, y - 214, 'TOYS', 90);
}
function drawScrapyard(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 135, 20, 'rgba(0,0,0,.25)', 0);
  for (const [px, h, c] of [[-70, 60, '#7d7f86'], [-20, 90, '#9aa3ad'], [40, 70, '#6b7380'], [90, 50, '#8a8378']]) shape(() => { ctx.moveTo(x + px - 50, y); ctx.lineTo(x + px - 18, y - h); ctx.lineTo(x + px + 26, y - h + 16); ctx.lineTo(x + px + 50, y); ctx.closePath(); }, c, 4);
  // a crane with a big red magnet
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - 110, y); ctx.lineTo(x - 110, y - 230); ctx.lineTo(x + 40, y - 230); ctx.stroke(); ctx.strokeStyle = '#f1c94a'; ctx.lineWidth = 6; ctx.stroke();
  const sw = Math.sin(t * 1.5) * 10;
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 30, y - 230); ctx.lineTo(x + 30 + sw, y - 150); ctx.stroke();
  ctx.save(); ctx.translate(x + 30 + sw, y - 130); ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 20, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 11; ctx.stroke(); for (const s of [-1, 1]) rrect(s * 20 - 9, 0, 18, 12, 2, '#c9d0d6', 3); ctx.restore();
  signBoard(x, y - 264, 'SCRAPYARD', 130);
}
function drawDiner(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 135, 18, 'rgba(0,0,0,.25)', 0);
  const cg = ctx.createLinearGradient(0, y - 130, 0, y); cg.addColorStop(0, '#f3f6f8'); cg.addColorStop(1, '#9aa3ad');
  rrect(x - 125, y - 130, 250, 120, 50, cg, 5);
  ctx.fillStyle = '#c8323a'; ctx.fillRect(x - 120, y - 58, 240, 14); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x - 120, y - 58, 240, 14);
  for (let i = 0; i < 4; i++) rrect(x - 100 + i * 48, y - 110, 36, 40, 8, '#ffe9a8', 3);
  rrect(x + 92, y - 100, 26, 90, 6, '#7a4a26', 3);
  for (const wx of [-90, 90]) { ell(x + wx, y - 6, 14, 14, '#3a3631', 3); }
  // a flashing neon sign
  const on = Math.sin(t * 4) > -0.4;
  rrect(x - 60, y - 178, 120, 38, 10, '#2a1608', 4);
  ctx.font = `22px ${FONT_D}`; ctx.fillStyle = on ? '#ff5fa8' : '#7a3a5a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DINER', x, y - 158);
  // a slice of toast hopping on the roof
  const hop = Math.abs(Math.sin(t * 3)) * 18;
  ctx.save(); ctx.translate(x - 20, y - 196 - hop); rrect(-14, -14, 28, 26, [10, 10, 3, 3], '#e0a050', 3); rrect(-9, -9, 18, 18, [7, 7, 2, 2], '#f6d9a0', 0); ctx.restore();
}
function drawHive(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 110, 18, 'rgba(0,0,0,.25)', 0);
  const rings = [[96, 0], [104, 40], [96, 80], [80, 116], [56, 146], [30, 170]];
  for (const [w, dy] of rings) { ell(x, y - 24 - dy, w, 26, '#f1b42a', 4.5); }
  ell(x, y - 30, 24, 28, '#5a3418', 4);
  // a little crown on top and bees buzzing around
  ctx.save(); ctx.translate(x, y - 208); rrect(-24, -4, 48, 12, 3, '#f1c94a', 3); for (const sx of [-16, 0, 16]) shape(() => { ctx.moveTo(sx - 7, -2); ctx.lineTo(sx, -20); ctx.lineTo(sx + 7, -2); ctx.closePath(); }, '#f1c94a', 2.5); ctx.restore();
  for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6, bx = x + Math.cos(a) * 120, by = y - 120 + Math.sin(a * 1.3) * 60; ctx.save(); ctx.translate(bx, by); ctx.scale(0.7, 0.7); drawWorkerBeeHz({ x: 0, y: 0, vx: -Math.sin(a), flash: 0 }, t); ctx.restore(); }
  signBoard(x, y + 30, 'ROYAL HIVE', 130);
}

// ---------- story scenes ----------
Object.assign(SCENES, {
  pre_scale: [['scale', 'Order! Order! Every star gets weighed in my court!'], ['hero', 'Then I hope I am light on my feet!'], ['scale', 'Mind the pans, defendant. One misstep and down you go!']],
  post_scale: [['scale', 'The court finds you... rather well balanced. Case dismissed!']],
  pre_doll: [['doll', 'Oh, a visitor! There is always a little more of me inside, dear!'], ['hero', 'Then I will just keep going until I find the last one!']],
  post_doll: [['doll', 'That was the smallest of me. You have earned a nice cup of tea.']],
  pre_magnet: [['magnet', 'You will find me simply... irresistible!'], ['hero', 'Sorry, I am not that attracted to you.']],
  post_magnet: [['magnet', 'Positively beaten... and negatively happy about it.']],
  pre_toaster: [['toaster', 'Rise and shine! You are toast!'], ['hero', 'Then I will butter you up first!']],
  post_toaster: [['toaster', 'Ding! I am done. Well done, even. A little crispy, but done.']],
  pre_bee: [['bee', 'Bow before the queen, or bee-ware the sting!'], ['hero', 'Your Majesty, I came to buzz in on the show!']],
  post_bee: [['bee', 'You are the bee\'s knees, little star. My hive will dance for you.'], ['narr', 'Jamboree Isle is cheering! Every act there is back with the Cabaret.']]
});
buildWorld();

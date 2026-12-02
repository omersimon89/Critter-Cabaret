// ===== Critter Cabaret — Curtain Call Isle, the walkable overworld =====
'use strict';
const WW = 4700, WH = 2200;
// the random scenery of the first islands is laid out in the original 3400-wide area, so it never moves when the map grows
const GEN_W = 3400;
// four islands joined by bridges; a bridge opens once every act on the island before it is cleared
const ISLANDS = [
  { id: 'home', grass: '#93bf63', light: 'rgba(190,225,120,.45)', dark: 'rgba(80,130,55,.32)', hub: { x: 900, y: 1525 },
    blobs: [[900, 1500, 780, 500], [600, 1180, 340, 260], [1300, 1250, 320, 240]] },
  { id: 'sugar', grass: '#a8d8b0', light: 'rgba(255,240,250,.55)', dark: 'rgba(120,180,150,.3)', hub: { x: 2450, y: 1480 },
    blobs: [[2500, 1450, 620, 420], [2850, 1250, 300, 220]] },
  { id: 'bloom', grass: '#7fbf5a', light: 'rgba(255,240,160,.4)', dark: 'rgba(60,110,40,.35)', hub: { x: 2600, y: 640 },
    blobs: [[2600, 520, 600, 330], [2200, 420, 280, 200]] },
  { id: 'storm', grass: '#8a8f86', light: 'rgba(200,210,220,.3)', dark: 'rgba(40,45,60,.4)', hub: { x: 1250, y: 560 },
    blobs: [[1100, 450, 420, 300]] }
];
const LAND = ISLANDS.flatMap(i => i.blobs);
const BRIDGES = [
  { from: 0, to: 1, a: { x: 1600, y: 1480 }, b: { x: 1960, y: 1480 } },
  { from: 1, to: 2, a: { x: 2560, y: 1100 }, b: { x: 2560, y: 800 } },
  { from: 2, to: 3, a: { x: 1990, y: 470 }, b: { x: 1450, y: 470 } }
];
const islandName = i => ISLAND_ACTS[i] ? ISLAND_ACTS[i].name : '';
function inBlobs(blobs, x, y, m) { for (const [cx, cy, rx, ry] of blobs) { const dx = (x - cx) / (rx * m), dy = (y - cy) / (ry * m); if (dx * dx + dy * dy < 1) return true; } return false; }
function islandAt(x, y) { for (let i = 0; i < ISLANDS.length; i++) if (inBlobs(ISLANDS[i].blobs, x, y, 1.05)) return i; return -1; }
function segDist(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / L, 0, 1); return Math.hypot(p.x - (a.x + dx * k), p.y - (a.y + dy * k)); }
const bridgeOpen = br => islandOpen(br.to);
function onBridge(x, y, any) { for (const br of BRIDGES) if ((any || bridgeOpen(br)) && segDist({ x, y }, br.a, br.b) < 30) return true; return false; }
const NODES = [
  { id: 'workshop', x: 900, y: 1400, label: 'The Green Room', sub: 'Pick a charm', r: 85, draw: drawWorkshop },
  { id: 'gramophone', boss: 'gramophone', x: 520, y: 1130, label: 'The Velvet Lantern', r: 95, draw: drawClub },
  { id: 'clock', boss: 'clock', x: 1290, y: 1150, label: 'The Clocktower Loft', r: 70, draw: drawTower },
  { id: 'kettle', boss: 'kettle', x: 1500, y: 1690, label: 'The Galley Table', r: 100, draw: drawShip },
  { id: 'fuse', shop: 'fuse', x: 560, y: 1620, label: "Madame Fuse's Fireworks", sub: 'Buy upgrades', r: 80, draw: drawFuseShop },
  { id: 'wagon', shop: 'wagon', x: 1180, y: 1830, label: 'The Trinket Wagon', sub: 'Buy charms', r: 75, draw: drawWagonShop },
  { id: 'prize', prize: true, x: 300, y: 1420, label: 'The Prize Booth', sub: 'Open chests', r: 80, draw: (n, t) => drawPrizeBooth(n, t) },
  { id: 'tent', challenge: true, x: 1230, y: 1430, label: 'The Challenge Tent', sub: 'Daily Show, Rehearsal and challenges', r: 90, draw: (n, t) => drawTentNode(n, t) },
  { id: 'gate', adventure: true, x: 780, y: 1870, label: 'The Adventure Gate', sub: 'Running and flying stages', r: 95, draw: (n, t) => drawGateNode(n, t) },
  { id: 'cake', boss: 'cake', x: 2250, y: 1380, label: 'The Sugarplum Bakery', r: 90, draw: drawBakery },
  { id: 'magic', boss: 'magic', x: 2800, y: 1230, label: 'The Moonlit Big Top', r: 105, draw: drawTent },
  { id: 'train', boss: 'train', x: 2620, y: 1690, label: 'Whistlestop Station', r: 100, draw: (n, t) => drawStation(n, t) },
  { id: 'flower', boss: 'flower', x: 2250, y: 430, label: 'The Greenhouse', r: 95, draw: (n, t) => drawGreenhouse(n, t) },
  { id: 'drum', boss: 'drum', x: 2860, y: 520, label: 'The Bandstand', r: 95, draw: (n, t) => drawBandstand(n, t) },
  { id: 'storm', boss: 'storm', x: 1060, y: 400, label: 'Storm Peak', r: 110, draw: drawPeak }
];
let COINS = [];
const NPCS = [
  { id: 'ember', x: 700, y: 1300, name: 'Old Ember', draw: drawEmber, lines: ["Psst! Anything pink can be parried, sonny.", "Jump, then press jump AGAIN in mid-air while you touch it.", "Every parry fills a whole card of your super meter."] },
  { id: 'pip', x: 1080, y: 1650, name: 'Pip the Thimble', draw: drawPip, lines: ["Each island has its own acts. You can take them on in any order!", "Clear every act on an island and the bridge to the next one opens.", "Spend one card for an EX move, or save all five for your super!"] },
  { id: 'postie', x: 420, y: 1790, name: 'Postie', draw: drawPostie, lines: ["Mail call! Simple billing ends before the final act.", "Only Expert billing can earn you an S grade.", "Tip: press the swap button out here to change your star any time."] }
];
let TREES = [], PROPS = [], FLOWERBEDS = [], POND = null, PATHS = [];
const W_ST = { x: 900, y: 1570, facing: 1, runT: 0, vx: 0, near: null, dialog: null, cam: { x: 0, y: 0 } };
let worldCanvas = null;

function onLand(x, y, m = 0.93) {
  if (inBlobs(LAND, x, y, m)) return true;
  return m <= 0.95 && m >= 0.9 && onBridge(x, y); // only walking checks use bridges
}
function solids() {
  const s = [];
  for (const n of NODES) s.push({ x: n.x, y: n.y - 10, r: n.r });
  for (const n of NPCS) s.push({ x: n.x, y: n.y, r: 26 });
  for (const t of TREES) s.push({ x: t.x, y: t.y, r: t.r * 0.55 });
  for (const p of PROPS) if (p.r) s.push({ x: p.x, y: p.y, r: p.r });
  if (POND) s.push({ x: POND.x, y: POND.y, r: POND.r * 0.9 });
  return s;
}
let SOLIDS = [];
function freeSpot(R, minR, tries = 2000) {
  for (let i = 0; i < tries; i++) {
    const x = R() * GEN_W, y = R() * WH;
    if (!inBlobs(LAND, x, y, 0.85)) continue;
    if (NODES.some(n => Math.hypot(n.x - x, n.y - y) < n.r + minR + 40)) continue;
    if (NPCS.some(n => Math.hypot(n.x - x, n.y - y) < minR + 60)) continue;
    if (nearPath(x, y, minR + 30)) continue;
    if (PROPS.some(p => Math.hypot(p.x - x, p.y - y) < minR + 90)) continue;
    if (ISLANDS.some(il => Math.hypot(il.hub.x - x, il.hub.y - y) < minR + 110)) continue;
    return { x, y };
  }
  return null;
}
function landPath(g, m, blobs) { g.beginPath(); for (const [cx, cy, rx, ry] of (blobs || LAND)) { g.moveTo(cx + rx * m, cy); g.ellipse(cx, cy, rx * m, ry * m, 0, 0, TAU); } }
// every dirt path: hub of the island -> each place on it, and hub -> the ends of its bridges
function buildPaths() {
  const curve = (a, b) => { const c = { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.15, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.1 }; return [a, c, b]; };
  PATHS = [];
  for (const n of NODES) { const isl = ISLANDS[Math.max(0, islandAt(n.x, n.y))]; PATHS.push(curve(isl.hub, { x: n.x, y: n.y + n.r * 0.6 })); }
  for (const br of BRIDGES) { PATHS.push(curve(ISLANDS[br.from].hub, br.a)); PATHS.push(curve(ISLANDS[br.to].hub, br.b)); }
  // a door that already sits on another road from the same plaza needs no road of its own (it showed as a broken double road)
  const passesNear = (cv, p, d) => { for (let k = 0.2; k <= 0.97; k += 0.01) { const q = qpt(cv[0], cv[1], cv[2], k); if (Math.hypot(q.x - p.x, q.y - p.y) < d) return true; } return false; };
  PATHS = PATHS.filter(cv => !PATHS.some(o => o !== cv && o[0] === cv[0] && passesNear(o, cv[2], 45)));
}
function buildWorld() {
  const R = mulberry(4242);
  buildPaths();
  PROPS = [{ kind: 'windmill', x: 2960, y: 1590, r: 40 }, { kind: 'lighthouse', x: 240, y: 1650, r: 30 }, { kind: 'sign', x: 820, y: 1610, r: 12 }];
  POND = null; const ps = freeSpot(R, 100); if (ps) POND = { x: ps.x, y: ps.y, r: 95 };
  TREES = [];
  let tries = 0;
  while (TREES.length < 120 && tries++ < 6000) {
    const x = R() * GEN_W, y = R() * WH;
    if (!inBlobs(LAND, x, y, 0.88)) continue;
    if (NODES.some(n => Math.hypot(n.x - x, n.y - y) < n.r + 110)) continue;
    if (NPCS.some(n => Math.hypot(n.x - x, n.y - y) < 120)) continue;
    if (PROPS.some(p => Math.hypot(p.x - x, p.y - y) < 120)) continue;
    if (ISLANDS.some(il => Math.hypot(il.hub.x - x, il.hub.y - y) < 150)) continue;
    if (POND && Math.hypot(POND.x - x, POND.y - y) < POND.r + 70) continue;
    if (TREES.some(t => Math.hypot(t.x - x, t.y - y) < 85)) continue;
    if (nearPath(x, y, 70)) continue;
    const isl = islandAt(x, y), coast = !inBlobs(LAND, x, y, 0.8), r = R();
    const kind = isl === 1 ? (r < 0.6 ? 'lolly' : 'bush') : isl === 3 ? (r < 0.7 ? 'dead' : 'pine') : isl === 2 ? (r < 0.75 ? 'round' : 'bush') : coast ? 'palm' : r < 0.28 ? 'pine' : r < 0.45 ? 'bush' : 'round';
    TREES.push({ x, y, r: 28 + R() * 22, kind, ph: R() * 6, tone: isl === 2 ? 0.85 + R() * 0.15 : R(), isl });
  }
  SOLIDS = solids();
  COINS = [];
  tries = 0;
  while (COINS.length < 12 && tries++ < 5000) {
    const x = R() * GEN_W, y = R() * WH;
    if (!inBlobs(LAND, x, y, 0.85)) continue;
    if (SOLIDS.some(s => Math.hypot(s.x - x, s.y - y) < s.r + 40)) continue;
    if (COINS.some(c => Math.hypot(c.x - x, c.y - y) < 300)) continue;
    COINS.push({ id: 'c' + COINS.length, x, y });
  }
  FLOWERBEDS = [];
  for (let i = 0; i < 18; i++) { const s = freeSpot(R, 30, 400); if (s && (i < 10 || islandAt(s.x, s.y) === 2)) FLOWERBEDS.push(s); }

  worldCanvas = makeCanvas(WW, WH);
  const g = worldCanvas.getContext('2d');
  // ---- the sea ----
  const og = g.createLinearGradient(0, 0, 0, WH); og.addColorStop(0, '#3f8f9f'); og.addColorStop(1, '#2c6a80');
  g.fillStyle = og; g.fillRect(0, 0, WW, WH);
  for (const [m, a] of [[1.2, 0.12], [1.12, 0.18], [1.06, 0.22]]) { g.fillStyle = `rgba(150,225,215,${a})`; landPath(g, m); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 700; i++) { const x = R() * GEN_W, y = R() * WH; if (inBlobs(LAND, x, y, 1.1)) continue; const s = 0.6 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12 * s, y - 7 * s, x + 24 * s, y); g.quadraticCurveTo(x + 36 * s, y + 7 * s, x + 48 * s, y); g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = R() * GEN_W, y = R() * WH; if (inBlobs(LAND, x, y, 1.08) || !inBlobs(LAND, x, y, 1.25)) continue; g.fillStyle = '#7d7f86'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 12 + R() * 14, 8 + R() * 8, 0, Math.PI, TAU); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 2, 22, 5, 0, 0, Math.PI); g.stroke(); }
  // compass rose
  g.save(); g.translate(170, WH - 170); g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = 'rgba(243,227,195,.85)';
  g.beginPath(); g.arc(0, 0, 80, 0, TAU); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = i % 2 ? '#c8323a' : '#1b1209'; g.beginPath(); g.moveTo(0, -74); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = INK; g.font = `26px ${FONT_D}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, -100); g.restore();
  // ---- bridges (drawn under the islands' edges so they look tucked in) ----
  for (const br of BRIDGES) {
    const ang = Math.atan2(br.b.y - br.a.y, br.b.x - br.a.x), L = Math.hypot(br.b.x - br.a.x, br.b.y - br.a.y);
    g.save(); g.translate(br.a.x, br.a.y); g.rotate(ang);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-20, 26, L + 40, 18);
    for (let x = 30; x < L; x += 90) { g.fillStyle = '#5a3418'; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(x - 7, 30, 14, 40); g.strokeRect(x - 7, 30, 14, 40); }
    g.fillStyle = INK; g.fillRect(-24, -34, L + 48, 68);
    g.fillStyle = '#a8703a'; g.fillRect(-20, -30, L + 40, 60);
    g.strokeStyle = 'rgba(40,20,5,.55)'; g.lineWidth = 2; for (let x = -10; x < L + 20; x += 18) { g.beginPath(); g.moveTo(x, -30); g.lineTo(x, 30); g.stroke(); }
    for (const side of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-20, side * 34); g.lineTo(L + 20, side * 34); g.stroke(); g.strokeStyle = '#d9b779'; g.lineWidth = 3; g.stroke(); for (let x = -20; x <= L + 20; x += 60) { g.fillStyle = '#7a4a26'; g.beginPath(); g.arc(x, side * 34, 7, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } }
    g.restore();
  }
  // ---- cliffs, foam, beaches ----
  g.save(); g.translate(0, 26); g.fillStyle = '#7a4a26'; landPath(g, 1.0); g.fill(); g.restore();
  g.save(); g.translate(0, 14); g.fillStyle = '#9a6236'; landPath(g, 1.0); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 7; g.setLineDash([18, 12]); for (const [cx, cy, rx, ry] of LAND) { g.beginPath(); g.ellipse(cx, cy + 30, rx * 1.01, ry * 1.01, 0, 0.15, Math.PI - 0.15); g.stroke(); } g.setLineDash([]);
  g.strokeStyle = INK; g.lineWidth = 10; for (const [cx, cy, rx, ry] of LAND) { g.beginPath(); g.ellipse(cx, cy, rx * 1.02, ry * 1.02, 0, 0, TAU); g.stroke(); }
  ISLANDS.forEach((il, i) => { g.fillStyle = i === 3 ? '#b9b2a2' : i === 1 ? '#f6e3c3' : '#ecd59a'; landPath(g, 1.02, il.blobs); g.fill(); });
  g.fillStyle = 'rgba(190,150,90,.35)'; landPath(g, 0.995); g.fill();
  for (let i = 0; i < 260; i++) { const x = R() * GEN_W, y = R() * WH; if (!inBlobs(LAND, x, y, 1.015) || inBlobs(LAND, x, y, 0.965)) continue; if (i % 5 === 0) { g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillStyle = '#e8925a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rr = k % 2 ? 3 : 8; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore(); } else { g.fillStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  // ---- grass, each island in its own colours ----
  ISLANDS.forEach((il, i) => {
    g.fillStyle = il.grass; landPath(g, 0.965, il.blobs); g.fill();
    g.save(); landPath(g, 0.965, il.blobs); g.clip();
    for (let k = 0; k < 40; k++) { const [cx, cy, rx, ry] = il.blobs[k % il.blobs.length]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2, r = 80 + R() * 200; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < 0.55 ? il.light : il.dark); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 40; for (let x = -WH; x < WW; x += 110) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + WH, WH); g.stroke(); }
    // island details: sprinkles on Sugarplum, cracks and pebbles on Storm Peak
    if (i === 1) for (let k = 0; k < 500; k++) { const [cx, cy, rx, ry] = il.blobs[k % il.blobs.length]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2; g.fillStyle = pick(['#f1c94a', '#9c7bb5', '#7ec8ff', '#fbf7ee', '#e8925a']); g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillRect(-5, -1.5, 10, 3); g.restore(); }
    if (i === 3) for (let k = 0; k < 60; k++) { const [cx, cy, rx, ry] = il.blobs[0]; const x = cx + (R() - 0.5) * rx * 2, y = cy + (R() - 0.5) * ry * 2; g.strokeStyle = 'rgba(30,30,40,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y + 6); g.lineTo(x + 20, y - 4); g.lineTo(x + 34, y + 2); g.stroke(); }
    g.restore();
  });
  for (let i = 0; i < 14; i++) { const s = freeSpot(R, 70, 300); if (!s) continue; const gr = g.createRadialGradient(s.x - 20, s.y - 20, 4, s.x, s.y, 90); gr.addColorStop(0, 'rgba(255,255,230,.35)'); gr.addColorStop(1, 'rgba(110,160,70,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(s.x, s.y, 110, 60, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,60,30,.3)'; g.lineWidth = 3; g.beginPath(); g.ellipse(s.x, s.y + 6, 100, 50, 0, 0.2, Math.PI - 0.2); g.stroke(); }
  for (let i = 0; i < 2400; i++) {
    const x = R() * GEN_W, y = R() * WH; if (!inBlobs(LAND, x, y, 0.94)) continue;
    const k = i % 4, isl = islandAt(x, y);
    if (k === 0) { g.strokeStyle = isl === 3 ? 'rgba(40,40,40,.5)' : 'rgba(50,90,30,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y - 9); g.moveTo(x + 3, y); g.lineTo(x + 3, y - 11); g.moveTo(x + 6, y); g.lineTo(x + 10, y - 8); g.stroke(); }
    else if (k === 1 && isl !== 3) { g.fillStyle = 'rgba(70,120,45,.5)'; for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(x + Math.cos(q * 2.1) * 4, y + Math.sin(q * 2.1) * 4, 3.5, 0, TAU); g.fill(); } }
    else if (k === 2 && (i % 8 === 2 || isl === 3)) { g.fillStyle = '#b9b2a2'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 5, 3.5, 0, 0, TAU); g.fill(); g.stroke(); }
    else if (k === 3 && (i % 3 === 0 || isl === 2) && isl !== 3) { g.fillStyle = pick(['#f6ecd8', '#f1c94a', '#c8323a', '#9c7bb5', '#7ec8ff']); g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); }
  }
  for (const f of FLOWERBEDS) {
    g.fillStyle = '#6b4424'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(f.x, f.y, 46, 20, 0, 0, TAU); g.fill(); g.stroke();
    const col = pick(['#c8323a', '#f1c94a', '#9c7bb5', '#fbf7ee', '#e8925a']);
    for (let k = 0; k < 9; k++) { const fx = f.x - 34 + (k % 5) * 17, fy = f.y - 8 + Math.floor(k / 5) * 12; g.strokeStyle = '#4f8f3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy + 6); g.lineTo(fx, fy - 4); g.stroke(); g.fillStyle = col; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(fx + Math.cos(q * 1.26) * 4, fy - 6 + Math.sin(q * 1.26) * 4, 3, 0, TAU); g.fill(); } g.fillStyle = '#f1c94a'; g.beginPath(); g.arc(fx, fy - 6, 2, 0, TAU); g.fill(); }
  }
  if (POND) {
    const { x, y, r } = POND;
    g.fillStyle = '#c9b27a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r + 12, r * 0.6 + 10, 0, 0, TAU); g.fill(); g.stroke();
    const pg = g.createRadialGradient(x - 20, y - 10, 10, x, y, r); pg.addColorStop(0, '#8fd0d0'); pg.addColorStop(1, '#3f8f9f');
    g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.stroke();
    for (const [lx, ly] of [[-40, -10], [30, 14], [10, -28], [-10, 22]]) { g.fillStyle = '#6aa14d'; g.beginPath(); g.moveTo(x + lx, y + ly); g.arc(x + lx, y + ly, 13, 0.4, TAU - 0.1); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#ff9ac8'; g.beginPath(); g.arc(x + 30, y + 10, 5, 0, TAU); g.fill();
  }
  // ---- cobblestone paths: all outlines first, then dirt, so crossings stay clean; a plaza at every island's hub ----
  const PLAZA = 86;
  const strokeAll = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; for (const [a, c, b] of PATHS) { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke(); } };
  const plazas = (r, col) => { g.fillStyle = col; for (const il of ISLANDS) { g.beginPath(); g.ellipse(il.hub.x, il.hub.y, r, r * 0.72, 0, 0, TAU); g.fill(); } };
  strokeAll(58, INK); plazas(PLAZA + 5, INK);
  strokeAll(48, '#c9a46a'); plazas(PLAZA, '#c9a46a');
  strokeAll(30, '#dcbb80'); plazas(PLAZA - 14, '#dcbb80');
  for (const il of ISLANDS) {
    for (let ring = 1; ring <= 3; ring++) { const rr = ring * 22, n = ring * 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + ring; const sx = il.hub.x + Math.cos(a) * rr, sy = il.hub.y + Math.sin(a) * rr * 0.72; g.fillStyle = ring % 2 ? '#c9b08a' : '#bfa47a'; g.strokeStyle = 'rgba(27,18,9,.4)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, sy, 8, 5, a, 0, TAU); g.fill(); g.stroke(); } }
    g.save(); g.translate(il.hub.x, il.hub.y); g.scale(1, 0.72); g.fillStyle = '#c8323a'; g.strokeStyle = INK; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  const inPlaza = (x, y) => ISLANDS.some(il => ((x - il.hub.x) / (PLAZA + 8)) ** 2 + ((y - il.hub.y) / ((PLAZA + 8) * 0.72)) ** 2 < 1);
  const onOtherPath = (x, y, self) => PATHS.some((cv, idx) => { if (idx === self) return false; const [a, c, b] = cv; for (let k = 0; k <= 1; k += 0.02) { const q = qpt(a, c, b, k); if ((q.x - x) ** 2 + (q.y - y) ** 2 < 27 * 27) return true; } return false; });
  PATHS.forEach(([a, c, b], idx) => {
    for (let k = 0.03; k < 1; k += 0.022) {
      const q = qpt(a, c, b, k), q2 = qpt(a, c, b, Math.min(1, k + 0.01)), ang = Math.atan2(q2.y - q.y, q2.x - q.x);
      for (const side of [-1, 1]) {
        const sx = q.x + Math.cos(ang + Math.PI / 2) * 20 * side, sy = q.y + Math.sin(ang + Math.PI / 2) * 20 * side;
        if (inPlaza(sx, sy) || onOtherPath(sx, sy, idx) || !inBlobs(LAND, sx, sy, 0.97)) continue;
        g.fillStyle = '#b9a27a'; g.strokeStyle = 'rgba(27,18,9,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx, sy, 6, 4, ang, 0, TAU); g.fill(); g.stroke();
      }
    }
  });
}
// ---- animated scenery drawn on top of the map ----
const BOATS = [{ a: 0.4, sp: 0.03, col: '#c8323a' }, { a: 3.4, sp: -0.025, col: '#2f5e9e' }];
const GULLS = Array.from({ length: 5 }, (_, i) => ({ x: i * 600, y: 150 + i * 280, sp: 60 + i * 12, ph: i }));
function drawSailboat(x, y, col, t, dir) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 3); ctx.scale(dir, 1);
  ell(0, 18, 46, 8, 'rgba(255,255,255,.35)', 0);
  shape(() => { ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 16); ctx.lineTo(-30, 16); ctx.closePath(); }, '#8a5a30', 3.5);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -70); ctx.stroke();
  shape(() => { ctx.moveTo(4, -66); ctx.quadraticCurveTo(40, -36, 32, -6); ctx.lineTo(4, -6); ctx.closePath(); }, '#fbf7ee', 3);
  shape(() => { ctx.moveTo(0, -70); ctx.lineTo(-18, -62); ctx.lineTo(0, -56); ctx.closePath(); }, col, 2);
  ctx.restore();
}
function drawWorldProp(p, t) {
  if (p.kind === 'windmill') {
    const { x, y } = p; ell(x, y + 4, 50, 12, 'rgba(0,0,0,.25)', 0);
    shape(() => { ctx.moveTo(x - 36, y); ctx.lineTo(x - 24, y - 140); ctx.lineTo(x + 24, y - 140); ctx.lineTo(x + 36, y); ctx.closePath(); }, '#fbf7ee', 4);
    shape(() => { ctx.moveTo(x - 30, y - 138); ctx.quadraticCurveTo(x, y - 190, x + 30, y - 138); ctx.closePath(); }, '#c8323a', 4);
    rrect(x - 10, y - 40, 20, 40, [10, 10, 0, 0], '#7a4a26', 3);
    ctx.save(); ctx.translate(x, y - 150); ctx.rotate(t * 0.9);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); rrect(-6, -100, 12, 92, 3, '#c9a46a', 3); ctx.strokeStyle = 'rgba(27,18,9,.5)'; ctx.lineWidth = 1.5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-6, -8 - k * 18); ctx.lineTo(6, -8 - k * 18); ctx.stroke(); } }
    ell(0, 0, 9, 9, '#3a2614', 3);
    ctx.restore();
  } else if (p.kind === 'lighthouse') {
    const { x, y } = p; ell(x, y + 4, 40, 10, 'rgba(0,0,0,.25)', 0);
    shape(() => { ctx.moveTo(x - 28, y); ctx.lineTo(x - 18, y - 160); ctx.lineTo(x + 18, y - 160); ctx.lineTo(x + 28, y); ctx.closePath(); }, '#fbf7ee', 4);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 28, y); ctx.lineTo(x - 18, y - 160); ctx.lineTo(x + 18, y - 160); ctx.lineTo(x + 28, y); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#c8323a'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 40, y - 40 - k * 40, 80, 20); ctx.restore();
    shape(() => { ctx.moveTo(x - 28, y); ctx.lineTo(x - 18, y - 160); ctx.lineTo(x + 18, y - 160); ctx.lineTo(x + 28, y); ctx.closePath(); }, null, 4);
    rrect(x - 22, y - 196, 44, 36, 4, '#ffe9a8', 4);
    shape(() => { ctx.moveTo(x - 26, y - 196); ctx.lineTo(x, y - 220); ctx.lineTo(x + 26, y - 196); ctx.closePath(); }, '#1f2433', 4);
    const a = t * 1.2, bx = Math.cos(a), lit = (Math.sin(a) + 1) / 2;
    ctx.save(); ctx.globalAlpha = 0.18 + lit * 0.15; ctx.fillStyle = '#fff6c8';
    ctx.beginPath(); ctx.moveTo(x, y - 178); ctx.lineTo(x + bx * 260, y - 178 - 60); ctx.lineTo(x + bx * 260, y - 178 + 60); ctx.closePath(); ctx.fill(); ctx.restore();
  } else if (p.kind === 'sign') {
    const { x, y } = p;
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 70); ctx.stroke(); ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 3; ctx.stroke();
    for (const [dy, dir, txt] of [[-62, 1, 'SHOWS'], [-42, -1, 'SHOPS']]) { ctx.save(); ctx.translate(x, y + dy); ctx.scale(dir, 1); shape(() => { ctx.moveTo(-4, -9); ctx.lineTo(44, -9); ctx.lineTo(54, 0); ctx.lineTo(44, 9); ctx.lineTo(-4, 9); ctx.closePath(); }, '#c9a46a', 3); ctx.scale(dir, 1); ctx.font = `11px ${FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 24 * dir, 1); ctx.restore(); }
  }
}
function drawWorldLife(t) {
  // sailboats circling the island
  for (const b of BOATS) { const a = b.a + t * b.sp, x = 1700 + Math.cos(a) * 1640, y = 1100 + Math.sin(a) * 1030; if (!onLand(x, y, 1.15)) drawSailboat(x, y, b.col, t, Math.sign(-Math.sin(a) * b.sp) || 1); }
  // a duck on the pond
  if (POND) { const a = t * 0.4, dx = POND.x + Math.cos(a) * POND.r * 0.55, dy = POND.y + Math.sin(a) * POND.r * 0.3; ctx.save(); ctx.translate(dx, dy); ctx.scale(-Math.sign(Math.sin(a)) || 1, 1); ell(0, 0, 14, 8, '#fbf7ee', 2.5); ell(9, -8, 6, 6, '#fbf7ee', 2.5); shape(() => { ctx.moveTo(14, -8); ctx.lineTo(21, -6); ctx.lineTo(14, -4); ctx.closePath(); }, '#f19a2a', 1.5); ell(10, -9, 1.5, 1.5, INK, 0); ctx.restore(); }
  // butterflies over the flower beds
  FLOWERBEDS.forEach((f, i) => { if (i % 2) return; const x = f.x + Math.sin(t * 0.8 + i) * 40, y = f.y - 30 + Math.sin(t * 1.7 + i * 2) * 14, fl = Math.abs(Math.sin(t * 14 + i)); ctx.fillStyle = ['#f1c94a', '#9c7bb5', '#7ec8ff', '#fbf7ee'][i % 4]; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 5 * fl, y, 5 * fl + 1, 6, s * 0.5, 0, TAU); ctx.fill(); ctx.stroke(); } });
}
function drawGulls(t) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const gl of GULLS) { const x = ((gl.x + t * gl.sp) % (WW + 200)) - 100, y = gl.y + Math.sin(t * 0.7 + gl.ph) * 30, f = Math.sin(t * 6 + gl.ph) * 6; ctx.beginPath(); ctx.moveTo(x - 14, y - f); ctx.quadraticCurveTo(x - 7, y - 8, x, y); ctx.quadraticCurveTo(x + 7, y - 8, x + 14, y - f); ctx.stroke(); }
}
// ---- the three new venues ----
function drawStation(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 120, 18, 'rgba(0,0,0,.25)', 0);
  ctx.fillStyle = '#6f6a62'; ctx.fillRect(x - 150, y - 8, 300, 12); ctx.fillStyle = '#c9c9c9'; ctx.fillRect(x - 150, y + 6, 300, 4);
  rrect(x - 100, y - 120, 200, 112, 6, '#8c4d32', 5);
  shape(() => { ctx.moveTo(x - 120, y - 118); ctx.lineTo(x, y - 175); ctx.lineTo(x + 120, y - 118); ctx.closePath(); }, '#2f5e9e', 5);
  ell(x, y - 140, 16, 16, '#fbf1d9', 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 140); ctx.lineTo(x, y - 150); ctx.moveTo(x, y - 140); ctx.lineTo(x + 7, y - 136); ctx.stroke();
  for (const wx of [-60, 30]) rrect(x + wx, y - 96, 30, 36, 4, '#ffe9a8', 3);
  rrect(x - 18, y - 70, 36, 62, [16, 16, 0, 0], '#5a2a14', 4);
  // a little engine waiting on the rails
  const bob = Math.sin(t * 6) * 1;
  rrect(x + 110, y - 52 + bob, 60, 40, 8, '#2f5e9e', 4); rrect(x + 150, y - 78 + bob, 30, 66, 4, '#1f3e6e', 4); rrect(x + 118, y - 74 + bob, 12, 24, 3, '#1f2433', 3);
  for (const wx of [124, 160]) { ctx.save(); ctx.translate(x + wx, y - 8); ctx.rotate(t * 2); ell(0, 0, 10, 10, '#c8323a', 3); ctx.restore(); }
  if (Math.random() < 0.06) part({ type: 'puff', x: x + 124, y: y - 80, vx: rnd(-20, 20), vy: rnd(-60, -30), color: '#e9e3d6', size: 12, life: 1.1, world: true });
}
function drawGreenhouse(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 115, 18, 'rgba(0,0,0,.25)', 0);
  ctx.save(); ctx.globalAlpha = 0.9;
  shape(() => { ctx.moveTo(x - 100, y); ctx.lineTo(x - 100, y - 100); ctx.quadraticCurveTo(x, y - 190, x + 100, y - 100); ctx.lineTo(x + 100, y); ctx.closePath(); }, 'rgba(190,232,220,.85)', 5);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 40, y); ctx.lineTo(x + k * 40, y - 100 - (2 - Math.abs(k)) * 28); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - 100, y - 50); ctx.lineTo(x + 100, y - 50); ctx.stroke();
  // plants inside
  for (const [px, c] of [[-70, '#c8323a'], [-20, '#f1c94a'], [30, '#9c7bb5'], [74, '#f1c94a']]) { ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + px, y - 4); ctx.lineTo(x + px, y - 38); ctx.stroke(); ell(x + px, y - 42 + Math.sin(t * 2 + px) * 2, 9, 9, c, 2.5); }
  rrect(x - 16, y - 54, 32, 54, [14, 14, 0, 0], '#4f8f3a', 3.5);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 80, y - 100); ctx.lineTo(x - 60, y - 128); ctx.lineTo(x - 50, y - 60); ctx.lineTo(x - 70, y - 40); ctx.fill(); ctx.restore();
}
function drawBandstand(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 115, 18, 'rgba(0,0,0,.25)', 0);
  ell(x, y - 6, 105, 26, '#fbf7ee', 5);
  for (const px of [-80, -40, 0, 40, 80]) { ctx.fillStyle = '#fbf7ee'; ctx.fillRect(x + px - 4, y - 120, 8, 112); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x + px - 4, y - 120, 8, 112); }
  shape(() => { ctx.moveTo(x - 115, y - 116); ctx.lineTo(x, y - 180); ctx.lineTo(x + 115, y - 116); ctx.quadraticCurveTo(x, y - 100, x - 115, y - 116); }, '#c8323a', 5);
  for (let i = 0; i < 7; i++) { const fx = x - 100 + i * 33; shape(() => { ctx.moveTo(fx, y - 112); ctx.lineTo(fx + 24, y - 112); ctx.lineTo(fx + 12, y - 94 + Math.sin(t * 3 + i) * 2); ctx.closePath(); }, ['#f1c94a', '#2f5e9e', '#fbf7ee'][i % 3], 2); }
  // a tiny drum on stage
  ell(x, y - 34, 26, 26, '#c8323a', 4); ell(x, y - 34, 18, 18, '#fbf3e0', 3);
  if (Math.sin(t * 5) > 0.9) { ctx.font = `20px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('♪', x + 50, y - 200 - (t * 40) % 30); }
}
function pathPts(n) { const a = ISLANDS[Math.max(0, islandAt(n.x, n.y))].hub, b = { x: n.x, y: n.y + n.r * 0.6 }; return [a, { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.15, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.1 }, b]; }
function qpt(a, c, b, k) { const u = 1 - k; return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y }; }
function nearPath(x, y, d) {
  for (const [a, c, b] of PATHS) for (let k = 0; k <= 1; k += 0.04) { const q = qpt(a, c, b, k); if (Math.hypot(q.x - x, q.y - y) < d) return true; }
  for (const br of BRIDGES) if (segDist({ x, y }, br.a, br.b) < d + 30) return true;
  return false;
}
// every player walks on their own with their own controls (players 2 and 3 are "followers" only by name).
// Everyone has to stay on one screen; a player who stands still for a while walks back to the leader by themself.
const SPREAD_X = W - 220, SPREAD_Y = H - 220;
function walkers() { return [W_ST, ...(W_ST.followers || [])]; }
// would moving walker `me` to (x, y) keep the whole troupe on one screen? (idle players do not hold anyone back)
function inSpread(me, x, y) {
  for (const o of walkers()) { if (o === me || (o !== W_ST && o.idle > 1.5)) continue; if (Math.abs(o.x - x) > SPREAD_X || Math.abs(o.y - y) > SPREAD_Y) return false; }
  return true;
}
function followUpdate(dt) {
  const w = W_ST;
  if (!w.followers || w.followers.length !== NP - 1) w.followers = Array.from({ length: NP - 1 }, (_, k) => ({ x: w.x - 50 * (k + 1), y: w.y + 10, facing: 1, vx: 0, idle: 9, runT: 0 }));
  w.followers.forEach((f, k) => {
    const h = (PI[k + 1] && PI[k + 1].h) || {};
    let ax = (h.right ? 1 : 0) - (h.left ? 1 : 0), ay = (h.down ? 1 : 0) - (h.up ? 1 : 0);
    if (ax || ay) {
      f.idle = 0;
      const L = Math.hypot(ax, ay); ax /= L; ay /= L;
      const nx = f.x + ax * 270 * dt, ny = f.y + ay * 270 * dt;
      if (!blocked(nx, f.y) && inSpread(f, nx, f.y)) f.x = nx;
      if (!blocked(f.x, ny) && inSpread(f, f.x, ny)) f.y = ny;
      f.vx = ax ? 300 * ax : 300; if (ax) f.facing = Math.sign(ax); f.runT = (f.runT || 0) + dt;
      return;
    }
    f.idle = (f.idle || 0) + dt;
    // standing still: after a moment, catch up with player 1 so nobody gets left behind
    const dx = w.x - f.x, dy = w.y - f.y, d = Math.hypot(dx, dy);
    if (f.idle > 1.5 && d > 140) { const sp = Math.min(d - 60, 300 * dt * (d > 300 ? 2 : 1)); f.x += dx / d * sp; f.y += dy / d * sp; f.vx = 300 * Math.sign(dx || 1); if (Math.abs(dx) > 4) f.facing = Math.sign(dx); }
    else f.vx = 0;
  });
  w.follow = w.followers[0] || { x: w.x, y: w.y, facing: 1, vx: 0 };
}
function placeAtNode(id) {
  const n = NODES.find(n => n.id === id) || NODES[0];
  W_ST.x = n.x; W_ST.y = n.y + n.r + 30; W_ST.dialog = null;
  unstick();
  W_ST.followers = null; followUpdate(0);
  W_ST.cam.x = clamp(W_ST.x - W / 2, 0, WW - W); W_ST.cam.y = clamp(W_ST.y - H / 2, 0, WH - H);
}
// moves the walker to the closest spot where it can move freely (used after leaving a fight)
function unstick() {
  const w = W_ST;
  if (!blocked(w.x, w.y)) return;
  for (let r = 20; r <= 600; r += 20) for (let k = 0; k < 24; k++) {
    const a = k / 24 * TAU + (k % 2) * 0.13, x = w.x + Math.cos(a) * r, y = w.y + Math.sin(a) * r;
    if (!blocked(x, y) && !blocked(x + 12, y) && !blocked(x - 12, y) && !blocked(x, y + 12) && !blocked(x, y - 12)) { w.x = x; w.y = y; return; }
  }
  const h = ISLANDS[Math.max(0, islandAt(w.x, w.y))].hub; w.x = h.x; w.y = h.y + 40;
}
function blocked(x, y) {
  if (!onLand(x, y)) return true;
  for (const s of SOLIDS) if ((s.x - x) ** 2 + (s.y - y) ** 2 < (s.r + 14) ** 2) return true;
  return false;
}
function updateWorld(dt) {
  if (S.picker) { updateStarPicker(); return; }
  if (S.menu === 'mapmenu') { updateMapMenu(); return; }
  if (S.menu === 'shop') { updateShop(); return; }
  if (S.menu === 'prize') { updatePrize(dt); return; }
  if (S.menu === 'challenge') { updateChallengeMenu(); return; }
  if (S.menu === 'adventure') { updateAdventureMenu(); return; }
  if (S.menu === 'diff') { updateDiff(); return; }
  if (S.menu === 'load') { updateLoadout(); return; }
  const w = W_ST;
  if (w.dialog) {
    if (I.p.jump || I.p.ok) { w.dialog.i++; sfx.sel(); if (w.dialog.i >= w.dialog.lines.length) w.dialog = null; }
    return;
  }
  if (I.p.pause) { S.menu = 'mapmenu'; S.mapSel = 0; sfx.sel(); return; }
  if (I.p.swap) { openStarPicker('map'); return; }
  if (blocked(w.x, w.y)) unstick();
  let ax = (I.h.right ? 1 : 0) - (I.h.left ? 1 : 0), ay = (I.h.down ? 1 : 0) - (I.h.up ? 1 : 0);
  const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
  const sp = 270;
  const nx = w.x + ax * sp * dt, ny = w.y + ay * sp * dt;
  if (!blocked(nx, w.y) && inSpread(w, nx, w.y)) w.x = nx;
  if (!blocked(w.x, ny) && inSpread(w, w.x, ny)) w.y = ny;
  w.vx = (ax || ay) ? 300 * (ax || 1) : 0;
  if (ax) w.facing = Math.sign(ax);
  if (ax || ay) { w.runT += dt; if (Math.random() < 0.06) partW(w.x - w.facing * 8, w.y); }
  followUpdate(dt);
  wanderUpdate();
  // camera: in the middle of the whole troupe
  const all = walkers(), mx = all.reduce((s, o) => s + o.x, 0) / all.length, my = all.reduce((s, o) => s + o.y, 0) / all.length;
  w.cam.x = lerp(w.cam.x, clamp(mx - W / 2, 0, WW - W), Math.min(1, dt * 5));
  w.cam.y = lerp(w.cam.y, clamp(my - H / 2, 0, WH - H), Math.min(1, dt * 5));
  // nearest interactable, for any player (each can walk up to a place and go in)
  w.near = null; let bd = 1e9, nearWho = 0;
  all.forEach((o, k) => {
    for (const n of NODES) { const d = Math.hypot(n.x - o.x, n.y + n.r * 0.6 - o.y); if (d < n.r + 70 && d < bd) { bd = d; w.near = n; nearWho = k; } }
    for (const n of NPCS) { const d = Math.hypot(n.x - o.x, n.y - o.y); if (d < 95 && d < bd) { bd = d; w.near = n; nearWho = k; } }
  });
  if (nearWho > 0 && PI[nearWho] && (PI[nearWho].p.jump || PI[nearWho].p.ok)) I.p.jump = true; // player 2 or 3 opens it
  // coins scattered around the island
  for (const c of COINS) if (!save.coinsGot[c.id] && Math.hypot(c.x - w.x, c.y - (w.y - 20)) < 40) {
    save.coinsGot[c.id] = true; save.coins++; persist(); sfx.card();
    part({ type: 'text', text: '+1 COIN', x: c.x, y: c.y - 30, size: 24, color: '#ffe066', life: 1, world: true });
    if (COINS.every(q => save.coinsGot[q.id])) unlockAch('allCoins');
  }
  if (w.near && (I.p.jump || I.p.ok)) {
    const n = w.near;
    if (n.lines) { sfx.ok(); w.dialog = { lines: n.lines, i: 0, name: n.name }; }
    else if (n.boss && !isUnlocked(n.boss)) { sfx.hurt(); w.dialog = { lines: [lockReason(n.boss) + '.'], i: 0, name: 'Locked' }; }
    else if (n.boss) { sfx.ok(); S.pickType = n.boss; S.lastNode = n.id; S.menu = 'diff'; }
    else if (n.shop) { S.lastNode = n.id; openShop(n.shop); }
    else if (n.prize) { S.lastNode = n.id; openPrize(); }
    else if (n.challenge) { S.lastNode = n.id; openChallenges(); }
    else if (n.adventure) { S.lastNode = n.id; openAdventures(); }
    else { sfx.ok(); S.menu = 'load'; S.loadSel = 0; S.lastNode = n.id; }
  }
  updParts(dt);
}
function partW(x, y) { part({ type: 'puff', x, y, vx: rnd(-20, 20), vy: rnd(-30, -10), color: '#e9dcc0', size: 7, life: 0.4, world: true }); }

function drawWorld(t) {
  const w = W_ST, cx = Math.round(w.cam.x), cy = Math.round(w.cam.y);
  ctx.drawImage(worldCanvas, cx, cy, W, H, 0, 0, W, H);
  ctx.save(); ctx.translate(-cx, -cy);
  // sparkling water ripples
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 40; i++) {
    const x = (i * 397) % WW, y = (i * 211) % WH; if (onLand(x, y, 1.1)) continue;
    const a = (Math.sin(t * 2 + i) + 1) / 2; ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x, y - 8 * a, x + 20, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // depth-sorted scenery
  const items = [];
  drawWorldLife(t);
  for (const tr of TREES) items.push({ y: tr.y, d: () => drawTree(tr, t) });
  for (const pr of PROPS) items.push({ y: pr.y, d: () => drawWorldProp(pr, t) });
  wanderItems(items, t);
  for (const n of NODES) items.push({ y: n.y, d: () => {
    const locked = n.boss && !isUnlocked(n.boss);
    if (locked) { ctx.save(); ctx.filter = 'grayscale(1) brightness(0.75)'; n.draw(n, t); ctx.restore(); drawPadlock(n.x, n.y - n.r * 0.7, t); }
    else n.draw(n, t);
    if (n.boss && bestGrade(n.boss)) drawGradeStamp(n.x - n.r * 0.85, n.y - n.r * 0.2, bestGrade(n.boss));
    if (n.boss && save.cleared[n.boss]) drawKOFlag(n.x + n.r * 0.8, n.y - n.r * 0.3, t);
    else if (n.boss && n.boss === nextAct()) { const by = n.y - n.r - 40 + Math.sin(t * 4) * 8; shape(() => { ctx.moveTo(n.x - 16, by - 20); ctx.lineTo(n.x + 16, by - 20); ctx.lineTo(n.x, by); ctx.closePath(); }, '#ffe066', 4); }
  } });
  for (const c of COINS) if (!save.coinsGot[c.id]) items.push({ y: c.y, d: () => { ell(c.x, c.y + 2, 12, 4, 'rgba(0,0,0,.25)', 0); drawCoin(c.x, c.y - 22 + Math.sin(t * 3 + c.x) * 4, 14, t + c.x); } });
  for (const n of NPCS) items.push({ y: n.y, d: () => n.draw(n, t) });
  const walker = (x, y, facing, vx, char) => {
    ell(x, y + 2, 22, 7, 'rgba(0,0,0,.25)', 0);
    const fake = { char, x, y, vx, vy: 0, onGround: true, facing, hp: 3, inv: 0, aimX: facing, aimY: 0, runT: w.runT, sq: 0 };
    ctx.save(); ctx.translate(x, y); ctx.scale(0.72, 0.72); ctx.translate(-x, -y); drawHero(fake, t); ctx.restore();
  };
  items.push({ y: w.y, d: () => walker(w.x, w.y, w.facing, w.vx, S.chars[0]) });
  (w.followers || []).forEach((f, k) => items.push({ y: f.y, d: () => walker(f.x, f.y, f.facing, f.vx, S.chars[k + 1]) }));
  items.sort((a, b) => a.y - b.y).forEach(i => i.d());
  drawBridgeGates(t);
  drawIslandFog(t);
  drawGulls(t);
  for (const p of P) if (!p.world) p.t = p.life;
  drawParts();
  // drifting cloud shadows
  ctx.fillStyle = 'rgba(20,30,40,.12)';
  for (let i = 0; i < 5; i++) { const x = ((t * 25 + i * 700) % (WW + 600)) - 300, y = 200 + i * 300; ctx.beginPath(); ctx.ellipse(x, y, 220, 90, 0, 0, TAU); ctx.ellipse(x + 140, y + 20, 160, 70, 0, 0, TAU); ctx.fill(); }
  // interaction prompt
  if (w.near && !w.dialog && !S.menu) {
    const n = w.near, top = n.lines ? n.y - 90 : n.y - n.r - 70;
    const label = n.lines ? n.name : n.label;
    const k = btn('jump') + ': ', sub = n.lines ? k + 'talk' : n.boss ? (isUnlocked(n.boss) ? k + 'enter  ·  ' + bossBest(n.boss) : 'LOCKED: ' + lockReason(n.boss)) : k + n.sub;
    ctx.font = `26px ${FONT_D}`; const tw = Math.max(ctx.measureText(label).width, 200) + 40;
    rrect(n.x - tw / 2, top - 30, tw, 64, 10, PAPER, 4);
    shape(() => { ctx.moveTo(n.x - 12, top + 34); ctx.lineTo(n.x, top + 50); ctx.lineTo(n.x + 12, top + 34); }, PAPER, 4);
    outlinedText(label, n.x, top - 6, 26, '#c8323a', 'center', FONT_D, 0.01);
    ctx.font = `16px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(sub, n.x, top + 20);
  }
  ctx.restore();
  // HUD
  rrect(18, 16, 330, 58, 10, PAPER, 4);
  outlinedText(islandName(Math.max(0, islandAt(w.x, w.y))).toUpperCase(), 183, 38, 24, '#c8323a', 'center', FONT_D, 0.01, 310);
  const cleared = ACT_ORDER.filter(k => save.cleared[k]).length;
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(`Acts cleared: ${cleared} / ${ACT_ORDER.length}`, 183, 62);
  rrect(360, 16, 120, 58, 10, PAPER, 4); drawCoin(392, 45, 15, t); outlinedText('× ' + save.coins, 414, 46, 26, INK, 'left', FONT_D, 0.01);
  const chestN = (save.chests.wood || 0) + (save.chests.silver || 0) + (save.chests.gold || 0);
  rrect(492, 16, 120, 58, 10, chestN ? '#ffe066' : PAPER, 4); drawChest(526, 52, 0.28, 'gold', t, chestN ? 0.8 : 0, false); outlinedText('× ' + chestN, 552, 46, 26, INK, 'left', FONT_D, 0.01);
  const star = (S.chars && S.chars[0]) || 'panda';
  const sh = hit(624, 16, 230, 58, () => openStarPicker('map'), true);
  rrect(624, 16, 230, 58, 10, sh ? '#ffe066' : PAPER, 4);
  ctx.save(); ctx.beginPath(); ctx.rect(628, 20, 52, 50); ctx.clip(); drawHeroIcon(star, 654, 42, t); ctx.restore();
  outlinedText(CHARS[star].name, 688, 36, 20, rarityOf(star).col, 'left', FONT_D, 0.01, 160);
  ctx.font = `13px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(btn('swap') + ': change star', 688, 58);
  const na = nextAct();
  if (na) outlinedText('Next act: ' + bossName(na) + ' ▼', 600, 100, 18, '#ffe066', 'center', FONT_B, 4);
  else outlinedText('★ ENCORE! Every act is cleared. Try Expert for an S. ★', W / 2, 100, 20, '#ffe066', 'center', FONT_B, 4);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center';
  if (!IS_TOUCH) outlinedText((lastDevice === 'pad' ? 'Stick walk  ·  ' : 'Arrows/WASD walk  ·  ') + btn('jump') + ' enter or talk  ·  ' + btn('pause') + ' menu', W / 2, H - 22, 16, PAPER, 'center', FONT_B, 4);
  // mini-map
  drawMiniMap();
  // dialog
  if (w.dialog) {
    const d = w.dialog;
    rrect(140, H - 200, W - 280, 150, 14, PAPER, 5);
    outlinedText(d.name, 180, H - 172, 26, '#c8323a', 'left', FONT_D, 0.01);
    ctx.font = `24px ${FONT_B}`; ctx.fillStyle = INK; const rtl = SET.lang === 'he'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText(d.lines[d.i], rtl ? W - 180 : 180, H - 122, W - 360);
    if (Math.floor(t * 2) % 2) { ctx.font = `16px ${FONT_B}`; ctx.textAlign = 'right'; ctx.fillText(btn('jump') + ' ▶', W - 170, H - 72); }
    hit(0, 0, W, H, () => { d.i++; if (d.i >= d.lines.length) w.dialog = null; });
  } else if (!S.menu) {
    // tap-to-walk / tap-to-enter for mouse & touch players
    hit(0, 0, W, H, () => {
      const wx = mouse.x + cx, wy = mouse.y + cy;
      const n = [...NODES, ...NPCS].find(n => Math.hypot(n.x - wx, n.y - wy) < (n.r || 40) + 20);
      if (n && w.near === n) { I.p.ok = true; updateWorld(0); }
      else W_ST.target = { x: wx, y: wy };
    });
  }
  if (S.menu === 'diff') drawDiffMenu(t);
  if (S.menu === 'load') drawLoadout(t);
  if (S.menu === 'shop') drawShop(t);
  if (S.menu === 'prize') drawPrize(t);
  if (S.menu === 'challenge') drawChallengeMenu(t);
  if (S.menu === 'adventure') drawAdventureMenu(t);
  if (S.menu === 'mapmenu') drawMapMenu(t);
  if (S.picker) drawStarPicker(t);
}
function drawPadlock(x, y, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 3);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 5; ctx.stroke();
  rrect(-24, -12, 48, 38, 6, '#d9ad45', 4); ell(0, 4, 5, 6, INK, 0); ctx.fillStyle = INK; ctx.fillRect(-2, 6, 4, 10);
  ctx.restore();
}
function drawPeak(n, t) {
  const { x, y } = n;
  ell(x, y + 6, 130, 22, 'rgba(0,0,0,.25)', 0);
  shape(() => { ctx.moveTo(x - 140, y); ctx.lineTo(x - 50, y - 190); ctx.lineTo(x - 20, y - 160); ctx.lineTo(x + 30, y - 240); ctx.lineTo(x + 140, y); ctx.closePath(); }, '#6f6a62', 5);
  shape(() => { ctx.moveTo(x + 30, y - 240); ctx.lineTo(x + 5, y - 200); ctx.lineTo(x + 22, y - 205); ctx.lineTo(x + 40, y - 185); ctx.lineTo(x + 52, y - 205); ctx.closePath(); }, '#fbf7ee', 3);
  ctx.save(); ctx.globalAlpha = 0.9; cloudPuffs(x + 20, y - 270 + Math.sin(t) * 6, 0.32, '#6b7390', 2); ctx.restore();
  if (Math.sin(t * 1.7) > 0.93) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 10, y - 250); ctx.lineTo(x - 4, y - 215); ctx.lineTo(x + 8, y - 212); ctx.lineTo(x - 8, y - 175); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(126,200,255,.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const rx = x - 40 + i * 14, ry = y - 240 + ((t * 120 + i * 17) % 60); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); ctx.stroke(); }
}
function drawFuseShop(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 90, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 80, y - 110, 160, 110, 8, '#c8323a', 5);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f1c94a' : '#fbf7ee'; ctx.beginPath(); ctx.moveTo(x - 90 + i * 36, y - 110); ctx.lineTo(x - 54 + i * 36, y - 110); ctx.lineTo(x - 72 + i * 36, y - 86); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  rrect(x - 22, y - 62, 44, 62, [18, 18, 0, 0], '#5a2a14', 4);
  // giant rocket on the roof
  rrect(x - 12, y - 190, 24, 80, 8, '#3e7c99', 4);
  shape(() => { ctx.moveTo(x - 12, y - 188); ctx.lineTo(x, y - 214); ctx.lineTo(x + 12, y - 188); ctx.closePath(); }, '#f1c94a', 4);
  for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(x + rnd(-6, 6), y - 105 + rnd(-4, 4)); ctx.rotate(t * 15); star4(0, 0, 6, '#ffe066'); ctx.restore(); }
  signBoard(x, y - 132, 'FIREWORKS', 130);
}
function drawWagonShop(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 85, 16, 'rgba(0,0,0,.25)', 0);
  rrect(x - 75, y - 100, 150, 74, 8, '#7aa36b', 5);
  shape(() => { ctx.moveTo(x - 82, y - 98); ctx.quadraticCurveTo(x, y - 170, x + 82, y - 98); ctx.closePath(); }, '#fbf7ee', 5);
  ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 30, y - 100); ctx.quadraticCurveTo(x + i * 22, y - 130, x + i * 12, y - 138); ctx.stroke(); }
  for (const wx of [-48, 48]) { ctx.save(); ctx.translate(x + wx, y - 18); ctx.rotate(t * 0.5); ell(0, 0, 20, 20, '#3a2614', 4); ctx.strokeStyle = '#d9ad45'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke(); } ctx.restore(); }
  pieEye(x - 18, y - 66, 7, 10, 0, 0, { lw: 3 }); pieEye(x + 18, y - 66, 7, 10, 0, 0, { lw: 3 });
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y - 50, 10, 0.2, Math.PI - 0.2); ctx.stroke();
  signBoard(x, y - 158, 'TRINKETS', 120);
}
function bossBest(type) { const b = [0, 1, 2].map(d => save.best[type + ':' + d]).filter(Boolean); return b.length ? 'best: ' + b[b.length - 1] : 'not yet beaten'; }
function drawMiniMap() {
  const mx = W - 190, my = 16, s = 170 / WW;
  rrect(mx - 6, my - 6, WW * s + 12, WH * s + 12, 8, 'rgba(243,227,195,.85)', 3);
  ctx.fillStyle = '#4f8f99'; ctx.fillRect(mx, my, WW * s, WH * s);
  ISLANDS.forEach((il, i) => { if (il.secret && !islandOpen(i)) return; ctx.fillStyle = islandOpen(i) ? il.grass : '#5a5466'; for (const [cx, cy, rx, ry] of il.blobs) { ctx.beginPath(); ctx.ellipse(mx + cx * s, my + cy * s, rx * s, ry * s, 0, 0, TAU); ctx.fill(); } });
  for (const br of BRIDGES) { if (br.secret && !bridgeOpen(br)) continue; ctx.strokeStyle = bridgeOpen(br) ? '#a8703a' : '#3a3346'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + br.a.x * s, my + br.a.y * s); ctx.lineTo(mx + br.b.x * s, my + br.b.y * s); ctx.stroke(); }
  for (const n of NODES) { if (n.secret && !islandOpen(ICE_I)) continue; ctx.fillStyle = n.boss ? (save.beaten[n.boss] ? '#ffe066' : '#c8323a') : '#fbf7ee'; ctx.beginPath(); ctx.arc(mx + n.x * s, my + n.y * s, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = '#ff9a1f'; ctx.beginPath(); ctx.arc(mx + W_ST.x * s, my + W_ST.y * s, 4 + Math.sin(T * 8), 0, TAU); ctx.fill(); ctx.stroke();
}
// click-to-walk support: steer toward a tapped spot
function worldAutoWalk(dt) {
  const w = W_ST; if (!w.target || S.menu || w.dialog) return;
  if (I.h.left || I.h.right || I.h.up || I.h.down) { w.target = null; return; }
  const dx = w.target.x - w.x, dy = w.target.y - w.y, d = Math.hypot(dx, dy);
  if (d < 12) { w.target = null; return; }
  const sp = 270 * dt, nx = w.x + dx / d * sp, ny = w.y + dy / d * sp;
  let moved = false;
  if (!blocked(nx, w.y) && inSpread(w, nx, w.y)) { w.x = nx; moved = true; }
  if (!blocked(w.x, ny) && inSpread(w, w.x, ny)) { w.y = ny; moved = true; }
  if (!moved) w.target = null;
  w.facing = dx > 0 ? 1 : -1; w.vx = 300 * w.facing; w.runT += dt;
  followUpdate(dt);
}

// ---------- overworld art ----------
function drawTree(tr, t) {
  const sway = Math.sin(t * 1.5 + tr.ph) * 3;
  ell(tr.x, tr.y + 4, tr.r * 0.8, tr.r * 0.25, 'rgba(0,0,0,.22)', 0);
  if (tr.kind === 'lolly') {
    rrect(tr.x - 5, tr.y - tr.r * 1.6, 10, tr.r * 1.6, 4, '#fbf7ee', 3);
    const cx = tr.x + sway * 0.4, cy = tr.y - tr.r * 1.7, cols = ['#c8323a', '#f1c94a', '#9c7bb5', '#7ec8ff'];
    ell(cx, cy, tr.r * 0.75, tr.r * 0.75, cols[Math.floor(tr.tone * 4)], 4);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 40; k++) { const a = k * 0.45 + t * 0.5, rr = k / 40 * tr.r * 0.65; k ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx, cy); } ctx.stroke();
    return;
  }
  if (tr.kind === 'dead') {
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.lineTo(tr.x + sway * 0.3, tr.y - tr.r * 1.5); ctx.moveTo(tr.x, tr.y - tr.r * 0.8); ctx.lineTo(tr.x - tr.r * 0.6, tr.y - tr.r * 1.3); ctx.moveTo(tr.x, tr.y - tr.r * 1.1); ctx.lineTo(tr.x + tr.r * 0.6, tr.y - tr.r * 1.6); ctx.stroke();
    ctx.strokeStyle = '#6f6a62'; ctx.lineWidth = 6; ctx.stroke();
    return;
  }
  if (tr.kind === 'bush') {
    ell(tr.x + sway * 0.3, tr.y - tr.r * 0.45, tr.r * 0.9, tr.r * 0.55, tr.tone < 0.5 ? '#5e9a45' : '#6aa14d', 4);
    ell(tr.x - tr.r * 0.3, tr.y - tr.r * 0.6, tr.r * 0.4, tr.r * 0.22, 'rgba(255,255,255,.18)', 0);
    if (tr.tone > 0.6) for (let k = 0; k < 5; k++) ell(tr.x - tr.r * 0.5 + k * tr.r * 0.25, tr.y - tr.r * (0.35 + (k % 2) * 0.25), 3.5, 3.5, '#c8323a', 1.5);
    return;
  }
  if (tr.kind === 'palm') {
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.quadraticCurveTo(tr.x + 14, tr.y - tr.r, tr.x + 6 + sway, tr.y - tr.r * 2); ctx.stroke();
    ctx.strokeStyle = '#a8703a'; ctx.lineWidth = 7; ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 1.5 + tr.ph + k) * 0.06; ctx.save(); ctx.translate(tr.x + 6 + sway, tr.y - tr.r * 2); ctx.rotate(a); shape(() => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(tr.r * 0.5, -10, tr.r * 1.1, 6); ctx.quadraticCurveTo(tr.r * 0.5, 4, 0, 0); }, '#5e9a45', 3); ctx.restore(); }
    ell(tr.x + 2 + sway, tr.y - tr.r * 2 + 6, 5, 5, '#7a4a26', 2); ell(tr.x + 12 + sway, tr.y - tr.r * 2 + 8, 5, 5, '#7a4a26', 2);
    return;
  }
  rrect(tr.x - 8, tr.y - tr.r * 0.9, 16, tr.r * 0.9, 5, '#7a4a26', 4);
  if (tr.kind === 'pine') {
    for (let i = 0; i < 3; i++) { const yy = tr.y - tr.r * 0.7 - i * tr.r * 0.55, ww = tr.r * (1.1 - i * 0.28); shape(() => { ctx.moveTo(tr.x - ww + sway * i * 0.5, yy); ctx.lineTo(tr.x + sway * (i + 1) * 0.6, yy - tr.r * 0.9); ctx.lineTo(tr.x + ww + sway * i * 0.5, yy); ctx.closePath(); }, i % 2 ? '#5e8f45' : '#4f7d3a', 4); }
  } else {
    const leaf = tr.tone < 0.33 ? '#5e9a45' : tr.tone < 0.66 ? '#6aa14d' : '#7fb35a';
    ell(tr.x + sway, tr.y - tr.r * 1.25, tr.r, tr.r * 0.9, leaf, 4.5);
    ell(tr.x + tr.r * 0.25 + sway, tr.y - tr.r * 1.0, tr.r * 0.6, tr.r * 0.45, 'rgba(40,70,25,.22)', 0);
    ell(tr.x - tr.r * 0.35 + sway, tr.y - tr.r * 1.45, tr.r * 0.45, tr.r * 0.35, 'rgba(255,255,230,.35)', 0);
    if (tr.tone > 0.8) for (let k = 0; k < 4; k++) ell(tr.x - tr.r * 0.5 + k * tr.r * 0.35 + sway, tr.y - tr.r * (1.0 + (k % 2) * 0.4), 4, 4, '#e8925a', 1.5);
    pieEye(tr.x - 8 + sway, tr.y - tr.r * 1.2, 4, 6, 0, 0.5, { lw: 2, closed: Math.sin(t * 0.7 + tr.ph) > 0.6 });
    pieEye(tr.x + 8 + sway, tr.y - tr.r * 1.2, 4, 6, 0, 0.5, { lw: 2, closed: Math.sin(t * 0.7 + tr.ph) > 0.6 });
  }
}
function drawKOFlag(x, y, t) {
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 70); ctx.stroke();
  const fl = Math.sin(t * 6) * 5;
  shape(() => { ctx.moveTo(x, y - 70); ctx.quadraticCurveTo(x + 25, y - 64 + fl, x + 46, y - 58); ctx.quadraticCurveTo(x + 25, y - 50 - fl, x, y - 46); ctx.closePath(); }, '#ffe066', 3);
  ctx.font = `13px ${FONT_D}`; ctx.fillStyle = '#c8323a'; ctx.textAlign = 'center'; ctx.fillText('KO', x + 18, y - 55);
}
function signBoard(x, y, text, w = 160) { rrect(x - w / 2, y - 18, w, 34, 6, '#2a1608', 4); ctx.font = `17px ${FONT_D}`; ctx.fillStyle = '#ffe066'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y, w - 10); }
function drawWorkshop(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 90, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 85, y - 120, 170, 120, 6, '#f1c94a', 5);
  rrect(x - 85, y - 120, 24, 120, 4, '#7a2a1c', 4);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) ctx.fillRect(x - 81, y - 112 + i * 14, 16, 4);
  rrect(x - 60, y - 160, 150, 44, 6, '#e8b84a', 5);
  outlinedText('STARS', x + 15, y - 138, 22, '#c8323a', 'center', FONT_D, 4);
  rrect(x - 10, y - 64, 40, 64, [18, 18, 0, 0], '#7a4a26', 4);
  ell(x - 40, y - 74, 16, 16, '#bfe3ee', 4);
  // smoke from a chimney match
  rrect(x + 50, y - 200, 14, 44, 4, '#e8c27f', 3); ell(x + 57, y - 202, 10, 11, '#c8323a', 3); drawFlame(x + 57, y - 212, 0.4, t, 0);
}
function drawClub(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 110, 20, 'rgba(0,0,0,.25)', 0);
  rrect(x - 100, y - 150, 200, 150, 6, '#8e3a2a', 5);
  ctx.strokeStyle = 'rgba(40,10,5,.45)'; ctx.lineWidth = 2; for (let yy = y - 140; yy < y; yy += 14) { ctx.beginPath(); ctx.moveTo(x - 98, yy); ctx.lineTo(x + 98, yy); ctx.stroke(); }
  rrect(x - 30, y - 80, 60, 80, [28, 28, 0, 0], '#2a1608', 4);
  rrect(x - 115, y - 205, 230, 56, 8, '#2a1608', 5);
  for (let i = 0; i < 12; i++) ell(x - 104 + i * 19, y - 202 + (i % 2) * 0, 4, 4, (Math.floor(t * 6) + i) % 2 ? '#ffe9a8' : '#7a5a2a', 1.5);
  ctx.font = `20px ${FONT_D}`; ctx.fillStyle = '#ffe066'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VELVET LANTERN', x, y - 176);
  // little gramophone horn on the roof
  shape(() => { ctx.moveTo(x + 50, y - 205); ctx.quadraticCurveTo(x + 60, y - 240, x + 40, y - 260); ctx.lineTo(x + 80, y - 275); ctx.quadraticCurveTo(x + 75, y - 240, x + 62, y - 205); ctx.closePath(); }, '#d8a83a', 4);
  if (Math.sin(t * 3) > 0.7) { ctx.font = `22px ${FONT_B}`; ctx.fillStyle = INK; ctx.fillText('♪', x + 95 + Math.sin(t * 5) * 6, y - 280 - (t * 30) % 30); }
}
function drawTower(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 80, 16, 'rgba(0,0,0,.25)', 0);
  rrect(x - 60, y - 260, 120, 260, 4, '#8c7a64', 5);
  ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = 2; for (let yy = y - 250; yy < y; yy += 20) { ctx.beginPath(); ctx.moveTo(x - 58, yy); ctx.lineTo(x + 58, yy); ctx.stroke(); }
  shape(() => { ctx.moveTo(x - 75, y - 258); ctx.lineTo(x, y - 340); ctx.lineTo(x + 75, y - 258); ctx.closePath(); }, '#3d4a5e', 5);
  ell(x, y - 200, 42, 42, '#fbf1d9', 5);
  ctx.save(); ctx.translate(x, y - 200); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 5; ctx.rotate(t * 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
  ctx.rotate(t * 2.2); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -32); ctx.stroke(); ctx.restore();
  rrect(x - 22, y - 70, 44, 70, [20, 20, 0, 0], '#4a2c16', 4);
}
function drawShip(n, t) {
  const { x, y } = n, bob = Math.sin(t * 1.6) * 4;
  ell(x, y + 12, 140, 22, 'rgba(0,0,0,.2)', 0);
  ctx.save(); ctx.translate(0, bob);
  shape(() => { ctx.moveTo(x - 150, y - 60); ctx.lineTo(x + 150, y - 60); ctx.quadraticCurveTo(x + 130, y + 10, x + 80, y + 10); ctx.lineTo(x - 100, y + 10); ctx.quadraticCurveTo(x - 140, y - 10, x - 150, y - 60); }, '#c8323a', 5);
  ctx.fillStyle = '#fbf7ee'; ctx.fillRect(x - 140, y - 44, 280, 10);
  rrect(x - 70, y - 140, 140, 82, 6, '#fbf7ee', 5);
  for (const wx of [-40, 0, 40]) ell(x + wx, y - 105, 12, 12, '#8fc3d6', 3);
  rrect(x + 20, y - 210, 36, 72, 4, '#1f2d4a', 4); ctx.fillStyle = '#c8323a'; ctx.fillRect(x + 20, y - 200, 36, 10);
  ctx.restore();
  if (Math.random() < 0.08) part({ type: 'puff', x: x + 38, y: y - 215 + bob, vx: rnd(-30, 10), vy: rnd(-70, -40), color: '#fbf7ee', size: 14, life: 1.2, world: true });
  signBoard(x - 90, y - 170 + bob, 'GALLEY', 110);
}
function drawBakery(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 105, 18, 'rgba(0,0,0,.25)', 0);
  rrect(x - 95, y - 130, 190, 130, 6, '#f4e2b8', 5);
  shape(() => { ctx.moveTo(x - 115, y - 128); ctx.lineTo(x, y - 210); ctx.lineTo(x + 115, y - 128); ctx.closePath(); }, '#9fd8b8', 5);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#3e7c99' : '#fbf7ee'; ctx.beginPath(); ctx.moveTo(x - 95 + i * 32, y - 100); ctx.lineTo(x - 63 + i * 32, y - 100); ctx.lineTo(x - 63 + i * 32, y - 82); ctx.arc(x - 79 + i * 32, y - 82, 16, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  rrect(x - 22, y - 66, 44, 66, [20, 20, 0, 0], '#7a4a26', 4);
  // cake on the roof
  rrect(x - 26, y - 248, 52, 30, 6, '#6b3b22', 4); rrect(x - 18, y - 270, 36, 24, 6, '#f4e2b8', 4); ell(x, y - 276, 7, 7, '#c8323a', 3);
}
function drawTent(n, t) {
  const { x, y } = n;
  ell(x, y + 4, 125, 22, 'rgba(0,0,0,.25)', 0);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 120, y); ctx.lineTo(x - 120, y - 80); ctx.lineTo(x, y - 230); ctx.lineTo(x + 120, y - 80); ctx.lineTo(x + 120, y); ctx.closePath(); ctx.clip();
  for (let i = -6; i < 6; i++) { ctx.fillStyle = (i + 6) % 2 ? '#2c2f6b' : '#f1c94a'; ctx.beginPath(); ctx.moveTo(x, y - 240); ctx.lineTo(x + i * 40, y); ctx.lineTo(x + (i + 1) * 40, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  shape(() => { ctx.moveTo(x - 120, y); ctx.lineTo(x - 120, y - 80); ctx.lineTo(x, y - 230); ctx.lineTo(x + 120, y - 80); ctx.lineTo(x + 120, y); }, null, 5);
  shape(() => { ctx.moveTo(x - 30, y); ctx.lineTo(x, y - 80); ctx.lineTo(x + 30, y); ctx.closePath(); }, '#151738', 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 230); ctx.lineTo(x, y - 275); ctx.stroke();
  const fl = Math.sin(t * 5) * 6;
  shape(() => { ctx.moveTo(x, y - 275); ctx.quadraticCurveTo(x + 20, y - 270 + fl, x + 40, y - 262); ctx.lineTo(x, y - 250); ctx.closePath(); }, '#c8323a', 3);
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = (Math.sin(t * 3 + i * 2) + 1) / 2; ctx.translate(x - 60 + i * 60, y - 260 - i * 10); ctx.rotate(t); star4(0, 0, 8, '#fff6c8'); ctx.restore(); }
}
function drawEmber(n, t) {
  const { x, y } = n, bob = Math.sin(t * 3) * 2;
  ell(x, y + 3, 22, 7, 'rgba(0,0,0,.25)', 0);
  rrect(x - 18, y - 52 + bob, 36, 52, 8, '#f6ecd8', 4);
  shape(() => { ctx.moveTo(x - 18, y - 46 + bob); ctx.quadraticCurveTo(x - 10, y - 30 + bob, x - 4, y - 44 + bob); ctx.quadraticCurveTo(x + 6, y - 28 + bob, x + 18, y - 44 + bob); ctx.lineTo(x + 18, y - 52 + bob); ctx.lineTo(x - 18, y - 52 + bob); ctx.closePath(); }, '#fbf7ee', 3);
  drawFlame(x, y - 54 + bob, 0.55, t, 0);
  pieEye(x - 7, y - 30 + bob, 4, 6, 0, 0, { lw: 2 }); pieEye(x + 7, y - 30 + bob, 4, 6, 0, 0, { lw: 2 });
  ctx.strokeStyle = '#fbf7ee'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 10, y - 16 + bob); ctx.quadraticCurveTo(x, y - 8 + bob, x + 10, y - 16 + bob); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
}
function drawPip(n, t) {
  const { x, y } = n, hop = Math.abs(Math.sin(t * 4)) * 6;
  ell(x, y + 3, 22, 7, 'rgba(0,0,0,.25)', 0);
  shape(() => { ctx.moveTo(x - 22, y - hop); ctx.lineTo(x - 16, y - 50 - hop); ctx.quadraticCurveTo(x, y - 62 - hop, x + 16, y - 50 - hop); ctx.lineTo(x + 22, y - hop); ctx.closePath(); }, '#c9c9c9', 4);
  ctx.fillStyle = 'rgba(27,18,9,.35)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(x - 12 + (i % 4) * 8, y - 48 + Math.floor(i / 4) * 7 - hop, 1.6, 0, TAU); ctx.fill(); }
  pieEye(x - 7, y - 22 - hop, 4.5, 6.5, 0, 0, { lw: 2 }); pieEye(x + 7, y - 22 - hop, 4.5, 6.5, 0, 0, { lw: 2 });
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 12 - hop, 6, 0.2, Math.PI - 0.2); ctx.stroke();
}
function drawPostie(n, t) {
  const { x, y } = n;
  ell(x, y + 3, 22, 7, 'rgba(0,0,0,.25)', 0);
  rrect(x - 4, y - 36, 8, 36, 2, '#7a4a26', 3);
  rrect(x - 24, y - 76, 48, 42, [20, 20, 4, 4], '#3e7c99', 4);
  const flap = Math.sin(t * 2) > 0.5 ? -0.5 : 0;
  ctx.save(); ctx.translate(x + 24, y - 66); ctx.rotate(flap); ctx.fillStyle = '#c8323a'; ctx.fillRect(0, -2, 6, 22); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(0, -2, 6, 22); ctx.restore();
  pieEye(x - 8, y - 58, 4.5, 6, 0, 0, { lw: 2 }); pieEye(x + 8, y - 58, 4.5, 6, 0, 0, { lw: 2 });
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 10, y - 44); ctx.lineTo(x + 10, y - 44); ctx.stroke();
}
// ---- bridges: a closed gate until the island before is cleared ----
function drawBridgeGates(t) {
  for (const br of BRIDGES) {
    if (br.secret) continue; // the frozen bridge draws itself (frost.js)
    const open = bridgeOpen(br), ang = Math.atan2(br.b.y - br.a.y, br.b.x - br.a.x);
    const gx = br.a.x + Math.cos(ang) * 60, gy = br.a.y + Math.sin(ang) * 60, nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
    const posts = [-1, 1].map(s => ({ x: gx + nx * 40 * s, y: gy + ny * 40 * s }));
    if (!open) {
      for (const hgt of [22, 46]) { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(posts[0].x, posts[0].y - hgt); ctx.lineTo(posts[1].x, posts[1].y - hgt); ctx.stroke(); ctx.strokeStyle = '#c8323a'; ctx.lineWidth = 6; ctx.stroke(); }
    }
    for (const p of posts) { rrect(p.x - 8, p.y - 70, 16, 74, 4, '#7a4a26', 3.5); ell(p.x, p.y - 72, 10, 10, '#d9ad45', 3); }
    if (!open) {
      drawPadlock(gx, gy - 92, t);
      if (Math.hypot(W_ST.x - gx, W_ST.y - gy) < 260) { rrect(gx - 170, gy + 14, 340, 44, 8, PAPER, 3); ctx.font = `14px ${FONT_D}`; ctx.fillStyle = '#c8323a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Bridge to ' + islandName(br.to), gx, gy + 28, 320); ctx.font = `12px ${FONT_B}`; ctx.fillStyle = INK; ctx.fillText('Opens when every act on ' + islandName(br.from) + ' is cleared', gx, gy + 46, 320); }
    } else {
      const p = posts[1], fl = Math.sin(t * 5) * 5;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y - 70); ctx.lineTo(p.x, p.y - 110); ctx.stroke();
      shape(() => { ctx.moveTo(p.x, p.y - 110); ctx.quadraticCurveTo(p.x + 18, p.y - 104 + fl, p.x + 34, p.y - 98); ctx.lineTo(p.x, p.y - 88); ctx.closePath(); }, '#7fbf5a', 2.5);
    }
  }
}
// ---- islands that are still locked sit under a stormy mist ----
function drawIslandFog(t) {
  ISLANDS.forEach((il, i) => {
    if (islandOpen(i)) return;
    if (il.secret) { drawSecretFog(il, t); return; }
    ctx.save();
    landPath(ctx, 1.08, il.blobs); ctx.fillStyle = 'rgba(32,26,48,.58)'; ctx.fill();
    ctx.clip();
    ctx.globalAlpha = 0.25;
    for (let k = 0; k < 10; k++) { const [cx, cy, rx, ry] = il.blobs[k % il.blobs.length]; const x = cx + Math.sin(t * 0.2 + k * 1.7) * rx * 0.8, y = cy + Math.cos(t * 0.15 + k) * ry * 0.6; ell(x, y, 160, 60, '#c9cfe0', 0); }
    ctx.restore();
    const h = il.hub;
    rrect(h.x - 230, h.y - 170, 460, 84, 14, PAPER, 5);
    outlinedText('LOCKED: ' + islandName(i).toUpperCase(), h.x, h.y - 142, 26, '#c8323a', 'center', FONT_D, 0.01, 440);
    ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const prev = ISLAND_ACTS[islandBefore(i)], left = prev.acts.filter(k => !save.cleared[k]).length;
    ctx.fillText('Clear every act on ' + prev.name + ' to open the bridge (' + left + ' left)', h.x, h.y - 108, 440);
    drawPadlock(h.x, h.y - 30, t);
  });
}
// ---- the pause menu on the island (Esc / Options / II) ----
const MAP_MENU = ['RESUME', 'CHANGE STAR', 'LEADERBOARD', 'SETTINGS', 'SAVE SLOTS', 'CREDITS', 'MAIN MENU'];
function mapMenuAct(i) {
  sfx.ok();
  if (i === 0) S.menu = null;
  else if (i === 1) { S.menu = null; openStarPicker('map'); }
  else if (i === 2) goBoard('world');
  else if (i === 3) goSettings('world');
  else if (i === 4) { S.menu = null; goSlots(); }
  else if (i === 5) startEnding(!!(save.cleared.frost || save.allIslands)); // the film only once the finale is won (no spoilers)
  else { S.menu = null; goMenu(); }
}
function updateMapMenu() {
  const n = MAP_MENU.length;
  if (I.p.up) { S.mapSel = (S.mapSel + n - 1) % n; sfx.sel(); }
  if (I.p.down) { S.mapSel = (S.mapSel + 1) % n; sfx.sel(); }
  if (I.p.ok || I.p.jump) mapMenuAct(S.mapSel);
  else if (I.p.pause || I.p.dash) { S.menu = null; sfx.sel(); }
}
function drawMapMenu(t) {
  ctx.fillStyle = 'rgba(10,5,0,.6)'; ctx.fillRect(0, 0, W, H);
  hit(0, 0, W, H, () => { S.menu = null; });
  rrect(W / 2 - 210, 60, 420, 600, 14, PAPER, 6);
  hit(W / 2 - 210, 60, 420, 600, () => {});
  outlinedText('PAUSED', W / 2, 106, 44, '#c8323a', 'center', FONT_D, 0.01);
  MAP_MENU.forEach((l, i) => button(l, W / 2 - 170, 146 + i * 66, 340, 54, S.mapSel === i, () => { S.mapSel = i; mapMenuAct(i); }, 25));
  ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.fillText(btn('pause') + ' to close', W / 2, 636);
}
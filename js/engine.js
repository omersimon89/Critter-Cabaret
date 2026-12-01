// ===== Critter Cabaret — engine: utils, save, input, audio, music, particles, film FX =====
'use strict';
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const W = 1280, H = 720, FLOOR = 610;
const INK = '#1b1209', PINK = '#ff5fa8', PAPER = '#f3e3c3';
const TAU = Math.PI * 2;
// the second font in each list draws the Hebrew letters
const FONT_D = '"Limelight", "Secular One", Georgia, serif';
const FONT_B = '"Special Elite", "Rubik", "Courier New", monospace';
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- layout ----------
const wrap = document.getElementById('wrap');
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
// the game always fills the whole window (no black bars); press F for real full screen
function fit() {
  wrap.style.width = Math.max(200, innerWidth) + 'px';
  wrap.style.height = Math.max(112, innerHeight) + 'px';
}
addEventListener('resize', fit); fit();

// ---------- save ----------
const SAVE_KEY = 'matchstick-matinee-v1'; // the old single save; it moves into slot 1
const SLOT_COUNT = 5;
const slotKey = n => 'critter-cabaret-slot-' + n;
let activeSlot = 1;
try { activeSlot = clamp(parseInt(localStorage.getItem('critter-cabaret-active') || '1', 10) || 1, 1, SLOT_COUNT); } catch (e) {}
function readSlot(n) { try { return JSON.parse(localStorage.getItem(slotKey(n))); } catch (e) { return null; } }
try { const old = localStorage.getItem(SAVE_KEY); if (old && !localStorage.getItem(slotKey(1))) { const o = JSON.parse(old); o._started = o._started || Date.now(); localStorage.setItem(slotKey(1), JSON.stringify(o)); } } catch (e) {}
let save = Object.assign({ best: {}, muted: false, beaten: {} }, readSlot(activeSlot) || {});
let persistHook = null; // saves.js uses this to also send the save to the cloud
function persist() { save._updated = Date.now(); try { localStorage.setItem(slotKey(activeSlot), JSON.stringify(save)); } catch (e) {} if (persistHook) persistHook(); }

// ---------- input: one player per device (keyboard, PlayStation/Xbox gamepad or touch screen) ----------
const ACT = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['KeyZ', 'Space', 'KeyK'], shoot: ['KeyX', 'KeyJ'], dash: ['ShiftLeft', 'ShiftRight', 'KeyL'],
  ex: ['KeyV', 'KeyI'], lock: ['KeyC', 'KeyO'], swap: ['KeyQ', 'Tab'], pause: ['Escape', 'KeyP'],
  ok: ['Enter', 'NumpadEnter'], mute: ['KeyM'], full: ['KeyF']
};
let NP = 1, NET_HOST = false; // NP = players in this session: 1 locally, up to 3 when hosting online
const kd = {}, touch = {};
const codeSet = new Set(Object.values(ACT).flat());
let prevHeld = {}, prevPH = [{}, {}, {}];
const I = { h: {}, p: {} };
const PI = [{ h: {}, p: {} }, { h: {}, p: {} }, { h: {}, p: {} }];
const NOI = { h: {}, p: {} };
// which device was used last, so on-screen prompts show the right buttons
let lastDevice = IS_TOUCH ? 'touch' : 'kb', padType = 'xbox';
addEventListener('keydown', e => {
  const ae = document.activeElement; if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
  if (codeSet.has(e.code)) e.preventDefault(); kd[e.code] = true; lastDevice = 'kb'; Snd.unlock();
});
addEventListener('keyup', e => { kd[e.code] = false; });
addEventListener('blur', () => { for (const k in kd) kd[k] = false; });
// PlayStation (DualShock 4 / DualSense) and Xbox pads both use the browser's "standard" layout:
// 0 ✕/A  1 ○/B  2 □/X  3 △/Y  4 L1/LB  5 R1/RB  6 L2/LT  7 R2/RT  8 Share/View  9 Options/Menu  12-15 D-pad  17 PS touchpad
const isPS = id => /054c|playstation|dualshock|dualsense|wireless controller|ps4|ps5/i.test(id || '');
addEventListener('gamepadconnected', e => {
  padType = isPS(e.gamepad.id) ? 'ps' : 'xbox'; if (!(typeof S !== 'undefined' && padIsP2())) lastDevice = 'pad';
  toast(padType === 'ps' ? 'PlayStation controller connected' : 'Controller connected');
  rumble(200, 0.5, 0.5);
});
addEventListener('gamepaddisconnected', () => toast('Controller disconnected'));
let toastMsg = null;
function toast(text) { toastMsg = { text, t: 0 }; }
function drawToast(dt) {
  if (!toastMsg) return;
  toastMsg.t += dt; const k = toastMsg.t;
  if (k > 2.6) { toastMsg = null; return; }
  const y = 40 - Math.max(0, 1 - k * 4) * 60 - Math.max(0, k - 2.2) * 150;
  ctx.save(); rrect(W / 2 - 230, y - 20, 460, 40, 10, '#2a1608', 4);
  outlinedText(toastMsg.text, W / 2, y + 1, 20, '#ffe066', 'center', FONT_B, 4); ctx.restore();
}
function rumble(ms, strong, weak) {
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  for (const g of pads) { try { g.vibrationActuator && g.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }); } catch (e) {} }
  if (lastDevice === 'touch' && navigator.vibrate) { try { navigator.vibrate(Math.min(ms, 120)); } catch (e) {} }
}
// the label of a button on the device in use, e.g. btn('jump') → "Z", "✕" or "A"
const BTN = {
  kb: { jump: 'Z', shoot: 'X', dash: 'Shift', ex: 'V', lock: 'C', swap: 'Q', pause: 'Esc', ok: 'Enter', back: 'Esc' },
  ps: { jump: '✕', shoot: '□', dash: '○', ex: '△', lock: 'R1', swap: 'L1', pause: 'OPTIONS', ok: '✕', back: '○' },
  xbox: { jump: 'A', shoot: 'X', dash: 'B', ex: 'Y', lock: 'RB', swap: 'LB', pause: 'MENU', ok: 'A', back: 'B' },
  touch: { jump: 'JUMP', shoot: 'FIRE', dash: 'DASH', ex: 'EX', lock: 'LOCK', swap: 'SWAP', pause: 'II', ok: 'tap', back: 'II' }
};
const btn = a => (BTN[lastDevice === 'pad' ? padType : lastDevice] || BTN.kb)[a];
function padInto(g, held) {
  const b = i => g.buttons[i] && g.buttons[i].pressed;
  const ax = g.axes[0] || 0, ay = g.axes[1] || 0;
  let any = false; const set = k => { held[k] = true; any = true; };
  if (b(14) || ax < -0.4) set('left');
  if (b(15) || ax > 0.4) set('right');
  if (b(12) || ay < -0.5) set('up');
  if (b(13) || ay > 0.5) set('down');
  // the buttons for each job can be changed in Settings (PADMAP); ✕ / A always confirms in menus
  const pm = typeof PADMAP !== 'undefined' ? PADMAP : { jump: [0], shoot: [2, 7], dash: [1, 6], ex: [3], lock: [5], swap: [4], pause: [9, 8, 17] };
  for (const a in pm) if (pm[a].some(b)) set(a);
  if (b(0) || pm.jump.some(b)) set('ok');
  return any;
}
// two players on one device: player 1 uses the keyboard and mouse, player 2 a controller
let prevHeld2 = {};
const padIsP2 = () => !!S.local2 || (S.mode === 'select' && S.selDev === 'kb' && NP === 1 && !(typeof NET !== 'undefined' && NET.role));
const mouseFight = () => S.mode === 'fight' || (S.mode === 'netguest' && typeof NET !== 'undefined' && NET.snap && NET.snap.m === 'fight');
function pollInput() {
  const held = {}, held2 = {}, p2 = padIsP2();
  for (const a in ACT) held[a] = ACT[a].some(c => kd[c]) || !!touch[a];
  // in a fight the mouse attacks (left button) and fires the EX or super (right button)
  if (mouseFight()) { if (mouseBtn.left) held.shoot = true; if (mouseBtn.right) held.ex = true; }
  const pads = (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);
  for (const g of pads) {
    if (p2) { if (padInto(g, held2)) { Snd.unlock(); padType = isPS(g.id) ? 'ps' : 'xbox'; } continue; }
    if (padInto(g, held)) { Snd.unlock(); lastDevice = 'pad'; padType = isPS(g.id) ? 'ps' : 'xbox'; }
  }
  I.p = {};
  for (const a in ACT) I.p[a] = held[a] && !prevHeld[a];
  I.h = held; prevHeld = held;
  // this device always controls player 1; online guests' players come from the network (net.js)
  PI[0].h = held; PI[0].p = I.p;
  PI[0].mouseAim = mouseFight() && performance.now() - Math.max(mouse.t || 0, mouseBtn.t) < 2500 ? { x: mouse.x, y: mouse.y } : null;
  if (p2) { const pp = {}; for (const a in ACT) pp[a] = !!held2[a] && !prevHeld2[a]; PI[1].h = held2; PI[1].p = pp; PI[1].mouseAim = null; prevHeld2 = held2; }
  if (I.p.mute) { save.muted = !save.muted; persist(); Snd.applyMute(); }
  if (I.p.full && typeof toggleFullscreen === 'function') toggleFullscreen();
}

// ---------- touch screen: a joystick on the left, buttons on the right ----------
const touchEl = document.getElementById('touch');
if (IS_TOUCH) { touchEl.classList.add('on'); document.body.classList.add('touchdev'); }
touchEl.querySelectorAll('.tb').forEach(el => {
  const a = el.dataset.a;
  const on = e => { e.preventDefault(); touch[a] = true; el.classList.add('down'); lastDevice = 'touch'; Snd.unlock(); goFull(); };
  const off = e => { e.preventDefault(); touch[a] = false; el.classList.remove('down'); };
  el.addEventListener('touchstart', on, { passive: false });
  el.addEventListener('touchend', off, { passive: false });
  el.addEventListener('touchcancel', off, { passive: false });
});
const stick = document.getElementById('stick'), knob = document.getElementById('knob');
let stickId = null;
function stickMove(t) {
  const r = stick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
  let dx = (t.clientX - cx) / R, dy = (t.clientY - cy) / R; const L = Math.hypot(dx, dy);
  if (L > 1) { dx /= L; dy /= L; }
  knob.style.transform = `translate(${dx * R * 0.55}px, ${dy * R * 0.55}px)`;
  touch.left = dx < -0.35; touch.right = dx > 0.35; touch.up = dy < -0.45; touch.down = dy > 0.5;
}
function stickEnd() { stickId = null; knob.style.transform = ''; touch.left = touch.right = touch.up = touch.down = false; }
stick.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; stickId = t.identifier; stickMove(t); lastDevice = 'touch'; Snd.unlock(); goFull(); }, { passive: false });
stick.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === stickId) stickMove(t); }, { passive: false });
stick.addEventListener('touchend', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === stickId) stickEnd(); }, { passive: false });
stick.addEventListener('touchcancel', stickEnd);
// phones: go full screen and lock to landscape on the first touch (where the browser allows it)
let triedFull = false;
function goFull() {
  if (triedFull || !IS_TOUCH) return; triedFull = true;
  try { const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen; if (rq) { const pr = rq.call(el); if (pr && pr.then) pr.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } } catch (e) {}
}
// show the on-screen controls only where you actually play
function updateTouchUI() {
  if (!IS_TOUCH) return;
  const playing = ['fight', 'netguest'].includes(S.mode) || (S.mode === 'world' && !S.menu && !S.picker);
  touchEl.classList.toggle('on', playing);
}
// mouse / tap on canvas UI
let uiHits = [], mouse = { x: -1, y: -1 };
function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
cv.addEventListener('mousemove', e => { mouse = canvasPos(e); mouse.t = performance.now(); });
// mouse buttons for fighting (left = attack, right = EX / super); only a real mouse, never a finger
const mouseBtn = { left: false, right: false, t: 0 };
cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; if (e.button === 0) mouseBtn.left = true; if (e.button === 2) mouseBtn.right = true; mouseBtn.t = performance.now(); lastDevice = 'kb'; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; if (e.button === 0) mouseBtn.left = false; if (e.button === 2) mouseBtn.right = false; });
addEventListener('blur', () => { mouseBtn.left = mouseBtn.right = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('click', e => {
  Snd.unlock(); cv.focus(); goFull();
  const p = canvasPos(e);
  for (let i = uiHits.length - 1; i >= 0; i--) {
    const u = uiHits[i];
    if (p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h) { u.fn(); break; }
  }
});
function hit(x, y, w, h, fn, hover) {
  uiHits.push({ x, y, w, h, fn });
  return hover && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
}

// ---------- audio ----------
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const Snd = {
  ac: null,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const ac = this.ac;
    this.master = ac.createGain();
    const comp = ac.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(ac.destination);
    this.music = ac.createGain(); this.music.gain.value = 0.38; this.music.connect(this.master);
    this.sfx = ac.createGain(); this.sfx.gain.value = 0.7; this.sfx.connect(this.master);
    const len = ac.sampleRate;
    this.noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.applyMute();
    if (Music.pending) { const n = Music.pending; Music.pending = null; Music.play(n); }
  },
  applyMute() { if (this.master) this.master.gain.value = save.muted ? 0 : 0.8; },
  tone(o) {
    const ac = this.ac; if (!ac) return;
    const t = o.t ?? ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    const g = ac.createGain(), v = o.v ?? 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    let node = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = 5.5; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.frequency);
      l.start(t); l.stop(t + o.d + 0.05);
    }
    node.connect(g); g.connect(o.dest || this.sfx);
    osc.start(t); osc.stop(t + o.d + 0.05);
  },
  noise(o) {
    const ac = this.ac; if (!ac) return;
    const t = o.t ?? ac.currentTime;
    const s = ac.createBufferSource(); s.buffer = this.noiseBuf; s.playbackRate.value = o.rate || 1;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    f.Q.value = o.q || 1;
    const g = ac.createGain(), v = o.v ?? 0.2;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.dest || this.sfx);
    s.start(t, Math.random() * 0.5); s.stop(t + o.d + 0.05);
  }
};
let lastShootSnd = 0;
const sfx = {
  shoot() { if (!Snd.ac) return; const n = Snd.ac.currentTime; if (n - lastShootSnd < 0.07) return; lastShootSnd = n; Snd.tone({ type: 'square', f: 900, f2: 380, d: 0.05, v: 0.025, lp: 2500 }); },
  hit() { Snd.noise({ ft: 'highpass', f: 2500, d: 0.035, v: 0.05 }); },
  jump() { Snd.tone({ type: 'sine', f: 320, f2: 760, d: 0.13, v: 0.08 }); },
  land() { Snd.noise({ ft: 'lowpass', f: 400, d: 0.06, v: 0.08 }); },
  dash() { Snd.noise({ ft: 'bandpass', f: 500, f2: 3200, d: 0.18, v: 0.22, q: 2 }); },
  parry() { Snd.tone({ type: 'triangle', f: 1318, d: 0.45, v: 0.25 }); Snd.tone({ type: 'triangle', f: 1975, d: 0.5, v: 0.18, t: Snd.ac && Snd.ac.currentTime + 0.06 }); Snd.noise({ ft: 'highpass', f: 5000, d: 0.12, v: 0.12 }); },
  hurt() { Snd.tone({ type: 'sawtooth', f: 700, f2: 110, d: 0.4, v: 0.18, lp: 1600 }); Snd.noise({ ft: 'lowpass', f: 900, d: 0.25, v: 0.25 }); },
  ex() { Snd.noise({ ft: 'lowpass', f: 1200, f2: 120, d: 0.4, v: 0.4 }); Snd.tone({ type: 'sine', f: 180, f2: 50, d: 0.35, v: 0.4 }); },
  sup() { Snd.tone({ type: 'sawtooth', f: 110, f2: 440, d: 0.8, v: 0.2, lp: 1200 }); Snd.noise({ ft: 'bandpass', f: 300, f2: 2400, d: 1.2, v: 0.3 }); },
  card() { if (!Snd.ac) return; const t = Snd.ac.currentTime; Snd.tone({ type: 'square', f: 988, d: 0.08, v: 0.06, t }); Snd.tone({ type: 'square', f: 1318, d: 0.12, v: 0.06, t: t + 0.07 }); },
  boom() { Snd.noise({ ft: 'lowpass', f: 700, f2: 60, d: 0.7, v: 0.5 }); Snd.tone({ type: 'sine', f: 120, f2: 35, d: 0.6, v: 0.45 }); },
  thud() { Snd.tone({ type: 'sine', f: 140, f2: 40, d: 0.2, v: 0.35 }); Snd.noise({ ft: 'lowpass', f: 500, d: 0.15, v: 0.2 }); },
  toot() { Snd.tone({ type: 'square', f: rnd(500, 800), d: 0.12, v: 0.05, lp: 1800, vib: 8 }); },
  cuckoo() { if (!Snd.ac) return; const t = Snd.ac.currentTime; Snd.tone({ type: 'sine', f: 784, d: 0.14, v: 0.12, t }); Snd.tone({ type: 'sine', f: 622, d: 0.2, v: 0.12, t: t + 0.16 }); },
  steam() { Snd.noise({ ft: 'highpass', f: 1800, d: 0.7, v: 0.12 }); },
  whistle() { Snd.tone({ type: 'sine', f: 1500, f2: 2100, d: 0.6, v: 0.1, vib: 30 }); },
  tick() { Snd.noise({ ft: 'bandpass', f: 3500, d: 0.02, v: 0.12, q: 8 }); },
  ring() { Snd.tone({ type: 'square', f: 1600, d: 0.5, v: 0.05, vib: 200 }); },
  shatter() { Snd.noise({ ft: 'highpass', f: 3000, d: 0.2, v: 0.15 }); Snd.tone({ type: 'triangle', f: 2400, f2: 1800, d: 0.15, v: 0.05 }); },
  sel() { Snd.tone({ type: 'square', f: 660, d: 0.05, v: 0.06, lp: 2000 }); },
  ok() { if (!Snd.ac) return; const t = Snd.ac.currentTime; Snd.tone({ type: 'square', f: 523, d: 0.08, v: 0.07, t, lp: 2200 }); Snd.tone({ type: 'square', f: 784, d: 0.14, v: 0.07, t: t + 0.07, lp: 2200 }); },
  announce() { if (!Snd.ac) return; const t = Snd.ac.currentTime; [0, 4, 7, 12].forEach((s, i) => Snd.tone({ type: 'sawtooth', f: mtof(58 + s), d: 0.7, v: 0.07, lp: 1600, t: t + i * 0.02, vib: 3 })); },
  ko() { if (!Snd.ac) return; const t = Snd.ac.currentTime; for (let i = 0; i < 3; i++) { Snd.tone({ type: 'triangle', f: 1046, d: 0.9, v: 0.25, t: t + i * 0.22 }); Snd.tone({ type: 'sine', f: 523, d: 1.0, v: 0.2, t: t + i * 0.22 }); } sfx.boom(); },
  stamp() { Snd.noise({ ft: 'lowpass', f: 900, d: 0.18, v: 0.4 }); Snd.tone({ type: 'sine', f: 90, f2: 40, d: 0.2, v: 0.4 }); }
};

// ---------- music: procedural ragtime / swing sequencer ----------
const QUAL = { maj6: [0, 4, 7, 9], dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], min6: [0, 3, 7, 9], maj7: [0, 4, 7, 11], dim7: [0, 3, 6, 9] };
const SONGS = {
  title: { bpm: 128, root: 58, style: 'stride', lead: 'square', seed: 11, dens: 0.55,
    prog: [[0, 'maj6'], [9, 'dom7'], [2, 'min7'], [7, 'dom7'], [0, 'maj6'], [5, 'dom7'], [2, 'min7'], [7, 'dom7']] },
  map: { bpm: 112, root: 60, style: 'stride', lead: 'triangle', seed: 5, dens: 0.45,
    prog: [[0, 'maj6'], [4, 'dom7'], [9, 'min7'], [2, 'dom7'], [5, 'maj6'], [5, 'min6'], [0, 'maj6'], [7, 'dom7']] },
  gramophone: { bpm: 176, root: 55, style: 'stride', lead: 'square', seed: 23, dens: 0.75, drums: true,
    prog: [[0, 'maj6'], [0, 'maj6'], [4, 'dom7'], [4, 'dom7'], [9, 'dom7'], [2, 'dom7'], [7, 'dom7'], [0, 'maj6']] },
  clock: { bpm: 164, root: 57, style: 'march', lead: 'square', seed: 41, dens: 0.7, drums: true,
    prog: [[0, 'min6'], [5, 'min7'], [10, 'dom7'], [3, 'maj7'], [8, 'maj7'], [2, 'dim7'], [7, 'dom7'], [7, 'dom7']] },
  kettle: { bpm: 188, root: 53, style: 'march', lead: 'sawtooth', seed: 77, dens: 0.8, drums: true,
    prog: [[0, 'maj6'], [5, 'maj6'], [0, 'maj6'], [7, 'dom7'], [0, 'maj6'], [5, 'maj6'], [7, 'dom7'], [0, 'maj6']] },
  results: { bpm: 140, root: 60, style: 'stride', lead: 'square', seed: 9, dens: 0.6,
    prog: [[0, 'maj6'], [5, 'maj6'], [7, 'dom7'], [0, 'maj6']] }
};
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genMel(s, v) {
  const R = mulberry(s.seed * 97 + v), out = [];
  let prev = s.root + 19;
  for (let bar = 0; bar < s.prog.length; bar++) {
    const [off, q] = s.prog[bar];
    const tones = [];
    for (let o = 0; o < 3; o++) for (const iv of QUAL[q]) tones.push(s.root + off + iv + 12 + o * 12);
    const pool = tones.filter(m => m >= s.root + 10 && m <= s.root + 31);
    for (let st = 0; st < 8; st++) {
      const onBeat = st % 2 === 0;
      if (R() > (onBeat ? s.dens + 0.15 : s.dens - 0.1)) { out.push(null); continue; }
      let m;
      if (onBeat) {
        const near = pool.slice().sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev));
        m = near[Math.floor(R() * Math.min(4, near.length))];
      } else {
        m = prev + (R() < 0.5 ? -1 : 1) * (R() < 0.6 ? 1 : 2);
      }
      if (bar === s.prog.length - 1 && st >= 6) m = s.root + 12 + (st === 6 ? 7 : 12);
      prev = m;
      out.push({ m, d: R() < 0.25 ? 2 : 1 });
    }
  }
  return out;
}
const Music = {
  cur: null, curName: null, step: 0, nextT: 0, timer: null, pending: null,
  play(name) {
    if (!Snd.ac) { this.pending = name; return; }
    if (this.curName === name) return;
    const s = SONGS[name]; this.cur = s; this.curName = name;
    if (!s.mel) s.mel = [genMel(s, 1), genMel(s, 2)];
    this.step = 0; this.nextT = Snd.ac.currentTime + 0.1;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  },
  stop() { this.cur = null; this.curName = null; this.pending = null; },
  tick() {
    const ac = Snd.ac; if (!ac || !this.cur) return;
    const s = this.cur, beat = 60 / s.bpm;
    if (this.nextT < ac.currentTime - 0.2) this.nextT = ac.currentTime + 0.05;
    while (this.nextT < ac.currentTime + 0.15) {
      const st = this.step;
      this.sched(s, st, this.nextT, beat);
      this.nextT += st % 2 === 0 ? beat * 0.6 : beat * 0.4; // swing
      this.step++;
    }
  },
  sched(s, st, t, beat) {
    const M = Snd.music, total = s.prog.length * 8;
    const loop = Math.floor(st / total), k = st % total, bar = Math.floor(k / 8), sub = k % 8;
    const [off, q] = s.prog[bar], iv = QUAL[q], root = s.root + off;
    const bass = m => { Snd.tone({ type: 'triangle', f: mtof(m), d: beat * 0.5, v: 0.34, dest: M, t }); Snd.tone({ type: 'square', f: mtof(m), d: beat * 0.3, v: 0.03, lp: 600, dest: M, t }); };
    const chord = () => { for (let i = 1; i < 4; i++) Snd.tone({ type: 'square', f: mtof(root + iv[i] + (iv[i] < 5 ? 12 : 0)), d: 0.16, v: 0.035, lp: 1500, dest: M, t }); Snd.tone({ type: 'triangle', f: mtof(root + 12), d: 0.18, v: 0.05, dest: M, t }); };
    if (s.style === 'march') {
      if (sub % 2 === 0) bass(root - 12 + (sub === 2 || sub === 6 ? 7 : 0)); else chord();
    } else {
      if (sub === 0) bass(root - 12);
      if (sub === 4) bass(root - 12 + (bar % 2 ? iv[2] : iv[1] + 12 - 12));
      if (sub === 2 || sub === 6) chord();
    }
    if (s.drums) {
      if (sub === 0 || sub === 4) Snd.tone({ type: 'sine', f: 130, f2: 45, d: 0.12, v: 0.45, dest: M, t });
      if (sub === 2 || sub === 6) Snd.noise({ ft: 'bandpass', f: 1800, d: 0.1, v: 0.14, dest: M, t });
      if (sub % 2 === 1) Snd.noise({ ft: 'highpass', f: 7000, d: 0.03, v: 0.06, dest: M, t });
    }
    const mel = s.mel[[0, 0, 1, 0][loop % 4]], n = mel[k];
    if (n) Snd.tone({ type: s.lead, f: mtof(n.m), d: beat * 0.5 * n.d + 0.05, v: s.lead === 'sawtooth' ? 0.06 : 0.08, lp: 2300, vib: 4, dest: M, t });
    if (Math.random() < 0.18) Snd.noise({ ft: 'highpass', f: 3500, d: 0.012, v: 0.05, dest: M, t: t + Math.random() * 0.1 }); // record crackle
  }
};

// ---------- particles ----------
let P = [];
function part(o) { o.t = 0; o.life = o.life || 0.5; P.push(o); return o; }
function burst(x, y, n, color, sp = 300, type = 'star', size = 10) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(sp * 0.3, sp); part({ type, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, size: rnd(size * 0.6, size * 1.3), life: rnd(0.3, 0.7), rot: rnd(0, TAU) }); }
}
function puff(x, y, n = 6, color = '#e9dcc0', size = 18) {
  for (let i = 0; i < n; i++) part({ type: 'puff', x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-80, 80), vy: rnd(-90, 10), color, size: rnd(size * 0.6, size * 1.2), life: rnd(0.35, 0.7) });
}
function updParts(dt) {
  for (const p of P) {
    p.t += dt;
    if (p.g) p.vy += p.g * dt;
    p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
    if (p.type === 'puff') { p.vx *= 0.92; p.vy *= 0.92; }
    if (p.rot !== undefined) p.rot += dt * 6;
  }
  P = P.filter(p => p.t < p.life);
}
function drawParts() {
  for (const p of P) {
    const k = p.t / p.life;
    ctx.save(); ctx.globalAlpha = 1 - k;
    if (p.type === 'puff') {
      ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + k), 0, TAU); ctx.fill(); ctx.stroke();
    } else if (p.type === 'star') {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); star4(0, 0, p.size * (1 - k * 0.5), p.color);
    } else if (p.type === 'ring') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 8 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.3 + k), 0, TAU); ctx.stroke();
    } else if (p.type === 'ember') {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - k), 0, TAU); ctx.fill();
    } else if (p.type === 'shard') {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-p.size, -p.size * 0.5); ctx.lineTo(p.size, 0); ctx.lineTo(-p.size * 0.4, p.size * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (p.type === 'line') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke();
    } else if (p.type === 'text') {
      ctx.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      outlinedText(p.text, p.x, p.y - k * 30, p.size, p.color, 'center');
    }
    ctx.restore();
  }
}
function star4(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
}
function outlinedText(str, x, y, size, fill, align = 'center', font = FONT_D, lw, maxW) {
  ctx.font = `${size}px ${font}`;
  if (maxW) { const w = ctx.measureText(str).width; if (w > maxW) { size = size * maxW / w; ctx.font = `${size}px ${font}`; } } ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = lw || Math.max(4, size / 7); ctx.strokeStyle = INK;
  ctx.strokeText(str, x, y); ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

// ---------- 1930s film FX ----------
const FX = (() => {
  const grains = [];
  for (let n = 0; n < 4; n++) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), id = g.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = Math.random() < 0.35 ? rnd(10, 60) : 0;
    }
    g.putImageData(id, 0, 0); grains.push(c);
  }
  const vig = document.createElement('canvas'); vig.width = W; vig.height = H;
  const vg = vig.getContext('2d');
  const gr = vg.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  gr.addColorStop(0, 'rgba(30,15,0,0)'); gr.addColorStop(0.7, 'rgba(30,15,0,0.25)'); gr.addColorStop(1, 'rgba(15,8,0,0.75)');
  vg.fillStyle = gr; vg.fillRect(0, 0, W, H);
  let scratches = [], dust = [], frame = 0;
  return {
    draw(dt) {
      frame++;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(255,226,170,1)'; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(vig, 0, 0);
      const gc = grains[frame % 4], ox = rint(0, 255), oy = rint(0, 255);
      ctx.globalAlpha = 0.55; ctx.fillStyle = ctx.createPattern(gc, 'repeat');
      ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.translate(ox, oy);
      ctx.globalAlpha = 1;
      if (Math.random() < 0.06) scratches.push({ x: rnd(0, W), life: rnd(0.1, 0.5), t: 0, w: rnd(1, 2.5), dark: Math.random() < 0.6 });
      for (const s of scratches) { s.t += dt; s.x += rnd(-2, 2); ctx.strokeStyle = s.dark ? 'rgba(30,18,6,.45)' : 'rgba(255,245,220,.35)'; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(s.x, 0); ctx.lineTo(s.x + rnd(-6, 6), H); ctx.stroke(); }
      scratches = scratches.filter(s => s.t < s.life);
      if (Math.random() < 0.15) dust.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 4), t: 0, life: rnd(0.04, 0.12), hair: Math.random() < 0.2, a: rnd(0, TAU) });
      for (const d of dust) {
        d.t += dt; ctx.fillStyle = ctx.strokeStyle = 'rgba(25,14,4,.6)';
        if (d.hair) { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.quadraticCurveTo(d.x + 20 * Math.cos(d.a), d.y + 20 * Math.sin(d.a), d.x + 30, d.y + 12); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill(); }
      }
      dust = dust.filter(d => d.t < d.life);
      ctx.fillStyle = `rgba(0,0,0,${rnd(0, 0.045)})`; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  };
})();

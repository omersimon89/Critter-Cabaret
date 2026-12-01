// ===== Critter Cabaret — settings: music & effects volume, screen shake, story scenes, keyboard remapping =====
'use strict';
const SETTINGS_KEY = 'critter-cabaret-settings';
const SET = { music: 8, sfx: 8, shake: 2, story: true, keys: {}, pad: {}, touch: 1 };
try { Object.assign(SET, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (e) {}
const DEFAULT_ACT = JSON.parse(JSON.stringify(ACT));
const REMAP = ['left', 'right', 'up', 'down', 'jump', 'shoot', 'dash', 'ex', 'lock', 'swap', 'pause'];
const REMAP_NAMES = { left: 'Move left', right: 'Move right', up: 'Aim up / menu up', down: 'Duck / menu down', jump: 'Jump · Parry', shoot: 'Attack', dash: 'Dash', ex: 'EX · Super', lock: 'Lock aim', swap: 'Swap attack', pause: 'Pause' };
const SHAKE_NAMES = ['OFF', 'LOW', 'FULL'];
const TOUCH_NAMES = ['SMALL', 'MEDIUM', 'LARGE'];
// controller buttons (the browser's standard layout): which buttons do each job. SET.pad holds the player's own choices
const PAD_REMAP = ['jump', 'shoot', 'dash', 'ex', 'lock', 'swap', 'pause'];
const PAD_DEFAULT = { jump: [0], shoot: [2, 7], dash: [1, 6], ex: [3], lock: [5], swap: [4], pause: [9, 8, 17] };
const PS_NAMES = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS', 'L3', 'R3', '↑', '↓', '←', '→', 'PS', 'TOUCHPAD'];
const XB_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'LS', 'RS', '↑', '↓', '←', '→', 'XBOX', '?'];
let PADMAP = PAD_DEFAULT;
const padName = i => (padType === 'xbox' ? XB_NAMES : PS_NAMES)[i] || ('#' + i);
const shakeMult = () => [0, 0.35, 1][SET.shake];
function keyName(code) {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Shift', ShiftRight: 'R-Shift', ControlLeft: 'Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'Alt', Space: 'Space', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', Backspace: 'Backspace', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'" }[code] || code;
}
function applySettings() {
  // keyboard: the chosen key comes first, the default keys stay as backups unless another action took them
  const taken = Object.entries(SET.keys);
  for (const a of REMAP) {
    const mine = SET.keys[a];
    const backups = DEFAULT_ACT[a].filter(c => c !== mine && !taken.some(([b, k]) => b !== a && k === c));
    ACT[a] = mine ? [mine, ...backups] : backups;
  }
  codeSet.clear(); Object.values(ACT).flat().forEach(c => codeSet.add(c));
  for (const a of ['jump', 'shoot', 'dash', 'ex', 'lock', 'swap', 'pause']) BTN.kb[a] = keyName(ACT[a][0]);
  BTN.kb.back = BTN.kb.pause;
  // controller: the chosen button first, the default buttons stay as backups unless another job took them
  const padTaken = Object.entries(SET.pad || {}), pm = {};
  for (const a of PAD_REMAP) {
    const mine = SET.pad && SET.pad[a];
    const backups = PAD_DEFAULT[a].filter(i => i !== mine && !padTaken.some(([b, k]) => b !== a && k === i));
    pm[a] = mine !== undefined ? [mine, ...backups] : backups;
  }
  PADMAP = pm;
  for (const a of PAD_REMAP) { const i = pm[a][0]; BTN.ps[a] = i !== undefined ? PS_NAMES[i] : '—'; BTN.xbox[a] = i !== undefined ? XB_NAMES[i] : '—'; }
  BTN.ps.back = BTN.ps.dash; BTN.xbox.back = BTN.xbox.dash;
  // the size of the phone buttons
  const tl = document.getElementById('touch'); if (tl) tl.style.setProperty('--tb', [0.78, 1, 1.25][SET.touch ?? 1]);
  if (Snd.music) Snd.music.gain.value = 0.38 * SET.music / 10;
  if (Snd.sfx) Snd.sfx.gain.value = 0.7 * SET.sfx / 10;
}
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SET)); } catch (e) {} applySettings(); }
// volumes also apply when the sound system starts after the first key press
const _applyMute = Snd.applyMute.bind(Snd);
Snd.applyMute = function () { _applyMute(); if (this.music) this.music.gain.value = 0.38 * SET.music / 10; if (this.sfx) this.sfx.gain.value = 0.7 * SET.sfx / 10; };
applySettings();

// ---------- installing the game as an app (phone home screen, or a window on the computer) ----------
let installPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
addEventListener('appinstalled', () => { installPrompt = null; toast('Installed! Open Critter Cabaret from your home screen'); });
const appInstalled = () => !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement));
function installApp() {
  sfx.ok();
  if (appInstalled()) { toast('The app is already installed'); return; }
  if (installPrompt) { const pr = installPrompt; installPrompt = null; pr.prompt(); return; }
  toast(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'On iPhone: tap Share, then Add to Home Screen' : 'Open the browser menu and pick Install app');
}

// ---------- the settings screen ----------
// the left column: general settings. The right column: the keyboard keys or the controller buttons (switch with "Change buttons for")
function settingRows() {
  const left = [
    { id: 'music', label: 'Music volume', value: SET.music },
    { id: 'sfx', label: 'Effects volume', value: SET.sfx },
    { id: 'shake', label: 'Screen shake', value: SHAKE_NAMES[SET.shake] },
    { id: 'story', label: 'Story scenes', value: SET.story ? 'ON' : 'OFF' },
    { id: 'mute', label: 'All sound', value: save.muted ? 'MUTED' : 'ON' },
    { id: 'lang', label: '⁣Language / שפה', value: SET.lang === 'he' ? 'עברית' : '⁣English' },
    { id: 'touch', label: 'Phone buttons', value: TOUCH_NAMES[SET.touch ?? 1] },
    { id: 'code', label: 'Secret code', value: save.allIslands ? 'ALL UNLOCKED' : '' },
    { id: 'install', label: 'Install app', value: appInstalled() ? 'INSTALLED' : '' },
    { id: 'page', label: 'Change buttons for', value: S.setPage === 'pad' ? 'CONTROLLER' : 'KEYBOARD' }
  ];
  const right = S.setPage === 'pad'
    ? [...PAD_REMAP.map(a => ({ id: 'pad:' + a, label: REMAP_NAMES[a], value: S.waitPad === a ? 'press a button...' : (PADMAP[a].length ? PADMAP[a].map(padName).join(' / ') : '—') })), { id: 'resetpad', label: 'Reset controller', value: '' }]
    : [...REMAP.map(a => ({ id: 'key:' + a, label: REMAP_NAMES[a], value: S.waitKey === a ? 'press a key...' : keyName(ACT[a][0]) })), { id: 'reset', label: 'Reset all keys', value: '' }];
  for (const r of right) r.right = true;
  return [...left, ...right, { id: 'back', label: 'Back', value: '', right: true }];
}
function goSettings(from) { S.settingsFrom = from || S.mode; S.mode = 'settings'; S.fade = 1; S.setSel = 0; S.waitKey = null; sfx.ok(); }
function leaveSettings() { S.mode = S.settingsFrom === 'pause' ? 'pause' : S.settingsFrom === 'world' ? 'world' : 'menu'; S.fade = 1; sfx.sel(); }
function changeSetting(id, dir) {
  if (id === 'music') SET.music = clamp(SET.music + dir, 0, 10);
  else if (id === 'sfx') { SET.sfx = clamp(SET.sfx + dir, 0, 10); saveSettings(); sfx.card(); return; }
  else if (id === 'shake') SET.shake = (SET.shake + (dir || 1) + 3) % 3;
  else if (id === 'story') SET.story = !SET.story;
  else if (id === 'lang') { setLang(SET.lang === 'he' ? 'en' : 'he'); sfx.ok(); return; }
  else if (id === 'code') { setTimeout(askSecretCode, 60); return; }
  else if (id === 'install') { installApp(); return; }
  else if (id === 'touch') SET.touch = ((SET.touch ?? 1) + (dir || 1) + 3) % 3;
  else if (id === 'page') { S.setPage = S.setPage === 'pad' ? 'kb' : 'pad'; sfx.sel(); return; }
  else if (id === 'mute') { save.muted = !save.muted; persist(); Snd.applyMute(); }
  saveSettings(); sfx.sel();
}
function activateSetting(r) {
  if (r.id.startsWith('key:')) { S.waitKey = r.id.slice(4); S.keyCool = 0.15; sfx.ok(); return; }
  if (r.id === 'reset') { SET.keys = {}; saveSettings(); toast('Keys reset to the defaults'); sfx.ok(); return; }
  if (r.id.startsWith('pad:')) { S.waitPad = r.id.slice(4); S.padSnap = new Set(pressedPadButtons()); S.waitPadT = 6; sfx.ok(); return; }
  if (r.id === 'resetpad') { SET.pad = {}; saveSettings(); toast('Controller buttons reset to the defaults'); sfx.ok(); return; }
  if (r.id === 'back') { leaveSettings(); return; }
  changeSetting(r.id, 1);
}
function pressedPadButtons() {
  const out = [];
  for (const g of (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean)) g.buttons.forEach((b, i) => { if (b && b.pressed && (i < 12 || i > 15)) out.push(i); });
  return out;
}
// waiting for a controller button: the first new button pressed takes the job (the D-pad stays for moving)
function updatePadWait(dt) {
  S.waitPadT -= dt;
  if (kd['Escape'] || S.waitPadT <= 0) { S.waitPad = null; S.keyCool = 0.25; sfx.sel(); return; }
  const now = pressedPadButtons();
  for (const i of [...S.padSnap]) if (!now.includes(i)) S.padSnap.delete(i);
  const fresh = now.find(i => !S.padSnap.has(i));
  if (fresh === undefined) return;
  const a = S.waitPad; S.waitPad = null; S.keyCool = 0.35;
  for (const b of PAD_REMAP) if (SET.pad[b] === fresh) delete SET.pad[b]; // a button can only do one job
  SET.pad[a] = fresh; saveSettings(); sfx.card();
  toast(REMAP_NAMES[a] + ' = ' + padName(fresh));
}
function updateSettings(dt) {
  if (S.waitKey) return; // waiting for the next key press (see the listener below)
  if (S.waitPad) { updatePadWait(dt); return; }
  if (S.keyCool > 0) { S.keyCool -= dt; return; }
  const rows = settingRows(), n = rows.length;
  if (I.p.up) { S.setSel = (S.setSel + n - 1) % n; sfx.sel(); }
  if (I.p.down) { S.setSel = (S.setSel + 1) % n; sfx.sel(); }
  const r = rows[S.setSel];
  if ((I.p.left || I.p.right) && !r.right && r.id !== 'code' && r.id !== 'install') changeSetting(r.id, I.p.right ? 1 : -1);
  if (I.p.ok || I.p.jump) activateSetting(r);
  if (I.p.pause) leaveSettings();
}
addEventListener('keydown', e => {
  if (S.mode !== 'settings' || !S.waitKey) return;
  e.preventDefault();
  const a = S.waitKey; S.waitKey = null; S.keyCool = 0.25;
  if (e.code === 'Escape') { sfx.sel(); return; }
  for (const b of REMAP) if (SET.keys[b] === e.code) delete SET.keys[b]; // a key can only do one job
  SET.keys[a] = e.code; saveSettings(); sfx.card();
  toast(REMAP_NAMES[a] + ' = ' + keyName(e.code));
}, true);
function drawSettings(t) {
  sunburst(t, '#3b1a14', '#4c2219');
  rrect(W / 2 - 430, 20, 860, 680, 14, PAPER, 6);
  hit(W / 2 - 430, 20, 860, 680, () => {});
  outlinedText('SETTINGS', W / 2, 60, 44, '#c8323a', 'center', FONT_D, 0.01);
  const rows = settingRows(); let li = 0, ri = 0;
  rows.forEach((r, i) => {
    const right = !!r.right, row = right ? ri++ : li++;
    const x = right ? W / 2 + 10 : W / 2 - 400, w = 390, h = right ? 34 : 44, yy = right ? 108 + row * 40 : 96 + row * 52;
    const sel = S.setSel === i, hov = hit(x, yy, w, h, () => { S.setSel = i; activateSetting(r); }, true);
    rrect(x, yy, w, h, 8, sel ? '#ffe066' : hov ? '#f6d9a0' : r.id === 'page' ? '#f6d9a0' : '#efdcb4', sel ? 4 : 2.5);
    ctx.font = `${right ? 16 : 18}px ${FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(r.label, x + 14, yy + h / 2 + 1, 200);
    if (r.id === 'music' || r.id === 'sfx') {
      for (let k = 0; k < 10; k++) rrect(x + 196 + k * 18, yy + 12, 14, 20, 3, k < r.value ? '#7fbf5a' : 'rgba(27,18,9,.15)', 2);
      hit(x + 160, yy, 30, h, () => { S.setSel = i; changeSetting(r.id, -1); }, false);
    } else if (r.value !== '') {
      const waiting = r.value === 'press a key...' || r.value === 'press a button...';
      ctx.font = `${right ? 16 : 18}px ${FONT_B}`; ctx.textAlign = 'right'; ctx.fillStyle = waiting ? '#c8323a' : INK; ctx.fillText(r.value, x + w - 14, yy + h / 2 + 1, 170);
    }
  });
  outlinedText(S.setPage === 'pad' ? 'CONTROLLER' : 'KEYBOARD', W / 2 + 205, 90, 18, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('Up/Down choose · Left/Right change · ' + btn('ok') + ' select · ' + btn('back') + ' back', W / 2, 640);
  ctx.fillText(S.setPage === 'pad' ? 'To change a button: pick the job, then press the new button on the controller (Esc cancels).' : 'To change a key: pick the action, then press the new key (Esc cancels).', W / 2, 666, 820);
}

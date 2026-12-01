// ===== Critter Cabaret — settings: music & effects volume, screen shake, story scenes, keyboard remapping =====
'use strict';
const SETTINGS_KEY = 'critter-cabaret-settings';
const SET = { music: 8, sfx: 8, shake: 2, story: true, keys: {} };
try { Object.assign(SET, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (e) {}
const DEFAULT_ACT = JSON.parse(JSON.stringify(ACT));
const REMAP = ['left', 'right', 'up', 'down', 'jump', 'shoot', 'dash', 'ex', 'lock', 'swap', 'pause'];
const REMAP_NAMES = { left: 'Move left', right: 'Move right', up: 'Aim up / menu up', down: 'Duck / menu down', jump: 'Jump · Parry', shoot: 'Attack', dash: 'Dash', ex: 'EX · Super', lock: 'Lock aim', swap: 'Swap attack', pause: 'Pause' };
const SHAKE_NAMES = ['OFF', 'LOW', 'FULL'];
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
function settingRows() {
  return [
    { id: 'music', label: 'Music volume', value: SET.music },
    { id: 'sfx', label: 'Effects volume', value: SET.sfx },
    { id: 'shake', label: 'Screen shake', value: SHAKE_NAMES[SET.shake] },
    { id: 'story', label: 'Story scenes', value: SET.story ? 'ON' : 'OFF' },
    { id: 'mute', label: 'All sound', value: save.muted ? 'MUTED' : 'ON' },
    { id: 'lang', label: '⁣Language / שפה', value: SET.lang === 'he' ? 'עברית' : '⁣English' },
    { id: 'code', label: 'Secret code', value: save.allIslands ? 'ALL UNLOCKED' : '' },
    { id: 'install', label: 'Install app', value: appInstalled() ? 'INSTALLED' : '' },
    ...REMAP.map(a => ({ id: 'key:' + a, label: REMAP_NAMES[a], value: S.waitKey === a ? 'press a key...' : keyName(ACT[a][0]) })),
    { id: 'reset', label: 'Reset all keys', value: '' },
    { id: 'back', label: 'Back', value: '' }
  ];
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
  else if (id === 'mute') { save.muted = !save.muted; persist(); Snd.applyMute(); }
  saveSettings(); sfx.sel();
}
function activateSetting(r) {
  if (r.id.startsWith('key:')) { S.waitKey = r.id.slice(4); S.keyCool = 0.15; sfx.ok(); return; }
  if (r.id === 'reset') { SET.keys = {}; saveSettings(); toast('Keys reset to the defaults'); sfx.ok(); return; }
  if (r.id === 'back') { leaveSettings(); return; }
  changeSetting(r.id, 1);
}
function updateSettings(dt) {
  if (S.waitKey) return; // waiting for the next key press (see the listener below)
  if (S.keyCool > 0) { S.keyCool -= dt; return; }
  const rows = settingRows(), n = rows.length;
  if (I.p.up) { S.setSel = (S.setSel + n - 1) % n; sfx.sel(); }
  if (I.p.down) { S.setSel = (S.setSel + 1) % n; sfx.sel(); }
  const r = rows[S.setSel];
  if ((I.p.left || I.p.right) && !r.id.startsWith('key:') && r.id !== 'code' && r.id !== 'install') changeSetting(r.id, I.p.right ? 1 : -1);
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
  const rows = settingRows();
  rows.forEach((r, i) => {
    const col = i < 8 ? 0 : 1, row = i < 8 ? i : i - 8;
    const x = col === 0 ? W / 2 - 400 : W / 2 + 10, y = (col === 0 ? 100 : 100) + row * (col === 0 ? 62 : 40), w = 390, h = col === 0 ? 52 : 34;
    const yy = col === 0 ? y : 100 + row * 40;
    const sel = S.setSel === i, hov = hit(x, yy, w, h, () => { S.setSel = i; activateSetting(r); }, true);
    rrect(x, yy, w, h, 8, sel ? '#ffe066' : hov ? '#f6d9a0' : '#efdcb4', sel ? 4 : 2.5);
    ctx.font = `${col === 0 ? 20 : 16}px ${FONT_D}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(r.label, x + 14, yy + h / 2 + 1, 220);
    if (r.id === 'music' || r.id === 'sfx') {
      for (let k = 0; k < 10; k++) rrect(x + 196 + k * 18, yy + 16, 14, 20, 3, k < r.value ? '#7fbf5a' : 'rgba(27,18,9,.15)', 2);
      if (hit(x + 160, yy, 30, h, () => { S.setSel = i; changeSetting(r.id, -1); }, false)) {}
    } else if (r.value !== '') {
      ctx.font = `${col === 0 ? 20 : 16}px ${FONT_B}`; ctx.textAlign = 'right'; ctx.fillStyle = r.value === 'press a key...' ? '#c8323a' : INK; ctx.fillText(r.value, x + w - 14, yy + h / 2 + 1, 150);
    }
  });
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('Up/Down choose · Left/Right change · ' + btn('ok') + ' select · ' + btn('back') + ' back', W / 2, 640);
  ctx.fillText('To change a key: pick the action, then press the new key (Esc cancels). Gamepads keep their buttons.', W / 2, 666, 820);
  outlinedText('KEYBOARD', W / 2 + 205, 86, 18, '#c8323a', 'center', FONT_D, 0.01);
}

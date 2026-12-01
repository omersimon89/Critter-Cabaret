// ===== Critter Cabaret — 5 save slots, the slot screen, and optional email sign-in with cloud saves (Firebase) =====
'use strict';
// every default a save needs (an empty slot becomes a fresh game; older saves are upgraded)
function migrateSave() {
  const s = save;
  s.best = s.best || {}; s.beaten = s.beaten || {}; s.cleared = s.cleared || {};
  s.owned = s.owned || []; s.upgrades = s.upgrades || []; s.charms = s.charms || [];
  if (s.charm === undefined) s.charm = null;
  s.coins = s.coins || 0; s.coinsGot = s.coinsGot || {}; s.rewarded = s.rewarded || {};
  if (!s.weaponRefund) { const old = { firefly: 4, candle: 4, wildfire: 5, sparkler: 4 }; for (const w of s.owned) s.coins += old[w] || 0; s.owned = []; s.weaponRefund = true; }
  for (const k in s.beaten) if (s.beaten[k]) s.cleared[k] = true;
  if (!s.roster) { s.roster = ['panda']; s.chests = { wood: 0, silver: 0, gold: 0 }; for (const k of Object.keys(s.cleared)) if (s.cleared[k]) s.chests[k === 'storm' ? 'gold' : 'silver']++; }
  s.chests = s.chests || { wood: 0, silver: 0, gold: 0 };
  s.ach = s.ach || {}; s.stat = s.stat || { parries: 0, supers: 0 }; s.chDone = s.chDone || {}; s.xp = s.xp || {};
  s.wanderDefeat = s.wanderDefeat || {}; s.story = s.story || {}; s.bestTime = s.bestTime || {};
}
migrateSave();
const STAGE_IDS = ['tut', 'ch_target', 'ch_dodge', 'ch_parry', 'run1', 'run2', 'fly1', 'fly2'];
function progressOf(sv) {
  if (!sv) return 0;
  const frac = (n, d) => d ? Math.min(1, n / d) : 0;
  const acts = frac(ACT_ORDER.filter(k => sv.cleared && sv.cleared[k]).length, ACT_ORDER.length);
  const stars = frac((sv.roster || ['panda']).length, CHAR_ORDER.length);
  const stages = frac(STAGE_IDS.filter(k => k === 'tut' ? sv.tutDone : sv.chDone && sv.chDone[k]).length, STAGE_IDS.length);
  const ach = frac(Object.keys(ACH).filter(k => sv.ach && sv.ach[k]).length, Object.keys(ACH).length);
  const coins = frac(Object.keys(sv.coinsGot || {}).length, 12);
  return Math.round((acts * 0.5 + stars * 0.2 + stages * 0.15 + ach * 0.1 + coins * 0.05) * 100);
}
function slotSummary(n) {
  const sv = n === activeSlot ? save : readSlot(n);
  if (!sv || !sv._started) return null;
  return { pct: progressOf(sv), acts: ACT_ORDER.filter(k => sv.cleared && sv.cleared[k]).length, stars: (sv.roster || ['panda']).length, star: sv.lastStar && (sv.roster || []).includes(sv.lastStar) ? sv.lastStar : 'panda', when: sv._updated ? new Date(sv._updated) : null, coins: sv.coins || 0 };
}
function useSlot(n) {
  if (n !== activeSlot) {
    activeSlot = n;
    try { localStorage.setItem('critter-cabaret-active', String(n)); } catch (e) {}
    save = Object.assign({ best: {}, muted: save.muted, beaten: {} }, readSlot(n) || {});
    migrateSave();
  }
  if (!save._started) save._started = Date.now();
  persist();
  S.chars = [owns(save.lastStar) ? save.lastStar : 'panda']; S.onlineChar = S.chars[0]; S.lastNode = 'workshop';
  sfx.ok(); goMenu();
}

// ---------- the slot screen (shown after the title) ----------
function goSlots() { S.mode = 'slots'; S.fade = 1; S.slotSel = activeSlot - 1; S.eraseAsk = -1; sfx.ok(); if (Music.curName !== 'title') Music.play('title'); }
function updateSlots() {
  if (authOpen()) return;
  if (I.p.left) { S.slotSel = (S.slotSel + SLOT_COUNT - 1) % SLOT_COUNT; S.eraseAsk = -1; sfx.sel(); }
  if (I.p.right) { S.slotSel = (S.slotSel + 1) % SLOT_COUNT; S.eraseAsk = -1; sfx.sel(); }
  if (I.p.up) { openAuth(); return; }
  if (I.p.ok || I.p.jump) useSlot(S.slotSel + 1);
  if (I.p.ex) eraseSlot(S.slotSel + 1);
  if (I.p.pause || I.p.dash) { S.mode = 'title'; S.fade = 1; sfx.sel(); }
}
function eraseSlot(n) {
  if (!slotSummary(n)) return;
  if (S.eraseAsk !== n) { S.eraseAsk = n; sfx.hurt(); return; } // the second press really erases
  S.eraseAsk = -1;
  try { localStorage.removeItem(slotKey(n)); } catch (e) {}
  if (n === activeSlot) { save = { best: {}, muted: save.muted, beaten: {} }; migrateSave(); }
  cloudPushSlot(n, true);
  toast('Save ' + n + ' erased'); sfx.boom();
}
function drawSlots(t) {
  sunburst(t, '#3b1a14', '#4c2219');
  outlinedText('CHOOSE YOUR SAVE', W / 2, 70, 54, '#ffe066');
  // account bar
  const signed = cloud.user, aHov = hit(W / 2 - 330, 104, 660, 52, () => openAuth(), true);
  rrect(W / 2 - 330, 104, 660, 52, 12, aHov ? '#ffe066' : PAPER, 4);
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(signed ? `Signed in as ${cloudName()} · saves sync to the cloud ✓  (Up: account)` : 'Playing on this device only · press Up or click here to sign in', W / 2, 130, 640);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const n = i + 1, s = slotSummary(n), x = 52 + i * 240, y = 186, w = 216, h = 400, sel = S.slotSel === i;
    const hov = hit(x, y, w, h, () => { if (S.slotSel === i) useSlot(n); else { S.slotSel = i; S.eraseAsk = -1; sfx.sel(); } }, true);
    if (sel) rrect(x - 8, y - 8, w + 16, h + 16, 16, '#ffe066', 0);
    rrect(x, y, w, h, 12, PAPER, 5);
    outlinedText('SAVE ' + n, x + w / 2, y + 30, 28, '#c8323a', 'center', FONT_D, 0.01);
    if (n === activeSlot && s) { ctx.font = `12px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.fillText('last used', x + w / 2, y + 54); }
    if (!s) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.filter = 'brightness(0)'; drawDancer('panda', x + w / 2, y + 230, 1.3, 0, 1); ctx.restore();
      outlinedText('NEW GAME', x + w / 2, y + 290, 28, INK, 'center', FONT_D, 0.01);
      ctx.font = `14px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.fillText('Empty slot', x + w / 2, y + 320);
    } else {
      ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 64, w - 16, 150); ctx.clip(); drawDancer(s.star, x + w / 2, y + 206, 1.25, t + i, 1); ctx.restore();
      outlinedText(s.pct + '%', x + w / 2, y + 250, 46, INK, 'center', FONT_D, 0.01);
      rrect(x + 20, y + 280, w - 40, 16, 8, 'rgba(27,18,9,.15)', 2.5);
      if (s.pct > 0) rrect(x + 20, y + 280, (w - 40) * s.pct / 100, 16, 8, '#7fbf5a', 0);
      ctx.font = `15px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
      ctx.fillText(`Acts cleared: ${s.acts} / ${ACT_ORDER.length}`, x + w / 2, y + 318);
      ctx.fillText(`Stars: ${s.stars} / ${CHAR_ORDER.length}  ·  Coins: ${s.coins}`, x + w / 2, y + 340, w - 16);
      ctx.font = `12px ${FONT_B}`; ctx.fillStyle = '#5a3a1a';
      if (s.when) ctx.fillText('Played ' + s.when.toLocaleDateString() + ' ' + s.when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), x + w / 2, y + 362, w - 16);
      if (sel) {
        const ask = S.eraseAsk === n, eh = hit(x + 40, y + h + 18, w - 80, 34, () => eraseSlot(n), true);
        rrect(x + 40, y + h + 18, w - 80, 34, 8, ask ? '#c8323a' : eh ? '#ffe066' : '#efdcb4', 3);
        ctx.font = `14px ${FONT_D}`; ctx.fillStyle = ask ? '#fff' : INK; ctx.fillText(ask ? 'SURE? CLICK AGAIN' : 'ERASE (' + btn('ex') + ')', x + w / 2, y + h + 36, w - 90);
      }
    }
  }
  ctx.font = `16px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center';
  ctx.fillText(`Left/Right choose · ${btn('ok')} play · ${btn('back')} back · Every save works for playing alone and with friends`, W / 2, 690, W - 60);
}

// ---------- email sign-in + cloud saves (Firebase). Works once js/cloud-config.js has the project's settings ----------
const cloud = { user: null, ready: false, loading: false, pushT: null, db: null };
const cloudConfigured = () => !!(window.CLOUD_CONFIG && window.CLOUD_CONFIG.apiKey);
function loadScripts(urls, cb) {
  if (!urls.length) return cb(true);
  const s = document.createElement('script'); s.src = urls[0];
  s.onload = () => loadScripts(urls.slice(1), cb); s.onerror = () => cb(false);
  document.head.appendChild(s);
}
function initCloud() {
  if (!cloudConfigured() || cloud.loading || cloud.ready) return;
  cloud.loading = true;
  const v = '10.12.2', base = `https://www.gstatic.com/firebasejs/${v}/`;
  loadScripts([base + 'firebase-app-compat.js', base + 'firebase-auth-compat.js', base + 'firebase-firestore-compat.js'], ok => {
    cloud.loading = false;
    if (!ok || !window.firebase) { authStatus('Could not reach the sign-in service. Check the internet connection.'); return; }
    try { firebase.initializeApp(window.CLOUD_CONFIG); } catch (e) {}
    cloud.db = firebase.firestore(); cloud.ready = true;
    firebase.auth().onAuthStateChanged(u => { cloud.user = u; refreshAuthUI(); if (u) { cloudPull(); setTimeout(pushBestTimes, 2500); } });
  });
}
function cloudDoc() { return cloud.db.collection('saves').doc(cloud.user.uid); }
// on sign-in: newer saves win, in both directions
function cloudPull() {
  cloudDoc().get().then(doc => {
    const slots = (doc.exists && doc.data().slots) || {};
    let changedActive = false;
    for (let n = 1; n <= SLOT_COUNT; n++) {
      const remote = slots[n] ? safeParse(slots[n]) : null, local = n === activeSlot ? save : readSlot(n);
      if (remote && remote._started && (!local || !local._started || (remote._updated || 0) > (local._updated || 0))) {
        try { localStorage.setItem(slotKey(n), slots[n]); } catch (e) {}
        if (n === activeSlot) changedActive = true;
      }
    }
    if (changedActive) { save = Object.assign({ best: {}, muted: save.muted, beaten: {} }, readSlot(activeSlot) || {}); migrateSave(); }
    cloudPushAll();
    toast('Cloud saves loaded');
  }).catch(e => toast('Cloud saves unavailable: ' + (e.code || e.message)));
}
function safeParse(s) { try { return JSON.parse(s); } catch (e) { return null; } }
function cloudPushAll() {
  if (!cloud.user) return;
  const slots = {};
  for (let n = 1; n <= SLOT_COUNT; n++) { const raw = n === activeSlot ? JSON.stringify(save) : (() => { try { return localStorage.getItem(slotKey(n)); } catch (e) { return null; } })(); if (raw) slots[n] = raw; }
  cloudDoc().set({ slots, name: cloudName(), updated: Date.now() }, { merge: true }).catch(() => {});
}
function cloudPushSlot(n, erased) {
  if (!cloud.user) return;
  const upd = { updated: Date.now() };
  upd['slots.' + n] = erased ? firebase.firestore.FieldValue.delete() : JSON.stringify(n === activeSlot ? save : readSlot(n));
  cloudDoc().update(upd).catch(() => cloudPushAll());
}
// every local save also goes to the cloud a few seconds later (batched)
persistHook = () => { if (!cloud.user) return; clearTimeout(cloud.pushT); cloud.pushT = setTimeout(() => cloudPushSlot(activeSlot), 2500); };
addEventListener('beforeunload', () => { if (cloud.user && cloud.pushT) { clearTimeout(cloud.pushT); cloudPushSlot(activeSlot); } });

// ---------- the sign-in window (real HTML inputs so the keyboard and password managers work) ----------
const authEl = document.getElementById('auth');
const authOpen = () => authEl && !authEl.hidden;
function authStatus(t) { const el = document.getElementById('authmsg'); if (el) el.textContent = tr(t); }
function openAuth() {
  sfx.ok(); authEl.hidden = false; refreshAuthUI();
  if (!cloudConfigured()) authStatus('Cloud saves are not switched on for this copy of the game yet. Your 5 save slots still work on this device.');
  else { initCloud(); setTimeout(() => { const e = document.getElementById('authname'); if (e && !cloud.user) e.focus(); }, 50); }
}
function closeAuth() { authEl.hidden = true; cv.focus(); }
function refreshAuthUI() {
  const signed = !!cloud.user;
  document.getElementById('authform').hidden = signed || !cloudConfigured();
  document.getElementById('authsigned').hidden = !signed;
  if (signed) document.getElementById('authwho').textContent = cloudName();
}
const AUTH_ERRORS = {
  'auth/invalid-email': 'Pick a username: 3 to 14 letters or numbers.', 'auth/missing-password': 'Please type a password.',
  'auth/weak-password': 'Pick a password with at least 6 characters.', 'auth/email-already-in-use': 'That username is taken. Pick another one, or Sign in if it is yours.',
  'auth/invalid-credential': 'Wrong username or password.', 'auth/invalid-login-credentials': 'Wrong username or password.', 'auth/wrong-password': 'Wrong username or password.',
  'auth/user-not-found': 'No account with this username yet. Try Create account.', 'auth/operation-not-allowed': 'Username sign-in is not switched on in the Firebase settings yet.',
  'auth/too-many-requests': 'Too many tries. Wait a minute and try again.', 'auth/network-request-failed': 'No internet connection.', 'auth/unauthorized-domain': 'This website address is not allowed in the Firebase settings yet.'
};
function authErr(e) { authStatus(AUTH_ERRORS[e.code] || ('Something went wrong: ' + (e.code || e.message))); }
// a username becomes a hidden address inside Firebase (no email is ever sent), so any letters work, Hebrew too
function nameToEmail(name) {
  const bytes = new TextEncoder().encode(name.toLowerCase());
  return 'u' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('') + '@players.critter-cabaret.com';
}
const validName = n => /^[\p{L}\p{N}_]{3,14}$/u.test(n);
function authDo(kind) {
  if (kind === 'out') { if (cloud.ready) firebase.auth().signOut().then(() => { authStatus('Signed out. Saves stay on this device.'); refreshAuthUI(); }); return; }
  if (!cloud.ready) { authStatus('Connecting... try again in a second.'); initCloud(); return; }
  const name = document.getElementById('authname').value.trim(), pass = document.getElementById('authpass').value;
  if (!validName(name)) { authStatus('Pick a username: 3 to 14 letters or numbers.'); return; }
  if (!pass) { authStatus('Please type a password.'); return; }
  const a = firebase.auth(), email = nameToEmail(name);
  cloud.pendingName = name;
  if (kind === 'in') { authStatus('Signing in...'); a.signInWithEmailAndPassword(email, pass).then(() => { authStatus('Signed in!'); refreshAuthUI(); setTimeout(closeAuth, 700); }).catch(authErr); }
  else {
    authStatus('Creating your account...');
    a.createUserWithEmailAndPassword(email, pass).then(c => c.user.updateProfile({ displayName: name }))
      .then(() => { authStatus('Account created! Your saves now sync to the cloud.'); refreshAuthUI(); cloudPushAll(); setTimeout(closeAuth, 900); }).catch(authErr);
  }
}
document.getElementById('authin').onclick = () => authDo('in');
document.getElementById('authup').onclick = () => authDo('up');
document.getElementById('authout').onclick = () => authDo('out');
document.getElementById('authclose').onclick = closeAuth;
authEl.addEventListener('keydown', e => { if (e.key === 'Escape') closeAuth(); if (e.key === 'Enter' && !cloud.user) authDo('in'); e.stopPropagation(); });
if (cloudConfigured()) initCloud();

// ---------- full screen ----------
function toggleFullscreen() {
  try {
    const d = document, el = d.documentElement;
    if (!(d.fullscreenElement || d.webkitFullscreenElement)) { const rq = el.requestFullscreen || el.webkitRequestFullscreen; if (rq) { const pr = rq.call(el); if (pr && pr.catch) pr.catch(() => toast('Full screen is not allowed here')); } else toast('This browser has no full screen mode'); }
    else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  } catch (e) {}
}

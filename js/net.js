// ===== Critter Cabaret — online co-op for up to 3 players on separate devices =====
// The host runs the whole game. Each guest sends its button presses and draws the snapshots the host streams back.
// Connection: WebRTC peer-to-peer via the free public PeerJS service (needs internet on every device).
'use strict';
const NET = { role: null, peer: null, conn: null, guests: [], connected: false, status: '', code: '', me: 1,
  lastSend: 0, snap: null, sfxQ: [], localCount: {}, bossObj: null, bossType: null, lastPk: '' };
const CODE_ABC = 'BCEFGHJKLMNPQRTUVXYZ';
const MAX_GUESTS = 2;
const codeToId = c => 'critter-cabaret-room-' + c.toLowerCase();

// every sound the host plays is queued so the guests hear it too
for (const k of Object.keys(sfx)) { const f = sfx[k]; sfx[k] = function () { if (NET.role === 'host' && NET.guests.length && NET.sfxQ.length < 30) NET.sfxQ.push(k); return f.apply(this, arguments); }; }

// two places to download the online library from, in case one is blocked
const PEER_URLS = ['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
function loadPeer(cb, i = 0) {
  if (window.Peer) return cb();
  if (i >= PEER_URLS.length) { NET.status = 'Could not load the online library. Check the internet connection.'; return; }
  NET.status = 'Loading the online library...';
  const s = document.createElement('script');
  s.src = PEER_URLS[i];
  s.onload = () => window.Peer ? cb() : loadPeer(cb, i + 1);
  s.onerror = () => loadPeer(cb, i + 1);
  document.head.appendChild(s);
}
const PEER_RETRY = ['network', 'server-error', 'socket-error', 'socket-closed', 'unavailable-id'];

// ---------- the second way in: rooms through the game's own Firebase (used first; PeerJS is the backup) ----------
// The host writes rooms/{CODE}; each guest adds rooms/{CODE}/joins/{id} with its WebRTC offer and the host writes back an answer.
// After that the players talk directly, exactly like with PeerJS. Needs the "rooms" part of firestore.rules.
const RTC_ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
  { urls: 'turn:eu-0.turn.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' }, { urls: 'turn:us-0.turn.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' }] };
const ROOM_LIFE = 6 * 3600e3;
class NetEmitter { constructor() { this._h = {}; } on(e, f) { (this._h[e] = this._h[e] || []).push(f); return this; } emit(e, ...a) { for (const f of this._h[e] || []) { try { f(...a); } catch (err) { console.error(err); } } } }
function waitIce(pc, ms = 4000) {
  return new Promise(r => {
    if (pc.iceGatheringState === 'complete') return r();
    const t = setTimeout(r, ms);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } });
  });
}
class FireConn extends NetEmitter {
  constructor(pc, dc) {
    super(); this.pc = pc; this.open = false; this.closed = false;
    if (dc) this._bind(dc); else pc.ondatachannel = e => this._bind(e.channel);
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.close(); };
  }
  _bind(dc) {
    this.dc = dc;
    dc.onopen = () => { this.open = true; this.emit('open'); };
    dc.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch (e) { return; } this.emit('data', d); };
    dc.onclose = () => this.close();
  }
  send(d) { if (this.dc && this.dc.readyState === 'open') this.dc.send(JSON.stringify(d)); }
  close() { if (this.closed) return; this.closed = true; try { this.dc && this.dc.close(); } catch (e) {} try { this.pc.close(); } catch (e) {} this.emit('close'); }
}
const fireErr = e => ({ type: e && e.code === 'permission-denied' ? 'no-rules' : 'network' });
class FireHost extends NetEmitter {
  constructor(code) {
    super(); this.open = false; this.destroyed = false; this.conns = [];
    this.ref = cloud.db.collection('rooms').doc(code);
    this.ref.get().then(d => {
      if (d.exists && Date.now() - (d.data().t || 0) < ROOM_LIFE) throw { code: 'taken' };
      return this.ref.set({ t: Date.now(), v: 1 });
    }).then(() => {
      if (this.destroyed) return;
      this.open = true; this.emit('open');
      this.unsub = this.ref.collection('joins').onSnapshot(qs => qs.docChanges().forEach(ch => { if (ch.type === 'added') this._answer(ch.doc); }), () => {});
    }).catch(e => { if (!this.destroyed) this.emit('error', e && e.code === 'taken' ? { type: 'unavailable-id' } : fireErr(e)); });
  }
  async _answer(doc) {
    const data = doc.data();
    if (this.destroyed || !data.offer || data.answer || Date.now() - (data.t || 0) > 120e3) return;
    const pc = new RTCPeerConnection(RTC_ICE), conn = new FireConn(pc);
    this.conns.push(conn);
    conn.on('open', () => doc.ref.delete().catch(() => {}));
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: data.offer });
      await pc.setLocalDescription(await pc.createAnswer());
      await waitIce(pc);
      if (this.destroyed) return conn.close();
      this.emit('connection', conn);
      await doc.ref.update({ answer: pc.localDescription.sdp });
    } catch (e) { conn.close(); }
  }
  reconnect() {}
  destroy() {
    if (this.destroyed) return; this.destroyed = true;
    if (this.unsub) this.unsub();
    this.conns.forEach(c => c.close());
    if (this.open) this.ref.delete().catch(() => {});
  }
}
class FireGuest extends NetEmitter {
  constructor(code) { super(); this.open = true; this.destroyed = false; this.ref = cloud.db.collection('rooms').doc(code); }
  connect() {
    const pc = new RTCPeerConnection(RTC_ICE), dc = pc.createDataChannel('game', { ordered: true }), conn = new FireConn(pc, dc);
    this.conn = conn;
    (async () => {
      await pc.setLocalDescription(await pc.createOffer());
      await waitIce(pc);
      if (this.destroyed) return;
      this.jref = await this.ref.collection('joins').add({ offer: pc.localDescription.sdp, t: Date.now() });
      if (this.destroyed) { this.jref.delete().catch(() => {}); return; }
      this.unsub = this.jref.onSnapshot(d => { const a = d.exists && d.data().answer; if (a && !pc.remoteDescription) pc.setRemoteDescription({ type: 'answer', sdp: a }).catch(() => conn.close()); }, () => {});
      setTimeout(() => { if (!conn.open && !conn.closed && !this.destroyed) this.emit('error', { type: 'timeout' }); }, 20000);
    })().catch(e => { if (!this.destroyed) this.emit('error', fireErr(e)); });
    return conn;
  }
  destroy() {
    if (this.destroyed) return; this.destroyed = true;
    if (this.unsub) this.unsub();
    if (this.conn) this.conn.close();
    if (this.jref && !(this.conn && this.conn.open)) this.jref.delete().catch(() => {});
  }
}
const fireReady = () => typeof cloud !== 'undefined' && cloud.ready && cloud.db && typeof RTCPeerConnection !== 'undefined';
const newRoomCode = () => Array.from({ length: 4 }, () => CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]).join('');
function netReset() {
  for (const g of NET.guests) { try { g.conn.close(); } catch (e) {} }
  try { if (NET.conn) NET.conn.close(); } catch (e) {}
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  Object.assign(NET, { role: null, peer: null, conn: null, guests: [], connected: false, code: '', snap: null, localCount: {}, lastPk: '' });
  NET_HOST = false;
}
// give the connected guests player slots 2 and 3, in join order
function netReslot() {
  if (NET.role !== 'host') return;
  NET.guests = NET.guests.filter(g => !g.gone);
  NET.guests.forEach((g, i) => { g.slot = i + 1; g.seen = Object.assign({}, g.count); });
  NET_HOST = NET.guests.length > 0;
  NP = 1 + NET.guests.length;
  S.chars = [S.onlineChar, ...NET.guests.map(g => g.char)];
  S.levels = [levelOf(S.onlineChar), ...NET.guests.map(g => g.level || 1)];
}
function hostGame() {
  netReset();
  NET.role = 'host';
  NET.code = newRoomCode();
  NET.status = 'Opening a room...';
  NP = 1;
  NET.useFire = fireReady();
  if (NET.useFire) openRoom(1); else loadPeer(() => openRoom(1));
}
// the Firebase way did not work (rules not published yet, or blocked): open the room through PeerJS instead
function hostViaPeer() {
  if (NET.role !== 'host') return;
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  NET.peer = null; NET.useFire = false; NET.code = newRoomCode(); NET.status = 'Opening a room...';
  loadPeer(() => openRoom(1));
}
// opening a room tries up to 4 times (a busy server or a taken code just gets a fresh try)
function openRoom(attempt) {
  if (NET.role !== 'host') return;
  {
    try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
    const peer = NET.useFire ? new FireHost(NET.code) : new Peer(codeToId(NET.code)); NET.peer = peer;
    const retry = why => {
      if (NET.peer !== peer || peer.open) return;
      if (NET.useFire && why !== 'unavailable-id') return hostViaPeer();
      try { peer.destroy(); } catch (e) {}
      if (attempt >= 4) { NET.status = 'Could not reach the online server (' + why + '). Check the internet, or try another Wi-Fi or mobile data.'; return; }
      NET.code = newRoomCode(); NET.status = 'Trying again... (' + (attempt + 1) + ' / 4)';
      setTimeout(() => openRoom(attempt + 1), 1200);
    };
    const timer = setTimeout(() => retry('timeout'), 9000);
    let opened = false;
    peer.on('open', () => { opened = true; clearTimeout(timer); NET.status = 'Room is open! Tell your friends this code:'; });
    // a room that was open and lost the server for a moment just reconnects (friends already joined stay connected)
    peer.on('disconnected', () => { if (opened && NET.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1000); });
    peer.on('connection', conn => {
      const gst = { conn, slot: 0, char: 'turtle', held: {}, count: {}, seen: {}, gone: false };
      conn.on('data', d => {
        if (d.t === 'hello') {
          if (NET.guests.length >= MAX_GUESTS) { try { conn.send({ t: 'full' }); } catch (e) {} setTimeout(() => conn.close(), 300); return; }
          gst.char = CHARS[d.char] ? d.char : 'turtle'; gst.level = clamp(d.level | 0, 1, MAX_LEVEL);
          NET.guests.push(gst);
          // mid-fight joiners wait for the next fight; otherwise they join right away
          if (!(game && ['fight', 'pause', 'deathcard'].includes(S.mode))) netReslot();
          sfx.ok();
          part({ type: 'text', text: CHARS[gst.char].name.toUpperCase() + ' JOINED!', x: W / 2, y: 140, size: 30, color: '#ffe066', life: 2 });
        } else if (d.t === 'in') { gst.held = d.h || {}; gst.count = d.c || {}; gst.ma = Array.isArray(d.ma) && d.ma.length === 2 ? d.ma.map(Number) : null; }
        else if (d.t === 'char' && CHARS[d.char]) {
          gst.char = d.char; gst.level = clamp(d.level | 0, 1, MAX_LEVEL);
          if (game && ['fight', 'pause', 'deathcard'].includes(S.mode) && game.players[gst.slot]) { game.players[gst.slot].char = d.char; game.players[gst.slot].level = gst.level; } else netReslot();
          toast(CHARS[d.char].name + ' joins the troupe!');
        }
      });
      const left = () => {
        if (gst.gone) return; gst.gone = true;
        if (game && game.players[gst.slot] && ['fight', 'pause', 'deathcard'].includes(S.mode)) { const p = game.players[gst.slot]; p.dead = true; p.deadT = 99; game.hz = game.hz.filter(o => o.who !== p); }
        else netReslot();
        part({ type: 'text', text: 'A PLAYER LEFT', x: W / 2, y: 140, size: 30, color: '#ffe066', life: 2 });
      };
      conn.on('close', left);
      conn.on('error', left);
    });
    peer.on('error', e => {
      if (NET.useFire && !opened && e.type !== 'unavailable-id') { clearTimeout(timer); if (NET.peer === peer) hostViaPeer(); return; }
      if (!opened && PEER_RETRY.includes(e.type)) { clearTimeout(timer); retry(e.type); return; }
      if (opened && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) return; // handled by reconnect
      NET.status = 'Connection problem: ' + e.type;
    });
  }
}
function joinGame(code, attempt = 1) {
  netReset();
  NET.role = 'guest'; NET.code = code;
  NET.status = attempt > 1 ? 'Trying again... (' + attempt + ' / 3)' : 'Looking for room ' + code + '...';
  // first look for the room in Firebase; if it is not there (or Firebase can't be reached) try PeerJS
  if (attempt === 1 && fireReady()) {
    const ref = cloud.db.collection('rooms').doc(code);
    let done = false;
    const viaPeer = () => { if (done) return; done = true; if (NET.role === 'guest' && NET.code === code && !NET.peer) joinViaPeer(code, attempt); };
    setTimeout(viaPeer, 6000);
    ref.get().then(d => {
      if (done) return;
      if (d.exists && Date.now() - (d.data().t || 0) < ROOM_LIFE) { done = true; if (NET.role === 'guest' && NET.code === code) joinViaFire(code); }
      else viaPeer();
    }).catch(viaPeer);
    return;
  }
  joinViaPeer(code, attempt);
}
function guestConn(conn, code) {
  NET.conn = conn;
  conn.on('open', () => { NET.connected = true; conn.send({ t: 'hello', char: S.onlineChar, level: levelOf(S.onlineChar) }); NET.status = 'Connected!'; S.mode = 'netguest'; S.fade = 1; });
  conn.on('data', d => { if (d.t === 's') NET.snap = d; else if (d.t === 'full') { netReset(); S.mode = 'online'; NET.status = 'That room is full (3 players max).'; } });
  const lost = () => { if (NET.role !== 'guest') return; const was = NET.connected; netReset(); S.mode = 'online'; S.onlineSel = 3; NET.status = was ? 'The host closed the game.' : 'Could not connect to room ' + code + '. Try again.'; };
  conn.on('close', lost);
  conn.on('error', lost);
}
function joinViaFire(code) {
  const peer = new FireGuest(code); NET.peer = peer;
  peer.on('error', e => {
    if (NET.peer !== peer) return;
    NET.status = e.type === 'timeout' ? 'Could not connect to room ' + code + '. Try again, or try another Wi-Fi or mobile data.' : 'Could not reach the online server (' + e.type + '). Check the internet, or try another Wi-Fi or mobile data.';
    const st = NET.status; netReset(); NET.status = st;
  });
  guestConn(peer.connect(), code);
}
function joinViaPeer(code, attempt) {
  loadPeer(() => {
    const peer = new Peer(); NET.peer = peer;
    // the online server did not answer: try again a couple of times before giving up
    peer.on('error', e => { if (!peer.open && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && attempt < 3) setTimeout(() => { if (NET.peer === peer) joinGame(code, attempt + 1); }, 1200); });
    peer.on('open', () => guestConn(peer.connect(codeToId(code), { reliable: true }), code));
    peer.on('error', e => {
      if (!peer.open && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && attempt < 3) return; // retrying (above)
      NET.status = e.type === 'peer-unavailable' ? 'No open room with code ' + code + '.' : e.type === 'network' ? 'Could not reach the online server (network). Check the internet, or try another Wi-Fi or mobile data.' : 'Connection problem: ' + e.type; NET.role = null;
    });
  });
}
// host: guests' buttons come from the network instead of the keyboard
function netHostInput() {
  if (NET.role !== 'host') return;
  for (const g of NET.guests) {
    if (!g.slot || g.gone) continue;
    const pi = PI[g.slot]; pi.h = g.held; pi.p = {}; pi.mouseAim = g.ma ? { dir: g.ma } : null;
    for (const a in ACT) { const c = g.count[a] || 0; pi.p[a] = c > (g.seen[a] || 0); g.seen[a] = c; }
  }
}

// ---------- snapshots ----------
function plain(o) {
  const r = {};
  for (const k in o) {
    const v = o[k], ty = typeof v;
    if (ty === 'number') r[k] = Math.round(v * 100) / 100;
    else if (ty === 'string' || ty === 'boolean') r[k] = v;
    else if (Array.isArray(v) && v.length < 8 && v.every(x => typeof x !== 'object')) r[k] = v;
  }
  return r;
}
function netTick() {
  if (NET.role !== 'host' || !NET.guests.length) return;
  const now = performance.now();
  if (now - NET.lastSend < 33) return;
  NET.lastSend = now;
  const s = { st: S.scene ? { id: S.scene.id, i: S.scene.i, t: S.scene.t } : null, t: 's', m: S.mode, music: Music.curName, sfx: NET.sfxQ.splice(0), chars: S.chars, np: NP };
  if (game && ['fight', 'pause', 'deathcard'].includes(S.mode)) {
    const g = game;
    s.g = { pvpMode: g.pvpMode || null, ball: g.ball ? plain(g.ball) : null, crown: g.crown ? plain(g.crown) : null, scores: g.scores || null, pvp: !!g.pvp, flight: !!g.flight, scroll: g.scroll ? { camX: g.scroll.camX, len: g.scroll.len, gaps: g.scroll.gaps, arenaX: g.scroll.arenaX, locked: g.scroll.locked, spec: { theme: g.scroll.spec.theme } } : null, failText: g.failText || null,
      type: g.type, diff: g.diff, state: g.state, stT: g.stT, time: g.time, shake: g.shake, flashT: g.flashT, parries: g.parries,
      players: g.players.map(p => Object.assign(plain(p), { beam: p.beam ? plain(p.beam) : null })), boss: plain(g.boss),
      hz: g.hz.map(plain), bl: g.bullets.map(plain), plats: g.plats.map(plain) };
  }
  if (S.mode === 'world') {
    const w = W_ST;
    s.w = { x: w.x, y: w.y, facing: w.facing, vx: w.vx, runT: w.runT, followers: (w.followers || []).map(plain), cam: plain(w.cam), menu: S.menu, pickType: S.pickType, diffSel: S.diffSel,
      near: w.near ? (w.near.id || w.near.name) : null, dialog: w.dialog ? { name: w.dialog.name, line: w.dialog.lines[w.dialog.i] } : null };
    s.prog = { cleared: save.cleared, beaten: save.beaten, coins: save.coins, coinsGot: save.coinsGot };
  }
  if (S.mode === 'results' && S.results) {
    const R = S.results, g = R.g;
    if (R.pvp) s.r = { pvp: true, winner: R.winner, t: R.t };
    else s.r = { xpAmt: R.xp ? R.xp.amt : 0, fid: R.fid || 0, gr: R.gr, isNew: R.isNew, t: R.t, coins: R.coins, g: { type: g.type, diff: g.diff, time: g.time, parries: g.parries, cardsUsed: g.cardsUsed, hp: g.players.map(p => p.hp), name: g.boss.name } };
  }
  for (const gst of NET.guests) { if (gst.gone) continue; s.me = gst.slot; try { gst.conn.send(s); } catch (e) {} }
}

// ---------- guest ----------
function updateGuest(dt) {
  if (S.picker) { updateStarPicker(); return; }
  if (I.p.swap && NET.snap && NET.snap.m === 'world') { openStarPicker('guest'); return; }
  if (I.p.pause) { netReset(); S.mode = 'online'; S.fade = 1; NET.status = 'You left the game.'; return; }
  if (!NET.conn) return;
  for (const a in ACT) if (I.p[a]) NET.localCount[a] = (NET.localCount[a] || 0) + 1;
  const h = {}; for (const a of ['left', 'right', 'up', 'down', 'jump', 'shoot', 'dash', 'ex', 'lock', 'swap']) if (I.h[a]) h[a] = 1;
  // a guest aiming with the mouse sends the direction from their own star to the pointer
  let ma = null;
  const sg = NET.snap && NET.snap.g, me = sg && sg.players && sg.players[NET.me];
  if (PI[0].mouseAim && me) { const cx = sg.scroll ? sg.scroll.camX : 0, dx = PI[0].mouseAim.x - (me.x - cx), dy = PI[0].mouseAim.y - (me.y - 60), L = Math.hypot(dx, dy) || 1; ma = [Math.round(dx / L * 100) / 100, Math.round(dy / L * 100) / 100]; }
  const pk = JSON.stringify(h) + JSON.stringify(NET.localCount) + (ma ? ma.join(',') : ''), now = performance.now();
  if (pk !== NET.lastPk || now - NET.lastSend > 200) { NET.lastPk = pk; NET.lastSend = now; try { NET.conn.send({ t: 'in', h, c: NET.localCount, ma }); } catch (e) {} }
  updParts(dt);
  const s = NET.snap;
  if (s) {
    if (s.music && s.music !== Music.curName) Music.play(s.music);
    if (!s.music && Music.curName) Music.stop();
    for (const k of s.sfx || []) if (sfx[k]) sfx[k]();
    s.sfx = [];
  }
}
function withSaveView(prog, fn) {
  const real = save;
  save = Object.assign({}, real, prog || {});
  try { fn(); } finally { save = real; }
}
function drawGuest(t) {
  const s = NET.snap;
  if (!s) { waitingCard(t, 'Connected! Waiting for the host...'); return; }
  S.chars = s.chars || S.chars; NP = s.np || 2; NET.me = s.me || 1;
  const m = s.m;
  if (s.g && ['fight', 'pause', 'deathcard'].includes(m)) {
    const G = s.g;
    if (NET.bossType !== G.type) { const saved = game; game = null; NET.bossObj = BOSSES[G.type].make(1); game = saved; NET.bossType = G.type; }
    Object.assign(NET.bossObj, G.boss);
    const me = G.players[NET.me];
    if (me && NET.myHp !== undefined && me.hp < NET.myHp) rumble(260, 0.9, 0.6);
    NET.myHp = me ? me.hp : undefined;
    game = { type: G.type, diff: G.diff, state: G.state, stT: G.stT, time: G.time, shake: G.shake, flashT: G.flashT, parries: G.parries, boss: NET.bossObj,
      players: G.players, player: G.players[0], hz: G.hz, bullets: G.bl, plats: G.plats, freeze: 0, slow: 1, pvp: G.pvp, flight: G.flight, scroll: G.scroll, failText: G.failText, pvpMode: G.pvpMode, ball: G.ball, crown: G.crown, scores: G.scores };
    drawFight(t);
    if (!G.players[NET.me]) banner('You will join from the next fight!');
    if (m === 'pause') banner('The host paused the game');
    if (m === 'deathcard') banner('Snuffed out! The host picks Retry or Exit');
  } else if (s.w && m === 'world') {
    Object.assign(W_ST, { x: s.w.x, y: s.w.y, facing: s.w.facing, vx: s.w.vx, runT: s.w.runT, followers: s.w.followers, cam: s.w.cam, dialog: s.w.dialog ? { name: s.w.dialog.name, lines: [s.w.dialog.line], i: 0 } : null });
    W_ST.near = [...NODES, ...NPCS].find(n => (n.id || n.name) === s.w.near) || null;
    const menu = s.w.menu;
    S.menu = null; S.pickType = s.w.pickType; S.diffSel = s.w.diffSel;
    withSaveView(s.prog, () => drawWorld(t));
    if (menu === 'diff') withSaveView(s.prog, () => drawDiffMenu(t));
    if (menu === 'shop' || menu === 'load') banner('The host is shopping and changing gear');
  } else if (s.r && m === 'results') {
    const r = s.r;
    if (r.pvp) { S.results = { pvp: true, winner: r.winner, t: r.t }; drawResults(t); uiHits = []; return; }
    if (r.fid && r.xpAmt && NET.xpFid !== r.fid) { NET.xpFid = r.fid; NET.lastXp = giveXp(S.onlineChar, r.xpAmt); }
    S.results = { xp: NET.xpFid === r.fid ? NET.lastXp : null, gr: r.gr, isNew: r.isNew, t: r.t, coins: r.coins, stamped: true, g: { type: r.g.type, diff: r.g.diff, time: r.g.time, parries: r.g.parries, cardsUsed: r.g.cardsUsed, players: r.g.hp.map(hp => ({ hp })), boss: { name: r.g.name } } };
    drawResults(t);
  } else if (m === 'ending') drawEnding(t);
  else if (m === 'story' && s.st) drawScene(t, s.st);
  else waitingCard(t, 'The host is in the menus. Hang tight!');
  uiHits = []; // guests only watch the host's screens; their own clicks do nothing here
  if (S.picker) drawStarPicker(t);
  else if (m === 'world') outlinedText(btn('swap') + ': change your star', W / 2, H - 22, 16, PAPER, 'center', FONT_B, 4);
  outlinedText(`ONLINE · YOU ARE PLAYER ${NET.me + 1} · Esc to leave`, W / 2, 18, 16, '#ffe066', 'center', FONT_B, 4);
}
function banner(text) { rrect(W / 2 - 300, 120, 600, 60, 12, PAPER, 5); outlinedText(text, W / 2, 151, 24, INK, 'center', FONT_D, 0.01, 560); }
function waitingCard(t, text) {
  sunburst(t, '#3b1a14', '#4c2219');
  drawDancer(CHARS[S.onlineChar] ? S.onlineChar : 'panda', W / 2, 520, 2, t, 1);
  rrect(W / 2 - 360, 120, 720, 120, 14, PAPER, 6);
  outlinedText(text, W / 2, 180, 30, INK, 'center', FONT_D, 0.01, 680);
}

// ---------- online menu ----------
function updateOnline() {
  const rows = 5;
  if (I.p.up && !(S.onlineSel === 3 && kd.KeyW)) { S.onlineSel = (S.onlineSel + rows - 1) % rows; sfx.sel(); }
  if (I.p.down && !(S.onlineSel === 3 && kd.KeyS)) { S.onlineSel = (S.onlineSel + 1) % rows; sfx.sel(); }
  if (S.onlineSel === 0 && (I.p.left || I.p.right)) cycleOnlineChar(I.p.right ? 1 : -1);
  if (S.onlineSel === 2 && (I.p.left || I.p.right)) { const k = PVP_MODES.indexOf(pvpModeOf()); S.pvpMode = PVP_MODES[(k + (I.p.right ? 1 : PVP_MODES.length - 1)) % PVP_MODES.length].id; toast(pvpModeOf().name + ': ' + pvpModeOf().desc); sfx.sel(); }
  const go = S.onlineSel === 3 ? I.p.ok : (I.p.ok || I.p.jump);
  if (go) onlineAct(S.onlineSel);
  if (I.p.pause) { netReset(); NP = 1; S.mode = 'menu'; S.fade = 1; sfx.sel(); }
}
function cycleOnlineChar(dir) {
  if (NET.role === 'host' && NET.guests.length) return; // locked once friends have joined
  const own = ownedOrder(); const k = (own.indexOf(S.onlineChar) + dir + own.length) % own.length; S.onlineChar = own[k]; sfx.sel();
}
function onlineAct(i) {
  if (i === 0) cycleOnlineChar(1);
  else if (i === 1) {
    if (NET.role === 'host' && NET.guests.length) { netReslot(); S.lastNode = 'workshop'; goMap(); }
    else if (NET.role !== 'host') { sfx.ok(); hostGame(); }
  }
  else if (i === 2) { if (NET.role === 'host' && NET.guests.length) { netReslot(); sfx.ok(); startFight('arena', 1); } else { NET.status = 'PvP needs friends in your room: host a game and let them join first.'; sfx.sel(); } }
  else if (i === 3) { if (S.joinCode.length === 4) { sfx.ok(); codeIn.blur(); joinGame(S.joinCode); } else { NET.status = IS_TOUCH ? 'Type the 4-letter room code on your keyboard.' : 'Type the 4-letter room code first.'; sfx.sel(); if (IS_TOUCH) { codeIn.value = S.joinCode; codeIn.focus(); } } }
  else { netReset(); NP = 1; S.mode = 'menu'; S.fade = 1; sfx.sel(); }
}
// phones have no keyboard until a text box is focused: tapping JOIN focuses this hidden box
const codeIn = document.getElementById('codein');
codeIn.addEventListener('input', () => { S.joinCode = codeIn.value.toUpperCase().split('').filter(ch => CODE_ABC.includes(ch)).join('').slice(0, 4); codeIn.value = S.joinCode; if (S.joinCode.length === 4) { codeIn.blur(); sfx.ok(); joinGame(S.joinCode); } });
addEventListener('keydown', e => {
  if (document.activeElement === codeIn) return;
  if (S.mode !== 'online' || S.onlineSel !== 3) return;
  if (e.code === 'Backspace') { S.joinCode = S.joinCode.slice(0, -1); e.preventDefault(); return; }
  const ch = e.key.length === 1 ? e.key.toUpperCase() : '';
  if (CODE_ABC.includes(ch) && S.joinCode.length < 4) { S.joinCode += ch; sfx.sel(); }
});
function drawOnline(t) {
  if (!owns(S.onlineChar)) S.onlineChar = 'panda';
  sunburst(t, '#3b1a14', '#4c2219');
  rrect(W / 2 - 420, 24, 840, 660, 14, PAPER, 6);
  outlinedText('ONLINE CO-OP', W / 2, 70, 48, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `17px ${FONT_B}`; ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center';
  ctx.fillText('Up to 3 players on separate devices. Everyone needs internet. One player hosts, the others join.', W / 2, 110);
  const hosting = NET.role === 'host', ready = hosting && NET.guests.length;
  const rows = ['YOUR STAR: ◀ ' + CHARS[S.onlineChar].name.toUpperCase() + ' ▶', ready ? 'START THE SHOW!' : hosting ? 'ROOM OPEN...' : 'HOST A GAME', 'PVP: ' + pvpModeOf().name.toUpperCase() + (ready ? '  < >' : ' (needs friends)'), 'JOIN: ' + (S.joinCode.padEnd(4, '_').split('').join(' ')), 'BACK'];
  rows.forEach((l, i) => button(l, W / 2 - 230, 124 + i * 62, 460, 52, S.onlineSel === i, () => { S.onlineSel = i; onlineAct(i); }, 24));
  drawDancer(S.onlineChar, W / 2 - 330, 290, 1.2, t, 1);
  if (hosting && NET.code) {
    rrect(W / 2 - 330, 440, 660, 220, 12, '#2a1608', 5);
    ctx.font = `18px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.fillText(NET.status, W / 2, 466);
    outlinedText(NET.peer && NET.peer.open ? NET.code.split('').join(' ') : '. . .', W / 2, 516, 60, '#ffe066');
    // the troupe so far
    const troupe = [S.onlineChar, ...NET.guests.filter(g => !g.gone).map(g => g.char)];
    for (let k = 0; k < 3; k++) {
      const x = W / 2 - 200 + k * 200;
      ctx.font = `15px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.fillText(`PLAYER ${k + 1}`, x, 560);
      if (troupe[k]) { drawHeroIcon(troupe[k], x, 590, t + k); ctx.fillText(CHARS[troupe[k]].name + (k === 0 ? ' (you)' : ''), x, 645); }
      else ctx.fillText('waiting...', x, 600);
    }
  } else {
    ctx.font = `18px ${FONT_B}`; ctx.fillStyle = INK;
    ctx.fillText(NET.status || 'To join: pick JOIN, type the code your friend sees, then press Enter.', W / 2, 480, 780);
    ctx.font = `15px ${FONT_B}`; ctx.fillStyle = '#5a3a1a';
    ctx.fillText('The host walks the map and picks fights. Everyone fights together.', W / 2, 560, 780);
    ctx.fillText('Friends can also join while the host is already on the island. A strict network may block the connection.', W / 2, 588, 780);
  }
}

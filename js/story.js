// ===== Critter Cabaret — the story: short comic scenes before and after the acts =====
'use strict';
// who: 'narr' = Old Ember the candle (narrator), 'hero' = your star, or a boss id
const SCENES = {
  intro: [
    ['narr', 'Welcome to Curtain Call Isle, home of the grandest show on the sea: the Critter Cabaret!'],
    ['narr', 'But tonight a storm cloud named Baron Von Drizzle rolled in and stole the Golden Spotlight.'],
    ['storm', 'Without the Spotlight, no show can go on! And every act on this island now performs for ME!'],
    ['hero', 'Not on my watch! I will win back every act, one show at a time.'],
    ['narr', 'Visit each venue, out-perform its star, and the island will cheer again. Break a leg!']
  ],
  pre_gramophone: [['gramophone', 'A little critter wants MY stage? Gaspard plays only for the Baron now!'], ['hero', 'Then I will change your tune!']],
  post_gramophone: [['gramophone', 'Bravo... The Baron promised me a golden record. He lied about everything!'], ['narr', 'One act is free! The clock tower is ticking next.']],
  pre_clock: [['clock', 'You are exactly three minutes and twelve seconds too late, stranger.'], ['hero', 'Right on time to stop you!']],
  post_clock: [['clock', 'The Baron said time would stand still for the island. I only wanted to keep the beat...']],
  pre_kettle: [['kettle', 'All hands on deck! No landlubber boards MY galley!'], ['hero', 'Then I will make some waves!']],
  post_kettle: [['kettle', 'Blow me down... The Baron sails his storm to the bakery next. Watch your step, matey!']],
  pre_cake: [['cake', 'Darling, you are just in time to be the cherry on top!'], ['hero', 'Sorry, I am more of a main course!']],
  post_cake: [['cake', 'Oh, my frosting! Very well. The Big Top is next, and Sockini does not play fair.']],
  pre_magic: [['magic', 'Ladies and gentlemen... watch this critter DISAPPEAR!'], ['hero', 'The only thing vanishing is your act!']],
  post_magic: [['magic', 'My greatest trick... and you saw right through it. Bravo, truly.']],
  pre_train: [['train', 'Next stop: DEFEAT! All aboooard! Toot toot!'], ['hero', 'I have a ticket for a one-way trip... to victory!']],
  post_train: [['train', 'Ran me clean off the rails... The greenhouse is just down the line.']],
  pre_flower: [['flower', 'Nobody, and I mean NOBODY, steals the spotlight from Dame Dandelion!'], ['hero', 'Then it is a good thing I came to win it back!']],
  post_flower: [['flower', 'Fine. You may have one petal of applause. ONE.']],
  pre_drum: [['drum', 'Hup, two, three, four! March to MY beat or get out of the parade!'], ['hero', 'I dance to my own rhythm!']],
  post_drum: [['drum', 'You kept time better than my whole band. The Baron waits for you at Storm Peak.'], ['narr', 'Every act is back on our side. Next stop: Storm Peak!']],
  pre_storm: [['storm', 'So... the little star climbed all the way up my mountain.'], ['hero', 'Give back the Golden Spotlight, Drizzle!'], ['storm', 'Come and take it, if you can stand the weather!']],
  // the twist: the Baron was only a puppet. Papa Chill, the Ice King, is the real final boss (frost.js)
  post_storm: [
    ['storm', 'Fizzle... drizzle... Wait! Do not hurt me! I was only following orders!'],
    ['hero', 'Orders? From who?!'],
    ['storm', 'From Papa Chill, the Ice King! I stole the Spotlight for him, and he froze it deep inside his Ice Palace.'],
    ['storm', 'His island hides under the snow clouds, past the north-west cliff of my mountain...'],
    ['narr', 'With a loud CRACK, a frozen bridge stretched out from Storm Peak. The real finale was only beginning!']
  ]
};
// plays a scene once per save; returns true when it started (the caller waits for "then")
function maybeStory(id, then) {
  if (!SET.story || !SCENES[id] || (typeof NET !== 'undefined' && NET.role === 'guest')) return false;
  save.story = save.story || {};
  if (save.story[id]) return false;
  save.story[id] = true; persist();
  S.scene = { id, i: 0, t: 0, then, from: S.mode }; S.mode = 'story'; S.fade = 1;
  return true;
}
function endScene() { const sc = S.scene; S.scene = null; if (sc && sc.then) sc.then(); }
function updateStory(dt) {
  const sc = S.scene; if (!sc) { if (S.mode === 'story') S.mode = 'menu'; return; }
  sc.t += dt;
  const line = SCENES[sc.id][sc.i][1], shown = Math.floor(sc.t * 55);
  if (I.p.pause) { sfx.sel(); endScene(); return; }
  if (I.p.ok || I.p.jump || I.p.shoot) {
    if (shown < line.length) sc.t = line.length / 55 + 0.01;
    else { sc.i++; sc.t = 0; sfx.sel(); if (sc.i >= SCENES[sc.id].length) endScene(); }
  }
}
function speakerName(who) { return who === 'narr' ? 'Old Ember' : who === 'hero' ? CHARS[(S.chars && S.chars[0]) || 'panda'].name : bossName(who); }
function drawPortrait(who, x, y, t, flip) {
  ctx.save();
  if (who === 'hero') drawDancer((S.chars && S.chars[0]) || 'panda', x, y + 150, 2.6, t, flip ? -1 : 1);
  else if (who === 'narr') { ctx.translate(x, y + 150); ctx.scale(3, 3); ctx.translate(-x, -(y + 150)); drawEmber({ x, y: y + 150 }, t); }
  else {
    const bp = bossPreview(who); bp.t = t;
    const s = who === 'storm' ? 0.6 : 0.5, oy = who === 'storm' ? bp.y + 40 : FLOOR;
    ctx.beginPath(); ctx.rect(x - 230, y - 260, 460, 430); ctx.clip();
    ctx.translate(x, y + 150); ctx.scale(s, s); ctx.translate(-bp.x, -oy);
    bp.draw(t);
  }
  ctx.restore();
}
function drawScene(t, sc) {
  sc = sc || S.scene; if (!sc) return;
  const lines = SCENES[sc.id], [who, text] = lines[Math.min(sc.i, lines.length - 1)];
  // a little theatre: dark stage, curtains, spotlight on whoever is talking
  ctx.fillStyle = '#1b0f0a'; ctx.fillRect(0, 0, W, H);
  const heroSide = who === 'hero', sx = heroSide ? W - 300 : 300;
  const gr = ctx.createRadialGradient(sx, 360, 30, sx, 360, 420); gr.addColorStop(0, 'rgba(255,233,168,.35)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  for (const side of [0, 1]) { ctx.save(); if (side) { ctx.translate(W, 0); ctx.scale(-1, 1); } const cg = ctx.createLinearGradient(0, 0, 160, 0); cg.addColorStop(0, '#5a0e14'); cg.addColorStop(1, '#a31d27'); ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, 0); ctx.quadraticCurveTo(90, 300, 120, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#6b3b22'; ctx.fillRect(0, 560, W, H - 560); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(W, 560); ctx.stroke();
  ctx.save(); if (!heroSide) ctx.globalAlpha = 1; drawPortrait(who, sx, 410, t, heroSide); ctx.restore();
  // speech bubble with the text typing out
  const bx = heroSide ? 120 : 520, by = 120, bw = 640, bh = 210;
  rrect(bx, by, bw, bh, 26, '#fffaf0', 6);
  shape(() => { const tx = heroSide ? bx + bw - 40 : bx + 40; ctx.moveTo(tx - 20, by + bh - 4); ctx.lineTo(heroSide ? tx + 40 : tx - 40, by + bh + 50); ctx.lineTo(tx + 20, by + bh - 4); }, '#fffaf0', 0);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); { const tx = heroSide ? bx + bw - 40 : bx + 40; ctx.moveTo(tx - 20, by + bh); ctx.lineTo(heroSide ? tx + 40 : tx - 40, by + bh + 50); ctx.lineTo(tx + 20, by + bh); } ctx.stroke();
  rrect(bx + 24, by - 22, 260, 44, 10, '#c8323a', 4);
  outlinedText(speakerName(who), bx + 154, by + 1, 24, '#ffe066', 'center', FONT_D, 4, 240);
  const full = tr(text), shown = full.slice(0, Math.floor(sc.t * 55)); // translated first, then typed out
  ctx.font = `26px ${FONT_B}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  wrapText(shown, bx + 30, by + 44, bw - 60, 34);
  ctx.textBaseline = 'middle';
  if (shown.length >= full.length &&Math.floor(t * 2) % 2) outlinedText('▶', bx + bw - 34, by + bh - 28, 26, '#c8323a', 'center', FONT_D, 0.01);
  ctx.font = `15px ${FONT_B}`; ctx.fillStyle = PAPER; ctx.textAlign = 'center';
  ctx.fillText(`${btn('ok')} next  ·  ${btn('pause')} skip  ·  ${sc.i + 1} / ${lines.length}`, W / 2, 690);
  hit(0, 0, W, H, () => { I.p.ok = true; updateStory(0); });
}

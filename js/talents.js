// ===== Critter Cabaret — level 10 talents: every star unlocks a special ability at the top level =====
'use strict';
const TALENTS = {
  panda:    { id: 'parryHeal',  name: 'Zen Master',     desc: 'Every 3rd parry heals 1 HP' },
  turtle:   { id: 'shield',     name: 'Hard Shell',     desc: 'The first hit in every fight is blocked' },
  fox:      { id: 'fastDash',   name: 'Quick Paws',     desc: 'Dash recharges twice as fast' },
  penguin:  { id: 'speed',      name: 'Ice Skates',     desc: 'Runs 15% faster' },
  elephant: { id: 'hp',         name: 'Big Heart',      desc: '+1 extra HP' },
  owl:      { id: 'crit15',     name: 'Night Vision',   desc: '15% of hits do double damage' },
  raccoon:  { id: 'startCards', name: 'Pocket Stash',   desc: 'Starts every fight with 2 cards' },
  kangaroo: { id: 'jump',       name: 'Spring Legs',    desc: 'Jumps 15% higher' },
  hedgehog: { id: 'spikeDash',  name: 'Spiky Dash',     desc: 'Dashing into the boss hurts it' },
  pig:      { id: 'secondLife', name: 'Second Helping', desc: 'Once per fight, a knockout leaves you with 1 HP' },
  croc:     { id: 'hp',         name: 'Thick Skin',     desc: '+1 extra HP' },
  monkey:   { id: 'startCards', name: 'Banana Bonus',   desc: 'Starts every fight with 2 cards' },
  lion:     { id: 'crit20',     name: "King's Roar",    desc: '20% of hits do double damage' },
  dragon:   { id: 'longSuper',  name: 'Inferno',        desc: 'Supers last 50% longer' },
  unicorn:  { id: 'fastMeter',  name: 'Wishing Star',   desc: 'The super meter fills 50% faster' }
};
const talentOn = (p, id) => !!(p && (p.level || 1) >= MAX_LEVEL && TALENTS[p.char] && TALENTS[p.char].id === id);
// set up a star at the start of a fight
function applyTalents(p) {
  if (talentOn(p, 'hp')) p.hp++;
  if (talentOn(p, 'startCards')) p.meter = 2;
  p.shield = talentOn(p, 'shield');
  p.secondLife = talentOn(p, 'secondLife');
  p.maxHp = p.hp; p.parryCount = 0; p.spikeCd = 0;
}
const talentSpeed = p => talentOn(p, 'speed') ? 1.15 : 1;
const talentJump = p => talentOn(p, 'jump') ? 1.072 : 1; // 15% more height
const talentDashCd = p => talentOn(p, 'fastDash') ? 0.18 : 0.36;
const talentMeter = p => talentOn(p, 'fastMeter') ? 1.5 : 1;
const talentSuper = p => talentOn(p, 'longSuper') ? 1.5 : 1;
function critRoll(p, x, y) {
  const chance = talentOn(p, 'crit20') ? 0.2 : talentOn(p, 'crit15') ? 0.15 : 0;
  if (chance && Math.random() < chance) { part({ type: 'text', text: 'CRIT!', x, y: y - 20, size: 18, color: '#ffe066', life: 0.5 }); return 2; }
  return 1;
}
// returns true when a talent cancels the hit
function talentBlocksHit(p) {
  if (p.shield) { p.shield = false; p.inv = 1.4; puff(p.x, p.y - 50, 8, '#d9e6a0', 18); part({ type: 'text', text: 'BLOCKED!', x: p.x, y: p.y - 140, size: 26, color: '#7fbf5a', life: 1 }); sfx.thud(); return true; }
  return false;
}
function talentSavesLife(p) {
  if (p.secondLife) { p.secondLife = false; p.hp = 1; p.inv = 2.5; part({ type: 'text', text: 'SECOND HELPING!', x: p.x, y: p.y - 140, size: 26, color: '#ffe066', life: 1.3 }); sfx.parry(); return true; }
  return false;
}
function talentOnParry(p) {
  if (!talentOn(p, 'parryHeal')) return;
  p.parryCount = (p.parryCount || 0) + 1;
  if (p.parryCount % 3 === 0 && p.hp < (p.maxHp || 3)) { p.hp++; part({ type: 'text', text: '+1 HP', x: p.x, y: p.y - 140, size: 24, color: '#7fbf5a', life: 1 }); }
}
// per-frame talents (spiky dash)
function talentTick(p, dt) {
  if (p.spikeCd > 0) p.spikeCd -= dt;
  if (talentOn(p, 'spikeDash') && p.dashT > 0 && p.spikeCd <= 0 && game.boss.alive && game.state === 'fight') {
    const box = playerBox(p);
    if (game.boss.hurt().some(c => circRect(c, box))) { damageBoss(28 * powerOf(p), false, p); p.spikeCd = 0.5; burst(p.x + p.facing * 30, p.y - 50, 10, '#f1dcb0', 300); sfx.hit(); }
  }
}
function talentLine(c) { const tl = TALENTS[c]; return tl ? (levelOf(c) >= MAX_LEVEL ? '★ Talent: ' : '🔒 Lv10 talent: ') + tl.name + ' — ' + tl.desc : ''; }

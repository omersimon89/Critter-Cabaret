// ===== The Great Zoo — one story through every island =====
// Every boss on an island has to be beaten before the bridge to the next island opens,
// and every boss is part of the story about Baron Von Drizzle and Papa Chill.
// Island order: Curtain Call -> Sugarplum -> Bloom -> Jamboree -> Storm Peak -> the Ice Palace (Shvuta stays a secret).
'use strict';

// ---------- the islands ----------
ISLAND_ACTS[0].acts = ['gramophone', 'clock', 'kettle', 'mic'];
ISLAND_ACTS[1].acts = ['cake', 'magic', 'train', 'sky'];
ISLAND_ACTS[2].acts = ['flower', 'drum'];
ISLAND_ACTS[JAM_I].acts = ['scale', 'doll', 'magnet', 'pirate', 'ai'];
ISLAND_ACTS[3].acts = ['storm', 'jet'];
ISLAND_ACTS[3].after = JAM_I; // Storm Peak now waits for Jamboree Isle
for (const k of ['mic', 'sky', 'jet', 'pirate', 'ai']) delete EXTRA_ACT_ISLAND[k];

// the story order (the map's "next act" arrow, the credits and the ending parade follow it)
{
  const ORDER2 = ['gramophone', 'clock', 'kettle', 'mic', 'cake', 'magic', 'train', 'sky', 'flower', 'drum', 'scale', 'doll', 'magnet', 'pirate', 'ai', 'storm', 'jet'];
  const rest = ACT_ORDER.filter(k => !ORDER2.includes(k));
  ACT_ORDER.splice(0, ACT_ORDER.length, ...ORDER2, ...rest);
}

// an island where you already beat a boss stays open (so older saves never lose an island)
const _islandOpenC = islandOpen;
islandOpen = function (i) {
  if (_islandOpenC(i)) return true;
  return !!(typeof save !== 'undefined' && save.cleared && ISLAND_ACTS[i] && ISLAND_ACTS[i].acts.some(k => save.cleared[k]));
};
// Captain Jet Lag only takes off after the Baron is beaten (he is Papa Chill's pilot)
const _isUnlockedC = isUnlocked;
isUnlocked = function (type) {
  if (type === 'jet' && !save.allIslands && !save.cleared.storm && !save.cleared.jet) return false;
  return _isUnlockedC(type);
};
const _lockReasonC = lockReason;
lockReason = function (type) {
  if (type === 'jet' && _isUnlockedC('jet') && !save.cleared.storm) return 'Beat Baron Von Drizzle first';
  return _lockReasonC(type);
};

// ---------- the story ----------
Object.assign(SCENES, {
  intro: [
    ['narr', 'Welcome to the Great Zoo! On Curtain Call Isle stands the grandest show on the sea: the Critter Cabaret!'],
    ['narr', 'But tonight a storm cloud named Baron Von Drizzle rolled in and stole the Golden Spotlight.'],
    ['storm', 'Without the Spotlight, no show can go on! And every act on every island now performs for ME!'],
    ['hero', 'Not on my watch! I will win back every act, one show at a time.'],
    ['narr', 'Free every venue on an island, and the bridge to the next island will open. Break a leg!']
  ],
  // Curtain Call Isle
  post_gramophone: [['gramophone', 'Bravo... The Baron promised me a golden record. He lied about everything!'], ['narr', 'One act is free! The other venues on this island still play for the Baron.']],
  pre_mic: [['mic', 'Yo yo yo! The Baron gave me the hottest club on the island. Nobody beats MC Mike on the mic!'], ['hero', 'Then let us settle this with a battle!'], ['mic', 'Follow my rhymes, hit every arrow... if you can keep up!']],
  post_mic: [['mic', 'Mic drop... You got the rhythm, kid. Respect.'], ['mic', 'Word on the street: the Baron stole that Spotlight for somebody even colder than him. Stay frosty.']],
  // Sugarplum Isle
  pre_sky: [['sky', 'Good morning, sunshine! The Baron promised me a sky with no clouds ever again... except his own.'], ['hero', 'He lies to everyone! Why fight for him?'], ['sky', 'Because when the sun goes down... I am not so nice any more.']],
  post_sky: [['sky', 'What a day, what a night! You really brightened up my sky.'], ['sky', 'But look far to the north: those snow clouds are not the Baron\'s. Somebody else is pulling the strings.']],
  // Bloom Isle
  post_drum: [['drum', 'You kept time better than my whole band. But the Baron marched his clouds east, to Jamboree Isle!']],
  // Jamboree Isle
  pre_scale: [['scale', 'Order! Order! By order of Baron Von Drizzle, every star gets weighed in my court!'], ['hero', 'Then I hope I am light on my feet!'], ['scale', 'Mind the pans, defendant. One misstep and down you go!']],
  pre_doll: [['doll', 'Oh, a visitor! The Baron told me to keep you busy... There is always a little more of me inside, dear!'], ['hero', 'Then I will just keep going until I find the last one!']],
  pre_magnet: [['magnet', 'The Baron wants you stuck on this island forever. You will find me simply... irresistible!'], ['hero', 'Sorry, I am not that attracted to you.']],
  post_magnet: [['magnet', 'Positively beaten... and negatively happy about it.']],
  pre_pirate: [['narr', 'Enrique never talks about his family. Now we know why...'], ['pirate', 'Arr! So you are me little brother\'s new friend? The Baron paid me a whole chest of gold to sink you!'], ['pirate', 'And no popguns on MY ship. Swords only, landlubber!']],
  pre_ai: [['narr', 'The portal hums... and suddenly you are in the year 3000!'], ['ai', 'Hello, human. A cold voice from the past ordered me to stop you.'], ['hero', 'Then your math is about to have a bug!']],
  post_ai: [['ai', 'Error... error... You are more than the numbers said.'], ['ai', 'The cold voice belonged to a king made of ice. Take my helper robot, Byte. You will need help.']],
  // Storm Peak: the Baron, then Papa Chill's pilot
  post_storm: [
    ['storm', 'Fizzle... drizzle... Wait! Do not hurt me! I was only following orders!'],
    ['hero', 'Orders? From who?!'],
    ['storm', 'From Papa Chill, the Ice King! I stole the Spotlight for him, and he froze it deep inside his Ice Palace.'],
    ['storm', 'But nobody gets through his blizzard. Only his own pilot, Captain Jet Lag, flies that sky road...'],
    ['narr', 'Then we need that plane. The finale was only beginning!']
  ],
  pre_jet: [['jet', 'Welcome aboard Flight Jet Lag! Papa Chill booked me to keep you far away from his Ice Palace.'], ['hero', 'Then I am taking over this flight!'], ['jet', 'Only if you survive the trip! Today: Paris, London and Rome. Fasten your seat belts!']],
  post_jet: [['jet', 'Ladies and gentlemen, we have landed... in defeat. Fine, the sky road is yours.'], ['narr', 'With a loud CRACK, a frozen bridge stretched out of the clouds. The way to the Ice Palace was open!']],
  // the secret boss
  pre_shvuta: [
    ['shvuta', 'Ahlan! Welcome to my yard, little star! Want a lemon? Catch!'],
    ['hero', 'Wait... who are YOU?'],
    ['shvuta', 'Shvuta! The secret boss of the whole Great Zoo. Ready? Six... SEVEN!']
  ]
});

// the narrator cheers when the last boss of an island is beaten, whichever one it was
const ISLAND_DONE = {
  0: [['narr', 'Curtain Call Isle is free! The Baron\'s clouds drift away to Sugarplum Isle. The bridge is open!']],
  1: [['narr', 'Sugarplum Isle sparkles again! The storm rolls on to Bloom Isle. The bridge is open!']],
  2: [['narr', 'Bloom Isle is blooming! Follow the Baron east, over the bridge to Jamboree Isle.']],
  [JAM_I]: [['narr', 'Jamboree Isle is cheering! Only Storm Peak is left. The Baron is waiting at the top!']]
};
const _maybeStoryC = maybeStory;
maybeStory = function (id, then) {
  if (typeof id === 'string' && id.startsWith('post_') && SET.story && !(typeof NET !== 'undefined' && NET.role === 'guest')) {
    const type = id.slice(5), i = BOSSES[type] ? islandOfBoss(type) : -1, lines = ISLAND_DONE[i];
    save.story = save.story || {};
    if (lines && ISLAND_ACTS[i] && ISLAND_ACTS[i].acts.every(k => save.cleared[k]) && !save.story['isl_' + i]) {
      save.story['isl_' + i] = true;
      const combo = 'isl_' + i + '_' + type;
      SCENES[combo] = [...(save.story[id] ? [] : (SCENES[id] || [])), ...lines];
      save.story[id] = true;
      return _maybeStoryC(combo, then);
    }
  }
  return _maybeStoryC(id, then);
};
buildWorld();

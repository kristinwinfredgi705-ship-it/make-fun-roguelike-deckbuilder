// Ember Deck - card, relic and potion definitions.
// Every name, number and motif here is original to this game.
'use strict';
window.ED = window.ED || {};

// Card fields: cost, kind (attack/skill/power), rarity, target
// (enemy / all / self / none), art motif key, text builder, effect key.
// Effects are resolved in combat.js by `fx` so data stays declarative.
ED.CARD_DEFS = {
  spark_strike: { name: 'Spark Strike', cost: 1, kind: 'attack', rarity: 'starter', target: 'enemy', art: 'spark', fx: 'hit', dmg: 7, upDmg: 10 },
  ember_guard:  { name: 'Ember Guard', cost: 1, kind: 'skill', rarity: 'starter', target: 'self', art: 'shield', fx: 'block', block: 6, upBlock: 9 },
  kindle:       { name: 'Kindle', cost: 0, kind: 'skill', rarity: 'common', target: 'self', art: 'flame', fx: 'draw', draw: 1, upDraw: 2 },
  ash_dart:     { name: 'Ash Dart', cost: 0, kind: 'attack', rarity: 'common', target: 'enemy', art: 'dart', fx: 'hit', dmg: 4, upDmg: 6 },
  coal_toss:    { name: 'Coal Toss', cost: 1, kind: 'attack', rarity: 'common', target: 'enemy', art: 'coal', fx: 'hitBurn', dmg: 6, burn: 2, upDmg: 8, upBurn: 3 },
  soot_veil:    { name: 'Soot Veil', cost: 1, kind: 'skill', rarity: 'common', target: 'self', art: 'veil', fx: 'blockWeak', block: 5, upBlock: 8 },
  twin_cinders: { name: 'Twin Cinders', cost: 1, kind: 'attack', rarity: 'common', target: 'enemy', art: 'twin', fx: 'multi', dmg: 4, hits: 2, upDmg: 5 },
  bellows:      { name: 'Bellows', cost: 1, kind: 'skill', rarity: 'common', target: 'self', art: 'bellows', fx: 'energyDraw', energy: 1, draw: 1, upDraw: 2 },
  slag_wall:    { name: 'Slag Wall', cost: 2, kind: 'skill', rarity: 'common', target: 'self', art: 'wall', fx: 'block', block: 13, upBlock: 17 },
  poker_jab:    { name: 'Poker Jab', cost: 1, kind: 'attack', rarity: 'common', target: 'enemy', art: 'poker', fx: 'hitVuln', dmg: 5, vuln: 1, upDmg: 7, upVuln: 2 },
  cinder_rain:  { name: 'Cinder Rain', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'all', art: 'rain', fx: 'hitAll', dmg: 5, upDmg: 7 },
  furnace_heart:{ name: 'Furnace Heart', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self', art: 'heart', fx: 'strength', strength: 2, upStrength: 3 },
  smoke_step:   { name: 'Smoke Step', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self', art: 'smoke', fx: 'blockDraw', block: 6, draw: 1, upBlock: 8, upDraw: 2 },
  molten_edge:  { name: 'Molten Edge', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'enemy', art: 'blade', fx: 'hit', dmg: 15, upDmg: 19 },
  ash_phoenix:  { name: 'Ash Phoenix', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'all', art: 'phoenix', fx: 'hitAllBurn', dmg: 6, burn: 2, upDmg: 8, upBurn: 3 },
  iron_bark:    { name: 'Ironbark Mantle', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self', art: 'bark', fx: 'plating', plating: 3, upPlating: 4 },
  stoke:        { name: 'Stoke the Coals', cost: 0, kind: 'skill', rarity: 'uncommon', target: 'self', art: 'stoke', fx: 'energy', energy: 1, upEnergy: 2, exhaust: true },
  glass_dagger: { name: 'Glass Dagger', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'enemy', art: 'glass', fx: 'hitIfVuln', dmg: 8, bonus: 6, upDmg: 10, upBonus: 8 },
  emberfeast:   { name: 'Emberfeast', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self', art: 'feast', fx: 'healBlock', heal: 4, block: 4, upHeal: 6, upBlock: 6 },
  kiln_blast:   { name: 'Kiln Blast', cost: 3, kind: 'attack', rarity: 'rare', target: 'all', art: 'kiln', fx: 'hitAll', dmg: 16, upDmg: 20 },
  starforge:    { name: 'Starforge Oath', cost: 2, kind: 'power', rarity: 'rare', target: 'self', art: 'star', fx: 'starforge', strength: 3, plating: 2, upStrength: 4, upPlating: 3 },
  phoenix_reign:{ name: 'Phoenix Reign', cost: 2, kind: 'attack', rarity: 'rare', target: 'enemy', art: 'phoenix', fx: 'hitBurn', dmg: 12, burn: 5, upDmg: 15, upBurn: 7 },
  time_ember:   { name: 'Borrowed Ember', cost: 0, kind: 'skill', rarity: 'rare', target: 'self', art: 'hour', fx: 'energyDraw', energy: 2, draw: 1, upEnergy: 2, upDraw: 2, exhaust: true },
  obsidian_ram: { name: 'Obsidian Ram', cost: 2, kind: 'attack', rarity: 'rare', target: 'enemy', art: 'ram', fx: 'hitBlock', dmg: 11, block: 8, upDmg: 14, upBlock: 11 },
  wildfire:     { name: 'Wildfire Waltz', cost: 1, kind: 'attack', rarity: 'rare', target: 'all', art: 'wildfire', fx: 'multiAll', dmg: 3, hits: 3, upDmg: 4 },
  // --- archetype payoffs added in the polish pass: Burn, Thorns, tempo ---
  backdraft:    { name: 'Backdraft', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'enemy', art: 'flame', fx: 'hitPerBurn', dmg: 6, perBurn: 3, upDmg: 8, upPerBurn: 4 },
  ash_mantle:   { name: 'Ash Mantle', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self', art: 'veil', fx: 'thorns', thorns: 3, upThorns: 5 },
  rekindle:     { name: 'Rekindle', cost: 1, kind: 'skill', rarity: 'common', target: 'self', art: 'heart', fx: 'healPerBurn', heal: 2, block: 4, upHeal: 3, upBlock: 6 },
  ember_siphon: { name: 'Ember Siphon', cost: 1, kind: 'skill', rarity: 'rare', target: 'self', art: 'hour', fx: 'siphon', draw: 2, upDraw: 3 },
  ash_curse:    { name: 'Ashen Curse', cost: 1, kind: 'skill', rarity: 'curse', target: 'none', art: 'curse', fx: 'curse', unplayable: true },
};

ED.RARITY_COLORS = {
  starter: '#9db4c8', common: '#c8d2dc', uncommon: '#57c7e3',
  rare: '#ffb84d', curse: '#8a6bb8',
};
ED.KIND_COLORS = { attack: '#c0392b', skill: '#2471a3', power: '#7d3c98' };

let cardUid = 1;
ED.makeCard = function (id, upgraded) {
  return { uid: cardUid++, id: id, upgraded: !!upgraded };
};
ED.cardDef = function (card) { return ED.CARD_DEFS[card.id]; };
ED.cardName = function (card) {
  return ED.CARD_DEFS[card.id].name + (card.upgraded ? '+' : '');
};
// Numeric field honouring the upgraded value when present.
ED.cardNum = function (card, field) {
  const d = ED.CARD_DEFS[card.id];
  if (card.upgraded) {
    const up = 'up' + field.charAt(0).toUpperCase() + field.slice(1);
    if (d[up] !== undefined) return d[up];
  }
  return d[field] || 0;
};

ED.cardText = function (card) {
  const d = ED.CARD_DEFS[card.id];
  const n = function (f) { return ED.cardNum(card, f); };
  switch (d.fx) {
    case 'hit': return 'Deal ' + n('dmg') + ' damage.';
    case 'hitBurn': return 'Deal ' + n('dmg') + ' damage.\nApply ' + n('burn') + ' Burn.';
    case 'hitVuln': return 'Deal ' + n('dmg') + ' damage.\nApply ' + n('vuln') + ' Vulnerable.';
    case 'hitIfVuln': return 'Deal ' + n('dmg') + ' damage.\n+' + n('bonus') + ' if target is Vulnerable.';
    case 'hitBlock': return 'Deal ' + n('dmg') + ' damage.\nGain ' + n('block') + ' Block.';
    case 'multi': return 'Deal ' + n('dmg') + ' damage ' + d.hits + ' times.';
    case 'hitAll': return 'Deal ' + n('dmg') + ' damage to ALL enemies.';
    case 'hitAllBurn': return 'Deal ' + n('dmg') + ' to ALL.\nApply ' + n('burn') + ' Burn to ALL.';
    case 'multiAll': return 'Deal ' + n('dmg') + ' to ALL, ' + d.hits + ' times.';
    case 'block': return 'Gain ' + n('block') + ' Block.';
    case 'blockWeak': return 'Gain ' + n('block') + ' Block.\nALL enemies Weak 1.';
    case 'blockDraw': return 'Gain ' + n('block') + ' Block.\nDraw ' + n('draw') + '.';
    case 'draw': return 'Draw ' + n('draw') + ' card' + (n('draw') > 1 ? 's' : '') + '.';
    case 'energy': return 'Gain ' + n('energy') + ' Energy.\nExhaust.';
    case 'energyDraw': return 'Gain ' + n('energy') + ' Energy.\nDraw ' + n('draw') + '.' + (d.exhaust ? '\nExhaust.' : '');
    case 'strength': return 'Gain ' + n('strength') + ' Strength.';
    case 'plating': return 'Gain ' + n('plating') + ' Plating\n(Block each turn).';
    case 'starforge': return 'Gain ' + n('strength') + ' Strength\nand ' + n('plating') + ' Plating.';
    case 'healBlock': return 'Heal ' + n('heal') + ' HP.\nGain ' + n('block') + ' Block.';
    case 'hitPerBurn': return 'Deal ' + n('dmg') + ' damage.\n+' + n('perBurn') + ' per Burn\non the target.';
    case 'thorns': return 'Gain ' + n('thorns') + ' Thorns\n(attackers take\nthat much damage).';
    case 'healPerBurn': return 'Heal ' + n('heal') + ' HP per Burn\non ALL enemies.\nGain ' + n('block') + ' Block.';
    case 'siphon': return 'Draw ' + n('draw') + ' cards.\nGain 1 Energy if you\ndrew an Attack.';
    case 'curse': return 'Unplayable.\nIt just sits there,\nbeing ash.';
    default: return '';
  }
};

ED.starterDeck = function () {
  const ids = ['spark_strike', 'spark_strike', 'spark_strike', 'spark_strike',
    'ember_guard', 'ember_guard', 'ember_guard', 'ember_guard',
    'kindle', 'coal_toss'];
  return ids.map(function (id) { return ED.makeCard(id, false); });
};

ED.REWARD_POOL = Object.keys(ED.CARD_DEFS).filter(function (id) {
  const r = ED.CARD_DEFS[id].rarity;
  return r === 'common' || r === 'uncommon' || r === 'rare';
});

// Build archetype a card feeds, shown on the reward screen so a draft
// pick is a deckbuilding decision, not a guess.
ED.cardArchetype = function (id) {
  const burn = ['coal_toss', 'ash_phoenix', 'phoenix_reign', 'backdraft', 'rekindle', 'wildfire'];
  const guard = ['ember_guard', 'soot_veil', 'slag_wall', 'smoke_step', 'iron_bark', 'ash_mantle', 'obsidian_ram', 'emberfeast'];
  const tempo = ['kindle', 'bellows', 'stoke', 'time_ember', 'ember_siphon', 'ash_dart', 'twin_cinders'];
  const power = ['furnace_heart', 'starforge', 'molten_edge', 'kiln_blast', 'glass_dagger', 'poker_jab', 'cinder_rain'];
  if (burn.indexOf(id) >= 0) return '🔥 BURN build';
  if (guard.indexOf(id) >= 0) return '🛡 GUARD build';
  if (tempo.indexOf(id) >= 0) return '≋ TEMPO build';
  if (power.indexOf(id) >= 0) return '⚔ POWER build';
  return '✦ FLEX pick';
};

// Weighted draw of `count` distinct reward cards; elites skew rarer.
// Pity rule: an elite/boss draft always offers at least one uncommon+,
// and a normal draft never offers three commons in a row.
ED.rollRewardCards = function (rng, count, elite) {
  const picked = [];
  const weights = elite
    ? { common: 20, uncommon: 50, rare: 30 }
    : { common: 55, uncommon: 35, rare: 10 };
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    let roll = rng() * 100;
    let rarity = 'common';
    for (const r of ['common', 'uncommon', 'rare']) {
      if (roll < weights[r]) { rarity = r; break; }
      roll -= weights[r];
    }
    const pool = ED.REWARD_POOL.filter(function (id) {
      return ED.CARD_DEFS[id].rarity === rarity && picked.indexOf(id) < 0;
    });
    if (pool.length) picked.push(pool[Math.floor(rng() * pool.length)]);
  }
  const allCommon = picked.every(function (id) {
    return ED.CARD_DEFS[id].rarity === 'common';
  });
  if (allCommon && picked.length) {
    const upgradePool = ED.REWARD_POOL.filter(function (id) {
      const r = ED.CARD_DEFS[id].rarity;
      return (elite ? (r === 'uncommon' || r === 'rare') : r === 'uncommon') &&
        picked.indexOf(id) < 0;
    });
    if (upgradePool.length) {
      picked[picked.length - 1] =
        upgradePool[Math.floor(rng() * upgradePool.length)];
    }
  }
  return picked;
};

ED.RELICS = [
  { id: 'brass_lung', name: 'Brass Lung', icon: '◎', text: '+1 Energy on turn 1 of each combat.' },
  { id: 'ember_crown', name: 'Ember Crown', icon: '♛', text: 'Start each combat with 2 Strength.' },
  { id: 'ashen_amulet', name: 'Ashen Amulet', icon: '✦', text: 'Draw 1 extra card each turn.' },
  { id: 'kiln_brick', name: 'Kiln Brick', icon: '▦', text: 'Start each combat with 8 Block.' },
  { id: 'moth_lantern', name: 'Moth Lantern', icon: '☀', text: 'Heal 3 HP after each combat.' },
  { id: 'gilded_tongs', name: 'Gilded Tongs', icon: '⚒', text: 'Earn 40% more gold.' },
  { id: 'phoenix_pin', name: 'Phoenix Pin', icon: '♨', text: 'Once per run, survive death at 12 HP.' },
  { id: 'soot_boots', name: 'Soot Boots', icon: '≋', text: 'First attack each combat deals +6.' },
  { id: 'coal_heart', name: 'Coal Heart', icon: '♥', text: '+12 Max HP.' },
  { id: 'mirror_shard', name: 'Mirror Shard', icon: '◇', text: 'Enemies start combat Weak 1.' },
];

ED.POTIONS = [
  { id: 'fire_flask', name: 'Fire Flask', icon: '♨', color: '#ff7a3c', text: 'Deal 14 damage to ALL enemies.' },
  { id: 'iron_tonic', name: 'Iron Tonic', icon: '🛡', color: '#7fb2d9', text: 'Gain 14 Block.' },
  { id: 'swift_elixir', name: 'Swift Elixir', icon: '≋', color: '#8be08b', text: 'Gain 2 Energy, draw 2.' },
  { id: 'ember_brew', name: 'Ember Brew', icon: '♥', color: '#ff9db0', text: 'Heal 12 HP.' },
];
ED.potionDef = function (id) {
  return ED.POTIONS.find(function (p) { return p.id === id; });
};
ED.relicDef = function (id) {
  return ED.RELICS.find(function (r) { return r.id === id; });
};

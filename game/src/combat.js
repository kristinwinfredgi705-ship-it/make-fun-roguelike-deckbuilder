// Ember Deck - combat rules: turns, energy, draw/discard, damage.
// The run object (main.js) owns hp/gold/deck; a combat object owns
// piles, energy and enemies. Rendering only reads these.
'use strict';
window.ED = window.ED || {};

ED.newRun = function (rng) {
  return {
    rng: rng,
    hp: 72, maxHp: 72, gold: 99,
    deck: ED.starterDeck(),
    relics: [], potions: ['fire_flask'],
    floor: 0, wins: 0, elites: 0, cardsPlayed: 0, damageDealt: 0,
    phoenixUsed: false,
    map: ED.generateMap(rng),
    nodeId: null,
  };
};
ED.hasRelic = function (run, id) { return run.relics.indexOf(id) >= 0; };

ED.startCombat = function (run, node) {
  const rng = run.rng;
  const ids = ED.encounterFor(rng, node.floor, node.type);
  const combat = {
    node: node,
    enemies: ids.map(function (id) { return ED.spawnEnemy(rng, id, node.floor); }),
    drawPile: ED.shuffle(rng, run.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1,
    playerBlock: 0, strength: 0, plating: 0, thorns: 0, weak: 0, vulnerable: 0,
    shake: 0,
    selected: -1, busy: false, over: false, won: false,
    firstAttackDone: false, log: '',
  };
  if (ED.hasRelic(run, 'brass_lung')) combat.energy += 1;
  if (ED.hasRelic(run, 'ember_crown')) combat.strength += 2;
  if (ED.hasRelic(run, 'kiln_brick')) combat.playerBlock += 8;
  if (ED.hasRelic(run, 'mirror_shard')) {
    for (const e of combat.enemies) e.weak += 1;
  }
  for (const e of combat.enemies) ED.chooseIntent(rng, e);
  ED.drawCards(run, combat, 5 + (ED.hasRelic(run, 'ashen_amulet') ? 1 : 0));
  combat.log = node.type === 'boss'
    ? 'The Ember Tyrant rises. End the climb!'
    : 'Enemies telegraph their intents — plan around them.';
  return combat;
};

ED.drawCards = function (run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = ED.shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      combat.log = 'Discard pile shuffled back into the deck.';
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
  ED.audio.draw();
};

// Damage to an enemy, honouring Vulnerable, Weak (on the attacker)
// and Block. Returns hp actually lost.
ED.damageEnemy = function (run, combat, enemy, base, fromCard) {
  let dmg = base;
  if (fromCard) {
    dmg += combat.strength;
    if (ED.hasRelic(run, 'soot_boots') && !combat.firstAttackDone) {
      dmg += 6;
      combat.firstAttackDone = true;
    }
  }
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  enemy.flash = 0.22;
  enemy.shake = 1;
  run.damageDealt += lost;
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
  }
  return { lost: lost, blocked: blocked };
};

ED.damagePlayer = function (run, combat, base, attacker) {
  let dmg = base + (attacker ? attacker.strength : 0);
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (combat.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(combat.playerBlock, dmg);
  combat.playerBlock -= blocked;
  const lost = dmg - blocked;
  run.hp -= lost;
  if (run.hp <= 0 && ED.hasRelic(run, 'phoenix_pin') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 12;
    combat.log = 'The Phoenix Pin flares — you refuse to fall!';
    ED.audio.heal();
  }
  return { lost: lost, blocked: blocked };
};

ED.aliveEnemies = function (combat) {
  return combat.enemies.filter(function (e) { return !e.dead; });
};

// Total telegraphed attack damage heading at the player this turn.
ED.incomingDamage = function (combat) {
  let total = 0;
  for (const e of ED.aliveEnemies(combat)) {
    total += ED.intentDamage(e, combat.vulnerable);
  }
  return total;
};

// Play hand[index] at target (enemy or null). Caller (main.js) has
// already checked cost and target choice; positions for floaters are
// passed in as a map from enemy uid to screen point.
ED.playCard = function (run, combat, index, target, points, playerPoint) {
  const card = combat.hand[index];
  const d = ED.cardDef(card);
  const n = function (f) { return ED.cardNum(card, f); };
  combat.energy -= d.cost;
  combat.hand.splice(index, 1);
  combat.selected = -1;
  run.cardsPlayed++;
  ED.audio.playCard();
  const hitOne = function (enemy, base) {
    const r = ED.damageEnemy(run, combat, enemy, base, true);
    const p = points[enemy.uid] || { x: 900, y: 300 };
    ED.addFloater(p.x, p.y - 110, r.lost > 0 ? '-' + r.lost : 'BLOCKED',
      r.lost > 0 ? '#ffd23c' : '#9db4c8', r.lost >= 15 ? 44 : 31);
    ED.burst(p.x, p.y - 30, '#ffb84d', r.lost >= 15 ? 24 : 12);
    if (r.lost >= 15) combat.shake = Math.max(combat.shake, 0.35);
    if (enemy.dead) ED.burst(p.x, p.y - 40, '#ffe08a', 30);
    ED.audio.hit();
  };
  const all = ED.aliveEnemies(combat);
  switch (d.fx) {
    case 'hit': hitOne(target, n('dmg')); break;
    case 'hitBurn':
      hitOne(target, n('dmg'));
      target.burn += n('burn');
      break;
    case 'hitVuln':
      hitOne(target, n('dmg'));
      target.vulnerable += n('vuln');
      break;
    case 'hitIfVuln':
      hitOne(target, n('dmg') + (target.vulnerable > 0 ? n('bonus') : 0));
      break;
    case 'hitBlock':
      hitOne(target, n('dmg'));
      combat.playerBlock += n('block');
      ED.audio.block();
      break;
    case 'multi':
      for (let i = 0; i < d.hits; i++) if (!target.dead) hitOne(target, n('dmg'));
      break;
    case 'hitAll': for (const e of all) hitOne(e, n('dmg')); break;
    case 'hitAllBurn':
      for (const e of all) { hitOne(e, n('dmg')); e.burn += n('burn'); }
      break;
    case 'multiAll':
      for (let i = 0; i < d.hits; i++) {
        for (const e of ED.aliveEnemies(combat)) hitOne(e, n('dmg'));
      }
      break;
    case 'block': case 'blockWeak': case 'blockDraw':
      combat.playerBlock += n('block');
      ED.addFloater(playerPoint.x, playerPoint.y - 120, '+' + n('block') + ' BLOCK', '#5dade2', 26);
      ED.audio.block();
      if (d.fx === 'blockWeak') for (const e of all) e.weak += 1;
      if (d.fx === 'blockDraw') ED.drawCards(run, combat, n('draw'));
      break;
    case 'draw': ED.drawCards(run, combat, n('draw')); break;
    case 'energy': combat.energy += n('energy'); break;
    case 'energyDraw':
      combat.energy += n('energy');
      ED.drawCards(run, combat, n('draw'));
      break;
    case 'strength':
      combat.strength += n('strength');
      ED.addFloater(playerPoint.x, playerPoint.y - 120, '+' + n('strength') + ' STR', '#f5b041', 27);
      break;
    case 'plating':
      combat.plating += n('plating');
      ED.addFloater(playerPoint.x, playerPoint.y - 120, '+' + n('plating') + ' PLATING', '#5dade2', 25);
      break;
    case 'starforge':
      combat.strength += n('strength');
      combat.plating += n('plating');
      ED.addFloater(playerPoint.x, playerPoint.y - 120, 'STARFORGED!', '#ffd23c', 30);
      break;
    case 'healBlock':
      run.hp = Math.min(run.maxHp, run.hp + n('heal'));
      combat.playerBlock += n('block');
      ED.addFloater(playerPoint.x, playerPoint.y - 120, '+' + n('heal') + ' HP', '#7fd08b', 27);
      ED.audio.heal();
      break;
    case 'hitPerBurn': {
      const bonus = (target.burn || 0) * n('perBurn');
      hitOne(target, n('dmg') + bonus);
      if (bonus > 0) {
        const p = points[target.uid] || { x: 900, y: 300 };
        ED.addFloater(p.x, p.y - 158, 'BACKDRAFT +' + bonus, '#ff8c42', 24);
        ED.audio.burn();
      }
      break;
    }
    case 'thorns':
      combat.thorns += n('thorns');
      ED.addFloater(playerPoint.x, playerPoint.y - 120,
        '+' + n('thorns') + ' THORNS', '#c9a7ff', 26);
      ED.audio.power();
      break;
    case 'healPerBurn': {
      let totalBurn = 0;
      for (const e of all) totalBurn += e.burn || 0;
      const healed = Math.min(run.maxHp - run.hp, totalBurn * n('heal'));
      run.hp += healed;
      combat.playerBlock += n('block');
      ED.addFloater(playerPoint.x, playerPoint.y - 120,
        '+' + healed + ' HP · +' + n('block') + ' BLOCK', '#7fd08b', 25);
      ED.audio.heal();
      break;
    }
    case 'siphon': {
      const before = combat.hand.length;
      ED.drawCards(run, combat, n('draw'));
      const drewAttack = combat.hand.slice(before).some(function (c) {
        return ED.cardDef(c).kind === 'attack';
      });
      if (drewAttack) {
        combat.energy += 1;
        ED.addFloater(playerPoint.x, playerPoint.y - 120, '+1 ENERGY', '#ffd23c', 27);
        ED.audio.energy();
      }
      break;
    }
    default: break;
  }
  if (d.kind === 'power' && d.fx !== 'thorns') ED.audio.power();
  if (d.fx === 'hitBurn' || d.fx === 'hitAllBurn') ED.audio.burn();
  if (d.fx === 'energy' || d.fx === 'energyDraw') ED.audio.energy();
  if (d.kind === 'power' || d.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  combat.log = 'Played ' + ED.cardName(card) + '.';
  ED.checkCombatEnd(run, combat);
};

ED.usePotion = function (run, combat, index, points, playerPoint) {
  const id = run.potions[index];
  if (!id || combat.over) return;
  run.potions.splice(index, 1);
  if (id === 'fire_flask') {
    for (const e of ED.aliveEnemies(combat)) {
      const r = ED.damageEnemy(run, combat, e, 14, false);
      const p = points[e.uid] || { x: 900, y: 300 };
      ED.addFloater(p.x, p.y - 110, '-' + r.lost, '#ff8c42', 34);
      ED.burst(p.x, p.y - 30, '#ff6b35', 18);
    }
    ED.audio.hit();
  } else if (id === 'iron_tonic') {
    combat.playerBlock += 14;
    ED.addFloater(playerPoint.x, playerPoint.y - 120, '+14 BLOCK', '#5dade2', 27);
    ED.audio.block();
  } else if (id === 'swift_elixir') {
    combat.energy += 2;
    ED.drawCards(run, combat, 2);
  } else if (id === 'ember_brew') {
    run.hp = Math.min(run.maxHp, run.hp + 12);
    ED.addFloater(playerPoint.x, playerPoint.y - 120, '+12 HP', '#7fd08b', 28);
    ED.audio.heal();
  }
  combat.log = 'Used ' + ED.potionDef(id).name + '.';
  ED.checkCombatEnd(run, combat);
};

ED.checkCombatEnd = function (run, combat) {
  if (combat.over) return;
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
  } else if (!ED.aliveEnemies(combat).length) {
    combat.over = true;
    combat.won = true;
  }
};

// End the player's turn: discard hand, enemies act on their intents,
// burn ticks, statuses decay, then a fresh hand and energy.
ED.endTurn = function (run, combat, points, playerPoint) {
  if (combat.over || combat.busy) return;
  combat.discardPile = combat.discardPile.concat(combat.hand);
  combat.hand = [];
  combat.selected = -1;
  for (const enemy of ED.aliveEnemies(combat)) {
    const it = enemy.intent;
    const p = points[enemy.uid] || { x: 900, y: 300 };
    // Burn ticks BEFORE the enemy acts, so a burning enemy can die
    // on its own turn and never get its telegraphed move off.
    if (enemy.burn > 0 && !enemy.dead) {
      enemy.hp -= enemy.burn;
      enemy.flash = 0.22;
      ED.addFloater(p.x, p.y - 150, '🔥 -' + enemy.burn, '#ff8c42', 28);
      ED.burst(p.x, p.y - 30, '#ff6b35', 14);
      ED.audio.burn();
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) {
        enemy.dead = true;
        enemy.hp = 0;
        ED.addFloater(p.x, p.y - 190, 'BURNED DOWN!', '#ffd23c', 26);
      }
    }
    if (enemy.dead) {
      if (enemy.vulnerable > 0) enemy.vulnerable--;
      if (enemy.weak > 0) enemy.weak--;
      continue;
    }
    if (it.kind === 'attack') {
      const hits = it.hits || 1;
      for (let i = 0; i < hits; i++) {
        const r = ED.damagePlayer(run, combat, it.dmg, enemy);
        ED.addFloater(playerPoint.x, playerPoint.y - 130,
          r.lost > 0 ? '-' + r.lost : 'BLOCKED',
          r.lost > 0 ? '#ff8a7a' : '#9db4c8', 32);
        if (r.lost > 0) {
          ED.audio.hurt();
          combat.shake = Math.max(combat.shake, 0.3);
        } else ED.audio.block();
        // Thorns reflect per hit, even into Block.
        if (combat.thorns > 0 && !enemy.dead) {
          const tr = ED.damageEnemy(run, combat, enemy, combat.thorns, false);
          ED.addFloater(p.x, p.y - 110, '🌵 -' + tr.lost, '#c9a7ff', 24);
          ED.audio.thorns();
        }
        if (run.hp <= 0) break;
      }
      ED.burst(playerPoint.x, playerPoint.y - 30, '#e74c3c', 12);
    } else if (it.kind === 'block') {
      enemy.block += it.block;
      ED.addFloater(p.x, p.y - 110, '+' + it.block + ' BLOCK', '#5dade2', 24);
    } else if (it.kind === 'buff') {
      enemy.strength += it.strength;
      ED.addFloater(p.x, p.y - 110, '+' + it.strength + ' STR', '#f5b041', 26);
    } else if (it.kind === 'curse') {
      combat.discardPile.push(ED.makeCard('ash_curse', false));
      combat.vulnerable += 1;
      ED.addFloater(playerPoint.x, playerPoint.y - 130, 'CURSED!', '#af7ac5', 30);
      ED.audio.curse();
    }
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    if (enemy.weak > 0) enemy.weak--;
    if (run.hp <= 0) break;
  }
  ED.checkCombatEnd(run, combat);
  if (combat.over) return;
  combat.turn++;
  combat.energy = combat.maxEnergy;
  combat.playerBlock = combat.plating;
  if (combat.vulnerable > 0) combat.vulnerable--;
  if (combat.weak > 0) combat.weak--;
  for (const e of ED.aliveEnemies(combat)) ED.chooseIntent(run.rng, e);
  ED.drawCards(run, combat, 5 + (ED.hasRelic(run, 'ashen_amulet') ? 1 : 0));
  combat.log = 'Turn ' + combat.turn + ' — read the new intents.';
};

// Rewards after a won fight.
ED.combatRewards = function (run, node) {
  const rng = run.rng;
  let gold = node.type === 'boss' ? 120
    : node.type === 'elite' ? 55 + Math.floor(rng() * 30)
    : 18 + Math.floor(rng() * 22);
  if (ED.hasRelic(run, 'gilded_tongs')) gold = Math.floor(gold * 1.4);
  const unowned = ED.RELICS.filter(function (r) { return !ED.hasRelic(run, r.id); });
  let relic = null;
  if ((node.type === 'elite' || node.type === 'boss') && unowned.length) {
    relic = unowned[Math.floor(rng() * unowned.length)].id;
  }
  let potion = null;
  if (rng() < 0.4 && run.potions.length < 3) {
    potion = ED.POTIONS[Math.floor(rng() * ED.POTIONS.length)].id;
  }
  return {
    gold: gold,
    cards: ED.rollRewardCards(rng, 3, node.type !== 'battle'),
    relic: relic,
    potion: potion,
  };
};

ED.grantRelic = function (run, id) {
  if (!id || ED.hasRelic(run, id)) return;
  run.relics.push(id);
  if (id === 'coal_heart') {
    run.maxHp += 12;
    run.hp += 12;
  }
};

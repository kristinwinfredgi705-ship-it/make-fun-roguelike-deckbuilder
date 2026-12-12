// Ember Deck - enemy roster and intent patterns.
// Intents are telegraphed: the player always sees the next move.
'use strict';
window.ED = window.ED || {};

// art: which code-drawn creature render.js paints.
// moves: weighted intent table; kind = attack/block/buff/curse/multi.
ED.ENEMY_DEFS = {
  cinder_imp: {
    name: 'Cinder Imp', hp: [24, 30], art: 'imp', scale: 0.92,
    body: '#b84a2e', belly: '#f2a65a', glow: '#ffd23c',
    moves: [
      { kind: 'attack', dmg: 7, w: 3 },
      { kind: 'attack', dmg: 5, hits: 2, w: 2 },
      { kind: 'buff', strength: 2, w: 1 },
    ],
  },
  ash_hound: {
    name: 'Ash Hound', hp: [30, 38], art: 'hound', scale: 1.0,
    body: '#5d5a66', belly: '#9a94a6', glow: '#ff8c42',
    moves: [
      { kind: 'attack', dmg: 9, w: 3 },
      { kind: 'attack', dmg: 6, hits: 2, w: 2 },
      { kind: 'block', block: 8, w: 1 },
    ],
  },
  slag_golem: {
    name: 'Slag Golem', hp: [52, 64], art: 'golem', scale: 1.18,
    body: '#4a4238', belly: '#7a6a52', glow: '#ffb84d',
    moves: [
      { kind: 'attack', dmg: 13, w: 3 },
      { kind: 'block', block: 14, w: 2 },
      { kind: 'buff', strength: 3, w: 1 },
    ],
  },
  moth_witch: {
    name: 'Moth Witch', hp: [38, 46], art: 'witch', scale: 1.02,
    body: '#4e3a63', belly: '#8a6bb8', glow: '#c9a7ff',
    moves: [
      { kind: 'attack', dmg: 8, w: 2 },
      { kind: 'curse', w: 2 },
      { kind: 'buff', strength: 2, w: 1 },
      { kind: 'block', block: 10, w: 1 },
    ],
  },
  furnace_knight: {
    name: 'Furnace Knight', hp: [68, 80], art: 'knight', scale: 1.12,
    body: '#3c4450', belly: '#6b7686', glow: '#ff6b35',
    moves: [
      { kind: 'attack', dmg: 15, w: 3 },
      { kind: 'attack', dmg: 8, hits: 2, w: 2 },
      { kind: 'block', block: 16, w: 2 },
    ],
  },
  ember_tyrant: {
    name: 'The Ember Tyrant', hp: [165, 165], art: 'tyrant', scale: 1.45,
    body: '#6e2418', belly: '#c85a2e', glow: '#ffe08a',
    moves: [
      { kind: 'attack', dmg: 17, w: 3 },
      { kind: 'attack', dmg: 9, hits: 3, w: 2 },
      { kind: 'buff', strength: 3, w: 1 },
      { kind: 'curse', w: 1 },
      { kind: 'block', block: 20, w: 1 },
    ],
  },
};

// Encounter tables by depth band. Boss floor is fixed.
ED.encounterFor = function (rng, floor, kind) {
  if (kind === 'boss') return ['ember_tyrant'];
  if (kind === 'elite') {
    const elites = floor < 7
      ? [['furnace_knight'], ['slag_golem', 'cinder_imp']]
      : [['furnace_knight', 'moth_witch'], ['slag_golem', 'slag_golem']];
    return elites[Math.floor(rng() * elites.length)];
  }
  const early = [['cinder_imp'], ['ash_hound'], ['cinder_imp', 'cinder_imp']];
  const mid = [['ash_hound', 'cinder_imp'], ['moth_witch'], ['slag_golem'],
    ['ash_hound', 'ash_hound']];
  const late = [['moth_witch', 'ash_hound'], ['slag_golem', 'cinder_imp'],
    ['furnace_knight'], ['moth_witch', 'moth_witch']];
  const table = floor <= 3 ? early : (floor <= 8 ? mid : late);
  return table[Math.floor(rng() * table.length)];
};

let enemyUid = 1;
ED.spawnEnemy = function (rng, id, floor) {
  const d = ED.ENEMY_DEFS[id];
  const span = d.hp[1] - d.hp[0];
  const hp = d.hp[0] + Math.floor(rng() * (span + 1)) + Math.floor(floor * 0.8);
  return {
    uid: enemyUid++, id: id, name: d.name, art: d.art, scale: d.scale,
    body: d.body, belly: d.belly, glow: d.glow,
    hp: hp, maxHp: hp, block: 0, strength: 0,
    vulnerable: 0, weak: 0, burn: 0,
    intent: null, lastKind: null, flash: 0, shake: 0, dead: false,
  };
};

// Pick next intent; avoid three identical kinds in a row, and a boss
// under half health leans into its heavy attacks.
ED.chooseIntent = function (rng, enemy) {
  const d = ED.ENEMY_DEFS[enemy.id];
  let pool = d.moves.slice();
  if (enemy.lastKind && rng() < 0.65) {
    const varied = pool.filter(function (m) { return m.kind !== enemy.lastKind; });
    if (varied.length) pool = varied;
  }
  let total = 0;
  for (const m of pool) {
    let w = m.w;
    if (enemy.id === 'ember_tyrant' && enemy.hp < enemy.maxHp / 2 && m.kind === 'attack') w *= 2;
    total += w;
  }
  let roll = rng() * total;
  let move = pool[0];
  for (const m of pool) {
    let w = m.w;
    if (enemy.id === 'ember_tyrant' && enemy.hp < enemy.maxHp / 2 && m.kind === 'attack') w *= 2;
    if (roll < w) { move = m; break; }
    roll -= w;
  }
  enemy.intent = Object.assign({}, move);
  enemy.lastKind = move.kind;
  return enemy.intent;
};

// Damage one intent will actually deal to the player this turn,
// honouring the attacker's Strength/Weak and the player's Vulnerable.
// This is the single source of truth for both the pill and the
// INCOMING banner, so the numbers can never disagree.
ED.intentDamage = function (enemy, playerVulnerable) {
  const it = enemy.intent;
  if (!it || it.kind !== 'attack' || enemy.dead) return 0;
  let per = Math.max(0, it.dmg + enemy.strength);
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  if (playerVulnerable > 0) per = Math.floor(per * 1.5);
  return per * (it.hits || 1);
};

// Short readable intent label with the TOTAL spelled out, e.g.
// "⚔ ATK 5×2 = 10", "🛡 BLOCK 14", "☠ CURSE +VULN".
ED.intentLabel = function (enemy) {
  const it = enemy.intent;
  if (!it) return '…';
  if (it.kind === 'attack') {
    const per = Math.max(0, it.dmg + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    if (it.hits && it.hits > 1) {
      return '⚔ ATK ' + shown + '×' + it.hits + ' = ' + shown * it.hits;
    }
    return '⚔ ATK ' + shown + (shown >= 15 ? ' !' : '');
  }
  if (it.kind === 'block') return '🛡 BLOCK ' + it.block;
  if (it.kind === 'buff') return '⬆ BUFF +' + it.strength + ' STR';
  if (it.kind === 'curse') return '☠ CURSE +VULN';
  return it.kind.toUpperCase();
};
ED.intentColor = function (enemy) {
  const k = enemy.intent && enemy.intent.kind;
  if (k === 'attack') return '#e74c3c';
  if (k === 'block') return '#5dade2';
  if (k === 'buff') return '#f5b041';
  return '#af7ac5';
};

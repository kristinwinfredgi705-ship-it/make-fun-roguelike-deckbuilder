// Ember Deck - seeded random numbers and the branching room map.
// A run is a climb: 12 floors of rooms, then the Tyrant at the top.
'use strict';
window.ED = window.ED || {};

// Small deterministic PRNG so ?seed= reproduces a run exactly.
ED.makeRng = function (seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
ED.shuffle = function (rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
};

ED.NODE_META = {
  battle: { icon: '⚔', label: 'Battle', color: '#e67e5a' },
  elite:  { icon: '♛', label: 'Elite', color: '#f5b041' },
  rest:   { icon: '♨', label: 'Rest', color: '#7fd08b' },
  shop:   { icon: '$', label: 'Shop', color: '#ffd23c' },
  event:  { icon: '?', label: 'Event', color: '#af7ac5' },
  boss:   { icon: '☠', label: 'BOSS', color: '#e74c3c' },
  start:  { icon: '▲', label: 'Start', color: '#9db4c8' },
};

ED.TOTAL_FLOORS = 12; // floors 1..12, then boss floor 13

// Build floors bottom-to-top. Each floor has 2-4 rooms in lanes;
// edges connect a room to the nearest rooms on the next floor, so
// every path is a real choice and every room is reachable.
ED.generateMap = function (rng) {
  const floors = [];
  let uid = 1;
  const start = {
    id: uid++, floor: 0, lane: 1.5, type: 'start', next: [], visited: true,
  };
  floors.push([start]);
  for (let f = 1; f <= ED.TOTAL_FLOORS; f++) {
    const count = f === 1 ? 3 : 2 + Math.floor(rng() * 3); // 2..4
    const lanes = ED.shuffle(rng, [0, 1, 2, 3]).slice(0, count).sort();
    const row = lanes.map(function (lane) {
      return {
        id: uid++, floor: f, lane: lane,
        type: ED.rollNodeType(rng, f), next: [], visited: false,
      };
    });
    // Guarantee the rhythm of a run: a rest before the boss climb,
    // an early shop, and elites only once the deck can handle them.
    if (f === 11) row[0].type = 'rest';
    if (f === 4 && !row.some(function (n) { return n.type === 'shop'; })) row[0].type = 'shop';
    if (f < 4) row.forEach(function (n) { if (n.type === 'elite') n.type = 'battle'; });
    floors.push(row);
  }
  const boss = {
    id: uid++, floor: ED.TOTAL_FLOORS + 1, lane: 1.5, type: 'boss',
    next: [], visited: false,
  };
  floors.push([boss]);

  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    for (const node of here) {
      const sorted = above.slice().sort(function (a, b) {
        return Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane);
      });
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55 &&
          Math.abs(sorted[1].lane - node.lane) <= 1.6) {
        node.next.push(sorted[1].id);
      }
    }
    // No orphan rooms: anything unreachable gets an edge from below.
    for (const target of above) {
      const reached = here.some(function (n) { return n.next.indexOf(target.id) >= 0; });
      if (!reached) {
        const nearest = here.slice().sort(function (a, b) {
          return Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane);
        })[0];
        nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const row of floors) for (const n of row) byId[n.id] = n;
  return { floors: floors, byId: byId, startId: start.id, bossId: boss.id };
};

ED.rollNodeType = function (rng, floor) {
  const r = rng();
  if (floor === 1) return 'battle';
  if (r < 0.46) return 'battle';
  if (r < 0.58) return floor >= 4 ? 'elite' : 'battle';
  if (r < 0.70) return 'event';
  if (r < 0.82) return 'rest';
  if (r < 0.92) return 'shop';
  return 'battle';
};

// Screen position of a node inside the map panel (floor 0 at bottom).
ED.nodePos = function (node, panel) {
  const topFloor = ED.TOTAL_FLOORS + 1;
  const x = panel.x + panel.w * (0.14 + 0.24 * node.lane);
  const y = panel.y + panel.h - 46 -
    (panel.h - 110) * (node.floor / topFloor);
  return { x: x, y: y };
};

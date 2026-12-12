// Ember Deck - heads-up display: bars, piles, energy, intents, buttons.
'use strict';
window.ED = window.ED || {};

// Clickable regions, rebuilt every frame by whoever draws them.
ED.ui = { buttons: [], mouseX: -99, mouseY: -99 };
ED.ui.reset = function () { ED.ui.buttons = []; };
ED.ui.add = function (x, y, w, h, action, data) {
  ED.ui.buttons.push({ x: x, y: y, w: w, h: h, action: action, data: data });
};
ED.ui.hit = function (mx, my) {
  for (let i = ED.ui.buttons.length - 1; i >= 0; i--) {
    const b = ED.ui.buttons[i];
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
  }
  return null;
};
ED.ui.hovering = function (x, y, w, h) {
  return ED.ui.mouseX >= x && ED.ui.mouseX <= x + w &&
    ED.ui.mouseY >= y && ED.ui.mouseY <= y + h;
};

ED.drawButton = function (ctx, x, y, w, h, label, action, data, style) {
  style = style || {};
  const hover = ED.ui.hovering(x, y, w, h);
  ED.roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = style.fill || (hover ? '#a84a24' : '#7a3418');
  ctx.fill();
  ctx.strokeStyle = hover ? '#ffe08a' : (style.stroke || '#ffb84d');
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  ED.text(ctx, label, x + w / 2, y + h / 2 + 1, style.size || 21,
    style.color || '#fff3e0', 'center', 800);
  ED.ui.add(x, y, w, h, action, data);
};

ED.hpBar = function (ctx, x, y, w, hp, maxHp, block) {
  ED.roundRect(ctx, x, y, w, 22, 9);
  ctx.fillStyle = 'rgba(10,6,14,0.8)';
  ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    ED.roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 18, 7);
    ctx.fillStyle = frac > 0.35 ? '#c0392b' : '#e74c3c';
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(245,234,217,0.5)';
  ctx.lineWidth = 1.5;
  ED.roundRect(ctx, x, y, w, 22, 9);
  ctx.stroke();
  ED.text(ctx, hp + ' / ' + maxHp, x + w / 2, y + 12, 15, '#ffffff', 'center', 800);
  if (block > 0) {
    ctx.fillStyle = '#5dade2';
    ctx.beginPath(); ctx.arc(x - 4, y + 11, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d6eaf8'; ctx.lineWidth = 2; ctx.stroke();
    ED.text(ctx, String(block), x - 4, y + 12, 15, '#10222e', 'center', 900);
  }
};

// Intent pill above an enemy: the most important label on screen.
// Heavy attacks (15+) get a filled red pill so danger reads at a glance.
ED.intentPill = function (ctx, enemy, cx, y, time) {
  const label = ED.intentLabel(enemy);
  const heavy = ED.intentDamage(enemy, 0) >= 15;
  ctx.font = '800 19px Georgia, serif';
  const w = ctx.measureText(label).width + 38;
  if (heavy) {
    const pulse = 0.72 + Math.sin((time || 0) * 6) * 0.2;
    ED.roundRect(ctx, cx - w / 2 - 4, y - 4, w + 8, 42, 21);
    ctx.fillStyle = 'rgba(231,76,60,' + pulse * 0.4 + ')';
    ctx.fill();
  }
  ED.roundRect(ctx, cx - w / 2, y, w, 34, 17);
  ctx.fillStyle = heavy ? 'rgba(122,26,18,0.95)' : 'rgba(16,10,22,0.88)';
  ctx.fill();
  ctx.strokeStyle = ED.intentColor(enemy);
  ctx.lineWidth = heavy ? 3.5 : 2.5;
  ctx.stroke();
  ED.text(ctx, label, cx, y + 18, 19, '#ffffff', 'center', 800);
  ED.text(ctx, heavy ? '⚠ HEAVY INTENT' : 'INTENT', cx, y - 9, 10.5,
    heavy ? '#ff8a7a' : 'rgba(245,234,217,0.75)', 'center', 800);
};

// One-line threat summary under the log: what is coming, what your
// Block covers, and what will actually land. Turns lethal-red when
// the net damage would kill.
ED.incomingBanner = function (ctx, combat, run, cx, y) {
  const incoming = ED.incomingDamage(combat);
  const net = Math.max(0, incoming - combat.playerBlock);
  const lethal = net >= run.hp && incoming > 0;
  let label;
  if (incoming === 0) label = '✓ NO ATTACK INCOMING — play freely';
  else if (lethal) label = '☠ LETHAL: ' + incoming + ' incoming − ' +
    combat.playerBlock + ' block = ' + net + ' — BLOCK OR KILL!';
  else label = '⚔ INCOMING ' + incoming + '  ·  🛡 BLOCK ' +
    combat.playerBlock + '  ·  NET ' + net;
  ctx.font = '900 17px Georgia, serif';
  const w = ctx.measureText(label).width + 44;
  ED.roundRect(ctx, cx - w / 2, y, w, 34, 17);
  ctx.fillStyle = lethal ? 'rgba(122,26,18,0.95)'
    : incoming === 0 ? 'rgba(24,58,38,0.92)' : 'rgba(16,10,22,0.9)';
  ctx.fill();
  ctx.strokeStyle = lethal ? '#e74c3c' : incoming === 0 ? '#7fd08b' : '#ffb84d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ED.text(ctx, label, cx, y + 18, 17,
    lethal ? '#ffffff' : incoming === 0 ? '#b8ecc2' : '#ffe08a', 'center', 900);
  return lethal;
};

ED.statusLine = function (ctx, unit, cx, y) {
  const parts = [];
  if (unit.strength) parts.push('STR +' + unit.strength);
  if (unit.vulnerable) parts.push('VULN ' + unit.vulnerable);
  if (unit.weak) parts.push('WEAK ' + unit.weak);
  if (unit.burn) parts.push('🔥 BURN ' + unit.burn);
  if (unit.plating) parts.push('PLATING ' + unit.plating);
  if (unit.thorns) parts.push('🌵 THORNS ' + unit.thorns);
  if (!parts.length) return;
  ED.text(ctx, parts.join('   '), cx, y, 14.5, '#ffd9a0', 'center', 800);
};

// A card-back pile (draw / discard / deck) with its count.
ED.drawPile = function (ctx, x, y, label, count, action) {
  for (let i = 2; i >= 0; i--) {
    ED.roundRect(ctx, x + i * 3, y - i * 3, 74, 104, 9);
    ctx.fillStyle = i === 0 ? '#4a2c50' : '#38223e';
    ctx.fill();
    ctx.strokeStyle = '#ffb84d';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath(); ctx.arc(x + 40, y + 42, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath(); ctx.arc(x + 40, y + 42, 9, 0, Math.PI * 2); ctx.fill();
  ED.text(ctx, String(count), x + 40, y + 78, 24, '#ffffff', 'center', 900);
  ED.text(ctx, label, x + 40, y + 122, 14, '#f5ead9', 'center', 800);
  if (action) ED.ui.add(x, y - 8, 84, 124, action, null);
};

// Big energy orb: current / max, impossible to miss.
ED.energyOrb = function (ctx, x, y, energy, maxEnergy, time) {
  const pulse = 1 + Math.sin(time * 3) * 0.03;
  const glow = ctx.createRadialGradient(x, y, 6, x, y, 62 * pulse);
  glow.addColorStop(0, 'rgba(255,170,60,0.85)');
  glow.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 62 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e67e22';
  ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ED.text(ctx, energy + '/' + maxEnergy, x, y - 4, 27, '#2a1408', 'center', 900);
  ED.text(ctx, 'ENERGY', x, y + 20, 12.5, '#2a1408', 'center', 900);
  // Filled/empty pips under the orb: energy readable without numbers.
  const pips = Math.max(maxEnergy, energy);
  for (let i = 0; i < pips; i++) {
    const px = x + (i - (pips - 1) / 2) * 20;
    ctx.fillStyle = i < energy ? '#ffd23c' : 'rgba(245,234,217,0.25)';
    ctx.beginPath(); ctx.arc(px, y + 56, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(42,20,8,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
};

// Top strip shared by every in-run screen.
ED.topBar = function (ctx, run) {
  ED.panel(ctx, 14, 12, ED.W - 28, 56, 'rgba(18,12,26,0.88)');
  ED.text(ctx, 'EMBER DECK', 118, 41, 24, '#ffb84d', 'center', 900);
  ED.text(ctx, '♥ ' + run.hp + '/' + run.maxHp, 268, 41, 21,
    run.hp <= run.maxHp * 0.3 ? '#ff8a7a' : '#f5ead9', 'center', 800);
  ED.text(ctx, '● ' + run.gold + ' gold', 408, 41, 20, '#ffd23c', 'center', 800);
  ED.text(ctx, 'Floor ' + run.floor + ' / ' + (ED.TOTAL_FLOORS + 1), 560, 41, 20, '#f5ead9', 'center', 800);
  ED.text(ctx, 'Deck ' + run.deck.length + ' cards', 716, 41, 20, '#9db4c8', 'center', 800);
  // Relic icons with a count; hover names live in the map screen list.
  let rx = 846;
  for (const id of run.relics.slice(0, 8)) {
    const r = ED.relicDef(id);
    ctx.fillStyle = 'rgba(255,184,77,0.16)';
    ctx.beginPath(); ctx.arc(rx, 40, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 1.6; ctx.stroke();
    ED.text(ctx, r.icon, rx, 41, 17, '#ffd23c', 'center', 800);
    rx += 40;
  }
  if (!run.relics.length) ED.text(ctx, 'no relics yet', 900, 41, 15, 'rgba(245,234,217,0.55)', 'center', 600);
  // Potions, clickable in combat.
  let px = 1196;
  for (let i = run.potions.length - 1; i >= 0; i--) {
    const p = ED.potionDef(run.potions[i]);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(px, 40, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 1.8; ctx.stroke();
    ED.text(ctx, p.icon, px, 41, 15, '#241a30', 'center', 800);
    ED.ui.add(px - 18, 22, 36, 36, 'potion', i);
    px -= 42;
  }
  if (run.potions.length) ED.text(ctx, 'potions', px + 14, 41, 13, 'rgba(245,234,217,0.7)', 'right', 700);
};

// Mini climb track: where you are, and the boss waiting at the end.
ED.climbTrack = function (ctx, run, x, y, w) {
  ED.text(ctx, 'THE CLIMB → BOSS', x + w / 2, y - 14, 13, 'rgba(245,234,217,0.8)', 'center', 800);
  ctx.strokeStyle = 'rgba(245,234,217,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  const total = ED.TOTAL_FLOORS + 1;
  for (let f = 1; f <= total; f++) {
    const nx = x + (w * (f - 1)) / (total - 1);
    const isBoss = f === total;
    ctx.fillStyle = f < run.floor ? '#ffb84d' : (isBoss ? '#e74c3c' : '#4a3a55');
    ctx.beginPath(); ctx.arc(nx, y, isBoss ? 11 : 6, 0, Math.PI * 2); ctx.fill();
    if (isBoss) ED.text(ctx, '☠', nx, y + 1, 13, '#ffffff', 'center', 800);
    if (f === run.floor) {
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(nx, y, 11, 0, Math.PI * 2); ctx.stroke();
    }
  }
};

// Floating combat numbers and words.
ED.floaters = [];
ED.addFloater = function (x, y, str, color, size) {
  ED.floaters.push({ x: x, y: y, str: str, color: color || '#ffffff', size: size || 30, life: 1.15 });
};
ED.drawFloaters = function (ctx, dt) {
  ED.floaters = ED.floaters.filter(function (f) { return f.life > 0; });
  for (const f of ED.floaters) {
    f.life -= dt;
    f.y -= dt * 52;
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = '900 ' + f.size + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(16,8,10,0.85)';
    ctx.strokeText(f.str, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.str, f.x, f.y);
    ctx.globalAlpha = 1;
  }
};

// Sparks when something is hit.
ED.sparks = [];
ED.burst = function (x, y, color, count) {
  for (let i = 0; i < (count || 14); i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    ED.sparks.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.45 + Math.random() * 0.4, color: color || '#ffb84d',
      r: 2 + Math.random() * 3,
    });
  }
};
ED.drawSparks = function (ctx, dt) {
  ED.sparks = ED.sparks.filter(function (s) { return s.life > 0; });
  for (const s of ED.sparks) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 420 * dt;
    ctx.globalAlpha = Math.min(1, s.life * 2);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
};

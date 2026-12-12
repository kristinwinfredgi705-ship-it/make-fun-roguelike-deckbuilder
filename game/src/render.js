// Ember Deck - all painting: backdrop, creatures, cards, panels.
// Everything is drawn with canvas paths; there are no image assets.
'use strict';
window.ED = window.ED || {};
ED.W = 1280;
ED.H = 800;

ED.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
ED.panel = function (ctx, x, y, w, h, fill, stroke) {
  ED.roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill || 'rgba(24,18,28,0.82)';
  ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(255,184,77,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
};
ED.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color || '#f5ead9';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
};

// Drifting embers, generated once and wrapped around the screen.
ED.embers = [];
for (let i = 0; i < 90; i++) {
  ED.embers.push({
    x: Math.random() * ED.W, y: Math.random() * ED.H,
    r: 1 + Math.random() * 2.6, s: 12 + Math.random() * 30,
    sway: Math.random() * Math.PI * 2,
  });
}
ED.drawBackdrop = function (ctx, time, mood) {
  const g = ctx.createLinearGradient(0, 0, 0, ED.H);
  if (mood === 'map') { g.addColorStop(0, '#171226'); g.addColorStop(1, '#2b1a20'); }
  else if (mood === 'title') { g.addColorStop(0, '#120e24'); g.addColorStop(0.6, '#33182a'); g.addColorStop(1, '#57251c'); }
  else { g.addColorStop(0, '#1d1428'); g.addColorStop(0.55, '#33202c'); g.addColorStop(1, '#4a241c'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ED.W, ED.H);
  // Distant furnace towers and a low ember moon.
  ctx.fillStyle = 'rgba(255,214,150,0.22)';
  ctx.beginPath(); ctx.arc(1216, 168, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,170,80,0.85)';
  ctx.beginPath(); ctx.arc(1216, 168, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,10,22,0.85)';
  const towers = [[40, 300, 90], [150, 380, 70], [1010, 340, 80], [1160, 420, 90], [880, 260, 60]];
  for (const t of towers) {
    ctx.fillRect(t[0], ED.H - t[1], t[2], t[1]);
    ctx.beginPath();
    ctx.moveTo(t[0] - 8, ED.H - t[1]);
    ctx.lineTo(t[0] + t[2] / 2, ED.H - t[1] - 56);
    ctx.lineTo(t[0] + t[2] + 8, ED.H - t[1]);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,60,0.75)';
    for (let wy = ED.H - t[1] + 34; wy < ED.H - 60; wy += 44) {
      ctx.fillRect(t[0] + 14, wy, 10, 14);
      ctx.fillRect(t[0] + t[2] - 24, wy + 18, 10, 14);
    }
    ctx.fillStyle = 'rgba(16,10,22,0.85)';
  }
  // Ground glow.
  const gg = ctx.createRadialGradient(640, 820, 80, 640, 820, 760);
  gg.addColorStop(0, 'rgba(255,110,40,0.34)');
  gg.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(0, 0, ED.W, ED.H);
  // Rising embers.
  for (const e of ED.embers) {
    const y = ED.H - ((ED.H - e.y + time * e.s) % (ED.H + 20));
    const x = e.x + Math.sin(time * 0.9 + e.sway) * 14;
    ctx.fillStyle = 'rgba(255,' + (150 + Math.floor(60 * Math.sin(e.sway + time))) + ',60,0.75)';
    ctx.beginPath(); ctx.arc(x, y, e.r, 0, Math.PI * 2); ctx.fill();
  }
};

// ---- creatures (code-drawn, one painter per art kind) ----
ED.drawCreature = function (ctx, enemy, x, y, time) {
  const s = enemy.scale;
  const bob = Math.sin(time * 2 + enemy.uid * 1.7) * 5;
  const shake = enemy.shake > 0 ? (Math.random() - 0.5) * 14 * enemy.shake : 0;
  ctx.save();
  ctx.translate(x + shake, y + bob);
  ctx.scale(s, s);
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 92, 74, 16, 0, 0, Math.PI * 2); ctx.fill();
  const body = enemy.flash > 0 ? '#ffffff' : enemy.body;
  const belly = enemy.flash > 0 ? '#ffe9d6' : enemy.belly;
  const glow = enemy.glow;
  const eye = function (ex, ey, r) {
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0f0a';
    ctx.beginPath(); ctx.arc(ex, ey, r * 0.42, 0, Math.PI * 2); ctx.fill();
  };
  if (enemy.art === 'imp') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 26, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.ellipse(0, 44, 32, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 30, -42); ctx.quadraticCurveTo(dir * 78, -96, dir * 88, -44);
      ctx.quadraticCurveTo(dir * 58, -58, dir * 42, -22); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(dir * 60, 30, 16, 34, dir * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, -34, 40, 0, Math.PI * 2); ctx.fill();
    eye(-15, -40, 8); eye(15, -40, 8);
    ctx.strokeStyle = '#2a1208'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -18, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fff6e6';
    for (const tx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.moveTo(tx - 4, -8); ctx.lineTo(tx + 4, -8); ctx.lineTo(tx, 2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 40, 12 + Math.sin(time * 5) * 2, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.art === 'hound') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 34, 78, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.ellipse(6, 52, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    for (const lx of [-52, -30, 38, 60]) ctx.fillRect(lx, 58, 15, 38);
    ctx.beginPath(); ctx.ellipse(-72, -2, 38, 30, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-104, 12, 24, 15, 0.2, 0, Math.PI * 2); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-66 + dir * 16, -26); ctx.lineTo(-56 + dir * 26, -66); ctx.lineTo(-40 + dir * 10, -28);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = body; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(74, 16);
    ctx.quadraticCurveTo(112, -6 + Math.sin(time * 4) * 8, 104, -40); ctx.stroke();
    eye(-80, -10, 7);
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(-122, 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e6';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-112 + i * 11, 24); ctx.lineTo(-104 + i * 11, 24); ctx.lineTo(-108 + i * 11, 34);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,40,0.85)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(-34 + i * 20, 6 - Math.sin(time * 3 + i) * 3, 6, 13, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (enemy.art === 'golem') {
    ctx.fillStyle = body;
    ED.roundRect(ctx, -58, -34, 116, 118, 22); ctx.fill();
    ctx.fillStyle = belly;
    ED.roundRect(ctx, -40, -6, 80, 72, 16); ctx.fill();
    ctx.fillStyle = body;
    for (const dir of [-1, 1]) {
      ED.roundRect(ctx, dir * 58 - (dir > 0 ? 0 : 34), -52, 34, 104, 14); ctx.fill();
      ctx.beginPath(); ctx.arc(dir * 74, 62, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(dir * 34 - 16, 78, 32, 22);
    }
    ED.roundRect(ctx, -30, -82, 60, 54, 12); ctx.fill();
    eye(-14, -58, 7); eye(14, -58, 7);
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 28, 17 + Math.sin(time * 4) * 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,0.9)';
    ctx.beginPath(); ctx.arc(0, 28, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,60,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(-18, 4); ctx.lineTo(-30, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -14); ctx.lineTo(20, 10); ctx.lineTo(34, 44); ctx.stroke();
  } else if (enemy.art === 'witch') {
    ctx.fillStyle = 'rgba(138,107,184,0.5)';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 62, -18 + Math.sin(time * 3.4) * 7, 58, 30, dir * -0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(dir * 48, 26, 42, 20, dir * -0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-34, 88); ctx.quadraticCurveTo(-40, -10, -16, -44);
    ctx.lineTo(16, -44); ctx.quadraticCurveTo(40, -10, 34, 88);
    ctx.quadraticCurveTo(0, 70, -34, 88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.ellipse(0, 34, 20, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath(); ctx.arc(0, -56, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -72, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-26, -74); ctx.quadraticCurveTo(-6, -132, 26, -118);
    ctx.quadraticCurveTo(16, -92, 26, -74); ctx.closePath(); ctx.fill();
    eye(-9, -58, 5.5); eye(9, -58, 5.5);
    ctx.strokeStyle = '#5b3a6e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -44, 8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(38, 6 + Math.sin(time * 2.6) * 5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-40, 22 + Math.cos(time * 2.6) * 5, 7, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.art === 'knight' || enemy.art === 'tyrant') {
    const boss = enemy.art === 'tyrant';
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-46, 90); ctx.lineTo(-52, -28); ctx.quadraticCurveTo(0, -52, 52, -28);
    ctx.lineTo(46, 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = belly;
    ED.roundRect(ctx, -34, -26, 68, 76, 14); ctx.fill();
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 12, boss ? 20 : 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.95)';
    ctx.beginPath(); ctx.arc(0, 12, boss ? 10 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(dir * 56, -34, 24, 0, Math.PI * 2); ctx.fill();
      ED.roundRect(ctx, dir * 56 - 13, -34, 26, 78, 11); ctx.fill();
    }
    // Greatsword, tip down, ember edge.
    ctx.save();
    ctx.translate(78, 6); ctx.rotate(0.32);
    ctx.fillStyle = '#c8d2dc'; ctx.fillRect(-5, -70, 10, 118);
    ctx.fillStyle = glow; ctx.fillRect(-1.5, -70, 3, 118);
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-17, 46, 34, 8);
    ctx.fillRect(-4, 54, 8, 24);
    ctx.restore();
    // Shield.
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.moveTo(-92, -16); ctx.lineTo(-52, -16); ctx.lineTo(-56, 44);
    ctx.quadraticCurveTo(-72, 66, -88, 44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = glow; ctx.lineWidth = 3; ctx.stroke();
    // Helm with plume / crown of horns.
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(0, -64, 30, Math.PI, 0); ctx.fill();
    ctx.fillRect(-30, -66, 60, 30);
    ctx.fillStyle = '#14100e';
    ctx.fillRect(-20, -58, 40, 7);
    ctx.fillStyle = glow;
    ctx.fillRect(-16, -57, 9, 4); ctx.fillRect(7, -57, 9, 4);
    if (boss) {
      ctx.fillStyle = '#e8dcc8';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 24, -88);
        ctx.quadraticCurveTo(dir * 72, -128, dir * 84, -84);
        ctx.quadraticCurveTo(dir * 52, -96, dir * 30, -70);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = glow;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 13 - 6, -92); ctx.lineTo(i * 13, -118 - (2 - Math.abs(i)) * 8);
        ctx.lineTo(i * 13 + 6, -92); ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(0, -94);
      ctx.quadraticCurveTo(34, -116, 44, -84);
      ctx.quadraticCurveTo(20, -88, 6, -78);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
};

// The player: a hooded ember-keeper with a lantern staff.
ED.drawKeeper = function (ctx, x, y, time, flash) {
  const bob = Math.sin(time * 2.2) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 96, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = flash > 0 ? '#ffffff' : '#2e4a5e';
  ctx.beginPath();
  ctx.moveTo(-42, 92); ctx.quadraticCurveTo(-48, -6, -20, -46);
  ctx.lineTo(20, -46); ctx.quadraticCurveTo(48, -6, 42, 92);
  ctx.quadraticCurveTo(0, 76, -42, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = flash > 0 ? '#ffe9d6' : '#3f6b84';
  ctx.beginPath(); ctx.ellipse(0, 36, 24, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(-26, 18, 52, 9);
  ctx.fillStyle = '#ffd23c';
  ctx.fillRect(-7, 17, 14, 11);
  // Hood and face.
  ctx.fillStyle = flash > 0 ? '#ffffff' : '#24404f';
  ctx.beginPath(); ctx.arc(0, -58, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -52, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath(); ctx.arc(-7, -54, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -54, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -44, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#e67e5a';
  ctx.beginPath(); ctx.arc(-13, -46, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -46, 4.5, 0, Math.PI * 2); ctx.fill();
  // Lantern staff.
  ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(44, 88); ctx.lineTo(58, -66); ctx.stroke();
  const flicker = 13 + Math.sin(time * 7) * 2;
  const lg = ctx.createRadialGradient(58, -80, 2, 58, -80, 52);
  lg.addColorStop(0, 'rgba(255,210,90,0.95)');
  lg.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(58, -80, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ED.roundRect(ctx, 44, -98, 28, 36, 5); ctx.fill();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(58, -80, flicker * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

// ---- card illustration motifs, drawn inside the art window ----
ED.drawCardArt = function (ctx, motif, x, y, w, h, time) {
  ctx.save();
  ED.roundRect(ctx, x, y, w, h, 8);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2b1e3a'); g.addColorStop(1, '#5e2a1c');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,170,80,0.5)';
  ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.26, h * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.translate(x + w / 2, y + h / 2);
  const u = Math.min(w, h) / 100;
  ctx.scale(u, u);
  const flame = function (fx, fy, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 34 * s);
    ctx.quadraticCurveTo(fx + 20 * s, fy - 6 * s, fx + 12 * s, fy + 18 * s);
    ctx.quadraticCurveTo(fx, fy + 30 * s, fx - 12 * s, fy + 18 * s);
    ctx.quadraticCurveTo(fx - 20 * s, fy - 6 * s, fx, fy - 34 * s);
    ctx.fill();
  };
  const blade = function (angle) {
    ctx.save(); ctx.rotate(angle);
    ctx.fillStyle = '#d7e3ee';
    ctx.beginPath();
    ctx.moveTo(0, -46); ctx.lineTo(8, 22); ctx.lineTo(-8, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb84d'; ctx.fillRect(-1.6, -40, 3.2, 58);
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-18, 22, 36, 7); ctx.fillRect(-4, 29, 8, 18);
    ctx.restore();
  };
  switch (motif) {
    case 'spark': case 'dart': case 'glass': blade(0.5); flame(-26, 18, 0.7, '#ff8c42'); break;
    case 'blade': case 'poker': blade(-0.4); flame(28, 22, 0.8, '#ff6b35'); break;
    case 'shield': case 'wall': case 'bark':
      ctx.fillStyle = motif === 'bark' ? '#4a6b3a' : '#5dade2';
      ctx.beginPath();
      ctx.moveTo(0, -44); ctx.lineTo(34, -30); ctx.lineTo(30, 18);
      ctx.quadraticCurveTo(16, 42, 0, 48);
      ctx.quadraticCurveTo(-16, 42, -30, 18); ctx.lineTo(-34, -30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f5ead9'; ctx.lineWidth = 4; ctx.stroke();
      flame(0, 2, 0.85, '#ffd23c');
      break;
    case 'flame': case 'stoke': case 'heart': case 'feast':
      flame(0, 4, 1.5, '#ff6b35'); flame(0, 12, 1.0, '#ffb84d'); flame(0, 20, 0.55, '#ffe08a');
      break;
    case 'coal': case 'kiln':
      ctx.fillStyle = '#2c2622';
      for (const p of [[-22, 16, 24], [16, 20, 28], [0, -8, 26]]) {
        ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2); ctx.fill();
      }
      flame(0, -2, 0.9, '#ff8c42'); flame(-24, 12, 0.6, '#ffb84d');
      break;
    case 'veil': case 'smoke':
      ctx.fillStyle = 'rgba(200,210,220,0.75)';
      for (const p of [[-24, 14, 24], [8, -4, 30], [28, 20, 20], [-6, 26, 26]]) {
        ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2); ctx.fill();
      }
      eyeGlow(ctx);
      break;
    case 'twin':
      flame(-24, 6, 1.0, '#ff6b35'); flame(24, 6, 1.0, '#ffb84d');
      break;
    case 'bellows':
      ctx.fillStyle = '#8a5a3a';
      ctx.beginPath();
      ctx.moveTo(-40, -26); ctx.lineTo(28, -8); ctx.lineTo(28, 14); ctx.lineTo(-40, 30);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(-40, -4, 68, 8);
      flame(40, 2, 0.7, '#ffd23c');
      break;
    case 'rain': case 'wildfire':
      for (let i = 0; i < 7; i++) flame(-42 + i * 14, -18 + (i % 3) * 22, 0.55, i % 2 ? '#ffb84d' : '#ff6b35');
      break;
    case 'phoenix':
      ctx.fillStyle = '#ff8c42';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * 30, -8, 34, 15, dir * -0.6, 0, Math.PI * 2); ctx.fill();
      }
      flame(0, 10, 1.25, '#ffb84d'); flame(0, 18, 0.7, '#ffe08a');
      ctx.fillStyle = '#fff6e6';
      ctx.beginPath(); ctx.arc(0, -30, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e67e5a';
      ctx.beginPath(); ctx.moveTo(8, -32); ctx.lineTo(22, -27); ctx.lineTo(8, -22); ctx.closePath(); ctx.fill();
      break;
    case 'star':
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 18 : 44;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      flame(0, 8, 0.6, '#ff6b35');
      break;
    case 'hour':
      ctx.strokeStyle = '#d7e3ee'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -40); ctx.lineTo(24, -40); ctx.lineTo(-24, 40); ctx.lineTo(24, 40);
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(14, 34); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill();
      break;
    case 'ram':
      ctx.fillStyle = '#3a3444';
      ctx.beginPath(); ctx.ellipse(0, 8, 36, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.arc(dir * 30, -18, 18, dir > 0 ? 2.6 : -0.6, dir > 0 ? 5.4 : 2.2, dir < 0); ctx.stroke();
      }
      eyeGlow(ctx);
      break;
    case 'curse':
      ctx.fillStyle = '#4e3a63';
      ctx.beginPath(); ctx.arc(0, -6, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a7ff';
      ctx.beginPath(); ctx.arc(-12, -12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b1e3a';
      for (let i = 0; i < 4; i++) ctx.fillRect(-16 + i * 9, 12, 5, 16);
      break;
    default:
      flame(0, 4, 1.3, '#ff8c42');
  }
  function eyeGlow(c) {
    c.fillStyle = '#ffd23c';
    c.beginPath(); c.arc(-11, -4, 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(11, -4, 5, 0, Math.PI * 2); c.fill();
  }
  ctx.restore();
};

// One full card face at (x,y) top-left, size w x h.
ED.drawCard = function (ctx, card, x, y, w, h, opts) {
  opts = opts || {};
  const d = ED.cardDef(card);
  const rarity = ED.RARITY_COLORS[d.rarity];
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.lift ? 26 : 12;
  ctx.shadowOffsetY = opts.lift ? 14 : 6;
  ED.roundRect(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a2c44'); g.addColorStop(1, '#241a30');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffe08a' : rarity;
  ctx.lineWidth = opts.selected ? 4.5 : 3;
  ctx.stroke();
  // Name banner.
  ED.roundRect(ctx, x + 7, y + 7, w - 14, h * 0.145, 8);
  ctx.fillStyle = ED.KIND_COLORS[d.kind];
  ctx.fill();
  let nameSize = Math.max(12, w * 0.105);
  ctx.font = '800 ' + nameSize + 'px Georgia, serif';
  while (ctx.measureText(ED.cardName(card)).width > w - 26 && nameSize > 10) {
    nameSize -= 1;
    ctx.font = '800 ' + nameSize + 'px Georgia, serif';
  }
  ED.text(ctx, ED.cardName(card), x + w / 2, y + 7 + h * 0.073,
    nameSize, '#ffffff', 'center', 800);
  // Art window.
  ED.drawCardArt(ctx, d.art, x + 10, y + h * 0.175, w - 20, h * 0.38, opts.time || 0);
  ctx.strokeStyle = 'rgba(245,234,217,0.4)';
  ctx.lineWidth = 1.5;
  ED.roundRect(ctx, x + 10, y + h * 0.175, w - 20, h * 0.38, 8);
  ctx.stroke();
  // Type + rarity line.
  ED.text(ctx, d.kind.toUpperCase() + ' · ' + d.rarity.toUpperCase(),
    x + w / 2, y + h * 0.60, Math.max(10, w * 0.078), rarity, 'center', 800);
  // Rules text.
  const lines = ED.cardText(card).split('\n');
  const fs = Math.max(11.5, w * 0.093);
  lines.forEach(function (line, i) {
    ED.text(ctx, line, x + w / 2, y + h * 0.685 + i * fs * 1.28, fs, '#f5ead9', 'center', 600);
  });
  // Cost orb.
  ctx.fillStyle = opts.affordable === false ? '#6b6259' : '#ff8c42';
  ctx.beginPath(); ctx.arc(x + 4, y + 4, w * 0.135, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.5; ctx.stroke();
  ED.text(ctx, String(d.cost), x + 4, y + 5, w * 0.16, '#2a1408', 'center', 900);
  if (opts.keyHint) {
    ctx.fillStyle = 'rgba(16,10,22,0.85)';
    ctx.beginPath(); ctx.arc(x + w - 4, y + 4, w * 0.11, 0, Math.PI * 2); ctx.fill();
    ED.text(ctx, opts.keyHint, x + w - 4, y + 5, w * 0.12, '#ffd23c', 'center', 900);
  }
  if (opts.dim) {
    ED.roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = 'rgba(10,6,16,0.45)';
    ctx.fill();
  }
  ctx.restore();
};

// Ember Deck - WebAudio-synthesised sound. No audio files, ever.
'use strict';
window.ED = window.ED || {};

ED.audio = {
  ctx: null,
  muted: false,
  ensure: function () {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone: function (freq, dur, type, vol, slideTo, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },
  noise: function (dur, vol, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  },
  playCard: function () { this.noise(0.12, 0.08); this.tone(520, 0.14, 'triangle', 0.08, 880); },
  hit: function () { this.noise(0.16, 0.2); this.tone(160, 0.2, 'sawtooth', 0.1, 60); },
  block: function () { this.tone(240, 0.16, 'square', 0.06, 180); this.tone(480, 0.12, 'sine', 0.06); },
  hurt: function () { this.tone(220, 0.25, 'sawtooth', 0.12, 90); },
  draw: function () { this.noise(0.07, 0.05); },
  coin: function () { this.tone(990, 0.1, 'sine', 0.08); this.tone(1320, 0.16, 'sine', 0.08, null, 0.07); },
  heal: function () { this.tone(440, 0.3, 'sine', 0.08, 660); },
  curse: function () { this.tone(196, 0.5, 'triangle', 0.12, 98); },
  victory: function () {
    const notes = [523, 659, 784, 1047];
    for (let i = 0; i < notes.length; i++) this.tone(notes[i], 0.42, 'triangle', 0.11, null, i * 0.13);
  },
  defeat: function () {
    const notes = [392, 330, 262, 196];
    for (let i = 0; i < notes.length; i++) this.tone(notes[i], 0.5, 'triangle', 0.11, null, i * 0.18);
  },
  click: function () { this.tone(700, 0.06, 'sine', 0.05); },
  // Polish-pass additions: each combat verb now has its own voice.
  burn: function () {
    this.noise(0.28, 0.1);
    this.tone(880, 0.3, 'sawtooth', 0.045, 220);
  },
  power: function () {
    const notes = [392, 523, 659];
    for (let i = 0; i < notes.length; i++) {
      this.tone(notes[i], 0.34, 'triangle', 0.09, null, i * 0.09);
    }
  },
  thorns: function () { this.tone(1175, 0.14, 'square', 0.05, 784); },
  energy: function () { this.tone(659, 0.16, 'sine', 0.08, 988); },
  relic: function () {
    const notes = [784, 988, 1175, 1568];
    for (let i = 0; i < notes.length; i++) {
      this.tone(notes[i], 0.3, 'sine', 0.07, null, i * 0.08);
    }
  },
  mapMove: function () { this.noise(0.1, 0.05); this.tone(440, 0.14, 'triangle', 0.06, 587); },
  warning: function () {
    this.tone(233, 0.22, 'sawtooth', 0.07);
    this.tone(233, 0.22, 'sawtooth', 0.07, null, 0.26);
  },
};

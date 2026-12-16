// Every sound in the game is synthesised here with WebAudio: no sound files. Chimes
// that climb with each combo, a soft buzz for a miss, a shimmer for a hint, clock
// ticks when time runs short, fanfares, and a quiet ambient pad per scene with
// plucked notes from that scene's scale.

export class SoundBoard {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambience = null;
  }

  /** Browsers only allow sound after a user gesture; call this from one. */
  unlock() {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.connect(this.ctx.destination);
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(comp);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.6, this.ctx.currentTime, 0.05);
  }

  get ready() {
    return Boolean(this.ctx) && !this.muted;
  }

  /** One enveloped oscillator note. */
  tone({ freq, type = 'sine', at = 0, dur = 0.2, vol = 0.2, slideTo = null, attack = 0.008, dest = null }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(dest ?? this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A burst of filtered noise, for thuds and whooshes. */
  noise({ at = 0, dur = 0.2, vol = 0.15, freq = 900, q = 1, type = 'bandpass', sweepTo = null }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
    const length = Math.ceil(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  /** A find: a bright three-note chime, a step higher for every link in the combo. */
  found(combo) {
    if (!this.ready) return;
    const steps = [0, 2, 4, 7, 9, 12, 14, 16];
    const base = 523.25 * 2 ** (steps[Math.min(steps.length - 1, combo - 1)] / 12);
    [0, 4, 7].forEach((semi, i) => {
      this.tone({ freq: base * 2 ** (semi / 12), type: 'triangle', at: i * 0.055, dur: 0.5, vol: 0.2 });
      this.tone({ freq: base * 2 * 2 ** (semi / 12), type: 'sine', at: i * 0.055, dur: 0.35, vol: 0.05 });
    });
    this.noise({ dur: 0.12, vol: 0.05, freq: 6000, q: 0.7, type: 'highpass' });
  }

  miss() {
    if (!this.ready) return;
    this.tone({ freq: 160, type: 'square', dur: 0.22, vol: 0.09, slideTo: 92 });
    this.tone({ freq: 168, type: 'sawtooth', dur: 0.18, vol: 0.05, slideTo: 100 });
    this.noise({ dur: 0.14, vol: 0.12, freq: 300, q: 1.2 });
  }

  repeat() {
    if (!this.ready) return;
    this.tone({ freq: 880, type: 'sine', dur: 0.08, vol: 0.06 });
  }

  hint() {
    if (!this.ready) return;
    this.noise({ dur: 0.6, vol: 0.06, freq: 500, q: 2, sweepTo: 3200 });
    [0, 5, 9, 14].forEach((semi, i) => this.tone({ freq: 659 * 2 ** (semi / 12), type: 'sine', at: 0.08 + i * 0.07, dur: 0.6, vol: 0.07 }));
  }

  refused() {
    if (!this.ready) return;
    this.tone({ freq: 300, type: 'triangle', dur: 0.1, vol: 0.07 });
    this.tone({ freq: 250, type: 'triangle', at: 0.09, dur: 0.12, vol: 0.07 });
  }

  /** A clock tick, louder and higher in the final seconds. */
  tick(urgent) {
    if (!this.ready) return;
    this.tone({ freq: urgent ? 1760 : 1320, type: 'square', dur: 0.04, vol: urgent ? 0.05 : 0.025, attack: 0.002 });
  }

  click() {
    if (!this.ready) return;
    this.tone({ freq: 660, type: 'triangle', dur: 0.07, vol: 0.07 });
  }

  cleared() {
    if (!this.ready) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => this.tone({ freq: f, type: 'triangle', at: i * 0.09, dur: 0.45, vol: 0.16 }));
    [523.25, 659.25, 783.99].forEach((f) => this.tone({ freq: f, type: 'sine', at: 0.5, dur: 1.4, vol: 0.09, attack: 0.05 }));
  }

  timeUp() {
    if (!this.ready) return;
    [392, 349.2, 311.1, 261.6].forEach((f, i) => this.tone({ freq: f, type: 'triangle', at: i * 0.17, dur: 0.4, vol: 0.14 }));
    this.noise({ at: 0.6, dur: 0.5, vol: 0.05, freq: 200, q: 0.8, type: 'lowpass' });
  }

  finale() {
    if (!this.ready) return;
    const run = [523.25, 587.3, 659.25, 783.99, 880, 1046.5];
    run.forEach((f, i) => this.tone({ freq: f, type: 'triangle', at: i * 0.08, dur: 0.4, vol: 0.14 }));
    [261.6, 329.6, 392, 523.25].forEach((f) => this.tone({ freq: f, type: 'sine', at: 0.55, dur: 2.2, vol: 0.08, attack: 0.08 }));
  }

  /** A quiet pad on the scene's root with plucks from its scale every couple of seconds. */
  startAmbience(mood) {
    this.stopAmbience();
    if (!this.ctx || !mood) return;
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(0.06, ctx.currentTime, 1.2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    bus.connect(filter).connect(this.master);
    const oscs = [0, 7, 12].map((semi, i) => {
      const o = ctx.createOscillator();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.value = (mood.root / 2) * 2 ** (semi / 12);
      o.detune.value = (i - 1) * 6;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.5 : 0.22;
      o.connect(g).connect(bus);
      o.start();
      return o;
    });
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
    let step = 0;
    const timer = setInterval(() => {
      if (!this.ready) return;
      step++;
      const degree = mood.scale[(step * 3 + Math.floor(Math.random() * 3)) % mood.scale.length];
      const octave = Math.random() < 0.3 ? 2 : 1;
      this.tone({ freq: mood.root * octave * 2 ** (degree / 12), type: mood.wave, dur: 1.4, vol: 0.6, attack: 0.01, dest: bus });
    }, 1900);
    this.ambience = { bus, oscs: [...oscs, lfo], timer };
  }

  stopAmbience() {
    if (!this.ambience || !this.ctx) return;
    const { bus, oscs, timer } = this.ambience;
    clearInterval(timer);
    bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    for (const o of oscs) o.stop(this.ctx.currentTime + 1.5);
    this.ambience = null;
  }
}

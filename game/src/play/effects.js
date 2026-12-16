// Everything drawn over the pictures that is not the scene itself: the ring that
// draws itself round each find with its number badge, sparks, the red cross of a
// miss, floating score text, panel shake, the hint ring and the end-of-time reveal.

import { TAU } from '../core/paint.js';

const GOLD = '#ffd447';
const INK = 'rgba(20,14,36,0.85)';
const easeOut = (t) => 1 - (1 - t) ** 3;

export class EffectLayer {
  constructor() {
    this.clear();
  }

  clear() {
    this.markers = [];
    this.misses = [];
    this.sparks = [];
    this.texts = [];
    this.reveals = [];
    this.shakes = { left: -9, right: -9 };
  }

  /** A found difference: its ring on both pictures, drawn in over a third of a second. */
  markFound(diff, order, now, instant = false) {
    this.markers.push({ x: diff.x, y: diff.y, ...ringSize(diff), order, born: instant ? now - 5 : now });
    if (instant) return;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + Math.random() * 0.3;
      const speed = 60 + Math.random() * 120;
      this.sparks.push({ x: diff.x, y: diff.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, born: now, life: 0.55 + Math.random() * 0.35, size: 1.5 + Math.random() * 2.5, hue: i % 3 });
    }
  }

  markMiss(x, y, side, now) {
    this.misses.push({ x, y, side, born: now });
    this.shakes[side] = now;
  }

  floatText(x, y, text, color, now) {
    this.texts.push({ x, y, text, color, born: now });
  }

  /** At time-up, the differences left unfound pulse in red so the player learns them. */
  revealMissed(diffs, now) {
    this.reveals = diffs.map((d) => ({ x: d.x, y: d.y, ...ringSize(d), born: now }));
  }

  /** The panel offset of a short shake after a miss. */
  shakeOffset(side, now) {
    const t = now - this.shakes[side];
    if (t > 0.32) return [0, 0];
    const fall = 1 - t / 0.32;
    return [Math.sin(t * 70) * 7 * fall, Math.cos(t * 55) * 2 * fall];
  }

  prune(now) {
    this.sparks = this.sparks.filter((s) => now - s.born < s.life);
    this.misses = this.misses.filter((m) => now - m.born < 1.1);
    this.texts = this.texts.filter((t) => now - t.born < 1.2);
  }

  draw(ctx, side, now) {
    for (const r of this.reveals) drawReveal(ctx, r, now);
    for (const m of this.markers) drawMarker(ctx, m, now);
    for (const s of this.sparks) drawSpark(ctx, s, now);
    for (const m of this.misses) drawMiss(ctx, m, side, now);
    for (const t of this.texts) drawFloatText(ctx, t, now);
  }
}

/** The ring drawn round a difference: a little larger than its zone, never tiny. */
function ringSize(d) {
  const ry = Math.max(16, d.r + 5);
  const rx = Math.max(16, d.r * (d.aspect ?? 1) + 5);
  return { rx, ry };
}

function drawMarker(ctx, m, now) {
  const t = Math.min(1, (now - m.born) / 0.38);
  const pop = 1 + 0.3 * (1 - easeOut(Math.min(1, (now - m.born) / 0.5))) ** 2;
  const rx = m.rx * pop;
  const ry = m.ry * pop;
  const sweep = easeOut(t) * TAU;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + sweep);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + sweep);
  ctx.stroke();
  if (t >= 1) {
    const bx = m.x + rx * 0.72;
    const by = m.y - ry * 0.72;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(bx, by, 9.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(bx, by, 7.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1d0a';
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(m.order), bx, by + 0.5);
  }
  ctx.restore();
}

function drawSpark(ctx, s, now) {
  const t = (now - s.born) / s.life;
  const x = s.x + s.vx * t * s.life * (1 - t * 0.5);
  const y = s.y + s.vy * t * s.life * (1 - t * 0.5) + 30 * t * t;
  ctx.globalAlpha = 1 - t;
  ctx.fillStyle = s.hue === 0 ? '#fff6c9' : s.hue === 1 ? GOLD : '#7cf0d0';
  ctx.beginPath();
  ctx.arc(x, y, s.size * (1 - t * 0.6), 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMiss(ctx, m, side, now) {
  const t = (now - m.born) / 1.1;
  const own = m.side === side;
  const size = 9 + 4 * (1 - Math.min(1, t * 4));
  ctx.save();
  ctx.globalAlpha = (1 - t) * (own ? 1 : 0.45);
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(m.x - size, m.y - size); ctx.lineTo(m.x + size, m.y + size);
  ctx.moveTo(m.x + size, m.y - size); ctx.lineTo(m.x - size, m.y + size);
  ctx.stroke();
  ctx.strokeStyle = '#ff4d5e';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();
}

function drawFloatText(ctx, f, now) {
  const t = (now - f.born) / 1.2;
  ctx.save();
  ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  const y = f.y - 22 - 30 * easeOut(Math.min(1, t * 1.4));
  ctx.strokeText(f.text, f.x, y);
  ctx.fillStyle = f.color;
  ctx.fillText(f.text, f.x, y);
  ctx.restore();
}

function drawReveal(ctx, r, now) {
  const t = now - r.born;
  const pulse = 1 + 0.08 * Math.sin(t * 6);
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -t * 20;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(r.x, r.y, r.rx * pulse, r.ry * pulse, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#ff5f6d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

/** The hint ring: it closes in from wide, then breathes until it times out. */
export function drawHintRing(ctx, hint, elapsed) {
  const age = elapsed - hint.born;
  const left = hint.until - elapsed;
  const close = easeOut(Math.min(1, age / 0.7));
  const r = hint.r * (1.8 - 0.8 * close) * (1 + 0.04 * Math.sin(age * 5));
  const alpha = Math.min(1, left / 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(hint.x, hint.y, r * 0.2, hint.x, hint.y, r);
  g.addColorStop(0, 'rgba(110,240,210,0)');
  g.addColorStop(1, 'rgba(110,240,210,0.22)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r, 0, TAU);
  ctx.fill();
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = age * 24;
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#6ef0d2';
  ctx.stroke();
  ctx.restore();
}

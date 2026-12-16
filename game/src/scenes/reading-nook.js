// Reading Nook: a lamplit room on a winter night. A tall bookshelf of separately
// painted books, a window onto the moon, an armchair, a clock, framed pictures, a
// sleepy cat on the rug. The last and subtlest hunt of the tour.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillGradientRect, glow, strokeLine, strokeCurve, TAU } from '../core/paint.js';
import { shade } from '../core/color.js';
import { paintMoon, paintTwinkle, paintCat, paintSteam, paintTeapot } from './shared-painters.js';

const SHELF = { x0: 382, x1: 582, top: 42, rows: [124, 204, 284, 354] };
const WINDOW = { x: 48, y: 58, w: 170, h: 176 };
const FLOOR = 372;

function planNook(rng) {
  return {
    stars: Array.from({ length: 26 }, () => ({ x: WINDOW.x + rng.range(6, WINDOW.w - 6), y: WINDOW.y + rng.range(6, 110), r: rng.range(0.5, 1.3) })),
    city: Array.from({ length: 9 }, (_, i) => ({ x: WINDOW.x + i * 20 - 4, w: rng.range(14, 24), h: rng.range(24, 64) })),
    lit: Array.from({ length: 16 }, () => ({ i: rng.int(0, 8), dy: rng.range(6, 50) })),
    planks: Array.from({ length: 9 }, () => rng.range(-0.05, 0.05)),
  };
}

function paintNookBackdrop(ctx, L) {
  fillGradientRect(ctx, 0, 0, 600, FLOOR, [[0, '#5a3d58'], [1, '#7a5464']]);
  for (let x = 8; x < 600; x += 28) fillRoundRect(ctx, x, 0, 12, 300, 0, 'rgba(255,220,200,0.04)');
  // Wainscot panelling and the floor.
  fillRoundRect(ctx, 0, 290, 600, FLOOR - 290, 0, '#5b3a35');
  fillRoundRect(ctx, 0, 286, 600, 6, 0, '#7a4e44');
  for (let x = 20; x < 600; x += 80) fillRoundRect(ctx, x, 302, 60, 58, 3, 'rgba(0,0,0,0.14)');
  L.planks.forEach((tone, i) => fillRoundRect(ctx, 0, FLOOR + i * 9, 600, 9, 0, shade('#8a5a3e', tone - i * 0.02)));
  for (let i = 0; i < 9; i++) for (let x = (i % 2) * 60; x < 600; x += 120) strokeLine(ctx, x, FLOOR + i * 9, x, FLOOR + i * 9 + 9, 'rgba(40,20,10,0.35)', 1);
  // The window onto a winter night.
  const W = WINDOW;
  fillGradientRect(ctx, W.x, W.y, W.w, W.h, [[0, '#141c48'], [0.7, '#3a3f7a'], [1, '#6a5a8a']]);
  for (const s of L.stars) fillCircle(ctx, s.x, s.y, s.r, 'rgba(255,250,230,0.8)');
  ctx.save();
  ctx.beginPath();
  ctx.rect(W.x, W.y, W.w, W.h);
  ctx.clip();
  for (const b of L.city) fillRoundRect(ctx, b.x, W.y + W.h - b.h, b.w, b.h, 0, '#1b1a36');
  for (const l of L.lit) {
    const b = L.city[l.i];
    if (l.dy < b.h - 6) fillRoundRect(ctx, b.x + 4 + (l.dy % 2) * 6, W.y + W.h - b.h + l.dy, 3, 4, 0, '#ffcf6e');
  }
  ctx.restore();
  ctx.strokeStyle = '#efe2cc';
  ctx.lineWidth = 7;
  ctx.strokeRect(W.x, W.y, W.w, W.h);
  strokeLine(ctx, W.x + W.w / 2, W.y, W.x + W.w / 2, W.y + W.h, '#efe2cc', 4);
  strokeLine(ctx, W.x, W.y + W.h * 0.45, W.x + W.w, W.y + W.h * 0.45, '#efe2cc', 4);
  fillRoundRect(ctx, W.x - 14, W.y + W.h + 2, W.w + 28, 9, 2, '#d8c6aa');
  // Curtain rail.
  fillRoundRect(ctx, W.x - 34, W.y - 20, W.w + 68, 5, 2, '#3a2a2a');
  // The bookshelf: frame, back and shelf boards.
  const S = SHELF;
  fillRoundRect(ctx, S.x0 - 10, S.top - 10, S.x1 - S.x0 + 20, FLOOR - S.top + 10, 3, '#5e3a28');
  fillRoundRect(ctx, S.x0, S.top, S.x1 - S.x0, FLOOR - S.top - 18, 0, '#3a2620');
  for (const y of S.rows) fillRoundRect(ctx, S.x0 - 4, y, S.x1 - S.x0 + 8, 8, 1, '#7a4c34');
  fillRoundRect(ctx, S.x0 - 14, S.top - 16, S.x1 - S.x0 + 28, 8, 2, '#7a4c34');
  // A side table by the chair.
  fillEllipse(ctx, 294, FLOOR + 24, 30, 5, 'rgba(0,0,0,0.25)');
  fillRoundRect(ctx, 291, 300, 6, FLOOR + 22 - 300, 1, '#4a2e22');
  fillEllipse(ctx, 294, 300, 30, 6, '#7a4c34');
}

/** A book standing on a shelf: w and h set its size; variant adds spine bands. */
function paintBook(ctx, p) {
  const c = p.color;
  fillRoundRect(ctx, -p.w / 2, -p.h, p.w, p.h, 1.5, c);
  fillRoundRect(ctx, -p.w / 2, -p.h, 2, p.h, 1, shade(c, 0.2));
  if (p.variant >= 1) fillRoundRect(ctx, -p.w / 2, -p.h + 8, p.w, 3, 0, '#e8c15a');
  if (p.variant === 2) fillRoundRect(ctx, -p.w / 2, -12, p.w, 3, 0, '#e8c15a');
  fillRoundRect(ctx, -p.w / 2 + 2, -p.h * 0.55, p.w - 4, 6, 1, shade(c, -0.25));
}

/** A stack of books lying flat; variant sets three or four books. */
function paintBookStack(ctx, p) {
  const colors = [p.color, '#2f6d9e', '#e0a83a', '#3d8a5a'];
  const n = p.variant === 0 ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const w = 40 - i * 4;
    fillRoundRect(ctx, -w / 2 + (i % 2) * 2, -9 * (i + 1), w, 8.5, 1.5, colors[i]);
    fillRoundRect(ctx, -w / 2 + (i % 2) * 2, -9 * (i + 1) + 3, w, 1.6, 0, '#f1e6d0');
  }
}

function paintHourglass(ctx, p) {
  fillRoundRect(ctx, -9, -30, 18, 3, 1, '#6a4a34');
  fillRoundRect(ctx, -9, -3, 18, 3, 1, '#6a4a34');
  fillPoly(ctx, [-7, -27, 7, -27, 1, -15, 7, -3, -7, -3, -1, -15], 'rgba(220,235,255,0.5)');
  fillPoly(ctx, [-4, -24, 4, -24, 0, -17], p.color);
  fillPoly(ctx, [-6, -4, 6, -4, 0, -10], p.color);
  strokeLine(ctx, 0, -16, 0, -9, p.color, 0.8);
}

/** A globe on a stand; rotate tilts it. */
function paintGlobe(ctx, p) {
  fillRoundRect(ctx, -9, -3, 18, 3, 1, '#6a4a34');
  strokeLine(ctx, 0, -3, 0, -8, '#6a4a34', 2);
  ctx.strokeStyle = '#c99a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -20, 14, Math.PI * 0.6, Math.PI * 1.9);
  ctx.stroke();
  fillCircle(ctx, 0, -20, 12, p.color);
  fillPoly(ctx, [-6, -28, 2, -30, 4, -24, -2, -20, -8, -22], '#5aa05a');
  fillPoly(ctx, [3, -16, 9, -18, 8, -11, 2, -10], '#5aa05a');
}

/** A curtain; variant 0 tied back with a sash, variant 1 hanging straight. */
function paintCurtain(ctx, p) {
  const c = p.color;
  if (p.variant === 0) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(16, 0);
    ctx.quadraticCurveTo(6, 110, 12, 130);
    ctx.quadraticCurveTo(18, 190, 22, 240);
    ctx.lineTo(-16, 240);
    ctx.closePath();
    ctx.fill();
    fillRoundRect(ctx, -16, 124, 30, 7, 3, '#e8c15a');
  } else fillRoundRect(ctx, -16, 0, 34, 240, 0, c);
  for (const x of [-8, 0, 8]) strokeLine(ctx, x, 4, x + (p.variant === 0 ? 3 : 0), 236, shade(c, -0.2), 1.4);
}

function paintArmchair(ctx, p) {
  const c = p.color;
  const dark = shade(c, -0.25);
  fillEllipse(ctx, 0, 2, 70, 7, 'rgba(0,0,0,0.25)');
  fillRoundRect(ctx, -50, -98, 100, 70, 18, dark);
  fillRoundRect(ctx, -44, -92, 88, 60, 14, c);
  fillRoundRect(ctx, -54, -40, 108, 30, 8, c);
  fillRoundRect(ctx, -64, -62, 24, 50, 10, dark);
  fillRoundRect(ctx, 40, -62, 24, 50, 10, dark);
  fillRoundRect(ctx, -56, -12, 8, 12, 2, '#4a2e22');
  fillRoundRect(ctx, 48, -12, 8, 12, 2, '#4a2e22');
}

/** A cushion; variant 0 plain, 1 dotted, 2 striped. */
function paintCushion(ctx, p) {
  const c = p.color;
  fillRoundRect(ctx, -18, -16, 36, 30, 9, c);
  if (p.variant === 1) for (const [x, y] of [[-8, -6], [6, -8], [-2, 4], [9, 4]]) fillCircle(ctx, x, y, 2.4, shade(c, 0.4));
  if (p.variant === 2) for (const x of [-8, 0, 8]) fillRoundRect(ctx, x - 1.5, -15, 3, 28, 1, shade(c, 0.35));
  fillCircle(ctx, -18, -16, 2.4, shade(c, -0.2));
  fillCircle(ctx, 18, 14, 2.4, shade(c, -0.2));
}

/** A standing lamp; variant 0 switched on. */
function paintFloorLamp(ctx, p) {
  const on = p.variant === 0;
  if (on) {
    glow(ctx, 0, -120, 120, '#ffcf7a', 0.35);
    fillPoly(ctx, [-14, -112, 14, -112, 46, 0, -46, 0], 'rgba(255,214,140,0.08)');
  }
  fillEllipse(ctx, 0, 0, 14, 3, '#2a1d1a');
  fillRoundRect(ctx, -1.6, -112, 3.2, 112, 1, '#2a1d1a');
  fillPoly(ctx, [-12, -112, 12, -112, 20, -136, -20, -136], on ? p.color : shade(p.color, -0.2));
  if (on) fillEllipse(ctx, 0, -112, 12, 2.5, '#fff0b8');
}

/** A wall clock; variant sets the time its hands show. */
function paintClock(ctx, p) {
  fillCircle(ctx, 0, 0, 21, p.color);
  fillCircle(ctx, 0, 0, 17, '#f6efe0');
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    fillCircle(ctx, Math.cos(a) * 14, Math.sin(a) * 14, i % 3 === 0 ? 1.4 : 0.8, '#3a2a2a');
  }
  const times = [[10, 10], [3, 45], [7, 25]];
  const [h, m] = times[p.variant % times.length];
  const ma = (m / 60) * TAU - Math.PI / 2;
  const ha = ((h % 12) / 12 + m / 720) * TAU - Math.PI / 2;
  strokeLine(ctx, 0, 0, Math.cos(ha) * 8, Math.sin(ha) * 8, '#2a1d1a', 2.2);
  strokeLine(ctx, 0, 0, Math.cos(ma) * 12.5, Math.sin(ma) * 12.5, '#2a1d1a', 1.4);
  fillCircle(ctx, 0, 0, 1.8, '#c9473a');
}

/** A framed picture; variant 0 mountains, 1 sun over the sea, 2 a still life. */
function paintFrame(ctx, p) {
  fillRoundRect(ctx, -24, -18, 48, 36, 2, p.color);
  fillRoundRect(ctx, -19, -13, 38, 26, 1, '#f1e6d0');
  ctx.save();
  ctx.beginPath();
  ctx.rect(-19, -13, 38, 26);
  ctx.clip();
  if (p.variant === 0) {
    fillRoundRect(ctx, -19, -13, 38, 26, 0, '#9fc7e8');
    fillPoly(ctx, [-19, 13, -6, -6, 4, 6, 10, -2, 19, 13], '#4a6a8a');
    fillPoly(ctx, [-6, -6, -9, -1, -3, -1], '#ffffff');
  } else if (p.variant === 1) {
    fillRoundRect(ctx, -19, -13, 38, 14, 0, '#f6c27a');
    fillCircle(ctx, 4, 1, 6, '#f2784b');
    fillRoundRect(ctx, -19, 1, 38, 12, 0, '#3f7fb8');
  } else {
    fillRoundRect(ctx, -19, -13, 38, 26, 0, '#e8dcc0');
    fillCircle(ctx, -6, 5, 6, '#c9473a');
    fillCircle(ctx, 5, 6, 5, '#e0a83a');
    fillEllipse(ctx, 0, 11, 14, 2.5, '#8a6a4a');
  }
  ctx.restore();
}

/** An oval rug; variant 0 ringed, variant 1 diamond-patterned. */
function paintRug(ctx, p) {
  const c = p.color;
  fillEllipse(ctx, 0, 0, 120, 24, shade(c, -0.25));
  fillEllipse(ctx, 0, 0, 112, 20, c);
  if (p.variant === 0) {
    ctx.strokeStyle = p.color2;
    ctx.lineWidth = 2.4;
    for (const k of [0.75, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 112 * k, 20 * k, 0, 0, TAU);
      ctx.stroke();
    }
  } else {
    for (let x = -80; x <= 80; x += 32) fillPoly(ctx, [x, -9, x + 10, 0, x, 9, x - 10, 0], p.color2);
  }
}

/** A potted plant; variant sets five or seven leaves. */
function paintPlant(ctx, p) {
  const leaves = p.variant === 0 ? [-1.2, -0.6, 0, 0.6, 1.2] : [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35];
  for (const a of leaves) {
    ctx.save();
    ctx.translate(0, -26);
    ctx.rotate(a * 0.8);
    fillEllipse(ctx, 0, -18, 6, 18, a % 0.9 === 0 ? '#3d8a5a' : '#4aa06a');
    strokeLine(ctx, 0, 0, 0, -32, '#2f6a45', 1);
    ctx.restore();
  }
  fillPoly(ctx, [-15, -28, 15, -28, 11, 0, -11, 0], p.color);
  fillRoundRect(ctx, -17, -31, 34, 6, 2, shade(p.color, 0.15));
}

/** A candle on the sill; variant 0 lit. */
function paintCandle(ctx, p) {
  if (p.variant === 0) {
    glow(ctx, 0, -26, 22, '#ffd27a', 0.7);
    fillEllipse(ctx, 0, -27, 3, 6, '#ffe9a8');
    fillEllipse(ctx, 0, -25, 1.5, 3, '#ff9a3a');
  }
  strokeLine(ctx, 0, -18, 0, -22, '#2a1d1a', 1);
  fillRoundRect(ctx, -5, -18, 10, 18, 2, p.color);
  fillEllipse(ctx, 0, 0, 9, 2.5, '#c9b28a');
}

function paintMug(ctx, p) {
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(8, -7, 4.5, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  fillRoundRect(ctx, -7, -14, 15, 14, [1, 1, 4, 4], p.color);
  fillEllipse(ctx, 0.5, -14, 7.5, 2, shade(p.color, -0.4));
}

/** A ball of wool with two knitting needles. */
function paintYarn(ctx, p) {
  strokeLine(ctx, -14, -16, 10, 2, '#c9c3c0', 1.6);
  strokeLine(ctx, -8, -18, 14, -2, '#c9c3c0', 1.6);
  fillCircle(ctx, 0, -9, 9, p.color);
  ctx.strokeStyle = shade(p.color, -0.25);
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -9, 8, 3 + i * 1.4, 0.6 + i * 0.5, 0, Math.PI);
    ctx.stroke();
  }
  strokeCurve(ctx, 8, -6, 18, 0, 26, -1, p.color, 1.2);
}

/** A pair of slippers, the left one turned out. */
function paintSlippers(ctx, p) {
  fillEllipse(ctx, -8, 0, 6, 12, p.color, 0.35);
  fillEllipse(ctx, 8, 0, 6, 12, p.color, -0.05);
  fillEllipse(ctx, -10, -5, 5, 5, shade(p.color, 0.3), 0.35);
  fillEllipse(ctx, 8, -5, 5, 5, shade(p.color, 0.3), -0.05);
}

function buildNookProps(L, rng) {
  const props = [];
  const add = (kind, x, y, extra) => props.push({ kind, x, y, s: 1, rot: 0, flip: false, variant: 0, ...extra });
  const W = WINDOW;

  add('moon', W.x + rng.range(40, 70), W.y + rng.range(30, 46), { color: '#fdf2d0', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 20], ops: ['variant'] });
  add('twinkle', W.x + rng.range(115, 150), W.y + rng.range(22, 40), { color: '#fff8e0', s: 0.8, hit: [0, 0, 10], ops: ['remove'] });
  add('twinkle', W.x + rng.range(100, 150), W.y + rng.range(60, 72), { color: '#fff8e0', s: 0.7, spare: true, hidden: true, hit: [0, 0, 10], ops: ['add'] });
  add('curtain', W.x - 20, W.y - 18, { color: '#9e3b4a', variant: rng.int(0, 1), variants: 2, recolorKeys: ['color'], hit: [2, 110, 110, 0.22], ops: ['variant'] });
  add('curtain', W.x + W.w + 20, W.y - 18, { color: '#9e3b4a', flip: true, variant: rng.int(0, 1), variants: 2, hit: [2, 110, 110, 0.22], ops: ['variant'] });
  add('candle', W.x + rng.range(20, 40), W.y + W.h + 2, { color: '#f1e6d0', variant: rng.int(0, 1), variants: 2, hit: [0, -14, 13], ops: ['variant', 'remove'] });
  add('candle', W.x + rng.range(130, 150), W.y + W.h + 2, { color: '#c9473a', s: 0.8, variant: rng.int(0, 1), variants: 2, hit: [0, -14, 13], ops: ['variant', 'remove', 'recolor'] });

  add('clock', rng.range(290, 312), rng.range(82, 96), { color: '#6a4a34', variant: rng.int(0, 2), variants: 3, hit: [0, 0, 22], ops: ['variant', 'recolor'] });
  add('frame', rng.range(268, 286), rng.range(168, 180), { color: '#c99a3a', variant: rng.int(0, 2), variants: 3, hit: [0, 0, 19, 1.35], ops: ['variant', 'recolor', 'remove'] });
  add('frame', rng.range(320, 336), rng.range(214, 226), { color: '#3a3a4a', s: 0.85, variant: rng.int(0, 2), variants: 3, hit: [0, 0, 19, 1.35], ops: ['variant', 'recolor', 'remove'] });

  // Books on each shelf, packed left to right with an ornament in the gap.
  const palette = ['#b8433a', '#2f6d9e', '#e0a83a', '#3d8a5a', '#7a4a9e', '#d86a8a', '#2b3a5a', '#c75b2a', '#5a8a9e'];
  SHELF.rows.forEach((base, row) => {
    let x = SHELF.x0 + 8;
    const gapAt = rng.int(2, 6);
    let count = 0;
    while (x < SHELF.x1 - 18) {
      if (count === gapAt) {
        const kind = ['hourglass', 'bookstack', 'globe', 'bookstack'][row];
        const w = kind === 'bookstack' ? 44 : 26;
        if (x + w > SHELF.x1 - 4) break;
        const extra = kind === 'hourglass'
          ? { color: '#e0c06a', hit: [0, -15, 15, 0.8], ops: ['recolor', 'remove'] }
          : kind === 'bookstack'
            ? { color: '#b8433a', variant: rng.int(0, 1), variants: 2, hit: [0, -16, 16, 1.4], ops: ['variant', 'recolor'] }
            : { color: '#3f7fb8', rot: -0.2, hit: [0, -18, 15], ops: ['recolor', 'rotate'] };
        add(kind, x + w / 2, base, extra);
        x += w + 2;
        count++;
        continue;
      }
      const w = rng.range(11, 17);
      const h = rng.range(46, 70);
      if (x + w > SHELF.x1 - 2) break;
      add('book', x + w / 2, base, { w, h, color: rng.pick(palette), variant: rng.int(0, 2), variants: 3, hit: [0, -h / 2, h / 2, (w / 2 + 6) / (h / 2)], ops: ['recolor', 'variant', 'remove'] });
      x += w + rng.range(0.5, 2);
      count++;
    }
  });

  add('rug', rng.range(250, 280), rng.range(410, 416), { color: '#7a3b4a', color2: '#e8c15a', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 22, 5], ops: ['recolor', 'variant'] });
  add('floorlamp', rng.range(56, 66), FLOOR + 30, { color: '#e8b45a', variant: 0, variants: 2, hit: [0, -124, 18, 1.2], ops: ['variant', 'recolor'] });
  add('armchair', rng.range(160, 180), FLOOR + 36, { color: '#3d6f8a', hit: [0, -50, 48, 1.3], ops: ['recolor'] });
  add('cushion', rng.range(150, 190), FLOOR - 18, { color: '#e0a83a', rot: rng.range(-0.2, 0.2), variant: rng.int(0, 2), variants: 3, hit: [0, 0, 17, 1.1], ops: ['recolor', 'variant', 'remove', 'rotate'] });
  add('teapot', rng.range(282, 290), 298, { color: '#5a8a9e', flip: rng.chance(0.5), s: 0.85, hit: [3, -11, 16], ops: ['recolor', 'flip'] });
  add('mug', rng.range(304, 310), 298, { color: '#d86a8a', flip: rng.chance(0.5), hit: [1, -7, 10], ops: ['recolor', 'flip', 'remove'] });
  add('steam', 306, 282, { color: 'rgba(255,255,255,0.5)', s: 0.6, hit: [2, -12, 12], ops: ['remove'] });
  add('cat', rng.range(330, 350), rng.range(420, 428), { color: '#c97a3a', color2: '#7ad37a', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [2, -18, 17], ops: ['recolor', 'variant', 'flip', 'remove'] });
  add('plant', rng.range(355, 368), FLOOR + 24, { color: '#c75b2a', variant: rng.int(0, 1), variants: 2, hit: [0, -36, 30, 0.75], ops: ['variant', 'recolor', 'resize'] });
  add('yarn', rng.range(430, 470), rng.range(428, 438), { color: '#7a4a9e', hit: [4, -9, 14], ops: ['recolor', 'remove', 'shift'] });
  add('slippers', rng.range(500, 540), rng.range(420, 432), { color: '#d86a8a', hit: [0, -2, 14, 1.4], ops: ['recolor', 'remove', 'flip'] });
  return props;
}

export const readingNook = {
  id: 'reading-nook',
  name: 'Reading Nook',
  blurb: 'A lamplit room on a winter night',
  accent: '#e8b45a',
  mood: { root: 146.8, scale: [0, 2, 4, 5, 7, 9], wave: 'triangle' },
  plan: planNook,
  paintBackdrop: paintNookBackdrop,
  buildProps: buildNookProps,
  painters: {
    moon: paintMoon, twinkle: paintTwinkle, curtain: paintCurtain, candle: paintCandle, clock: paintClock, frame: paintFrame,
    book: paintBook, bookstack: paintBookStack, hourglass: paintHourglass, globe: paintGlobe, rug: paintRug,
    floorlamp: paintFloorLamp, armchair: paintArmchair, cushion: paintCushion, teapot: paintTeapot, mug: paintMug,
    steam: paintSteam, cat: paintCat, plant: paintPlant, yarn: paintYarn, slippers: paintSlippers,
  },
};


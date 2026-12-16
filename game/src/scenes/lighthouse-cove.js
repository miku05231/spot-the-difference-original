// Lighthouse Cove: a fishing harbour at sunset with a striped lighthouse, sailboats,
// a pier and a beach. The first and gentlest hunt.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillGradientRect, glow, strokeLine, strokeCircle, TAU } from '../core/paint.js';
import { shade, withAlpha } from '../core/color.js';
import { paintCloud, paintBird, paintCat, paintStarfish, paintShell, paintCrab, paintRock, paintCrate, paintLamppost } from './shared-painters.js';

const HORIZON = 250;

function planCove(rng) {
  return {
    sunX: rng.range(330, 450),
    pierX: rng.range(372, 402),
    hills: Array.from({ length: 7 }, (_, i) => ({ x: i * 100 - 40 + rng.range(-20, 20), h: rng.range(6, 18) })),
    waves: Array.from({ length: 52 }, () => ({ x: rng.range(0, 600), y: rng.range(HORIZON + 10, 445), w: rng.range(8, 22) })),
  };
}

function paintCoveBackdrop(ctx, L) {
  fillGradientRect(ctx, 0, 0, 600, HORIZON, [[0, '#29295a'], [0.42, '#86508e'], [0.78, '#f0875f'], [1, '#ffd39a']]);
  glow(ctx, L.sunX, HORIZON - 16, 160, '#ffd59a', 0.6);
  fillCircle(ctx, L.sunX, HORIZON - 16, 30, '#ffeab4');
  ctx.fillStyle = '#6a4b7c';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (const h of L.hills) ctx.quadraticCurveTo(h.x + 50, HORIZON - h.h * 2, h.x + 100, HORIZON);
  ctx.lineTo(600, HORIZON);
  ctx.closePath();
  ctx.fill();
  fillGradientRect(ctx, 0, HORIZON, 600, 200, [[0, '#f29b73'], [0.22, '#a5637f'], [0.6, '#41507f'], [1, '#232c57']]);
  for (let i = 0; i < 15; i++) {
    const w = 52 - i * 2.6;
    ctx.fillStyle = withAlpha('#ffe2a8', 0.6 - i * 0.035);
    ctx.fillRect(L.sunX - w / 2 + ((i % 2) * 8 - 4), HORIZON + 5 + i * 8.5, w, 2.2);
  }
  ctx.strokeStyle = withAlpha('#ffdcc0', 0.32);
  ctx.lineWidth = 1.3;
  for (const w of L.waves) {
    ctx.beginPath();
    ctx.moveTo(w.x - w.w / 2, w.y);
    ctx.quadraticCurveTo(w.x, w.y - 3, w.x + w.w / 2, w.y);
    ctx.stroke();
  }
  // Rocky headland the lighthouse stands on.
  fillPoly(ctx, [0, 292, 38, 278, 96, 286, 142, 312, 178, 352, 150, 374, 0, 382], '#3a3350');
  fillPoly(ctx, [16, 290, 58, 283, 94, 292, 66, 300, 28, 299], '#564b6e');
  fillPoly(ctx, [110, 318, 140, 326, 160, 352, 132, 340], '#4a4163');
  // Beach.
  fillPoly(ctx, [0, 372, 140, 364, 262, 382, 336, 450, 0, 450], '#e7c190');
  fillPoly(ctx, [0, 402, 118, 397, 232, 411, 282, 450, 0, 450], '#d8ab78');
  ctx.strokeStyle = 'rgba(255,248,236,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 366);
  ctx.quadraticCurveTo(210, 368, 262, 384);
  ctx.quadraticCurveTo(300, 412, 336, 450);
  ctx.stroke();
  // Pier deck.
  const px = L.pierX;
  fillRoundRect(ctx, px, 318, 620 - px, 14, 3, '#7a4c34');
  for (let x = px + 8; x < 600; x += 17) strokeLine(ctx, x, 320, x, 331, '#5c3825', 1.1);
  fillRoundRect(ctx, px, 315, 620 - px, 4, 2, '#a36c49');
}

function paintLighthouse(ctx, p) {
  fillPoly(ctx, [-23, 0, 23, 0, 15, -132, -15, -132], '#f5efe2');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-23, 0); ctx.lineTo(23, 0); ctx.lineTo(15, -132); ctx.lineTo(-15, -132); ctx.closePath();
  ctx.clip();
  const bands = p.variant === 0 ? [[-26, -48], [-70, -92], [-114, -132]] : [[-20, -36], [-52, -68], [-84, -100], [-116, -132]];
  for (const [a, b] of bands) {
    ctx.fillStyle = p.color;
    ctx.fillRect(-30, b, 60, a - b);
  }
  ctx.fillStyle = 'rgba(40,20,60,0.22)';
  ctx.fillRect(4, -140, 30, 140);
  ctx.restore();
  fillRoundRect(ctx, -5, -16, 10, 16, [5, 5, 0, 0], '#3b2b3c');
  fillRoundRect(ctx, -3, -60, 6, 9, 2, '#3b2b3c');
  fillRoundRect(ctx, -3, -102, 6, 9, 2, '#3b2b3c');
  fillRoundRect(ctx, -21, -137, 42, 6, 2, '#2d2a3a');
  for (let x = -18; x <= 18; x += 6) strokeLine(ctx, x, -137, x, -143, '#2d2a3a', 1.2);
  strokeLine(ctx, -19, -143, 19, -143, '#2d2a3a', 1.4);
  fillRoundRect(ctx, -12, -158, 24, 21, 3, '#3d4a6b');
  strokeLine(ctx, 0, -158, 0, -137, '#2d2a3a', 1.2);
  fillPoly(ctx, [-16, -158, 16, -158, 0, -177], shade(p.color, -0.25));
  fillCircle(ctx, 0, -178, 3, '#2d2a3a');
}

/** The lantern of the lighthouse: removing it turns the light out. */
function paintBeacon(ctx) {
  ctx.fillStyle = 'rgba(255,236,170,0.22)';
  ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(200, -186); ctx.lineTo(200, -122); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(-110, -172); ctx.lineTo(-110, -128); ctx.closePath(); ctx.fill();
  glow(ctx, 0, -148, 36, '#fff0b3', 0.95);
  fillRoundRect(ctx, -10, -156, 20, 17, 2, '#ffe88f');
  strokeLine(ctx, 0, -156, 0, -139, '#c99a3a', 1);
}

function paintSteamer(ctx, p) {
  fillPoly(ctx, [-18, 0, 18, 0, 14, 5, -14, 5], '#3c3150');
  fillRoundRect(ctx, -9, -5, 16, 5, 1, '#5b4c6e');
  fillRoundRect(ctx, -2, -11, 4, 6, 1, p.color);
  if (p.variant === 1) fillRoundRect(ctx, 4, -10, 3.4, 5, 1, p.color);
  fillCircle(ctx, -4, -15, 3, 'rgba(240,220,230,0.5)');
  fillCircle(ctx, -9, -18, 2.4, 'rgba(240,220,230,0.4)');
}

/** Variant picks the masthead flag: 0 pennant, 1 swallowtail, 2 none. */
function paintSailboat(ctx, p) {
  fillEllipse(ctx, 0, 13, 34, 3, 'rgba(255,230,210,0.25)');
  fillPoly(ctx, [6, 13, 30, 13, 8, 30], withAlpha(p.color2, 0.16));
  fillPoly(ctx, [-31, 0, 31, 0, 22, 11, -22, 11], p.color);
  fillPoly(ctx, [-31, 0, 31, 0, 30, 3, -30, 3], shade(p.color, 0.3));
  strokeLine(ctx, 0, 1, 0, -63, '#3a2c2a', 2);
  fillPoly(ctx, [2, -59, 2, -5, 33, -5], p.color2);
  fillPoly(ctx, [-2, -53, -2, -5, -25, -5], shade(p.color2, -0.14));
  strokeLine(ctx, 2, -5, 33, -5, '#3a2c2a', 1.4);
  if (p.variant === 0) fillPoly(ctx, [0, -64, 14, -60.5, 0, -57], '#ff5a4e');
  else if (p.variant === 1) fillPoly(ctx, [0, -64, 15, -64, 10, -60.5, 15, -57, 0, -57], '#ff5a4e');
}

/** A channel buoy; variant 0 carries a shining lamp, variant 1 a dark one. */
function paintBuoy(ctx, p) {
  fillEllipse(ctx, 0, 2, 13, 3.4, 'rgba(255,255,255,0.28)');
  fillPoly(ctx, [-9, 0, 9, 0, 5, -16, -5, -16], p.color);
  fillRoundRect(ctx, -8, -9, 16, 4, 1, '#f6efe0');
  strokeLine(ctx, 0, -16, 0, -22, '#2b2b35', 1.6);
  if (p.variant === 0) {
    glow(ctx, 0, -24, 10, '#fff3a0', 0.85);
    fillCircle(ctx, 0, -24, 2.6, '#fff6c0');
  } else fillCircle(ctx, 0, -24, 2.6, '#3b3b48');
}

function paintLeapFish(ctx, p) {
  strokeCircle(ctx, 10, 6, 9, 'rgba(255,240,220,0.55)', 1.4);
  ctx.save();
  ctx.rotate(-0.55);
  fillEllipse(ctx, 0, -6, 11, 4.6, p.color);
  fillPoly(ctx, [-10, -6, -17, -11, -17, -1], shade(p.color, -0.2));
  fillCircle(ctx, 6, -7, 1.1, '#1d1b26');
  ctx.restore();
  fillCircle(ctx, 16, -2, 1.6, 'rgba(255,255,255,0.8)');
  fillCircle(ctx, 20, 2, 1.1, 'rgba(255,255,255,0.7)');
}

function paintPierPost(ctx) {
  fillRoundRect(ctx, -5, 0, 10, 54, 2, '#5a3927');
  fillRoundRect(ctx, -5, 0, 3, 54, 1, '#6e4732');
  strokeLine(ctx, -5, 20, 5, 20, '#3d2519', 1.2);
  fillEllipse(ctx, 0, 54, 11, 2.6, 'rgba(255,230,210,0.35)');
}

function paintLifeRing(ctx, p) {
  strokeCircle(ctx, 0, 0, 8, p.color, 5);
  ctx.strokeStyle = '#fbf3e6';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 8, (i * TAU) / 4 + 0.35, (i * TAU) / 4 + 0.85);
    ctx.stroke();
  }
}

function paintBucket(ctx, p) {
  ctx.strokeStyle = '#3a3542';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -13, 9, Math.PI, 0);
  ctx.stroke();
  fillPoly(ctx, [-10, -13, 10, -13, 7, 0, -7, 0], p.color);
  fillRoundRect(ctx, -10.5, -14, 21, 3, 1, shade(p.color, 0.25));
}

/** A striped beach parasol; variant 0 has four panels, variant 1 six. */
function paintParasol(ctx, p) {
  fillEllipse(ctx, 8, 2, 30, 5, 'rgba(120,70,40,0.25)');
  strokeLine(ctx, 0, 0, 5, -52, '#efe6d6', 2.4);
  const panels = p.variant === 0 ? 4 : 6;
  const cx = 5;
  const cy = -52;
  const r = 36;
  for (let i = 0; i < panels; i++) {
    const a0 = Math.PI + (i * Math.PI) / panels;
    const a1 = Math.PI + ((i + 1) * Math.PI) / panels;
    ctx.fillStyle = i % 2 === 0 ? p.color : p.color2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r * 0.55 + 6);
    ctx.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * r * 0.8, cy + Math.sin((a0 + a1) / 2) * r * 0.4 + 10, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r * 0.55 + 6);
    ctx.closePath();
    ctx.fill();
  }
  fillCircle(ctx, cx, cy - 7, 2.2, '#efe6d6');
}

/** A sandcastle; variant 0 flies a flag from the tall tower. */
function paintSandcastle(ctx, p) {
  const c = p.color;
  fillRoundRect(ctx, -20, -12, 40, 12, 2, c);
  fillRoundRect(ctx, -18, -26, 11, 16, 1, shade(c, 0.08));
  fillRoundRect(ctx, 7, -22, 11, 12, 1, shade(c, 0.08));
  fillRoundRect(ctx, -5, -34, 10, 24, 1, shade(c, 0.14));
  for (const [x, y] of [[-18, -26], [7, -22], [-5, -34]]) {
    for (let i = 0; i < 3; i++) fillRoundRect(ctx, x + i * 4, y - 3, 2.6, 3, 0.5, shade(c, 0.14));
  }
  fillRoundRect(ctx, -2.5, -8, 5, 8, [2.5, 2.5, 0, 0], shade(c, -0.3));
  if (p.variant === 0) {
    strokeLine(ctx, 0, -37, 0, -50, '#5a4636', 1.2);
    fillPoly(ctx, [0, -50, 10, -47, 0, -44], '#3fa7e0');
  }
}

function buildCoveProps(L, rng) {
  const props = [];
  const add = (kind, x, y, extra) => props.push({ kind, x, y, s: 1, rot: 0, flip: false, variant: 0, ...extra });

  for (const [x0, x1, y0, y1] of [[40, 170, 50, 95], [220, 320, 30, 70], [450, 560, 70, 120]]) {
    add('cloud', rng.range(x0, x1), rng.range(y0, y1), { color: '#ffd9c6', s: rng.range(0.8, 1.1), hit: [3, -2, 42], ops: ['remove', 'resize', 'shift'] });
  }
  add('steamer', rng.range(170, 260), HORIZON + 1, { color: '#c4483f', variant: rng.int(0, 1), variants: 2, hit: [0, -6, 18], ops: ['remove', 'variant', 'flip'] });
  for (let i = 0; i < 5; i++) {
    add('bird', 130 + i * 85 + rng.range(-25, 25), rng.range(110, 205), { color: '#3b2f48', s: rng.range(0.8, 1.15), flip: rng.chance(0.5), hit: [0, -2, 13], ops: ['remove', 'flip', 'shift'] });
  }
  add('bird', rng.range(260, 340), rng.range(135, 175), { color: '#3b2f48', spare: true, hidden: true, hit: [0, -2, 13], ops: ['add'] });

  add('lighthouse', 66, 300, { color: rng.pick(['#d6453d', '#2f6fd0']), variant: rng.int(0, 1), variants: 2, hit: [0, -80, 46], ops: ['recolor', 'variant'] });
  add('beacon', 66, 300, { hit: [0, -150, 20], ops: ['remove'] });

  const sailColors = rng.shuffle(['#fff4e0', '#ffd166', '#f4a3a8']);
  const hullColors = rng.shuffle(['#2d5fa8', '#b8423b', '#2f8a6e']);
  const boatSlots = [[225, 285, 270, 282, 0.72], [330, 410, 286, 300, 0.86], [470, 560, 268, 280, 0.7]];
  boatSlots.forEach(([x0, x1, y0, y1, s], i) => {
    add('sailboat', rng.range(x0, x1), rng.range(y0, y1), { color: hullColors[i], color2: sailColors[i], s, flip: rng.chance(0.5), variant: rng.int(0, 2), variants: 3, hit: [2, -28, 36], ops: ['recolor', 'variant', 'flip', 'remove', 'resize'] });
  });
  add('buoy', rng.range(180, 230), rng.range(316, 334), { color: '#e2483d', variant: 0, variants: 2, hit: [0, -10, 14], ops: ['recolor', 'variant', 'remove'] });
  add('buoy', rng.range(300, 345), rng.range(340, 360), { color: '#f3b234', variant: 1, variants: 2, hit: [0, -10, 14], ops: ['recolor', 'variant', 'remove'] });
  add('leapfish', rng.range(250, 330), rng.range(300, 320), { color: '#9fc4d9', spare: true, hidden: true, hit: [2, -4, 18], ops: ['add'] });

  const postXs = [L.pierX + 24, L.pierX + 78, L.pierX + 132, L.pierX + 186];
  postXs.forEach((x, i) => add('pierpost', x, 332, { hit: [0, 26, 18], ops: i === 0 ? [] : ['remove'] }));
  add('lifering', postXs[1] + 11, 348, { color: '#ea5a3d', hit: [0, 0, 12], ops: ['recolor', 'remove'] });
  add('crate', L.pierX + rng.range(28, 52), 316, { color: '#b27a45', variant: rng.int(0, 1), variants: 2, hit: [0, -13, 18], ops: ['recolor', 'variant', 'remove'] });
  add('crate', L.pierX + rng.range(122, 138), 316, { color: '#9a6a3f', s: 0.8, variant: rng.int(0, 1), variants: 2, hit: [0, -13, 18], ops: ['variant', 'remove', 'resize'] });
  add('lamppost', L.pierX + rng.range(84, 100), 316, { variant: rng.int(0, 1), variants: 2, hit: [0, -64, 15], ops: ['variant'] });
  add('cat', L.pierX + rng.range(160, 172), 316, { color: '#2f2a3a', color2: '#ffd34d', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [2, -18, 17], ops: ['variant', 'flip', 'remove'] });

  add('parasol', rng.range(170, 215), rng.range(400, 412), { color: '#2fa39b', color2: '#fff0d6', variant: rng.int(0, 1), variants: 2, hit: [4, -46, 32], ops: ['recolor', 'variant'] });
  add('sandcastle', rng.range(60, 110), rng.range(412, 426), { color: '#e2b67f', variant: rng.int(0, 1), variants: 2, hit: [0, -20, 24], ops: ['variant', 'resize'] });
  add('bucket', rng.range(130, 150), rng.range(428, 438), { color: '#3f8fd0', hit: [0, -7, 12], ops: ['recolor', 'remove'] });
  add('rock', rng.range(20, 45), rng.range(392, 402), { color: '#5c5470', hit: [0, -6, 15], ops: ['resize', 'remove'] });
  add('rock', rng.range(240, 265), rng.range(430, 440), { color: '#6a5f7a', s: 0.8, hit: [0, -6, 15], ops: ['resize', 'remove'] });
  add('starfish', rng.range(30, 60), rng.range(434, 442), { color: '#f2784b', rot: rng.range(0, 1), hit: [0, 0, 12], ops: ['recolor', 'rotate', 'remove'] });
  add('starfish', rng.range(215, 240), rng.range(400, 410), { color: '#e85c7a', spare: true, hidden: true, hit: [0, 0, 12], ops: ['add'] });
  add('shell', rng.range(100, 125), rng.range(388, 396), { color: '#f7d8c2', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 11], ops: ['variant', 'remove'] });
  add('crab', rng.range(270, 300), rng.range(420, 430), { color: '#d9483b', flip: rng.chance(0.5), hit: [2, -4, 15], ops: ['recolor', 'flip', 'remove'] });
  return props;
}

export const lighthouseCove = {
  id: 'lighthouse-cove',
  name: 'Lighthouse Cove',
  blurb: 'A fishing harbour at sunset',
  accent: '#ffb36b',
  mood: { root: 196, scale: [0, 2, 4, 7, 9], wave: 'triangle' },
  plan: planCove,
  paintBackdrop: paintCoveBackdrop,
  buildProps: buildCoveProps,
  painters: {
    cloud: paintCloud, bird: paintBird, steamer: paintSteamer, lighthouse: paintLighthouse, beacon: paintBeacon,
    sailboat: paintSailboat, buoy: paintBuoy, leapfish: paintLeapFish, pierpost: paintPierPost, lifering: paintLifeRing,
    crate: paintCrate, lamppost: paintLamppost, cat: paintCat, parasol: paintParasol, sandcastle: paintSandcastle,
    bucket: paintBucket, rock: paintRock, starfish: paintStarfish, shell: paintShell, crab: paintCrab,
  },
};

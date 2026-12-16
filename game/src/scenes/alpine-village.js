// Alpine Village: a snowy hamlet at winter dusk under an aurora, with chalets, pines,
// a cable car crossing the valley, a snowman and a deer on the far slope. Chalet
// windows, smoke and wreaths are props of their own, so small changes can hide there.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillGradientRect, glow, strokeLine, strokeCurve } from '../core/paint.js';
import { shade } from '../core/color.js';
import { paintMoon, paintTwinkle, paintBird, paintLamppost, paintSteam } from './shared-painters.js';

const CABLE = { x0: -10, y0: 118, x1: 610, y1: 212 };
const cableY = (x) => CABLE.y0 + ((x - CABLE.x0) / (CABLE.x1 - CABLE.x0)) * (CABLE.y1 - CABLE.y0);

function ridge(rng, base, amp, step) {
  const pts = [];
  for (let x = -20; x <= 640; x += step) pts.push([x, base - rng.range(0.2, 1) * amp]);
  return pts;
}

function planAlpine(rng) {
  return {
    far: ridge(rng, 250, 110, 70),
    near: ridge(rng, 285, 70, 55),
    stars: Array.from({ length: 50 }, () => ({ x: rng.range(0, 600), y: rng.range(0, 150), r: rng.range(0.5, 1.3) })),
    flakes: Array.from({ length: 110 }, () => ({ x: rng.range(0, 600), y: rng.range(0, 450), r: rng.range(0.7, 1.8) })),
    aurora: [rng.range(60, 90), rng.range(90, 120)],
  };
}

function paintRidge(ctx, pts, body, snow, bottom) {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], bottom);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(pts[pts.length - 1][0], bottom);
  ctx.fill();
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue;
    const [lx, ly] = pts[i - 1];
    const [rx, ry] = pts[i + 1];
    const t = 0.3;
    fillPoly(ctx, [x, y, x + (lx - x) * t, y + (ly - y) * t, x + (lx - x) * t * 0.6, y + (ly - y) * t + 5, x, y + 10, x + (rx - x) * t * 0.6, y + (ry - y) * t + 5, x + (rx - x) * t, y + (ry - y) * t], snow);
  }
}

function paintAlpineBackdrop(ctx, L) {
  fillGradientRect(ctx, 0, 0, 600, 310, [[0, '#121b46'], [0.45, '#3a3d84'], [0.8, '#b27aa8'], [1, '#f2bba0']]);
  for (const s of L.stars) fillCircle(ctx, s.x, s.y, s.r, 'rgba(255,250,235,0.7)');
  // Aurora ribbons.
  L.aurora.forEach((base, i) => {
    const g = ctx.createLinearGradient(0, base - 30, 0, base + 40);
    g.addColorStop(0, 'rgba(110,255,200,0)');
    g.addColorStop(0.5, `rgba(110,255,200,${0.22 - i * 0.07})`);
    g.addColorStop(1, 'rgba(160,120,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, base);
    ctx.bezierCurveTo(150, base - 50, 350, base + 40, 600, base - 20);
    ctx.lineTo(600, base + 30);
    ctx.bezierCurveTo(350, base + 80, 150, base + 10, 0, base + 40);
    ctx.fill();
  });
  paintRidge(ctx, L.far, '#5b5b9c', '#dcdcf4', 320);
  paintRidge(ctx, L.near, '#3d3f7c', '#c9cbec', 330);
  // Snowfields and the valley floor.
  fillGradientRect(ctx, 0, 290, 600, 160, [[0, '#dfe6f8'], [1, '#b9c3e6']]);
  ctx.fillStyle = '#eef2fc';
  ctx.beginPath();
  ctx.moveTo(0, 312);
  ctx.bezierCurveTo(140, 290, 260, 330, 380, 304);
  ctx.bezierCurveTo(470, 290, 540, 300, 600, 296);
  ctx.lineTo(600, 330);
  ctx.lineTo(0, 340);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,160,215,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 405);
  ctx.bezierCurveTo(200, 380, 380, 430, 600, 395);
  ctx.lineTo(600, 450);
  ctx.lineTo(0, 450);
  ctx.fill();
  // A footpath winding through the snow.
  ctx.strokeStyle = 'rgba(160,150,200,0.45)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(250, 452);
  ctx.bezierCurveTo(300, 410, 220, 380, 300, 350);
  ctx.stroke();
  // Cable car line and its pylon.
  strokeLine(ctx, CABLE.x0, CABLE.y0, CABLE.x1, CABLE.y1, '#1d1d3a', 1.6);
  strokeLine(ctx, CABLE.x0, CABLE.y0 + 5, CABLE.x1, CABLE.y1 + 5, 'rgba(29,29,58,0.5)', 1);
  fillPoly(ctx, [566, 300, 578, 300, 574, 204, 570, 204], '#2b2b4a');
  fillRoundRect(ctx, 560, 202, 24, 4, 1, '#2b2b4a');
  for (const f of L.flakes) fillCircle(ctx, f.x, f.y, f.r, 'rgba(255,255,255,0.75)');
}

/** A chalet: plank walls (color2), a snow-laden roof (color), a chimney and a door. */
function paintChalet(ctx, p) {
  const wall = p.color2;
  const roof = p.color;
  fillEllipse(ctx, 0, 2, 52, 6, 'rgba(90,90,150,0.25)');
  fillRoundRect(ctx, -38, -46, 76, 46, 2, wall);
  for (let y = -40; y < 0; y += 7) strokeLine(ctx, -37, y, 37, y, shade(wall, -0.18), 1);
  fillRoundRect(ctx, 16, -78, 10, 22, 1, '#6a4a4a');
  fillPoly(ctx, [-48, -42, 0, -80, 48, -42, 42, -38, 0, -72, -42, -38], roof);
  fillPoly(ctx, [-50, -43, 0, -82, 50, -43, 44, -46, 0, -76, -44, -46], '#f6f8ff');
  fillPoly(ctx, [-12, -60, 0, -70, 12, -60], shade(wall, -0.1));
  fillRoundRect(ctx, -8, -26, 16, 26, [3, 3, 0, 0], shade(wall, -0.4));
  fillCircle(ctx, 4, -13, 1.4, '#ffd447');
  fillRoundRect(ctx, -42, -3, 84, 4, 2, '#f6f8ff');
}

/** A chalet window; variant 0 lit, variant 1 dark. */
function paintChaletWindow(ctx, p) {
  const lit = p.variant === 0;
  if (lit) glow(ctx, 0, 0, 16, '#ffcf6e', 0.55);
  fillRoundRect(ctx, -7, -7, 14, 14, 1, lit ? '#ffd88a' : '#3a3f6a');
  strokeLine(ctx, 0, -7, 0, 7, '#5a3a2a', 1.4);
  strokeLine(ctx, -7, 0, 7, 0, '#5a3a2a', 1.4);
  fillRoundRect(ctx, -9, 7, 18, 3, 1, '#f6f8ff');
}

function paintWreath(ctx, p) {
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  fillPoly(ctx, [-2, 4, 2, 4, 3, 8, 0, 6, -3, 8], '#e04040');
}

/** A pine; variant 0 carries snow on its boughs. */
function paintPine(ctx, p) {
  const c = p.color;
  fillRoundRect(ctx, -3, -8, 6, 9, 1, '#5a3a2a');
  const tiers = [[-8, 22], [-24, 18], [-38, 13], [-50, 8]];
  for (const [y, w] of tiers) {
    fillPoly(ctx, [-w, y, w, y, 0, y - 22], c);
    if (p.variant === 0) fillPoly(ctx, [-w * 0.55, y - 9, w * 0.55, y - 9, w * 0.35, y - 6, 0, y - 7, -w * 0.35, y - 6], '#f4f7ff');
  }
  fillPoly(ctx, [0, -72, 6, -50, 0, -54], shade(c, 0.12));
}

/** A snowman with a scarf (color2); variant 0 wears a hat, variant 1 a bucket. */
function paintSnowman(ctx, p) {
  fillEllipse(ctx, 0, 1, 22, 4, 'rgba(90,90,150,0.3)');
  fillCircle(ctx, 0, -14, 15, '#f6f8ff');
  fillCircle(ctx, 0, -36, 11, '#f6f8ff');
  fillCircle(ctx, 0, -52, 8.5, '#f6f8ff');
  fillEllipse(ctx, 4, -30, 10, 9, 'rgba(160,170,220,0.35)');
  strokeLine(ctx, 9, -38, 24, -48, '#6a4a3a', 1.8);
  strokeLine(ctx, 20, -45, 24, -42, '#6a4a3a', 1.4);
  strokeLine(ctx, -9, -38, -22, -32, '#6a4a3a', 1.8);
  fillRoundRect(ctx, -9, -46, 18, 4, 2, p.color2);
  fillRoundRect(ctx, 3, -45, 4, 12, 1.5, p.color2);
  fillCircle(ctx, -3, -54, 1.3, '#1d1d2a');
  fillCircle(ctx, 3, -54, 1.3, '#1d1d2a');
  fillPoly(ctx, [0, -51, 9, -50, 0, -49], '#ff8a3a');
  for (const y of [-38, -32, -18]) fillCircle(ctx, 0, y, 1.3, '#1d1d2a');
  if (p.variant === 0) {
    fillRoundRect(ctx, -9, -62, 18, 3, 1, '#1d1d2a');
    fillRoundRect(ctx, -6, -74, 12, 12, 1, '#1d1d2a');
    fillRoundRect(ctx, -6, -66, 12, 2.5, 0, p.color2);
  } else {
    fillPoly(ctx, [-8, -59, 8, -59, 6, -70, -6, -70], '#8a8fa8');
  }
}

/** A wooden sled with its rope trailing to the right. */
function paintSled(ctx, p) {
  const c = p.color;
  strokeCurve(ctx, 18, -6, 30, 2, 36, -4, '#c9b28a', 1.2);
  ctx.strokeStyle = '#4a3a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(14, 0);
  ctx.quadraticCurveTo(22, 0, 20, -8);
  ctx.stroke();
  fillRoundRect(ctx, -20, -9, 34, 5, 1.5, c);
  for (const x of [-14, 6]) strokeLine(ctx, x, -4, x, 0, '#4a3a3a', 1.6);
}

/** A gondola hanging from the cable; variant sets two or three windows. */
function paintGondola(ctx, p) {
  const c = p.color;
  strokeLine(ctx, 0, 0, 0, 12, '#1d1d3a', 1.6);
  fillRoundRect(ctx, -5, -2, 10, 4, 1, '#1d1d3a');
  fillRoundRect(ctx, -15, 12, 30, 22, 4, c);
  fillRoundRect(ctx, -15, 12, 30, 4, [4, 4, 0, 0], shade(c, -0.25));
  const xs = p.variant === 0 ? [-9, 3] : [-11, -3, 5];
  const w = p.variant === 0 ? 7 : 6;
  for (const x of xs) fillRoundRect(ctx, x, 18, w, 8, 1, '#ffe9a8');
}

/** A short run of fence; variant 0 has four posts, variant 1 three. */
function paintFence(ctx, p) {
  const xs = p.variant === 0 ? [-24, -8, 8, 24] : [-24, 0, 24];
  strokeLine(ctx, -28, -12, 28, -12, '#6a4a3a', 2.4);
  strokeLine(ctx, -28, -5, 28, -5, '#6a4a3a', 2.4);
  for (const x of xs) {
    fillRoundRect(ctx, x - 2.5, -18, 5, 18, 1, '#7a5a44');
    fillEllipse(ctx, x, -18, 3.5, 2, '#f6f8ff');
  }
}

function paintDeer(ctx, p) {
  const c = p.color;
  for (const x of [-7, -4, 6, 9]) strokeLine(ctx, x, -10, x, 0, c, 2);
  fillEllipse(ctx, 1, -13, 11, 5, c);
  strokeLine(ctx, 9, -15, 13, -24, c, 3);
  fillEllipse(ctx, 15, -25, 4.5, 3, c, 0.3);
  strokeLine(ctx, 13, -27, 11, -35, c, 1.2);
  strokeLine(ctx, 12, -31, 8, -33, c, 1.2);
  strokeLine(ctx, 15, -28, 17, -35, c, 1.2);
  fillEllipse(ctx, -10, -14, 2.5, 1.8, shade(c, 0.4));
}

function paintMailbox(ctx, p) {
  fillRoundRect(ctx, -1.5, -16, 3, 16, 1, '#5a3a2a');
  fillRoundRect(ctx, -8, -26, 16, 11, [5, 5, 1, 1], p.color);
  fillRoundRect(ctx, -8, -28, 16, 3, 1.5, '#f6f8ff');
  if (p.variant === 0) {
    strokeLine(ctx, 8, -18, 8, -30, '#3a3a4a', 1.2);
    fillRoundRect(ctx, 8, -30, 6, 4, 0.5, '#ffd447');
  } else fillRoundRect(ctx, 8, -20, 6, 3, 0.5, '#ffd447');
}

function paintSkis(ctx, p) {
  fillRoundRect(ctx, -5, -34, 3.2, 34, 1.5, p.color);
  fillRoundRect(ctx, 1, -34, 3.2, 34, 1.5, shade(p.color, -0.15));
  strokeLine(ctx, -6, -14, 5, -14, '#2a2a3a', 1.6);
}

function buildAlpineProps(L, rng) {
  const props = [];
  const add = (kind, x, y, extra) => props.push({ kind, x, y, s: 1, rot: 0, flip: false, variant: 0, ...extra });

  add('moon', rng.range(470, 540), rng.range(36, 52), { color: '#fdf2d0', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 22], ops: ['variant', 'resize', 'shift'] });
  for (let i = 0; i < 3; i++) add('twinkle', 60 + i * 140 + rng.range(-30, 30), rng.range(20, 60), { color: '#fff8e0', s: rng.range(0.8, 1.1), hit: [0, 0, 11], ops: ['remove'] });
  add('twinkle', rng.range(330, 380), rng.range(20, 50), { color: '#fff8e0', spare: true, hidden: true, hit: [0, 0, 11], ops: ['add'] });
  add('bird', rng.range(120, 220), rng.range(150, 190), { color: '#2b2b4a', hit: [0, -2, 13], ops: ['remove', 'flip', 'shift'] });
  add('bird', rng.range(260, 330), rng.range(170, 200), { color: '#2b2b4a', s: 0.8, hit: [0, -2, 13], ops: ['remove', 'flip', 'shift'] });
  const gx = rng.range(150, 380);
  add('gondola', gx, cableY(gx), { color: '#d9483b', variant: rng.int(0, 1), variants: 2, hit: [0, 22, 19], ops: ['recolor', 'variant', 'shift'] });
  add('deer', rng.range(410, 470), rng.range(300, 306), { color: '#5a4a6a', s: 0.9, flip: rng.chance(0.5), hit: [3, -16, 17], ops: ['flip', 'remove'] });

  // Pines on the slopes, smaller further back.
  const pineSlots = [[20, 60, 318], [120, 160, 312], [380, 420, 316], [520, 555, 318], [15, 45, 400], [575, 595, 410], [185, 215, 330]];
  for (const [x0, x1, y] of pineSlots) {
    const py = y + rng.range(-4, 6);
    add('pine', rng.range(x0, x1), py, { color: rng.pick(['#2c5e4f', '#2f6a55', '#27524a']), s: 0.55 + (py - 300) * 0.008, variant: rng.int(0, 1), variants: 2, hit: [0, -34, 32, 0.6], ops: ['remove', 'resize', 'variant'] });
  }

  // Three chalets; their windows, smoke and wreaths are separate props.
  const roofs = rng.shuffle(['#7a3b4a', '#3f4f7a', '#4a6a4a']);
  const walls = rng.shuffle(['#c98a5a', '#b8764a', '#d49a68']);
  [[70, 110, 362, 1.0], [260, 300, 338, 0.82], [430, 480, 372, 1.08]].forEach(([x0, x1, y, s], i) => {
    const cx = rng.range(x0, x1);
    add('chalet', cx, y, { color: roofs[i], color2: walls[i], s, recolorKeys: ['color', 'color2'], hit: [0, -40, 40, 1.25], ops: ['recolor'] });
    add('steam', cx + 21 * s, y - 80 * s, { color: 'rgba(240,240,255,0.6)', s: s * 1.1, hit: [2, -16, 15], ops: ['remove'] });
    for (const dx of [-24, 24]) {
      add('chaletwindow', cx + dx * s, y - 24 * s, { s, variant: rng.chance(0.7) ? 0 : 1, variants: 2, hit: [0, 0, 10], ops: ['variant'] });
    }
    add('wreath', cx, y - 34 * s, { color: '#2f7a4a', s, spare: i === 1, hidden: i === 1, hit: [0, 1, 8], ops: i === 1 ? ['add'] : ['remove', 'recolor'] });
  });

  add('snowman', rng.range(170, 215), rng.range(412, 422), { color2: '#d9363e', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), recolorKeys: ['color2'], hit: [0, -36, 34, 0.6], ops: ['recolor', 'variant', 'flip'] });
  add('sled', rng.range(330, 380), rng.range(425, 435), { color: '#c0533a', flip: rng.chance(0.5), hit: [6, -5, 12, 2.2], ops: ['recolor', 'flip', 'remove'] });
  add('lamppost', rng.range(225, 240), rng.range(390, 398), { variant: rng.int(0, 1), variants: 2, hit: [0, -64, 15], ops: ['variant'] });
  add('lamppost', rng.range(330, 345), 345, { s: 0.75, variant: rng.int(0, 1), variants: 2, hit: [0, -64, 15], ops: ['variant'] });
  add('fence', rng.range(500, 540), rng.range(428, 438), { variant: rng.int(0, 1), variants: 2, hit: [0, -9, 12, 2.4], ops: ['variant', 'remove'] });
  add('mailbox', rng.range(140, 155), rng.range(385, 392), { color: '#3f6fd0', variant: rng.int(0, 1), variants: 2, hit: [2, -20, 13], ops: ['variant', 'recolor'] });
  add('skis', rng.range(545, 565), rng.range(372, 378), { color: '#ffcf4d', rot: 0.12, hit: [0, -17, 18, 0.6], ops: ['recolor', 'remove', 'rotate'] });
  return props;
}

export const alpineVillage = {
  id: 'alpine-village',
  name: 'Alpine Village',
  blurb: 'Snowfall and an aurora at dusk',
  accent: '#a8b4ff',
  mood: { root: 164.8, scale: [0, 2, 3, 7, 8], wave: 'sine' },
  plan: planAlpine,
  paintBackdrop: paintAlpineBackdrop,
  buildProps: buildAlpineProps,
  painters: {
    moon: paintMoon, twinkle: paintTwinkle, bird: paintBird, gondola: paintGondola, deer: paintDeer, pine: paintPine,
    chalet: paintChalet, steam: paintSteam, chaletwindow: paintChaletWindow, wreath: paintWreath, snowman: paintSnowman,
    sled: paintSled, lamppost: paintLamppost, fence: paintFence, mailbox: paintMailbox, skis: paintSkis,
  },
};


// Lantern Market: a night street of three food stalls under strings of bulbs and paper
// lanterns, with rooftops, a moon and a kite overhead.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillGradientRect, glow, strokeLine, strokeCurve, fillStar, TAU } from '../core/paint.js';
import { shade, withAlpha } from '../core/color.js';
import { paintMoon, paintTwinkle, paintBulb, paintCat, paintCrate, paintSteam, paintTeapot } from './shared-painters.js';

const STREET = 330;
const STALLS = [105, 300, 495];
const BULB_WIRE = { x0: -10, y0: 52, x1: 610, y1: 66, sag: 44 };
const LANTERN_WIRE = { x0: -10, y0: 122, x1: 610, y1: 112, sag: 26 };

function wireY(w, x) {
  const t = (x - w.x0) / (w.x1 - w.x0);
  return w.y0 + (w.y1 - w.y0) * t + w.sag * 4 * t * (1 - t);
}

function planMarket(rng) {
  const roofs = [];
  for (let x = -10; x < 610;) {
    const w = rng.range(52, 96);
    roofs.push({ x, w, h: rng.range(80, 150), style: rng.int(0, 2), tone: rng.range(-0.06, 0.06) });
    x += w - 3;
  }
  return {
    roofs,
    stars: Array.from({ length: 70 }, () => ({ x: rng.range(0, 600), y: rng.range(0, 175), r: rng.range(0.5, 1.4), a: rng.range(0.3, 0.9) })),
    cobbles: Array.from({ length: 120 }, () => ({ x: rng.range(0, 600), y: rng.range(STREET + 70, 450), w: rng.range(10, 20) })),
  };
}

function paintMarketBackdrop(ctx, L) {
  fillGradientRect(ctx, 0, 0, 600, 270, [[0, '#0b0f30'], [0.55, '#221c52'], [1, '#4d2a5e']]);
  for (const s of L.stars) fillCircle(ctx, s.x, s.y, s.r, withAlpha('#fff6dc', s.a));
  for (const r of L.roofs) {
    const top = 268 - r.h;
    const body = shade('#1c1838', r.tone);
    fillRoundRect(ctx, r.x, top, r.w, 300 - top, 0, body);
    if (r.style === 0) fillPoly(ctx, [r.x - 8, top + 4, r.x + r.w / 2, top - 18, r.x + r.w + 8, top + 4], shade(body, -0.25));
    else if (r.style === 1) {
      ctx.fillStyle = shade(body, -0.25);
      ctx.beginPath();
      ctx.moveTo(r.x - 12, top + 2);
      ctx.quadraticCurveTo(r.x + r.w / 2, top - 4, r.x + r.w + 12, top + 2);
      ctx.quadraticCurveTo(r.x + r.w / 2, top - 22, r.x - 12, top + 2);
      ctx.fill();
    } else fillRoundRect(ctx, r.x - 3, top - 5, r.w + 6, 7, 2, shade(body, -0.25));
    for (let wy = top + 14; wy < 200; wy += 24) {
      for (let wx = r.x + 10; wx < r.x + r.w - 12; wx += 18) fillRoundRect(ctx, wx, wy, 7, 10, 1, 'rgba(120,110,170,0.18)');
    }
  }
  fillGradientRect(ctx, 0, 268, 600, STREET - 268, [[0, '#2a2140'], [1, '#33283f']]);
  fillGradientRect(ctx, 0, STREET, 600, 450 - STREET, [[0, '#45344f'], [1, '#231a2e']]);
  for (const c of L.cobbles) fillRoundRect(ctx, c.x, c.y, c.w, 5, 2.5, 'rgba(255,220,190,0.06)');
  // Stall frames: warm back walls, posts, counters.
  for (const cx of STALLS) {
    fillRoundRect(ctx, cx - 82, 236, 164, 96, 0, '#2c1f2f');
    glow(ctx, cx, 300, 110, '#ffb35c', 0.35);
    fillRoundRect(ctx, cx - 86, 228, 7, 175, 2, '#4a2c22');
    fillRoundRect(ctx, cx + 79, 228, 7, 175, 2, '#4a2c22');
    fillRoundRect(ctx, cx - 90, STREET - 2, 180, 9, 2, '#8a5636');
    fillRoundRect(ctx, cx - 84, STREET + 7, 168, 62, 3, '#6b3e2b');
    for (let x = cx - 70; x < cx + 80; x += 20) strokeLine(ctx, x, STREET + 10, x, STREET + 66, '#5a3222', 1.2);
    fillEllipse(ctx, cx, STREET + 78, 96, 8, 'rgba(0,0,0,0.25)');
  }
  // Wires the bulbs and lanterns hang from.
  for (const w of [BULB_WIRE, LANTERN_WIRE]) {
    ctx.strokeStyle = '#120f22';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = w.x0; x <= w.x1; x += 10) (x === w.x0 ? ctx.moveTo(x, wireY(w, x)) : ctx.lineTo(x, wireY(w, x)));
    ctx.stroke();
  }
}

/** A paper lantern on a cord; variant 1 has no tassel. */
function paintLantern(ctx, p) {
  const c = p.color;
  strokeLine(ctx, 0, 0, 0, 6, '#120f22', 1.2);
  glow(ctx, 0, 19, 30, c, 0.45);
  fillRoundRect(ctx, -6, 5, 12, 3, 1, '#2a1a1a');
  fillEllipse(ctx, 0, 19, 12, 12.5, c);
  ctx.strokeStyle = shade(c, -0.25);
  ctx.lineWidth = 1;
  for (const rx of [4, 8.5]) {
    ctx.beginPath();
    ctx.ellipse(0, 19, rx, 12.3, 0, 0, TAU);
    ctx.stroke();
  }
  fillEllipse(ctx, -3, 15, 3, 5, withAlpha('#fff3c8', 0.45));
  fillRoundRect(ctx, -6, 30, 12, 3, 1, '#2a1a1a');
  if (p.variant === 0) {
    strokeLine(ctx, 0, 33, 0, 38, '#e8c15a', 1.4);
    fillPoly(ctx, [-2.5, 38, 2.5, 38, 3.5, 47, -3.5, 47], '#e8c15a');
  }
}

/** A striped awning over a stall; variant 0 scalloped edge, variant 1 straight with fringe. */
function paintAwning(ctx, p) {
  const w = 182;
  const stripes = 9;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = -w / 2 + i * sw;
    fillPoly(ctx, [x + sw * 0.15, -20, x + sw * 0.85 + 0.6, -20, x + sw + 0.6, 14, x, 14], i % 2 === 0 ? p.color : p.color2);
  }
  fillRoundRect(ctx, -w / 2 + 6, -24, w - 12, 6, 3, shade(p.color, -0.3));
  if (p.variant === 0) {
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? p.color : p.color2;
      ctx.beginPath();
      ctx.arc(-w / 2 + i * sw + sw / 2, 14, sw / 2, 0, Math.PI);
      ctx.fill();
    }
  } else {
    fillRoundRect(ctx, -w / 2, 13, w, 5, 1, shade(p.color, -0.15));
    for (let x = -w / 2 + 3; x < w / 2; x += 6) strokeLine(ctx, x, 18, x, 23, p.color2, 1.4);
  }
}

/** A hanging shop sign with a painted picture: fish, cup, bun or star. */
function paintSignboard(ctx, p) {
  strokeLine(ctx, -18, -14, -18, -2, '#2a1a1a', 1.2);
  strokeLine(ctx, 18, -14, 18, -2, '#2a1a1a', 1.2);
  fillRoundRect(ctx, -30, -2, 60, 26, 4, p.color);
  fillRoundRect(ctx, -26, 2, 52, 18, 3, shade(p.color, 0.18));
  const ink = '#2b1a17';
  if (p.variant === 0) {
    fillEllipse(ctx, 2, 11, 11, 5, ink);
    fillPoly(ctx, [-8, 11, -15, 5, -15, 17], ink);
    fillCircle(ctx, 8, 10, 1.2, shade(p.color, 0.18));
  } else if (p.variant === 1) {
    fillRoundRect(ctx, -8, 6, 14, 11, [0, 0, 5, 5], ink);
    strokeCurve(ctx, 6, 8, 12, 11, 6, 14, ink, 2);
    strokeCurve(ctx, -2, 4, -5, 0, -1, -2, withAlpha(ink, 0.6), 1.2);
  } else if (p.variant === 2) {
    fillEllipse(ctx, 0, 13, 11, 6, ink);
    fillPoly(ctx, [-4, 8, 0, 3, 4, 8], ink);
  } else fillStar(ctx, 0, 11, 9, 4, 5, ink);
}

/** A pyramid of fruit; variant 1 adds a leafy top fruit. */
function paintFruitPile(ctx, p) {
  const c = p.color;
  const rows = [[-14, 0, 14], [-7, 7], [0]];
  rows.forEach((xs, row) => {
    for (const x of xs) {
      fillCircle(ctx, x, -6 - row * 11, 6.5, shade(c, -0.05 * row));
      fillCircle(ctx, x - 2, -8 - row * 11, 2, withAlpha('#ffffff', 0.35));
    }
  });
  if (p.variant === 1) {
    fillEllipse(ctx, 3, -36, 4.5, 2, '#4caf50', -0.5);
    strokeLine(ctx, 0, -33, 1, -37, '#4a3020', 1.4);
  }
}

/** A row of tea cups; variant 0 three cups, variant 1 two. */
function paintCups(ctx, p) {
  const xs = p.variant === 0 ? [-16, 0, 16] : [-8, 8];
  for (const x of xs) {
    fillRoundRect(ctx, x - 5.5, -10, 11, 10, [1, 1, 4, 4], p.color);
    fillRoundRect(ctx, x - 6, -11, 12, 2.5, 1, shade(p.color, 0.3));
  }
}

function paintJar(ctx, p) {
  const c = p.color;
  fillRoundRect(ctx, -8, -22, 16, 22, 4, withAlpha(c, 0.85));
  fillRoundRect(ctx, -6, -26, 12, 5, 2, '#5b3a2a');
  fillRoundRect(ctx, -5, -14, 10, 7, 1, '#f3e5c8');
  fillRoundRect(ctx, -6, -20, 2.5, 14, 1, withAlpha('#ffffff', 0.35));
}

/** Bamboo steamer baskets stacked two high, with a lid. */
function paintSteamBasket(ctx, p) {
  const c = p.color;
  for (let i = 0; i < 2; i++) {
    fillRoundRect(ctx, -17, -11 - i * 11, 34, 10, 3, c);
    strokeLine(ctx, -15, -6 - i * 11, 15, -6 - i * 11, shade(c, -0.25), 1);
  }
  fillEllipse(ctx, 0, -24, 17, 5, shade(c, 0.12));
  fillCircle(ctx, 0, -28, 2.4, shade(c, -0.25));
}

/** A cooking pot; variant 0 has a ladle standing in it. */
function paintPot(ctx, p) {
  const c = p.color;
  if (p.variant === 0) {
    strokeLine(ctx, 4, -16, 13, -36, '#c9c3c0', 2.2);
    fillEllipse(ctx, 14, -38, 3, 2, '#c9c3c0');
  }
  fillRoundRect(ctx, -16, -18, 32, 18, [2, 2, 7, 7], c);
  fillEllipse(ctx, 0, -18, 16, 4, shade(c, -0.35));
  fillRoundRect(ctx, -20, -15, 5, 3, 1, shade(c, -0.2));
  fillRoundRect(ctx, 15, -15, 5, 3, 1, shade(c, -0.2));
}

function paintStool(ctx, p) {
  const c = p.color;
  strokeLine(ctx, -9, -14, -12, 0, shade(c, -0.3), 2.4);
  strokeLine(ctx, 9, -14, 12, 0, shade(c, -0.3), 2.4);
  strokeLine(ctx, 0, -14, 0, 0, shade(c, -0.35), 2.2);
  fillEllipse(ctx, 0, -15, 13, 4.5, c);
}

/** A diamond kite with a ribbon tail; variant sets how many bows are on the tail. */
function paintKite(ctx, p) {
  const c = p.color;
  fillPoly(ctx, [0, -22, 15, 0, 0, 28, -15, 0], c);
  fillPoly(ctx, [0, -22, 15, 0, 0, 0], shade(c, 0.22));
  fillPoly(ctx, [0, 0, -15, 0, 0, 28], shade(c, -0.18));
  strokeLine(ctx, 0, -22, 0, 28, '#2a1a1a', 1);
  strokeLine(ctx, -15, 0, 15, 0, '#2a1a1a', 1);
  ctx.strokeStyle = '#f4e9d8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.bezierCurveTo(-10, 42, 12, 52, -2, 66);
  ctx.stroke();
  const bows = p.variant === 0 ? [[-3, 38], [2, 50], [-3, 61]] : [[-3, 38], [-3, 61]];
  for (const [x, y] of bows) fillPoly(ctx, [x - 5, y - 3, x + 5, y + 3, x + 5, y - 3, x - 5, y + 3], p.color2);
  strokeLine(ctx, 0, 0, 40, 130, 'rgba(255,255,255,0.25)', 0.8);
}

/** A firework burst, only ever added to one picture. */
function paintFirework(ctx, p) {
  glow(ctx, 0, 0, 34, p.color, 0.4);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    strokeLine(ctx, Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 22, Math.sin(a) * 22, p.color, 1.6);
    fillCircle(ctx, Math.cos(a) * 25, Math.sin(a) * 25, 1.6, '#fff6dc');
  }
}

function paintWindowLight(ctx, p) {
  glow(ctx, 0, 0, 12, p.color, 0.5);
  fillRoundRect(ctx, -3.5, -5, 7, 10, 1, p.color);
  strokeLine(ctx, 0, -5, 0, 5, 'rgba(40,20,30,0.5)', 0.8);
}

function buildMarketProps(L, rng) {
  const props = [];
  const add = (kind, x, y, extra) => props.push({ kind, x, y, s: 1, rot: 0, flip: false, variant: 0, ...extra });

  add('moon', rng.range(470, 545), rng.range(26, 34), { color: '#fff1c4', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 22], ops: ['variant', 'resize'] });
  for (let i = 0; i < 3; i++) add('twinkle', 50 + i * 140 + rng.range(-25, 25), rng.range(16, 40), { color: '#fff6dc', s: rng.range(0.8, 1.1), hit: [0, 0, 11], ops: ['remove'] });
  add('twinkle', rng.range(380, 420), rng.range(18, 36), { color: '#fff6dc', spare: true, hidden: true, hit: [0, 0, 11], ops: ['add'] });

  const tall = L.roofs.filter((r) => 268 - r.h + 14 < 186 && r.x > 10 && r.x + r.w < 590);
  rng.shuffle(tall).slice(0, 5).forEach((r) => {
    const top = 268 - r.h;
    add('windowlight', r.x + 13 + Math.floor(rng.range(0, Math.max(1, (r.w - 26) / 18))) * 18, top + 19 + Math.floor(rng.range(0, Math.max(1, (190 - top - 24) / 24))) * 24, { color: rng.pick(['#ffcf6e', '#ffb36b', '#fff0a8']), hit: [0, 0, 10], ops: ['remove', 'recolor'] });
  });

  add('kite', rng.pick([120, 240, 360]) + rng.range(-8, 8), rng.range(84, 96), { color: '#3fb6a8', color2: '#ffcf4d', rot: rng.range(-0.3, 0.3), variant: rng.int(0, 1), variants: 2, recolorKeys: ['color', 'color2'], hit: [0, 10, 30, 0.7], ops: ['recolor', 'variant', 'shift', 'remove'] });
  add('firework', rng.range(150, 260), rng.range(30, 40), { color: '#ff7ab6', spare: true, hidden: true, hit: [0, 0, 28], ops: ['add'] });

  const bulbColors = ['#ffd36b', '#ff8a6b', '#8be0ff', '#c99bff', '#9bff9e'];
  for (let i = 0; i < 13; i++) {
    const x = 22 + i * 46 + rng.range(-4, 4);
    add('bulb', x, wireY(BULB_WIRE, x), { color: bulbColors[(i + rng.int(0, 1)) % bulbColors.length], hit: [0, 5, 9], ops: ['recolor', 'remove'] });
  }
  const lanternColors = ['#e8453c', '#f08a24', '#e8456f', '#d9363e'];
  for (let i = 0; i < 5; i++) {
    const x = 58 + i * 121 + rng.range(-12, 12);
    add('lantern', x, wireY(LANTERN_WIRE, x), { color: rng.pick(lanternColors), s: rng.range(0.9, 1.1), variant: rng.int(0, 1), variants: 2, hit: [0, 20, 16], ops: ['recolor', 'variant', 'resize', 'remove'] });
  }

  const awningColors = rng.shuffle(['#c8343a', '#2f7d6d', '#d9822b']);
  STALLS.forEach((cx, i) => {
    add('signboard', cx, 190, { color: '#c58a4a', variant: (i + rng.int(0, 3)) % 4, variants: 4, hit: [0, 11, 16, 2], ops: ['variant', 'recolor'] });
    add('awning', cx, 230, { color: awningColors[i], color2: '#f5ead2', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 26, 3.6], ops: ['recolor', 'variant'] });
  });

  const [a, b, c] = STALLS;
  add('fruitpile', a - 48, STREET - 2, { color: '#d8343a', variant: rng.int(0, 1), variants: 2, hit: [0, -16, 18], ops: ['recolor', 'variant', 'remove'] });
  add('fruitpile', a - 6, STREET - 2, { color: '#f08a24', variant: rng.int(0, 1), variants: 2, hit: [0, -16, 18], ops: ['recolor', 'variant', 'remove'] });
  add('jar', a + 38, STREET - 2, { color: '#6fb0d8', hit: [0, -12, 13], ops: ['recolor', 'resize', 'remove'] });
  add('jar', a + 58, STREET - 2, { color: '#e6b04a', s: 0.85, hit: [0, -12, 13], ops: ['recolor', 'resize', 'remove'] });
  add('teapot', b - 44, STREET - 2, { color: '#3f8f7a', flip: rng.chance(0.5), hit: [3, -11, 17], ops: ['recolor', 'flip'] });
  add('cups', b + 4, STREET - 2, { color: '#f2ead8', variant: rng.int(0, 1), variants: 2, hit: [0, -6, 12, 2], ops: ['variant'] });
  add('jar', b + 50, STREET - 2, { color: '#b66ad8', hit: [0, -12, 13], ops: ['recolor', 'resize', 'remove'] });
  add('steambasket', c - 40, STREET - 2, { color: '#d8b46a', hit: [0, -14, 18], ops: ['resize', 'flip'] });
  add('steam', c - 40, STREET - 32, { color: 'rgba(255,255,255,0.5)', hit: [2, -16, 15], ops: ['remove'] });
  add('pot', c + 28, STREET - 2, { color: '#5b5f74', variant: rng.int(0, 1), variants: 2, hit: [2, -16, 19], ops: ['variant', 'recolor'] });
  add('steam', c + 24, STREET - 22, { color: 'rgba(255,255,255,0.45)', s: 0.8, hit: [2, -16, 14], ops: ['remove'] });

  add('crate', rng.range(190, 210), rng.range(418, 428), { color: '#9a6a3f', variant: rng.int(0, 1), variants: 2, hit: [0, -13, 18], ops: ['variant', 'recolor', 'remove'] });
  add('stool', rng.range(395, 410), rng.range(412, 422), { color: '#c0533a', hit: [0, -9, 15], ops: ['recolor', 'remove'] });
  add('stool', rng.range(570, 585), rng.range(425, 435), { color: '#c0533a', hit: [0, -9, 15], ops: ['recolor', 'remove'] });
  add('cat', rng.range(30, 60), rng.range(428, 438), { color: '#e09a50', color2: '#6fd36f', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [2, -18, 17], ops: ['recolor', 'variant', 'flip', 'remove'] });
  return props;
}

export const lanternMarket = {
  id: 'lantern-market',
  name: 'Lantern Market',
  blurb: 'Night stalls under strings of light',
  accent: '#ff8a6b',
  mood: { root: 220, scale: [0, 3, 5, 7, 10], wave: 'triangle' },
  plan: planMarket,
  paintBackdrop: paintMarketBackdrop,
  buildProps: buildMarketProps,
  painters: {
    moon: paintMoon, twinkle: paintTwinkle, windowlight: paintWindowLight, kite: paintKite, firework: paintFirework,
    bulb: paintBulb, lantern: paintLantern, signboard: paintSignboard, awning: paintAwning, fruitpile: paintFruitPile,
    jar: paintJar, teapot: paintTeapot, cups: paintCups, steambasket: paintSteamBasket, steam: paintSteam, pot: paintPot,
    crate: paintCrate, stool: paintStool, cat: paintCat,
  },
};

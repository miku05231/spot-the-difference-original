// Coral Reef: sunlit shallow water over a sandy floor, with coral, kelp, a sea turtle,
// jellyfish, a shoal of reef fish and a treasure chest half sunk in the sand.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillGradientRect, glow, strokeLine, strokeCurve, TAU } from '../core/paint.js';
import { shade, withAlpha } from '../core/color.js';
import { paintStarfish, paintShell, paintCrab, paintBubbles } from './shared-painters.js';

function planReef(rng) {
  const sand = [];
  for (let x = -20; x <= 620; x += 40) sand.push([x, 372 + rng.range(-14, 12)]);
  return {
    sand,
    rays: Array.from({ length: 6 }, (_, i) => ({ x: 40 + i * 100 + rng.range(-30, 30), w: rng.range(18, 40), lean: rng.range(40, 110) })),
    motes: Array.from({ length: 60 }, () => ({ x: rng.range(0, 600), y: rng.range(20, 360), r: rng.range(0.6, 1.6) })),
    ripples: Array.from({ length: 34 }, () => ({ x: rng.range(0, 600), y: rng.range(385, 445), w: rng.range(14, 34) })),
    pebbles: Array.from({ length: 26 }, () => ({ x: rng.range(0, 600), y: rng.range(392, 448), r: rng.range(1.5, 3.2) })),
  };
}

function paintReefBackdrop(ctx, L) {
  fillGradientRect(ctx, 0, 0, 600, 450, [[0, '#62d2db'], [0.3, '#2597c0'], [0.75, '#115a8e'], [1, '#0c3d6e']]);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= 600; x += 12) {
      const y = 10 + row * 9 + Math.sin(x * 0.05 + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (const r of L.rays) fillPoly(ctx, [r.x, 0, r.x + r.w, 0, r.x + r.w + r.lean, 380, r.x + r.lean - r.w, 380], 'rgba(220,255,250,0.07)');
  // Distant reef silhouettes.
  ctx.fillStyle = 'rgba(20,80,120,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 360);
  for (let x = 0; x <= 600; x += 30) ctx.quadraticCurveTo(x + 15, 318 + Math.sin(x * 0.07) * 18, x + 30, 340 + Math.cos(x * 0.05) * 10);
  ctx.lineTo(600, 380);
  ctx.lineTo(0, 380);
  ctx.fill();
  // Rocky outcrops on either side.
  fillPoly(ctx, [0, 250, 30, 236, 72, 250, 98, 296, 110, 372, 0, 380], '#3b4f7e');
  fillPoly(ctx, [10, 254, 40, 244, 66, 256, 50, 270, 20, 268], '#4d6496');
  fillPoly(ctx, [600, 268, 560, 258, 520, 280, 500, 330, 492, 376, 600, 380], '#3b4f7e');
  fillPoly(ctx, [590, 272, 560, 266, 535, 284, 560, 290], '#4d6496');
  // Sand floor.
  const g = ctx.createLinearGradient(0, 360, 0, 450);
  g.addColorStop(0, '#f2dfb2');
  g.addColorStop(1, '#c9ac78');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L.sand[0][0], L.sand[0][1]);
  for (let i = 1; i < L.sand.length; i++) {
    const [x0, y0] = L.sand[i - 1];
    const [x1, y1] = L.sand[i];
    ctx.quadraticCurveTo(x0 + 20, y0, (x0 + x1) / 2 + 10, (y0 + y1) / 2);
  }
  ctx.lineTo(620, 450);
  ctx.lineTo(-20, 450);
  ctx.closePath();
  ctx.fill();
  for (const r of L.ripples) strokeCurve(ctx, r.x - r.w / 2, r.y, r.x, r.y - 3, r.x + r.w / 2, r.y, 'rgba(150,110,60,0.25)', 1.2);
  for (const p of L.pebbles) fillCircle(ctx, p.x, p.y, p.r, 'rgba(120,96,70,0.4)');
  for (const m of L.motes) fillCircle(ctx, m.x, m.y, m.r, 'rgba(230,255,255,0.35)');
}

/** A reef fish facing right; variant 0 plain, 1 with stripes, 2 with spots. */
function paintFish(ctx, p) {
  const c = p.color;
  const fin = shade(c, -0.22);
  fillPoly(ctx, [-12, 0, -22, -9, -20, 0, -22, 9], fin);
  fillPoly(ctx, [-4, -7, 6, -14, 8, -6], fin);
  fillEllipse(ctx, 0, 0, 15, 8.5, c);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 8.5, 0, 0, TAU);
  ctx.clip();
  if (p.variant === 1) {
    for (const x of [-5, 4]) fillRoundRect(ctx, x, -10, 3.6, 20, 1, p.color2);
  } else if (p.variant === 2) {
    for (const [x, y] of [[-6, -3], [-1, 3], [3, -4], [-9, 2]]) fillCircle(ctx, x, y, 1.8, p.color2);
  }
  fillEllipse(ctx, 2, 4, 10, 3.5, withAlpha('#ffffff', 0.18));
  ctx.restore();
  fillCircle(ctx, 9, -2, 2.4, '#ffffff');
  fillCircle(ctx, 9.6, -2, 1.3, '#141a2a');
}

/** A tall angelfish facing right with bold bands. */
function paintAngelfish(ctx, p) {
  const c = p.color;
  fillPoly(ctx, [-4, -4, -14, -26, 6, -10], shade(c, -0.15));
  fillPoly(ctx, [-4, 4, -14, 26, 6, 10], shade(c, -0.15));
  fillPoly(ctx, [-12, 0, -20, -7, -20, 7], shade(c, -0.15));
  fillEllipse(ctx, 0, 0, 13, 12, c);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 12, 0, 0, TAU);
  ctx.clip();
  const bands = p.variant === 0 ? [-6, 2] : [-8, -2, 4];
  for (const x of bands) fillRoundRect(ctx, x, -14, 2.8, 28, 1, p.color2);
  ctx.restore();
  fillCircle(ctx, 7, -2, 2.2, '#ffffff');
  fillCircle(ctx, 7.5, -2, 1.2, '#141a2a');
}

/** A round pufferfish; variant 0 bristles with spines. */
function paintPuffer(ctx, p) {
  const c = p.color;
  if (p.variant === 0) {
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      strokeLine(ctx, Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a) * 17, Math.sin(a) * 17, shade(c, -0.3), 1.4);
    }
  }
  fillPoly(ctx, [-12, 0, -20, -6, -20, 6], shade(c, -0.2));
  fillCircle(ctx, 0, 0, 13, c);
  fillEllipse(ctx, 0, 5, 10, 6, shade(c, 0.35));
  fillCircle(ctx, 6, -4, 3, '#ffffff');
  fillCircle(ctx, 6.8, -4, 1.6, '#141a2a');
  fillEllipse(ctx, 12, 2, 2, 1.4, shade(c, -0.35));
}

/** A drifting jellyfish; variant 0 trails four tentacles, variant 1 six. */
function paintJellyfish(ctx, p) {
  const c = p.color;
  const n = p.variant === 0 ? 4 : 6;
  ctx.strokeStyle = withAlpha(c, 0.75);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < n; i++) {
    const x = -10 + (20 * i) / (n - 1);
    ctx.beginPath();
    ctx.moveTo(x, 2);
    ctx.bezierCurveTo(x - 5, 14, x + 5, 22, x - 2, 34);
    ctx.stroke();
  }
  glow(ctx, 0, -4, 24, c, 0.35);
  ctx.fillStyle = withAlpha(c, 0.85);
  ctx.beginPath();
  ctx.arc(0, 2, 14, Math.PI, 0);
  ctx.quadraticCurveTo(7, 6, 0, 3);
  ctx.quadraticCurveTo(-7, 6, -14, 2);
  ctx.fill();
  fillEllipse(ctx, -4, -5, 4, 3, withAlpha('#ffffff', 0.45));
}

/** A sea turtle swimming right. */
function paintTurtle(ctx, p) {
  const c = p.color;
  const skin = shade(c, 0.25);
  fillEllipse(ctx, 16, -12, 13, 5, skin, -0.7);
  fillEllipse(ctx, 14, 13, 11, 4.5, skin, 0.6);
  fillEllipse(ctx, -20, -9, 8, 3.5, skin, 0.5);
  fillEllipse(ctx, -20, 9, 8, 3.5, skin, -0.5);
  fillEllipse(ctx, 30, -1, 8, 6, skin);
  fillCircle(ctx, 33, -3, 1.4, '#141a2a');
  fillEllipse(ctx, 0, 0, 26, 18, c);
  const plate = shade(c, -0.18);
  for (const [x, y, r] of [[0, 0, 7], [-12, -6, 5], [12, -6, 5], [-12, 6, 5], [12, 6, 5]]) fillEllipse(ctx, x, y, r * 1.2, r, plate);
  fillEllipse(ctx, -4, -9, 12, 4, withAlpha('#ffffff', 0.15));
}

/** A small seahorse facing right. */
function paintSeahorse(ctx, p) {
  const c = p.color;
  ctx.strokeStyle = c;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.quadraticCurveTo(-7, 0, 0, 10);
  ctx.quadraticCurveTo(5, 18, -2, 20);
  ctx.stroke();
  fillEllipse(ctx, 2, -16, 6, 5, c);
  fillRoundRect(ctx, 5, -18, 9, 3.5, 1.5, c);
  fillCircle(ctx, 3, -17, 1.2, '#141a2a');
  fillPoly(ctx, [-4, -6, -11, -3, -4, 2], shade(c, 0.25));
}

/** A branching coral; variant changes how the branches split. */
function paintBranchCoral(ctx, p) {
  const c = p.color;
  const branches = p.variant === 0
    ? [[0, 0, 0, -30], [0, -14, -14, -36], [0, -18, 14, -42], [-8, -26, -18, -46], [6, -30, 4, -52]]
    : [[0, 0, 0, -36], [0, -10, -16, -28], [0, -12, 16, -30], [-12, -24, -14, -48], [12, -26, 18, -46], [0, -30, -4, -54]];
  ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1] of branches) strokeLine(ctx, x0, y0, x1, y1, shade(c, -0.15), 7);
  for (const [x0, y0, x1, y1] of branches) strokeLine(ctx, x0, y0, x1, y1, c, 4.4);
  for (const [, , x1, y1] of branches) fillCircle(ctx, x1, y1, 4, shade(c, 0.2));
}

function paintBrainCoral(ctx, p) {
  const c = p.color;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 18, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = shade(c, -0.25);
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let x = -22 + i * 2; x <= 22 - i * 2; x += 3) {
      const y = -4 - i * 3.6 + Math.sin(x * 0.6 + i) * 1.6;
      if (x === -22 + i * 2) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** A lacy sea fan coral standing upright. */
function paintSeaFan(ctx, p) {
  const c = p.color;
  strokeLine(ctx, 0, 0, 0, -16, shade(c, -0.3), 3);
  ctx.fillStyle = withAlpha(c, 0.85);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.bezierCurveTo(-34, -20, -30, -62, 0, -64);
  ctx.bezierCurveTo(30, -62, 34, -20, 0, -12);
  ctx.fill();
  ctx.strokeStyle = shade(c, -0.3);
  ctx.lineWidth = 0.9;
  for (let i = -3; i <= 3; i++) strokeCurve(ctx, 0, -14, i * 7, -36, i * 9, -58, shade(c, -0.3), 0.9);
  for (let y = -24; y > -60; y -= 9) strokeCurve(ctx, -22, y, 0, y - 6, 22, y, shade(c, -0.3), 0.9);
}

function paintAnemone(ctx, p) {
  const c = p.color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + (i * 0.84) / 8);
    strokeCurve(ctx, 0, -6, Math.cos(a) * 8, -6 + Math.sin(a) * 14, Math.cos(a) * 14, -6 + Math.sin(a) * 18, c, 3.2);
  }
  fillRoundRect(ctx, -9, -8, 18, 9, [4, 4, 2, 2], shade(c, -0.3));
}

/** Kelp fronds swaying from the sand; variant sets two or three fronds. */
function paintKelp(ctx, p) {
  const c = p.color;
  const fronds = p.variant === 0 ? [[-4, 0.9], [5, 1]] : [[-6, 0.85], [2, 1], [9, 0.75]];
  for (const [x, h] of fronds) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x - 12, -30 * h, x + 12, -50 * h, x - 2, -86 * h);
    ctx.stroke();
    for (let t = 0.25; t < 0.95; t += 0.22) fillEllipse(ctx, x + (t * 20 % 6) - 3, -86 * h * t, 5, 2.4, shade(c, 0.15), t * 3);
  }
}

/** A treasure chest in the sand; variant 0 shut, variant 1 open with gold glinting. */
function paintChest(ctx, p) {
  const c = p.color;
  fillEllipse(ctx, 0, 1, 30, 5, 'rgba(90,60,30,0.3)');
  if (p.variant === 1) {
    glow(ctx, 0, -20, 34, '#ffe27a', 0.6);
    fillPoly(ctx, [-22, -20, 22, -20, 20, -38, -20, -38], shade(c, -0.12));
    fillRoundRect(ctx, -18, -24, 36, 6, 3, '#ffd447');
    fillCircle(ctx, -6, -25, 3, '#ffe68a');
    fillCircle(ctx, 5, -26, 3, '#ffe68a');
  } else {
    ctx.fillStyle = shade(c, 0.1);
    ctx.beginPath();
    ctx.moveTo(-22, -18);
    ctx.quadraticCurveTo(0, -36, 22, -18);
    ctx.closePath();
    ctx.fill();
  }
  fillRoundRect(ctx, -22, -19, 44, 19, 2, c);
  fillRoundRect(ctx, -22, -19, 44, 3, 1, '#c99a3a');
  fillRoundRect(ctx, -16, -19, 3, 19, 0, '#c99a3a');
  fillRoundRect(ctx, 13, -19, 3, 19, 0, '#c99a3a');
  fillRoundRect(ctx, -3.5, -14, 7, 8, 1, '#ffd447');
}

function paintUrchin(ctx, p) {
  const c = p.color;
  for (let i = 0; i < 18; i++) {
    const a = Math.PI + (i * Math.PI) / 17;
    strokeLine(ctx, 0, -6, Math.cos(a) * 16, -6 + Math.sin(a) * 16, c, 1.4);
  }
  fillEllipse(ctx, 0, -5, 9, 7, shade(c, 0.1));
}

function buildReefProps(L, rng) {
  const props = [];
  const add = (kind, x, y, extra) => props.push({ kind, x, y, s: 1, rot: 0, flip: false, variant: 0, ...extra });
  const sandY = (x) => {
    const i = Math.max(1, Math.min(L.sand.length - 1, Math.round((x + 20) / 40)));
    return (L.sand[i - 1][1] + L.sand[i][1]) / 2 + 6;
  };

  // Background life first, then the sea floor, then the swimmers in front.
  add('seafan', rng.range(130, 170), sandY(150), { color: '#b06ad8', hit: [0, -38, 28, 1], ops: ['recolor', 'resize'] });
  [rng.range(35, 70), rng.range(250, 280), rng.range(440, 470), rng.range(560, 590)].forEach((x) => {
    add('kelp', x, sandY(x) + 4, { color: rng.pick(['#2fa36b', '#3cb878', '#2a9a7a']), s: rng.range(0.85, 1.1), variant: rng.int(0, 1), variants: 2, hit: [0, -42, 40, 0.45], ops: ['remove', 'variant', 'recolor'] });
  });
  const coralColors = rng.shuffle(['#ff6f91', '#ff9a5a', '#f25c78', '#ffb3c7']);
  [rng.range(95, 120), rng.range(325, 355), rng.range(515, 540)].forEach((x, i) => {
    add('branchcoral', x, sandY(x), { color: coralColors[i], variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [0, -26, 26], ops: ['recolor', 'variant', 'resize', 'flip'] });
  });
  add('braincoral', rng.range(200, 230), sandY(215) + 4, { color: '#f4a259', hit: [0, -9, 14, 1.8], ops: ['recolor', 'resize', 'remove'] });
  add('braincoral', rng.range(400, 425), sandY(410) + 4, { color: '#e5989b', s: 0.8, hit: [0, -9, 14, 1.8], ops: ['recolor', 'resize', 'remove'] });
  add('anemone', rng.range(40, 60), 262, { color: '#ff7eb6', hit: [0, -12, 14], ops: ['recolor', 'remove'] });
  add('anemone', rng.range(545, 565), 276, { color: '#7ef0c0', hit: [0, -12, 14], ops: ['recolor', 'remove'] });
  add('chest', rng.range(270, 305), rng.range(420, 430), { color: '#8a5030', variant: rng.int(0, 1), variants: 2, hit: [0, -16, 20, 1.4], ops: ['variant', 'recolor'] });
  add('urchin', rng.range(160, 185), rng.range(425, 438), { color: '#4a2f6a', hit: [0, -8, 15], ops: ['remove', 'resize', 'recolor'] });
  add('starfish', rng.range(55, 85), rng.range(410, 425), { color: '#f2784b', rot: rng.range(0, 1), hit: [0, 0, 12], ops: ['recolor', 'rotate', 'remove'] });
  add('starfish', rng.range(470, 500), rng.range(425, 438), { color: '#ffcf4d', rot: rng.range(0, 1), hit: [0, 0, 12], ops: ['recolor', 'rotate', 'remove'] });
  add('starfish', rng.range(370, 395), rng.range(410, 420), { color: '#e85c7a', spare: true, hidden: true, hit: [0, 0, 12], ops: ['add'] });
  add('shell', rng.range(225, 250), rng.range(436, 444), { color: '#f7d8c2', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 11], ops: ['variant', 'remove'] });
  add('shell', rng.range(540, 570), rng.range(410, 420), { color: '#f0b8c8', variant: rng.int(0, 1), variants: 2, hit: [0, 0, 11], ops: ['variant', 'remove'] });
  add('crab', rng.range(110, 140), rng.range(438, 444), { color: '#e2553e', flip: rng.chance(0.5), hit: [2, -4, 15], ops: ['recolor', 'flip', 'remove'] });

  add('jellyfish', rng.range(200, 240), rng.range(70, 100), { color: '#ff9ad5', variant: rng.int(0, 1), variants: 2, hit: [0, 10, 22, 0.75], ops: ['recolor', 'variant', 'remove', 'shift'] });
  add('jellyfish', rng.range(470, 520), rng.range(50, 80), { color: '#c3a6ff', s: 0.8, variant: rng.int(0, 1), variants: 2, hit: [0, 10, 22, 0.75], ops: ['recolor', 'variant', 'remove', 'shift'] });
  add('turtle', rng.range(330, 400), rng.range(130, 160), { color: '#6f9a4a', flip: rng.chance(0.4), hit: [4, 0, 22, 1.6], ops: ['flip', 'recolor', 'resize'] });
  add('seahorse', rng.range(560, 575), rng.range(200, 225), { color: '#ffb347', hit: [2, 0, 20, 0.6], ops: ['flip', 'recolor', 'remove'] });

  const fishColors = ['#ff8c42', '#ffd447', '#4fc3f7', '#ff5d8f', '#7ee081', '#b388ff'];
  const stripeColors = ['#ffffff', '#1d2b53', '#ffffff', '#1d2b53'];
  const fishSlots = [[60, 170, 120, 170], [120, 230, 200, 240], [250, 330, 230, 270], [420, 510, 200, 240], [180, 260, 300, 330], [400, 480, 290, 320], [60, 120, 300, 330]];
  fishSlots.forEach(([x0, x1, y0, y1], i) => {
    add('fish', rng.range(x0, x1), rng.range(y0, y1), { color: fishColors[i % fishColors.length], color2: stripeColors[i % stripeColors.length], s: rng.range(0.85, 1.15), flip: rng.chance(0.5), variant: rng.int(0, 2), variants: 3, hit: [0, 0, 11, 1.7], ops: ['recolor', 'variant', 'flip', 'remove', 'resize', 'shift'] });
  });
  add('fish', rng.range(300, 360), rng.range(60, 90), { color: '#ffd447', color2: '#1d2b53', variant: 1, variants: 3, spare: true, hidden: true, hit: [0, 0, 11, 1.7], ops: ['add'] });
  add('angelfish', rng.range(150, 190), rng.range(40, 70), { color: '#ffe066', color2: '#2b2d42', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [0, 0, 22, 0.9], ops: ['recolor', 'flip', 'variant'] });
  add('angelfish', rng.range(410, 440), rng.range(110, 140), { color: '#9ad0ff', color2: '#2b2d42', s: 0.85, variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [0, 0, 22, 0.9], ops: ['recolor', 'flip', 'variant'] });
  add('puffer', rng.range(60, 100), rng.range(190, 215), { color: '#e8c25a', variant: rng.int(0, 1), variants: 2, flip: rng.chance(0.5), hit: [0, 0, 17], ops: ['variant', 'resize', 'flip'] });

  for (const [x, y] of [[rng.range(140, 170), rng.range(330, 350)], [rng.range(380, 400), rng.range(250, 280)], [rng.range(30, 60), rng.range(60, 90)]]) {
    add('bubbles', x, y, { hit: [0, -16, 18, 0.6], ops: ['remove'] });
  }
  add('bubbles', rng.range(520, 560), rng.range(120, 150), { spare: true, hidden: true, hit: [0, -16, 18, 0.6], ops: ['add'] });
  return props;
}

export const coralReef = {
  id: 'coral-reef',
  name: 'Coral Reef',
  blurb: 'Sunlit shallows full of fish',
  accent: '#5fd0dc',
  mood: { root: 174.6, scale: [0, 2, 4, 7, 9, 11], wave: 'sine' },
  plan: planReef,
  paintBackdrop: paintReefBackdrop,
  buildProps: buildReefProps,
  painters: {
    seafan: paintSeaFan, kelp: paintKelp, branchcoral: paintBranchCoral, braincoral: paintBrainCoral, anemone: paintAnemone,
    chest: paintChest, urchin: paintUrchin, starfish: paintStarfish, shell: paintShell, crab: paintCrab,
    jellyfish: paintJellyfish, turtle: paintTurtle, seahorse: paintSeahorse, fish: paintFish, angelfish: paintAngelfish,
    puffer: paintPuffer, bubbles: paintBubbles,
  },
};

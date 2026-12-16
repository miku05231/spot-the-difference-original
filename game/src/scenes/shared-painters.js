// Painters for small things that turn up in more than one scene: clouds, birds,
// cats, starfish, shells, crabs, rocks, crates, lamps, bubbles, moons and stars.
// Each draws at the origin; placeProp moves, sizes, turns and mirrors it.

import { fillCircle, fillEllipse, fillPoly, fillRoundRect, fillStar, strokeCircle, strokeCurve, strokeLine, glow, fillCrescent, TAU } from '../core/paint.js';
import { shade } from '../core/color.js';

export function paintCloud(ctx, p) {
  const c = p.color;
  fillEllipse(ctx, 0, 7, 47, 12, shade(c, -0.14));
  fillEllipse(ctx, -21, 0, 24, 15, c);
  fillEllipse(ctx, 5, -8, 27, 19, c);
  fillEllipse(ctx, 28, 1, 21, 13, c);
  fillEllipse(ctx, 2, -14, 15, 8, shade(c, 0.18));
}

/** A gull or small bird in flight; the right wing sits higher so a mirror shows. */
export function paintBird(ctx, p) {
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 1);
  ctx.quadraticCurveTo(-6, -7, 0, 0);
  ctx.quadraticCurveTo(5, -9, 13, -4);
  ctx.stroke();
}

/** A sitting cat; variant 0 tail up, 1 tail curled round its paws. */
export function paintCat(ctx, p) {
  const c = p.color;
  ctx.strokeStyle = c;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (p.variant === 0) {
    ctx.moveTo(8, -5);
    ctx.quadraticCurveTo(23, -8, 18, -27);
  } else {
    ctx.moveTo(8, -3);
    ctx.quadraticCurveTo(21, 3, 10, 4);
  }
  ctx.stroke();
  fillEllipse(ctx, 0, -11, 11, 12, c);
  fillEllipse(ctx, 0, -8, 6, 8, shade(c, 0.12));
  fillCircle(ctx, 0, -26, 8.5, c);
  fillPoly(ctx, [-8, -28, -6.5, -38, -1.5, -32], c);
  fillPoly(ctx, [8, -28, 6.5, -38, 1.5, -32], c);
  const eye = p.color2 ?? '#ffd34d';
  fillEllipse(ctx, -3.2, -27, 1.6, 2, eye);
  fillEllipse(ctx, 3.2, -27, 1.6, 2, eye);
  fillPoly(ctx, [-1, -23.5, 1, -23.5, 0, -22.3], '#f29aa6');
  fillEllipse(ctx, -4.5, 1, 4, 2.2, shade(c, -0.2));
  fillEllipse(ctx, 4.5, 1, 4, 2.2, shade(c, -0.2));
}

export function paintStarfish(ctx, p) {
  fillStar(ctx, 0, 0, 11, 4.6, 5, p.color);
  fillStar(ctx, 0, 0, 6.5, 2.8, 5, shade(p.color, 0.2));
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 5;
    fillCircle(ctx, Math.cos(a) * 7, Math.sin(a) * 7, 0.9, shade(p.color, -0.3));
  }
}

/** Variant 0 a ridged scallop fan, variant 1 a spiral snail shell. */
export function paintShell(ctx, p) {
  const c = p.color;
  if (p.variant === 0) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.arc(0, 4, 11, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.2 + i * 0.15);
      strokeLine(ctx, 0, 4, Math.cos(a) * 10, 4 + Math.sin(a) * 10, shade(c, -0.25), 1);
    }
    fillRoundRect(ctx, -3, 2, 6, 4, 1, shade(c, -0.15));
  } else {
    fillCircle(ctx, 0, 0, 8, c);
    ctx.strokeStyle = shade(c, -0.35);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let a = 0; a < TAU * 2.2; a += 0.2) {
      const r = 1 + a * 0.5;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    fillPoly(ctx, [6, 3, 13, 6, 6, 7], shade(c, -0.1));
  }
}

/** A fiddler crab: one big claw on the right, so a mirrored crab can be spotted. */
export function paintCrab(ctx, p) {
  const c = p.color;
  const dark = shade(c, -0.3);
  for (let i = 0; i < 3; i++) {
    strokeLine(ctx, -6, -1 + i * 2, -14, 3 + i * 3, dark, 1.4);
    strokeLine(ctx, 6, -1 + i * 2, 14, 3 + i * 3, dark, 1.4);
  }
  fillEllipse(ctx, 0, -2, 10, 6.5, c);
  strokeLine(ctx, -3, -7, -4, -12, dark, 1.3);
  strokeLine(ctx, 3, -7, 4, -12, dark, 1.3);
  fillCircle(ctx, -4, -12.5, 1.8, '#1d1b26');
  fillCircle(ctx, 4, -12.5, 1.8, '#1d1b26');
  strokeLine(ctx, 8, -4, 13, -9, c, 2.2);
  fillEllipse(ctx, 16, -11, 6.5, 4.5, c, -0.5);
  strokeLine(ctx, -8, -4, -11, -7, c, 1.8);
  fillCircle(ctx, -12, -8, 2.4, c);
}

export function paintRock(ctx, p) {
  const c = p.color;
  fillEllipse(ctx, 0, 1, 15, 4, 'rgba(0,0,0,0.18)');
  fillPoly(ctx, [-14, 0, -11, -9, -3, -14, 7, -12, 14, -4, 13, 0], c);
  fillPoly(ctx, [-9, -8, -3, -12, 4, -11, -1, -7], shade(c, 0.25));
}

/** A wooden crate; variant 1 adds a diagonal brace. */
export function paintCrate(ctx, p) {
  const c = p.color;
  const dark = shade(c, -0.35);
  fillRoundRect(ctx, -15, -26, 30, 26, 2, c);
  for (let y = -17; y < 0; y += 9) strokeLine(ctx, -14, y, 14, y, dark, 1.1);
  fillRoundRect(ctx, -15, -26, 4, 26, 1, shade(c, -0.15));
  fillRoundRect(ctx, 11, -26, 4, 26, 1, shade(c, -0.15));
  if (p.variant === 1) strokeLine(ctx, -11, -2, 11, -24, dark, 2.4);
}

/** A street lamp; variant 0 lit, variant 1 dark. */
export function paintLamppost(ctx, p) {
  const c = p.color ?? '#2c2a38';
  fillRoundRect(ctx, -1.6, -58, 3.2, 58, 1, c);
  fillRoundRect(ctx, -5, -2, 10, 3, 1, c);
  if (p.variant === 0) glow(ctx, 0, -64, 26, '#ffd98a', 0.75);
  fillPoly(ctx, [-6, -58, 6, -58, 4, -70, -4, -70], p.variant === 0 ? '#ffe7a3' : '#4a4d63');
  fillPoly(ctx, [-7, -70, 7, -70, 0, -76], c);
}

export function paintBubbles(ctx, p) {
  const sizes = [[0, 0, 5], [6, -10, 3.4], [-3, -18, 2.6], [4, -26, 2], [-2, -33, 1.5]];
  for (const [x, y, r] of sizes) {
    strokeCircle(ctx, x, y, r, 'rgba(220,250,255,0.85)', 1.1);
    fillCircle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
  }
}

/** Variant 0 a full moon with craters, variant 1 a crescent. */
export function paintMoon(ctx, p) {
  const c = p.color;
  glow(ctx, 0, 0, 52, c, 0.35);
  if (p.variant === 0) {
    fillCircle(ctx, 0, 0, 18, c);
    fillCircle(ctx, -6, -4, 4, shade(c, -0.12));
    fillCircle(ctx, 5, 6, 3, shade(c, -0.12));
    fillCircle(ctx, 7, -7, 2, shade(c, -0.1));
  } else {
    fillCrescent(ctx, 0, 0, 18, 11, c);
  }
}

/** A bright twinkling star with a soft halo. */
export function paintTwinkle(ctx, p) {
  glow(ctx, 0, 0, 11, p.color, 0.7);
  fillStar(ctx, 0, 0, 7, 1.6, 4, p.color, 0);
  fillCircle(ctx, 0, 0, 1.6, '#ffffff');
}

/** A string-light bulb hanging from a wire at its top. */
export function paintBulb(ctx, p) {
  glow(ctx, 0, 5, 13, p.color, 0.55);
  fillRoundRect(ctx, -1.6, -1, 3.2, 3, 1, '#2a2533');
  fillEllipse(ctx, 0, 5.5, 3.4, 4.6, p.color);
  fillEllipse(ctx, -1, 4.5, 1.1, 1.8, 'rgba(255,255,255,0.7)');
}

/** A round teapot with its spout to the right, so a mirrored pot can be spotted. */
export function paintTeapot(ctx, p) {
  const c = p.color;
  fillPoly(ctx, [9, -12, 20, -20, 22, -19, 12, -6], c);
  ctx.strokeStyle = shade(c, -0.25);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-12, -11, 6, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  fillEllipse(ctx, 0, -10, 13, 10, c);
  fillEllipse(ctx, -3, -14, 5, 3, shade(c, 0.3));
  fillRoundRect(ctx, -6, -22, 12, 4, 2, shade(c, -0.2));
  fillCircle(ctx, 0, -23, 2.2, shade(c, -0.3));
  fillRoundRect(ctx, -9, -1.5, 18, 2, 1, shade(c, -0.3));
}

/** A tuft of steam or smoke rising from the origin. */
export function paintSteam(ctx, p) {
  const c = p.color ?? 'rgba(255,255,255,0.55)';
  strokeCurve(ctx, 0, 0, -6, -8, 0, -16, c, 2.4);
  strokeCurve(ctx, 0, -16, 6, -24, 0, -32, c, 2);
  strokeCurve(ctx, 6, -2, 1, -10, 6, -18, c, 1.8);
}

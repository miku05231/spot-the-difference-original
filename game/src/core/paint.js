// Drawing primitives shared by every scene painter. All of them draw in scene
// units (a 600 x 450 picture); the renderer scales the context for crisp output.

import { withAlpha } from './color.js';

export const TAU = Math.PI * 2;

/** Runs a prop's painter at the prop's place, size, turn and facing. */
export function placeProp(ctx, prop, paint) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.rot) ctx.rotate(prop.rot);
  const s = prop.s ?? 1;
  ctx.scale(prop.flip ? -s : s, s);
  paint(ctx, prop);
  ctx.restore();
}

export function fillCircle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function strokeCircle(ctx, x, y, r, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
}

export function fillEllipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fill();
}

export function fillRoundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Fills a polygon given as a flat list: x0, y0, x1, y1, ... */
export function fillPoly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fill();
}

export function strokePoly(ctx, pts, color, width = 1, close = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  if (close) ctx.closePath();
  ctx.stroke();
}

export function strokeLine(ctx, x0, y0, x1, y1, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

export function strokeCurve(ctx, x0, y0, cx, cy, x1, y1, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
}

export function fillStar(ctx, x, y, outer, inner, points, color, rot = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Fills a rectangle with a gradient; stops are [offset, colour] pairs. */
export function fillGradientRect(ctx, x, y, w, h, stops, vertical = true) {
  const g = vertical ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft round light fading from `color` at the centre to nothing at radius r. */
export function glow(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, withAlpha(color, alpha));
  g.addColorStop(0.45, withAlpha(color, alpha * 0.35));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** A crescent moon shape: the disc of radius r minus a disc shifted right by `bite`. */
export function fillCrescent(ctx, x, y, r, bite, color) {
  const d = bite;
  const h = Math.sqrt(Math.max(0, r * r - (d * d) / 4));
  const a = Math.atan2(h, d / 2);
  const b2 = Math.atan2(h, -d / 2);
  const b1 = Math.atan2(-h, -d / 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, -a, a, true);
  ctx.arc(x + d, y, r, b2, b1, false);
  ctx.closePath();
  ctx.fill();
}

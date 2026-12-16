// The difference engine. A scene is a list of props; a difference is one prop changed
// in one of the two pictures: removed, added, recoloured, swapped for a variant,
// resized, mirrored, nudged or turned. It picks props that are far enough apart to be
// fair, weights small props as the level gets subtler, and records the zone a click
// must land in for each change.

import { shiftHue } from '../core/color.js';
import { TAU } from '../core/paint.js';

export const ALL_OPS = ['remove', 'add', 'recolor', 'variant', 'resize', 'flip', 'shift', 'rotate'];

const lerp = (a, b, t) => a + (b - a) * t;

/** How often each kind of change is chosen; subtle kinds grow with the level's subtlety k. */
function opBias(op, k) {
  switch (op) {
    case 'remove': return 1.3 - 0.7 * k;
    case 'add': return 1.1 - 0.5 * k;
    case 'recolor': return 1.0;
    case 'variant': return 0.8 + 0.7 * k;
    case 'resize': return 0.8;
    case 'flip': return 0.7 + 0.2 * k;
    case 'shift': return 0.35 + 0.9 * k;
    case 'rotate': return 0.35 + 0.7 * k;
    default: return 0.5;
  }
}

/**
 * The zone (scene units) that covers a prop's visible body: an ellipse with vertical
 * radius r and horizontal radius r * aspect, so long awnings and tall books are fair.
 */
export function hitZoneOf(p) {
  const [hx, hy, hr, aspect = 1] = p.hit ?? [0, 0, 16];
  const s = p.s ?? 1;
  const cos = Math.cos(p.rot || 0);
  const sin = Math.sin(p.rot || 0);
  const lx = (p.flip ? -hx : hx) * s;
  const ly = hy * s;
  return { x: p.x + lx * cos - ly * sin, y: p.y + lx * sin + ly * cos, r: hr * s, aspect };
}

/** The radius of the circle that holds a zone, whatever its shape. */
export function outerRadius(zone) {
  return zone.r * Math.max(1, zone.aspect ?? 1);
}

/** The smallest circle holding both zones: the zone of a prop that moved or grew. */
function encloseZones(za, zb) {
  const a = { x: za.x, y: za.y, r: outerRadius(za) };
  const b = { x: zb.x, y: zb.y, r: outerRadius(zb) };
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (d + b.r <= a.r) return { ...a, aspect: 1 };
  if (d + a.r <= b.r) return { ...b, aspect: 1 };
  const r = (d + a.r + b.r) / 2;
  const t = (r - a.r) / d;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r, aspect: 1 };
}

const MUTATORS = {
  remove(p) {
    p.hidden = true;
  },
  add(p) {
    p.hidden = false;
  },
  recolor(p, rng, k) {
    const keys = p.recolorKeys ?? ['color'];
    const key = rng.pick(keys);
    p[key] = shiftHue(p[key], rng.sign() * lerp(160, 62, k) + rng.range(-12, 12));
  },
  variant(p, rng) {
    const n = p.variants ?? 2;
    p.variant = (p.variant + 1 + (n > 2 ? rng.int(0, n - 2) : 0)) % n;
  },
  resize(p, rng, k) {
    const f = lerp(1.5, 1.27, k);
    p.s = (p.s ?? 1) * (rng.chance(0.55) ? f : 1 / f);
  },
  flip(p) {
    p.flip = !p.flip;
  },
  shift(p, rng, k) {
    const d = lerp(28, 15, k);
    const a = rng.range(0, TAU);
    p.x = Math.max(16, Math.min(584, p.x + Math.cos(a) * d));
    p.y = Math.max(16, Math.min(434, p.y + Math.sin(a) * d * 0.7));
  },
  rotate(p, rng, k) {
    p.rot = (p.rot || 0) + rng.sign() * lerp(0.75, 0.4, k);
  },
};

function weightedIndex(weights, rng) {
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return weights.length - 1;
}

/**
 * Hides `level.diffs` differences in a scene's props. Returns the props of the left
 * and right pictures and the differences, each with the zone (x, y, r) it is found in.
 */
export function plantDifferences(props, level, rng) {
  const left = props.map((p) => ({ ...p }));
  const right = props.map((p) => ({ ...p }));
  const allowed = new Set(level.ops);
  const k = level.subtlety;
  const opUses = {};
  const diffs = [];
  const candidates = () => props
    .map((p, index) => ({ p, index, ops: (p.ops ?? []).filter((op) => allowed.has(op)), base: hitZoneOf(p) }))
    .filter((c) => c.ops.length > 0 && !diffs.some((d) => d.index === c.index));

  // Big props early, small props later: the subtlety k moves the weight from one to the other.
  const sizeWeight = (c) => {
    const big = Math.min(1, outerRadius(c.base) / 40);
    return 0.3 + (1 - k) * big + k * (1 - big) * 1.2;
  };

  // A first pass keeps differences well apart; a looser second pass fills any shortfall.
  for (const spacing of [1, 0.45]) {
    const pool = candidates();
    while (diffs.length < level.diffs && pool.length > 0) {
      const c = pool.splice(weightedIndex(pool.map(sizeWeight), rng), 1)[0];
      const tooClose = diffs.some((d) => Math.hypot(d.x - c.base.x, d.y - c.base.y) < (outerRadius(d) + outerRadius(c.base)) * spacing + 8);
      if (tooClose) continue;
      const opWeights = c.ops.map((op) => opBias(op, k) / (1 + 1.4 * (opUses[op] ?? 0)));
      const op = c.ops[weightedIndex(opWeights, rng)];
      opUses[op] = (opUses[op] ?? 0) + 1;
      const side = rng.chance(0.5) ? 'left' : 'right';
      const target = side === 'left' ? left[c.index] : right[c.index];
      MUTATORS[op](target, rng, k);
      const after = hitZoneOf(target);
      const zone = op === 'remove' ? c.base : op === 'add' ? after : op === 'shift' || op === 'resize' ? encloseZones(c.base, after) : c.base;
      diffs.push({ id: diffs.length, index: c.index, kind: c.p.kind, op, side, x: zone.x, y: zone.y, r: Math.max(13, zone.r), aspect: zone.aspect });
    }
    if (diffs.length >= level.diffs) break;
  }
  return { left, right, diffs };
}

/**
 * The difference a click at (x, y) lands on, if any: the nearest whose zone, widened by
 * `slack`, holds the point. Found differences are reported separately so a repeat click
 * on one is never punished.
 */
export function differenceAt(diffs, foundIds, x, y, slack) {
  let best = null;
  let bestScore = Infinity;
  for (const d of diffs) {
    const rx = d.r * (d.aspect ?? 1) + slack;
    const ry = d.r + slack;
    const score = Math.hypot((x - d.x) / rx, (y - d.y) / ry);
    if (score > 1) continue;
    if (score < bestScore) {
      bestScore = score;
      best = d;
    }
  }
  if (!best) return { diff: null, repeat: false };
  return { diff: best, repeat: foundIds.has(best.id) };
}

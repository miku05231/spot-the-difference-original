// Turns a scene description into pictures: it plans the layout from the seed, paints
// the shared backdrop once, plants the differences, then paints the left and right
// props over two copies of the backdrop. Pictures are painted at twice the scene size
// so the loupe and high-density screens stay sharp.

import { placeProp, glow } from '../core/paint.js';
import { makeRng, hashSeed } from '../core/rng.js';
import { plantDifferences } from './differences.js';

export const SCENE_W = 600;
export const SCENE_H = 450;
export const RENDER_SCALE = 2;

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function paintBackdropCanvas(scene, layout, scale) {
  const c = makeCanvas(SCENE_W * scale, SCENE_H * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  scene.paintBackdrop(ctx, layout);
  return c;
}

/** A soft frame of shade at the picture's edges, the same in both pictures. */
function paintVignette(ctx) {
  const g = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.42, SCENE_W / 2, SCENE_H / 2, SCENE_W * 0.66);
  g.addColorStop(0, 'rgba(10,8,24,0)');
  g.addColorStop(1, 'rgba(10,8,24,0.32)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function paintPicture(scene, layout, backdrop, props, scale) {
  const c = makeCanvas(SCENE_W * scale, SCENE_H * scale);
  const ctx = c.getContext('2d');
  ctx.drawImage(backdrop, 0, 0);
  ctx.scale(scale, scale);
  for (const p of props) {
    if (p.hidden) continue;
    const painter = scene.painters[p.kind];
    if (!painter) throw new Error(`${scene.id}: no painter for ${p.kind}`);
    placeProp(ctx, p, painter);
  }
  if (scene.paintForeground) scene.paintForeground(ctx, layout);
  paintVignette(ctx);
  return c;
}

/** Lays out a scene from a seed: the same seed gives the same layout every time. */
function layoutScene(scene, seed) {
  const rng = makeRng(hashSeed(scene.id, seed, 'layout'));
  const layout = scene.plan(rng);
  const props = scene.buildProps(layout, rng);
  return { layout, props };
}

/** A complete puzzle: both pictures and the differences between them. */
export function buildPuzzle(scene, level, seed) {
  const { layout, props } = layoutScene(scene, seed);
  const rng = makeRng(hashSeed(scene.id, seed, 'differences', level.diffs, level.subtlety));
  const { left, right, diffs } = plantDifferences(props, level, rng);
  const backdrop = paintBackdropCanvas(scene, layout, RENDER_SCALE);
  return {
    scene,
    seed,
    diffs,
    left: paintPicture(scene, layout, backdrop, left, RENDER_SCALE),
    right: paintPicture(scene, layout, backdrop, right, RENDER_SCALE),
  };
}

/** A small untouched picture of a scene for the title and scene-select cards. */
export function paintThumbnail(scene, seed, width) {
  const scale = width / SCENE_W;
  const { layout, props } = layoutScene(scene, seed);
  const backdrop = paintBackdropCanvas(scene, layout, scale);
  return paintPicture(scene, layout, backdrop, props, scale);
}

/** A glow helper re-exported for overlays that paint on pictures. */
export { glow };

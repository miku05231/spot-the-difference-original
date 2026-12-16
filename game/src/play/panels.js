// The two picture panels on screen: sizing them to the window (side by side, or
// stacked on a tall screen), mapping pointer positions to scene points, and drawing
// each frame: the picture, the effects, the hint, the loupe and the linked crosshair
// that shows where you are pointing in the other picture.

import { SCENE_W, SCENE_H, RENDER_SCALE } from './scene-renderer.js';
import { drawHintRing } from './effects.js';
import { TAU } from '../core/paint.js';

const LOUPE_RADIUS = 62;
const LOUPE_ZOOM = 2.4;

export class PanelPair {
  /** `chrome` lists the elements that share the window's height with the board. */
  constructor(board, canvasLeft, canvasRight, chrome = []) {
    this.board = board;
    this.chrome = chrome;
    this.canvases = { left: canvasLeft, right: canvasRight };
    this.pictures = { left: null, right: null };
    this.dpr = 1;
  }

  setPictures(left, right) {
    this.pictures = { left, right };
  }

  /** Fits both panels into the window beside the HUD and toolbar, keeping the 4:3 shape. */
  fit() {
    const w = this.board.clientWidth;
    const used = this.chrome.reduce((sum, el) => sum + el.offsetHeight, 0);
    const h = Math.max(160, window.innerHeight - used - 20 - 10 * this.chrome.length);
    const gap = 16;
    const stacked = w / h < 1.05;
    this.board.classList.toggle('stacked', stacked);
    const pw = stacked ? Math.min(w, ((h - gap) / 2) * (SCENE_W / SCENE_H)) : Math.min((w - gap) / 2, h * (SCENE_W / SCENE_H));
    const ph = pw * (SCENE_H / SCENE_W);
    this.board.style.height = `${Math.floor(stacked ? ph * 2 + gap : ph) + 6}px`;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const canvas of Object.values(this.canvases)) {
      canvas.style.width = `${Math.floor(pw)}px`;
      canvas.style.height = `${Math.floor(ph)}px`;
      canvas.width = Math.floor(pw * this.dpr);
      canvas.height = Math.floor(ph * this.dpr);
    }
  }

  sideOf(canvas) {
    return canvas === this.canvases.left ? 'left' : canvas === this.canvases.right ? 'right' : null;
  }

  /** The scene point under a pointer position on one of the canvases. */
  toScene(canvas, clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width) * SCENE_W,
      y: ((clientY - box.top) / box.height) * SCENE_H,
    };
  }

  /**
   * Draws one frame. `view` holds: now (seconds), elapsed (hunt seconds), effects,
   * hint, cursor {x, y, side, keys, visible} and loupe (boolean).
   */
  render(view) {
    for (const side of ['left', 'right']) this.renderSide(side, view);
  }

  renderSide(side, view) {
    const canvas = this.canvases[side];
    const picture = this.pictures[side];
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0e1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!picture) return;
    const k = canvas.width / SCENE_W;
    const [sx, sy] = view.effects ? view.effects.shakeOffset(side, view.now) : [0, 0];
    ctx.setTransform(k, 0, 0, k, sx * k, sy * k);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, 0, 0, SCENE_W, SCENE_H);
    if (view.effects) view.effects.draw(ctx, side, view.now);
    if (view.hint) drawHintRing(ctx, view.hint, view.elapsed);
    const c = view.cursor;
    if (c && c.visible) {
      if (view.loupe) this.drawLoupe(ctx, picture, c, view);
      const own = c.side === side;
      if (!own || c.keys) drawCrosshair(ctx, c.x, c.y, own ? 1 : 0.7);
    }
  }

  drawLoupe(ctx, picture, c, view) {
    const r = LOUPE_RADIUS;
    const span = (r * 2) / LOUPE_ZOOM;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#0d0e1a';
    ctx.fill();
    ctx.drawImage(picture, (c.x - span / 2) * RENDER_SCALE, (c.y - span / 2) * RENDER_SCALE, span * RENDER_SCALE, span * RENDER_SCALE, c.x - r, c.y - r, r * 2, r * 2);
    ctx.translate(c.x, c.y);
    ctx.scale(LOUPE_ZOOM, LOUPE_ZOOM);
    ctx.translate(-c.x, -c.y);
    if (view.effects) {
      for (const m of view.effects.markers) {
        ctx.strokeStyle = 'rgba(255,212,71,0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,14,36,0.8)';
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#f6e7c8';
    ctx.stroke();
  }
}

function drawCrosshair(ctx, x, y, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  for (const [color, width] of [['rgba(20,14,36,0.8)', 4.5], ['#ffffff', 2]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.moveTo(x - 17, y); ctx.lineTo(x - 11, y);
    ctx.moveTo(x + 11, y); ctx.lineTo(x + 17, y);
    ctx.moveTo(x, y - 17); ctx.lineTo(x, y - 11);
    ctx.moveTo(x, y + 11); ctx.lineTo(x, y + 17);
    ctx.stroke();
  }
  ctx.restore();
}

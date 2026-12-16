// The rules of one hunt: the clock, finds, misses and their penalties, combos, hints
// and the end-of-level report with stars. It knows nothing of drawing or sound; the
// game turns the events it returns into marks, sparks and chimes.

import { differenceAt, outerRadius } from './differences.js';

export const MISS_SECONDS = 4;
export const MISS_POINTS = 25;
export const HINT_POINTS = 75;
export const HINT_COOLDOWN = 7;
export const HINT_SECONDS = 5;
export const COMBO_WINDOW = 5;
export const CLICK_SLACK = 9;

export class Hunt {
  constructor(level, puzzle) {
    this.level = level;
    this.puzzle = puzzle;
    this.diffs = puzzle.diffs;
    this.foundIds = new Set();
    this.foundOrder = [];
    this.timeLeft = level.time;
    this.elapsed = 0;
    this.score = 0;
    this.misses = 0;
    this.hintsLeft = level.hints;
    this.hintsUsed = 0;
    this.hintCooldown = 0;
    this.hint = null;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = -99;
    this.status = 'ready';
  }

  get total() {
    return this.diffs.length;
  }

  get remaining() {
    return this.diffs.length - this.foundIds.size;
  }

  begin() {
    if (this.status === 'ready' || this.status === 'paused') this.status = 'running';
  }

  pause() {
    if (this.status === 'running') this.status = 'paused';
  }

  /** Advances the clock; returns 'timeup' on the frame time runs out. */
  tick(dt) {
    if (this.status !== 'running') return null;
    this.elapsed += dt;
    this.timeLeft -= dt;
    this.hintCooldown = Math.max(0, this.hintCooldown - dt);
    if (this.hint && this.elapsed > this.hint.until) this.hint = null;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.status = 'timeup';
      this.hint = null;
      return 'timeup';
    }
    return null;
  }

  /** A click or key press at scene point (x, y). */
  probe(x, y) {
    if (this.status !== 'running') return { kind: 'ignored' };
    const { diff, repeat } = differenceAt(this.diffs, this.foundIds, x, y, CLICK_SLACK);
    if (repeat) return { kind: 'repeat', diff };
    if (!diff) {
      this.misses++;
      this.combo = 0;
      this.timeLeft = Math.max(0.01, this.timeLeft - MISS_SECONDS);
      this.score = Math.max(0, this.score - MISS_POINTS);
      return { kind: 'miss', x, y, seconds: MISS_SECONDS, points: MISS_POINTS };
    }
    this.foundIds.add(diff.id);
    this.foundOrder.push(diff.id);
    this.combo = this.elapsed - this.lastFindAt <= COMBO_WINDOW ? this.combo + 1 : 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.lastFindAt = this.elapsed;
    const points = 100 + Math.min(4, this.combo - 1) * 50;
    this.score += points;
    if (this.hint && this.hint.diffId === diff.id) this.hint = null;
    const cleared = this.remaining === 0;
    if (cleared) this.status = 'cleared';
    return { kind: 'found', diff, points, combo: this.combo, order: this.foundOrder.length, cleared };
  }

  /**
   * A hint: a ring around one unfound difference, off-centre so it narrows the search
   * without giving the spot away. Limited per level, costs points and cools down.
   */
  requestHint(rng) {
    if (this.status !== 'running') return { kind: 'refused', reason: 'not-running' };
    if (this.hintsLeft <= 0) return { kind: 'refused', reason: 'none-left' };
    if (this.hintCooldown > 0) return { kind: 'refused', reason: 'cooling' };
    if (this.hint) return { kind: 'refused', reason: 'showing' };
    const open = this.diffs.filter((d) => !this.foundIds.has(d.id));
    if (open.length === 0) return { kind: 'refused', reason: 'none-open' };
    const diff = rng.pick(open);
    const size = outerRadius(diff);
    const r = Math.min(150, Math.max(58, size * 2.1));
    const a = rng.range(0, Math.PI * 2);
    const off = rng.range(0.25, 0.55) * Math.max(0, r - size);
    this.hintsLeft--;
    this.hintsUsed++;
    this.hintCooldown = HINT_COOLDOWN;
    this.score = Math.max(0, this.score - HINT_POINTS);
    this.hint = { diffId: diff.id, x: diff.x + Math.cos(a) * off, y: diff.y + Math.sin(a) * off, r, born: this.elapsed, until: this.elapsed + HINT_SECONDS };
    return { kind: 'hint', hint: this.hint, points: HINT_POINTS };
  }

  /** The end-of-level tally shown on the results card. */
  report() {
    const cleared = this.status === 'cleared';
    const found = this.foundIds.size;
    const accuracy = found + this.misses === 0 ? 0 : found / (found + this.misses);
    const timeBonus = cleared ? Math.round(this.timeLeft) * 10 : 0;
    const accuracyBonus = !cleared ? 0 : this.misses === 0 ? 300 : this.misses <= 2 ? 120 : 0;
    let stars = 0;
    if (cleared) {
      stars = 1;
      if (this.hintsUsed === 0) stars++;
      if (this.misses <= 2 && this.timeLeft >= this.level.time * 0.3) stars++;
    }
    return {
      cleared,
      found,
      total: this.total,
      misses: this.misses,
      accuracy,
      hintsUsed: this.hintsUsed,
      bestCombo: this.bestCombo,
      findScore: this.score,
      timeBonus,
      accuracyBonus,
      levelScore: this.score + timeBonus + accuracyBonus,
      timeLeft: this.timeLeft,
      stars,
    };
  }
}

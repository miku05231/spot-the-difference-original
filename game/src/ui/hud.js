// The heads-up display around the pictures: level name, the "left to find" counter
// with one dot per difference, score (rolling up), combo, the clock and its draining
// bar, the hint pips and cooldown, and the sound and loupe buttons.

import { formatClock } from '../play/levels.js';

export class Hud {
  constructor(doc) {
    const $ = (id) => doc.getElementById(id);
    this.root = $('hud');
    this.level = $('hud-level');
    this.left = $('hud-left');
    this.leftWord = $('hud-left-word');
    this.dots = $('hud-dots');
    this.score = $('hud-score');
    this.combo = $('hud-combo');
    this.time = $('hud-time');
    this.timeFill = $('hud-timefill');
    this.hintPips = $('hint-pips');
    this.hintCool = $('hint-cool');
    this.hintButton = $('btn-hint');
    this.loupeButton = $('btn-loupe');
    this.soundLabel = $('sound-label');
    this.body = doc.body;
    this.shownScore = 0;
    this.targetScore = 0;
    this.lastWhole = -1;
  }

  showLevel(level, scene, levelCount) {
    this.level.textContent = `${level.expert ? 'Expert · ' : ''}Level ${level.index + 1}/${levelCount} · ${scene.name}`;
    this.root.style.setProperty('--accent', scene.accent);
  }

  /** One dot per difference, gold once found, plus the big remaining count. */
  setProgress(total, found) {
    if (this.dots.childElementCount !== total) {
      this.dots.replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
    }
    [...this.dots.children].forEach((dot, i) => dot.classList.toggle('on', i < found));
    const left = total - found;
    this.left.textContent = String(left);
    this.leftWord.textContent = left === 1 ? 'difference left' : 'differences left';
  }

  setScore(score, instant = false) {
    this.targetScore = score;
    if (instant) this.shownScore = score;
  }

  setCombo(combo) {
    this.combo.textContent = combo > 1 ? `×${combo}` : '–';
    this.combo.parentElement.classList.toggle('hot', combo > 1);
  }

  /** The clock and its bar; under 15 seconds the whole page turns urgent. */
  setTime(left, total) {
    this.time.textContent = formatClock(left);
    this.timeFill.style.transform = `scaleX(${Math.max(0, Math.min(1, left / total))})`;
    this.body.classList.toggle('urgent', left > 0 && left <= 15);
  }

  setHints(left, max, coolFraction) {
    this.hintPips.textContent = '●'.repeat(left) + '○'.repeat(Math.max(0, max - left));
    this.hintCool.style.transform = `scaleX(${coolFraction})`;
    this.hintButton.disabled = left === 0;
  }

  setLoupe(on) {
    this.loupeButton.classList.toggle('active', on);
  }

  setSound(muted) {
    this.soundLabel.textContent = muted ? 'Sound off' : 'Sound on';
  }

  flash(kind) {
    this.root.classList.remove('flash-find', 'flash-miss');
    void this.root.offsetWidth;
    this.root.classList.add(kind === 'find' ? 'flash-find' : 'flash-miss');
  }

  /** Rolls the shown score towards the real one. */
  update(dt) {
    if (this.shownScore !== this.targetScore) {
      const step = Math.max(1, Math.abs(this.targetScore - this.shownScore) * Math.min(1, dt * 10));
      this.shownScore += Math.sign(this.targetScore - this.shownScore) * Math.min(step, Math.abs(this.targetScore - this.shownScore));
      this.shownScore = Math.round(this.shownScore);
    }
    this.score.textContent = this.shownScore.toLocaleString('en-US');
  }
}

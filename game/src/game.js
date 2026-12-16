// The conductor: moves between title, scene select, level intro, the hunt, pause,
// results and the end of the tour; feeds clicks and keys to the hunt; turns what the
// hunt reports into marks, sparks, sounds and HUD changes; and runs the frame loop.

import { buildPuzzle, paintThumbnail } from './play/scene-renderer.js';
import { Hunt, HINT_COOLDOWN } from './play/hunt.js';
import { EffectLayer } from './play/effects.js';
import { levelAt, TOUR } from './play/levels.js';
import { makeRng, freshSeed } from './core/rng.js';
import { saveProgress, recordClear } from './core/storage.js';

const CURSOR_SPEED = 190;

export class TwinscapeGame {
  constructor({ doc, scenes, panels, hud, screens, sound, progress }) {
    this.doc = doc;
    this.scenes = scenes;
    this.panels = panels;
    this.hud = hud;
    this.screens = screens;
    this.sound = sound;
    this.progress = progress;
    this.effects = new EffectLayer();
    this.rng = makeRng(freshSeed());
    this.state = 'title';
    this.hunt = null;
    this.level = null;
    this.puzzle = null;
    this.run = null;
    this.cursor = { x: 300, y: 225, side: 'left', keys: false, visible: false };
    this.loupe = false;
    this.frozen = false;
    this.baseSeed = null;
    this.thumbs = null;
    this.lastFrame = 0;
    this.lastWholeSecond = null;
    this.input = null;
    this.hud.setSound(progress.muted);
    this.sound.setMuted(progress.muted);
  }

  get playing() {
    return this.state === 'play';
  }

  sceneFor(level) {
    return this.scenes.find((s) => s.id === level.sceneId);
  }

  levelThumbs() {
    if (!this.thumbs) this.thumbs = TOUR.map((l) => paintThumbnail(this.sceneFor(l), 7, 236));
    return this.thumbs;
  }

  // ---- flow ----

  showTitle() {
    this.sound.stopAmbience();
    this.state = 'title';
    this.loadShowcase(0);
    this.screens.showTitle({ scenes: TOUR.map((l) => this.sceneFor(l)), thumbs: this.levelThumbs(), progress: this.progress, expertOpen: this.progress.tours > 0 });
  }

  showSelect() {
    this.state = 'select';
    this.screens.showSelect({ scenes: TOUR.map((l) => this.sceneFor(l)), levels: TOUR.map((_, i) => levelAt(i)), thumbs: this.levelThumbs(), progress: this.progress });
  }

  /** A blurred pair of pictures behind the title card. */
  loadShowcase(index) {
    const level = levelAt(index);
    const puzzle = buildPuzzle(this.sceneFor(level), level, this.baseSeed ?? freshSeed());
    this.panels.setPictures(puzzle.left, puzzle.right);
    this.effects.clear();
    this.hunt = null;
  }

  startRun(expert, single = null) {
    this.run = { expert, single, scores: [], stars: [], total: 0 };
    this.startLevel(single ?? 0);
  }

  startLevel(index) {
    this.level = levelAt(index, this.run?.expert);
    const scene = this.sceneFor(this.level);
    const seed = this.baseSeed !== null ? this.baseSeed + index : freshSeed();
    this.puzzle = buildPuzzle(scene, this.level, seed);
    this.hunt = new Hunt(this.level, this.puzzle);
    this.effects.clear();
    this.panels.setPictures(this.puzzle.left, this.puzzle.right);
    this.hud.showLevel(this.level, scene, TOUR.length);
    this.hud.setProgress(this.hunt.total, 0);
    this.hud.setScore(this.run.total, true);
    this.hud.setCombo(0);
    this.hud.setTime(this.level.time, this.level.time);
    this.hud.setHints(this.level.hints, this.level.hints, 0);
    this.lastWholeSecond = null;
    this.state = 'intro';
    this.screens.showIntro({ level: this.level, scene, levelCount: TOUR.length });
  }

  beginHunt() {
    this.sound.unlock();
    this.screens.hide();
    this.hunt.begin();
    this.state = 'play';
    this.sound.startAmbience(this.sceneFor(this.level).mood);
  }

  pauseHunt() {
    if (this.state !== 'play') return;
    this.hunt.pause();
    this.state = 'paused';
    this.screens.showPause();
  }

  resumeHunt() {
    this.screens.hide();
    this.hunt.begin();
    this.state = 'play';
  }

  onCleared() {
    this.state = 'settling';
    this.sound.stopAmbience();
    this.sound.cleared();
    const report = this.hunt.report();
    const i = this.level.index;
    this.run.scores[i] = report.levelScore;
    this.run.stars[i] = report.stars;
    this.run.total = this.run.scores.reduce((a, b) => a + (b ?? 0), 0);
    if (!this.run.expert) recordClear(this.progress, i, report.stars, TOUR.length);
    this.hud.setScore(this.run.total);
    setTimeout(() => this.showClearedCard(report), 1100);
  }

  showClearedCard(report) {
    this.state = 'cleared';
    const isLast = this.run.single !== null || this.level.index === TOUR.length - 1;
    this.screens.showCleared({ scene: this.sceneFor(this.level), report, runTotal: this.run.total, isLast });
  }

  onTimeUp() {
    this.state = 'settling';
    this.sound.stopAmbience();
    this.sound.timeUp();
    this.effects.revealMissed(this.hunt.diffs.filter((d) => !this.hunt.foundIds.has(d.id)), this.now());
    const report = this.hunt.report();
    setTimeout(() => {
      this.state = 'timeup';
      this.screens.showTimeUp({ scene: this.sceneFor(this.level), report });
    }, 1300);
  }

  nextLevel() {
    if (this.run.single !== null) {
      this.showSelect();
      return;
    }
    if (this.level.index + 1 < TOUR.length) this.startLevel(this.level.index + 1);
    else this.finishTour();
  }

  finishTour() {
    this.state = 'finale';
    const newBest = !this.run.expert && this.run.total > this.progress.bestTour;
    if (!this.run.expert) {
      this.progress.bestTour = Math.max(this.progress.bestTour, this.run.total);
      this.progress.tours++;
      saveProgress(this.progress);
    }
    this.sound.finale();
    this.screens.showFinale({ scenes: TOUR.map((l) => this.sceneFor(l)), run: this.run, best: this.progress.bestTour, newBest });
  }

  /** Buttons and keys on the overlay cards land here. */
  action(name, arg) {
    this.sound.unlock();
    this.sound.click();
    if (name.startsWith('play:')) [name, arg] = ['play', name.slice(5)];
    switch (name) {
      case 'tour': this.startRun(false); break;
      case 'expert': this.startRun(true); break;
      case 'select': this.showSelect(); break;
      case 'play': this.startRun(false, Number(arg)); break;
      case 'title': this.screens.hide(); this.showTitle(); break;
      case 'begin': this.beginHunt(); break;
      case 'resume': this.resumeHunt(); break;
      case 'retry': this.sound.stopAmbience(); this.startLevel(this.level.index); break;
      case 'next': this.nextLevel(); break;
      default: break;
    }
  }

  // ---- input ----

  overlayKey(k) {
    if (this.screens.name === null) return false;
    const action = this.screens.actionForKey(k);
    if (!action) return this.state !== 'play';
    this.action(action);
    return true;
  }

  pointerAt(side, x, y) {
    this.cursor = { x, y, side, keys: false, visible: true };
  }

  pointerLeft() {
    if (!this.cursor.keys) this.cursor.visible = false;
  }

  probeAt(side, x, y) {
    this.sound.unlock();
    this.cursor = { x, y, side, keys: false, visible: true };
    if (this.state !== 'play') return;
    const now = this.now();
    const result = this.hunt.probe(x, y);
    if (result.kind === 'found') {
      const d = result.diff;
      this.effects.markFound(d, result.order, now);
      this.effects.floatText(d.x, d.y - d.r * 0.4, `+${result.points}`, '#ffd447', now);
      this.sound.found(result.combo);
      this.hud.flash('find');
      this.hud.setProgress(this.hunt.total, this.hunt.foundIds.size);
      this.hud.setScore(this.run.total + this.hunt.score);
      this.hud.setCombo(result.combo);
      if (result.cleared) this.onCleared();
    } else if (result.kind === 'miss') {
      this.effects.markMiss(x, y, side, now);
      this.effects.floatText(x, y, `−${result.seconds}s`, '#ff6b78', now);
      this.sound.miss();
      this.hud.flash('miss');
      this.hud.setScore(this.run.total + this.hunt.score);
      this.hud.setCombo(0);
    } else if (result.kind === 'repeat') {
      this.sound.repeat();
    }
  }

  command(name) {
    if (name === 'sound') {
      this.sound.unlock();
      this.progress.muted = !this.progress.muted;
      this.sound.setMuted(this.progress.muted);
      this.hud.setSound(this.progress.muted);
      saveProgress(this.progress);
      return;
    }
    if (name === 'loupe') {
      this.loupe = !this.loupe;
      this.hud.setLoupe(this.loupe);
      return;
    }
    if (name === 'autopause') {
      if (!this.frozen) this.pauseHunt();
      return;
    }
    if (name === 'pause') {
      if (this.state === 'play') this.pauseHunt();
      else if (this.state === 'paused') this.resumeHunt();
      return;
    }
    if (this.state !== 'play') return;
    if (name === 'check') {
      this.cursor.visible = true;
      this.probeAt(this.cursor.side, this.cursor.x, this.cursor.y);
    } else if (name === 'hint') {
      const result = this.hunt.requestHint(this.rng);
      if (result.kind === 'hint') {
        this.sound.hint();
        this.hud.setScore(this.run.total + this.hunt.score);
      } else this.sound.refused();
    }
  }

  // ---- frame loop ----

  now() {
    return performance.now() / 1000;
  }

  moveKeyboardCursor(dt) {
    if (!this.input || this.state !== 'play') return;
    const [dx, dy] = this.input.heldDirection();
    if (dx === 0 && dy === 0) return;
    const c = this.cursor;
    const speed = CURSOR_SPEED * (this.input.fast ? 2.2 : 1);
    c.x = Math.max(0, Math.min(600, c.x + dx * speed * dt));
    c.y = Math.max(0, Math.min(450, c.y + dy * speed * dt));
    c.keys = true;
    c.visible = true;
  }

  frame(ms) {
    const now = ms / 1000;
    const dt = Math.min(0.05, Math.max(0, now - this.lastFrame));
    this.lastFrame = now;
    const hunt = this.hunt;
    if (hunt && this.state === 'play' && !this.frozen) {
      if (hunt.tick(dt) === 'timeup') this.onTimeUp();
      const whole = Math.ceil(hunt.timeLeft);
      if (this.lastWholeSecond !== null && whole < this.lastWholeSecond && whole <= 10 && whole > 0) this.sound.tick(whole <= 5);
      this.lastWholeSecond = whole;
    }
    if (hunt) {
      this.hud.setTime(hunt.timeLeft, this.level.time);
      this.hud.setHints(hunt.hintsLeft, this.level.hints, hunt.hintCooldown / HINT_COOLDOWN);
    }
    this.moveKeyboardCursor(dt);
    this.effects.prune(now);
    this.hud.update(dt);
    this.panels.render({
      now,
      elapsed: hunt ? hunt.elapsed : 0,
      effects: this.effects,
      hint: hunt && this.state === 'play' ? hunt.hint : null,
      cursor: this.state === 'play' ? this.cursor : null,
      loupe: this.loupe,
    });
  }

  run_loop() {
    const step = (ms) => {
      this.frame(ms);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /**
   * Sets up a state straight from the address bar, for screenshots and testing:
   * a level part-way through with some differences found, a card, or the title.
   */
  stage(opts) {
    if (opts.seed !== null) this.baseSeed = opts.seed;
    if (opts.state) this.doc.body.classList.add('staged');
    if (opts.state === 'title' || !opts.state) {
      this.showTitle();
      return;
    }
    if (opts.state === 'select') {
      this.loadShowcase(opts.level);
      this.showSelect();
      return;
    }
    this.run = { expert: opts.expert, single: null, scores: [], stars: [], total: opts.total ?? 0 };
    for (let i = 0; i < opts.level; i++) {
      this.run.scores[i] = 900 + i * 120;
      this.run.stars[i] = 3 - (i % 2);
    }
    this.run.total = this.run.scores.reduce((a, b) => a + b, 0);
    if (opts.state === 'finale') {
      for (let i = opts.level; i < TOUR.length; i++) {
        this.run.scores[i] = 1000 + i * 150;
        this.run.stars[i] = i % 3 === 1 ? 2 : 3;
      }
      this.run.total = this.run.scores.reduce((a, b) => a + b, 0);
      this.loadShowcase(TOUR.length - 1);
      this.finishTour();
      return;
    }
    this.startLevel(opts.level);
    this.beginHunt();
    this.frozen = opts.freeze;
    const hunt = this.hunt;
    const order = [...hunt.diffs].sort((a, b) => a.x - b.x);
    const t = this.now();
    for (const d of order.slice(0, Math.min(opts.found, hunt.total))) {
      const r = hunt.probe(d.x, d.y);
      if (r.kind === 'found') this.effects.markFound(d, r.order, t, true);
    }
    if (opts.time !== null) hunt.timeLeft = opts.time;
    hunt.combo = opts.found > 1 ? 2 : 0;
    this.hud.setProgress(hunt.total, hunt.foundIds.size);
    this.hud.setScore(this.run.total + hunt.score, true);
    this.hud.setCombo(hunt.combo);
    if (opts.miss) this.effects.markMiss(opts.miss[0], opts.miss[1], 'left', t + 0.25);
    if (opts.hint) {
      hunt.hintCooldown = 0;
      this.hunt.requestHint(makeRng(opts.seed ?? 1));
      hunt.hint.born = hunt.elapsed - 2;
      hunt.hint.until = hunt.elapsed + 999;
    }
    if (opts.cursor) this.cursor = { x: opts.cursor[0], y: opts.cursor[1], side: opts.cursor[2] ?? 'right', keys: false, visible: true };
    if (opts.loupe) this.command('loupe');
    if (opts.state === 'cleared' || opts.state === 'timeup') {
      if (opts.state === 'cleared') {
        for (const d of order) {
          if (hunt.foundIds.has(d.id)) continue;
          const r = hunt.probe(d.x, d.y);
          if (r.kind === 'found') this.effects.markFound(d, r.order, t, true);
        }
        this.hud.setProgress(hunt.total, hunt.foundIds.size);
        this.onCleared();
        this.hud.setScore(this.run.total, true);
      } else {
        hunt.timeLeft = 0.01;
        this.frozen = false;
      }
    }
  }
}

// The overlay cards: title, scene select, level intro, pause, level cleared, time up
// and the end of the tour. Each card names its keyboard shortcuts; a click on a
// button or its key sends the same action to the game.

import { describeLevel, formatClock } from '../play/levels.js';

const stars = (n, of = 3) => `<span class="stars">${'★'.repeat(n)}<span class="dim">${'★'.repeat(of - n)}</span></span>`;
const key = (k) => `<kbd>${k}</kbd>`;

export class Screens {
  constructor(doc, onAction) {
    this.doc = doc;
    this.overlay = doc.getElementById('overlay');
    this.board = doc.getElementById('board');
    this.onAction = onAction;
    this.keys = {};
    this.name = null;
    this.overlay.addEventListener('click', (e) => {
      const button = e.target.closest('[data-action]');
      if (button) this.onAction(button.dataset.action, button.dataset.arg);
    });
  }

  /** Shows a card. `mode`: 'veil' blurs the pictures, 'soft' keeps them readable, 'dock' sits low. */
  show(name, html, keys, mode = 'veil') {
    this.name = name;
    this.keys = keys;
    this.overlay.className = `overlay ${mode}`;
    this.overlay.innerHTML = `<div class="card card-${name}">${html}</div>`;
    this.overlay.hidden = false;
    this.board.classList.toggle('veiled', mode === 'veil');
  }

  hide() {
    this.name = null;
    this.keys = {};
    this.overlay.hidden = true;
    this.overlay.innerHTML = '';
    this.board.classList.remove('veiled');
  }

  /** The action a key press means on the card shown, if any. */
  actionForKey(k) {
    return this.keys[k] ?? this.keys[k.toLowerCase()] ?? null;
  }

  mountThumbs(thumbs) {
    for (const slot of this.overlay.querySelectorAll('[data-thumb]')) {
      const src = thumbs[Number(slot.dataset.thumb)];
      if (!src) continue;
      const c = this.doc.createElement('canvas');
      c.width = src.width;
      c.height = src.height;
      c.getContext('2d').drawImage(src, 0, 0);
      slot.replaceChildren(c);
    }
  }

  showTitle({ scenes, thumbs, progress, expertOpen }) {
    const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
    const strip = scenes.map((s, i) => `<figure><div class="thumb" data-thumb="${i}"></div><figcaption>${s.name}</figcaption></figure>`).join('');
    this.show('title', `
      <h1 class="logo" aria-label="Twinscape">Twin<span class="odd">s</span>cape <span class="logo-twin">Twin<span>z</span>cape</span></h1>
      <p class="tagline">Two pictures, painted fresh for every hunt, and a handful of small lies between them.<br>Find every one before the light runs out.</p>
      <div class="strip">${strip}</div>
      <div class="actions">
        <button class="primary" data-action="tour">Start the tour ${key('Enter')}</button>
        <button data-action="select">Choose a scene ${key('S')}</button>
        <button data-action="expert" ${expertOpen ? '' : 'disabled title="Clear the tour to open expert mode"'}>Expert tour ${key('X')}</button>
      </div>
      <div class="controls">
        <span>${key('Click')} a difference in either picture</span>
        <span>${key('←↑↓→')} / ${key('WASD')} move the crosshair, ${key('Space')} checks it</span>
        <span>${key('H')} hint</span><span>${key('Z')} loupe</span><span>${key('P')} pause</span><span>${key('M')} sound</span>
      </div>
      <div class="records">Best tour ${progress.bestTour.toLocaleString('en-US')} · Stars ${totalStars}/${scenes.length * 3}</div>`,
    { Enter: 'tour', ' ': 'tour', s: 'select', x: expertOpen ? 'expert' : undefined });
    this.mountThumbs(thumbs);
  }

  showSelect({ scenes, levels, thumbs, progress }) {
    const cards = scenes.map((s, i) => {
      const open = i < progress.unlocked;
      return `<button class="scene-card ${open ? '' : 'locked'}" data-action="${open ? 'play' : 'locked'}" data-arg="${i}">
        <div class="thumb" data-thumb="${i}"></div>
        <div class="scene-name">${key(String(i + 1))} ${s.name}</div>
        <div class="scene-blurb">${s.blurb}</div>
        <div class="scene-meta">${describeLevel(levels[i])}</div>
        <div class="scene-stars">${open ? stars(progress.stars[i] ?? 0) : 'Locked: clear the scene before'}</div>
      </button>`;
    }).join('');
    const keys = { Escape: 'title', q: 'title' };
    scenes.forEach((_, i) => { if (i < progress.unlocked) keys[String(i + 1)] = `play:${i}`; });
    this.show('select', `<h2>Choose a scene</h2><div class="scene-grid">${cards}</div>
      <div class="actions"><button data-action="title">Back ${key('Esc')}</button></div>`, keys);
    this.mountThumbs(thumbs);
  }

  showIntro({ level, scene, levelCount }) {
    this.show('intro', `
      <div class="eyebrow">${level.expert ? 'Expert tour · ' : ''}Level ${level.index + 1} of ${levelCount}</div>
      <h2>${scene.name}</h2>
      <p class="blurb">${scene.blurb}</p>
      <div class="facts"><b>${level.diffs}</b> differences <b>${formatClock(level.time)}</b> on the clock <b>${level.hints}</b> hint${level.hints === 1 ? '' : 's'}</div>
      <p class="rules">A wrong click costs 4 seconds. Quick finds in a row build a combo.</p>
      <div class="actions"><button class="primary" data-action="begin">Begin ${key('Enter')}</button></div>`,
    { Enter: 'begin', ' ': 'begin', Escape: 'title' });
  }

  showPause() {
    this.show('pause', `<h2>Paused</h2><p class="blurb">The clock has stopped and the pictures are hidden.</p>
      <div class="actions">
        <button class="primary" data-action="resume">Resume ${key('P')}</button>
        <button data-action="retry">Restart level ${key('R')}</button>
        <button data-action="title">Quit to title ${key('Q')}</button>
      </div>`, { p: 'resume', Enter: 'resume', Escape: 'resume', r: 'retry', q: 'title' });
  }

  showCleared({ scene, report, runTotal, isLast }) {
    const row = (label, value) => `<tr><td>${label}</td><td>${value}</td></tr>`;
    this.show('cleared', `
      <div class="dock-head">
        <div class="eyebrow">Scene cleared</div>
        <h2>${scene.name}</h2>
        <div class="big-stars">${stars(report.stars)}</div>
      </div>
      <table class="tally">
        ${row(`Finds and combos (best ×${Math.max(1, report.bestCombo)})`, report.findScore.toLocaleString('en-US'))}
        ${row(`Time bonus · ${formatClock(report.timeLeft)} left`, `+${report.timeBonus}`)}
        ${row(`Accuracy · ${report.misses} miss${report.misses === 1 ? '' : 'es'}, ${report.hintsUsed} hint${report.hintsUsed === 1 ? '' : 's'}`, `+${report.accuracyBonus}`)}
        <tr class="sum"><td>Scene score · tour total</td><td>${report.levelScore.toLocaleString('en-US')} · ${runTotal.toLocaleString('en-US')}</td></tr>
      </table>
      <div class="actions stack">
        <button class="primary" data-action="next">${isLast ? 'Finish the tour' : 'Next scene'} ${key('Enter')}</button>
        <button data-action="retry">Replay ${key('R')}</button>
        <button data-action="title">Title ${key('Q')}</button>
      </div>`, { Enter: 'next', ' ': 'next', r: 'retry', q: 'title', Escape: 'title' }, 'dock');
  }

  showTimeUp({ scene, report }) {
    this.show('timeup', `
      <div class="dock-head">
        <div class="eyebrow">Time's up</div>
        <h2>${scene.name}</h2>
      </div>
      <p class="blurb">You found <b>${report.found}</b> of <b>${report.total}</b>.<br>The ones you missed are circled in red.</p>
      <div class="actions stack">
        <button class="primary" data-action="retry">Try a fresh painting ${key('Enter')}</button>
        <button data-action="title">Title ${key('Q')}</button>
      </div>`, { Enter: 'retry', r: 'retry', ' ': 'retry', q: 'title', Escape: 'title' }, 'dock');
  }

  showFinale({ scenes, run, best, newBest }) {
    const rows = scenes.map((s, i) => `<tr><td>${s.name}</td><td>${stars(run.stars[i] ?? 0)}</td><td>${(run.scores[i] ?? 0).toLocaleString('en-US')}</td></tr>`).join('');
    this.show('finale', `
      <div class="eyebrow">${run.expert ? 'Expert tour' : 'Tour'} complete</div>
      <h2>Every lie found</h2>
      <div class="final-score">${run.total.toLocaleString('en-US')}</div>
      <div class="best-line">${newBest ? 'A new best tour!' : `Best tour ${best.toLocaleString('en-US')}`}</div>
      <table class="tally finale-table">${rows}</table>
      <div class="actions">
        <button class="primary" data-action="tour">Paint a new tour ${key('Enter')}</button>
        <button data-action="expert">Expert tour ${key('X')}</button>
        <button data-action="title">Title ${key('Q')}</button>
      </div>`, { Enter: 'tour', x: 'expert', q: 'title', Escape: 'title' });
  }
}

// Mouse and keyboard wiring. The pointer drives a crosshair shared by both pictures;
// the arrow keys (or WASD) drive the same crosshair, and Space or Enter checks the
// spot under it, so the whole game plays from the keyboard as well as the mouse.

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

export function bindInput(game, panels, doc) {
  const held = new Set();

  for (const canvas of Object.values(panels.canvases)) {
    canvas.addEventListener('pointermove', (e) => {
      const side = panels.sideOf(canvas);
      const { x, y } = panels.toScene(canvas, e.clientX, e.clientY);
      game.pointerAt(side, x, y);
    });
    canvas.addEventListener('pointerleave', () => game.pointerLeft());
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const side = panels.sideOf(canvas);
      const { x, y } = panels.toScene(canvas, e.clientX, e.clientY);
      game.probeAt(side, x, y);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  doc.getElementById('btn-hint').addEventListener('click', () => game.command('hint'));
  doc.getElementById('btn-loupe').addEventListener('click', () => game.command('loupe'));
  doc.getElementById('btn-pause').addEventListener('click', () => game.command('pause'));
  doc.getElementById('btn-sound').addEventListener('click', () => game.command('sound'));

  let fast = false;
  window.addEventListener('keydown', (e) => {
    fast = e.shiftKey;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (game.overlayKey(e.key)) {
      e.preventDefault();
      return;
    }
    if (MOVE_KEYS[k] && game.playing) {
      held.add(k);
      e.preventDefault();
      return;
    }
    const commands = { ' ': 'check', Enter: 'check', h: 'hint', z: 'loupe', p: 'pause', Escape: 'pause', m: 'sound' };
    if (commands[k]) {
      e.preventDefault();
      game.command(commands[k]);
    }
  });
  window.addEventListener('keyup', (e) => {
    fast = e.shiftKey;
    held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener('blur', () => {
    held.clear();
    game.command('autopause');
  });
  window.addEventListener('resize', () => panels.fit());

  /** The direction the held movement keys point, and whether Shift speeds it up. */
  return {
    heldDirection() {
      let dx = 0;
      let dy = 0;
      for (const k of held) {
        dx += MOVE_KEYS[k][0];
        dy += MOVE_KEYS[k][1];
      }
      return [Math.sign(dx), Math.sign(dy)];
    },
    /** Shift held: the crosshair moves at double speed. */
    get fast() {
      return fast;
    },
  };
}

// Boot: builds the parts, binds input, reads the address bar and starts the loop.
// Address-bar options (for sharing a painting or staging a screenshot):
//   ?seed=42            paint every level from this seed
//   ?state=title|select|play|cleared|timeup|finale
//   &level=2&found=3&time=41&freeze=1&hint=1&loupe=1&cursor=310,200,right&miss=120,80

import { TwinscapeGame } from './game.js';
import { PanelPair } from './play/panels.js';
import { Hud } from './ui/hud.js';
import { Screens } from './ui/screens.js';
import { bindInput } from './ui/input.js';
import { SoundBoard } from './audio/sfx.js';
import { loadProgress } from './core/storage.js';
import { SCENES } from './scenes/index.js';

function readStageOptions(search) {
  const q = new URLSearchParams(search);
  const num = (name, fallback = null) => (q.has(name) && q.get(name) !== '' && !Number.isNaN(Number(q.get(name))) ? Number(q.get(name)) : fallback);
  const list = (name) => (q.has(name) ? q.get(name).split(',').map((v, i) => (i < 2 ? Number(v) : v)) : null);
  return {
    state: q.get('state'),
    seed: num('seed'),
    level: Math.max(0, Math.min(4, num('level', 1) - 1)),
    found: num('found', 0),
    time: num('time'),
    total: num('total'),
    freeze: q.get('freeze') === '1',
    expert: q.get('expert') === '1',
    hint: q.get('hint') === '1',
    loupe: q.get('loupe') === '1',
    cursor: list('cursor'),
    miss: list('miss'),
  };
}

function boot() {
  const doc = document;
  const panels = new PanelPair(doc.getElementById('board'), doc.getElementById('panel-left'), doc.getElementById('panel-right'), [doc.getElementById('hud'), doc.getElementById('toolbar')]);
  const hud = new Hud(doc);
  const sound = new SoundBoard();
  const progress = loadProgress();
  let game = null;
  const screens = new Screens(doc, (name, arg) => game.action(name, arg));
  game = new TwinscapeGame({ doc, scenes: SCENES, panels, hud, screens, sound, progress });
  game.input = bindInput(game, panels, doc);
  window.twinscape = game;
  panels.fit();
  game.stage(readStageOptions(location.search));
  game.run_loop();
}

boot();

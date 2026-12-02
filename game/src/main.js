// Word Cascade: the bootstrap. It owns the canvas, the game loop and the
// best score, and hands input, sound and drawing to their own files.
// Open with ?shot=start|play|chain|end&seed=N to stage one screenshot scene
// instead of a fresh game (that is how the dossier's screenshots are taken).

import { createWorld, step } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));

const BEST_KEY = 'word-cascade-best';
let storedBest = 0;
try {
  storedBest = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  storedBest = 0;
}

let world;
if (shotName) {
  world = stageShot(shotName, Number.isFinite(seedParam) ? seedParam : 20261203);
  world.best = Math.max(world.best, storedBest);
} else {
  const seed = (Date.now() % 100000) + 1;
  world = createWorld(seed);
  world.best = storedBest;
}
window.__world = world; // for headless playtests, never for players

let paused = false;

const hooks = {
  paused: () => paused,
  setPaused(value) {
    paused = value;
    if (value) world.message = { text: 'Paused — press P to keep playing.', kind: 'info', age: 0 };
  },
  onReplace(next) {
    next.best = Math.max(world.best, world.score, storedBest);
    world = next;
    window.__world = world;
    paused = false;
  },
  onGameOver() {
    const best = Math.max(world.best, world.score);
    world.best = best;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // storage may be off; the score still shows for this session
    }
    sfx.over();
  },
  onMute(nowMuted) {
    world.message = { text: nowMuted ? 'Sound off — press M to turn it back on.' : 'Sound on.', kind: 'info', age: 0 };
  },
};

attachInput(canvas, () => world, hooks);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotName && world.screen === 'playing' && !paused) {
    const before = world.screen;
    step(world, dt);
    if (before === 'playing' && world.screen === 'over') hooks.onGameOver();
  }
  render(ctx, world);
  if (paused && world.screen === 'playing') {
    ctx.fillStyle = 'rgba(6,10,20,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#f2f5ff';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 360);
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('Press P to keep playing', 640, 396);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Word Cascade: keyboard and mouse input. Typing letters builds the word,
// Enter plays it, Backspace undoes a letter, Escape clears it. Clicking a
// tile adds its letter, clicking a typed tile in the well takes it back out.
// P pauses, M mutes, R restarts, Enter starts from the title screen.
//
// The game world is replaced wholesale on every start/restart, so input
// never holds the world itself: it asks getWorld() for the live one on
// every event, or it would keep typing into a stale, finished game.

import { TILE, WELL_X, WELL_TOP, COLS, ROWS } from './config.js';
import { typeLetter, backspace, clearSelection, submitWord, startGame } from './world.js';
import { sfx, toggleMute } from './audio.js';

export function attachInput(canvas, getWorld, hooks) {
  // hooks: { onReplace(next), onGameOver(), paused(), setPaused(bool),
  //          onMute(bool) } — the bootstrap in main.js owns the screen flow;
  // input only asks it to act.
  function startIfNeeded() {
    const world = getWorld();
    if (world.screen === 'title') {
      const next = startGame(world);
      hooks.onReplace(next);
      sfx.clear();
      return true;
    }
    return false;
  }

  function restartIfOver() {
    const world = getWorld();
    if (world.screen === 'over') {
      const next = startGame(world);
      next.best = Math.max(world.best, world.score);
      hooks.onReplace(next);
      return true;
    }
    return false;
  }

  // P, M and R are letters too, so they only act as commands when the word
  // tray is empty: mid-word, R is just the letter R, P just the letter P.
  // (A first version bound them always, and every word with an R restarted
  // the game mid-word — the CDP playtest caught it.)
  function commandFor(key, world) {
    if (key === 'r' || key === 'R') {
      const next = startGame(world);
      next.best = Math.max(world.best, world.score);
      hooks.onReplace(next);
      return true;
    }
    if (key === 'm' || key === 'M') {
      hooks.onMute(toggleMute());
      return true;
    }
    if (key === 'p' || key === 'P') {
      hooks.setPaused(!hooks.paused());
      return true;
    }
    return false;
  }

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      if (startIfNeeded()) return;
      if (restartIfOver()) return;
      const world = getWorld();
      if (world.screen === 'playing' && !hooks.paused()) {
        if (submitWord(world)) {
          if (world.screen === 'over') hooks.onGameOver();
          else sfx.clear();
        } else {
          sfx.bad();
        }
      }
      event.preventDefault();
      return;
    }
    const world = getWorld();
    if (world.screen === 'playing' && !hooks.paused()) {
      if (key === 'Backspace') {
        backspace(world);
        sfx.key();
        event.preventDefault();
        return;
      }
      if (key === 'Escape') {
        clearSelection(world);
        return;
      }
      if (/^[a-zA-Z]$/.test(key)) {
        if (world.selection.length === 0 && commandFor(key, world)) return;
        if (typeLetter(world, key)) sfx.key();
        else sfx.bad();
        return;
      }
      return;
    }
    // Title screen, game-over screen, or paused: the letters are commands.
    if (key === 'r' || key === 'R') {
      if (restartIfOver()) return;
      if (world.screen === 'playing') {
        const next = startGame(world);
        next.best = Math.max(world.best, world.score);
        hooks.onReplace(next);
      }
      return;
    }
    if (key === 'm' || key === 'M') {
      hooks.onMute(toggleMute());
      return;
    }
    if (key === 'p' || key === 'P') {
      if (world.screen === 'playing') hooks.setPaused(!hooks.paused());
    }
  });

  canvas.addEventListener('click', (event) => {
    if (startIfNeeded()) return;
    if (restartIfOver()) return;
    const world = getWorld();
    if (world.screen !== 'playing' || hooks.paused()) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    // Which tile did the click land on, if any?
    const col = Math.floor((x - WELL_X) / TILE);
    const row = Math.floor((y - WELL_TOP) / TILE);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const tile = world.grid[row][col];
    if (!tile) return;
    const pickedIndex = world.selection.findIndex((s) => s.row === row && s.col === col);
    if (pickedIndex >= 0) {
      // Clicking a picked tile takes it back out of the word.
      world.selection.splice(pickedIndex, 1);
      sfx.key();
      return;
    }
    if (tile.wild) {
      // A wild tile needs a letter: a click cannot say which one, so say so
      // in the message line instead of guessing.
      world.message = { text: 'Wild ★ tiles stand in for any letter — type the letter you want it to be.', kind: 'info', age: 0 };
      return;
    }
    if (typeLetter(world, tile.letter)) sfx.key();
  });
}

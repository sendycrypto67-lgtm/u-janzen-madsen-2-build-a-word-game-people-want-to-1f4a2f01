// Word Cascade: staged states for the screenshots (?shot=start|play|chain|end).
// Each shot builds the exact screen the dossier's cover and pages show, from
// a fixed letter layout, so every render of the same shot looks the same.
// In a row string, '.' is an empty cell, an uppercase letter is a plain
// tile, a lowercase letter is a gold tile, and '*' is a wild star.

import { ROWS, COLS } from './config.js';
import { createWorld, typeLetter } from './world.js';

// Lay a fixed letter layout into the well. rows[0] is the top row.
function setGrid(world, rows) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = rows[r] ? rows[r][c] : '.';
      if (!ch || ch === '.') {
        world.grid[r][c] = null;
      } else if (ch === '*') {
        world.grid[r][c] = { letter: '*', gold: false, wild: true };
      } else if (ch >= 'a' && ch <= 'z') {
        world.grid[r][c] = { letter: ch.toUpperCase(), gold: true, wild: false };
      } else {
        world.grid[r][c] = { letter: ch, gold: false, wild: false };
      }
    }
  }
}

const PLAY_ROWS = [
  '........',
  '........',
  '........',
  '........',
  '..N...R.',
  '.SUNDIAL',
  'LIGHTa..',
  'RAINEST.',
  'FIRECOAL',
  'GOLDMINE',
];

const CHAIN_ROWS = [
  '........',
  '........',
  '........',
  '........',
  '...W....',
  '..O.L...',
  '.FIRE...',
  'WOLFSTAR',
  'CANDLE..',
  'BRIGHT..',
];

const END_ROWS = [
  'ZXQJ....',
  'KVMZ....',
  'PLAINS..',
  'RIVERS..',
  'MOUNTAIN',
  'FOREST..',
  'CANDLE..',
  'BRIGHT..',
  'GOLDEN..',
  'SILVER..',
];

// Stage one of the four screenshot scenes and return the world to show.
export function stageShot(name, seed = 20261203) {
  const world = createWorld(seed);
  if (name === 'start') {
    world.screen = 'title';
    return world;
  }
  if (name === 'play') {
    world.screen = 'playing';
    setGrid(world, PLAY_ROWS);
    world.score = 1240;
    world.best = 2860;
    world.level = 2;
    world.wordsCleared = 11;
    world.lettersCleared = 52;
    world.lastWord = 'GOLD';
    world.riseIn = 6.5;
    for (const ch of 'LIGHT') typeLetter(world, ch);
    world.popups.push({ text: '+180  GOLD  ★ gold ×2', x: 640, y: 240, age: 0.4, color: '#58d6c9' });
    world.message = { text: '"GOLD" cleared! 180 points. Type a word, then press Enter.', kind: 'good', age: 0 };
    return world;
  }
  if (name === 'chain') {
    world.screen = 'playing';
    setGrid(world, CHAIN_ROWS);
    world.score = 2310;
    world.best = 2860;
    world.level = 3;
    world.wordsCleared = 17;
    world.lettersCleared = 81;
    world.lastWord = 'WOLF';
    world.chain = 2;
    world.riseIn = 4.2;
    for (const ch of 'FIRE') typeLetter(world, ch);
    world.popups.push({ text: 'CHAIN ×2 — FIRE follows WOLF!', x: 640, y: 240, age: 0.3, color: '#ffd34d' });
    world.message = { text: 'Chained! FIRE starts with WOLF’s last letter — chain ×2, keep it going.', kind: 'good', age: 0 };
    return world;
  }
  if (name === 'end') {
    world.screen = 'over';
    setGrid(world, END_ROWS);
    world.score = 2860;
    world.best = 2860;
    world.level = 4;
    world.wordsCleared = 23;
    world.lettersCleared = 104;
    world.lastWord = 'RIVER';
    world.overReason = 'The well spilled over!';
    return world;
  }
  return world;
}

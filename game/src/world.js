// Word Cascade: the whole game state and its rules, with no DOM and no
// canvas in here, so the same code runs in the browser and in a Node test.
// The well is a grid of tiles; rows of letters rise from the bottom and the
// player types words from the letters on show to clear them before the well
// spills over the top.

import {
  COLS, ROWS, MIN_WORD, LETTER_BAG, LETTER_VALUE, GOLD_CHANCE, WILD_CHANCE,
  GOLD_MULTIPLIER, CHAIN_MULTIPLIER, WORDS_PER_LEVEL, riseIntervalSeconds,
  lengthMultiplier,
} from './config.js';
import { mulberry32 } from './random.js';
import { isValidWord, WORD_SET } from './words.js';

// A tile: { letter, gold, wild }. A wild tile shows a star and stands in for
// any letter the player types.
function spawnTile(rand) {
  const wild = rand() < WILD_CHANCE;
  if (wild) return { letter: '*', gold: false, wild: true };
  const letter = LETTER_BAG[Math.floor(rand() * LETTER_BAG.length)];
  return { letter, gold: rand() < GOLD_CHANCE, wild: false };
}

function freshRow(rand) {
  const row = [];
  for (let c = 0; c < COLS; c++) row.push(spawnTile(rand));
  return row;
}

// A brand-new game. The well starts with three rows so the first word is
// there to be found, and the first rise is a full interval away.
export function createWorld(seed) {
  const rand = mulberry32(seed);
  const grid = [];
  for (let r = 0; r < ROWS; r++) grid.push(new Array(COLS).fill(null));
  const world = {
    seed,
    rand,
    grid,
    screen: 'title', // title | playing | over
    score: 0,
    best: 0,
    level: 1,
    wordsCleared: 0,
    lettersCleared: 0,
    lastWord: '',
    chain: 0, // consecutive chained words, 0 when the last word broke it
    selection: [], // tiles picked for the word being typed, in order
    riseIn: riseIntervalSeconds(1),
    message: { text: 'Type a word from the letters, then press Enter.', kind: 'info', age: 0 },
    popups: [], // { text, x, y, age, color }
    shake: 0, // seconds of shake left after a rejected word
    startedAt: 0,
    overReason: '',
  };
  for (let i = 0; i < 3; i++) pushRow(world);
  return world;
}

// The word the player has typed so far, from the selected tiles.
export function currentWord(world) {
  return world.selection.map((s) => s.letter).join('');
}

// Push one fresh row in at the bottom, shoving everything a row higher.
// When the top row already holds a tile there is nowhere to shove to: the
// well spills and the game ends.
export function pushRow(world) {
  for (let c = 0; c < COLS; c++) {
    if (world.grid[0][c]) {
      world.screen = 'over';
      world.overReason = 'The well spilled over!';
      return false;
    }
  }
  world.grid.shift();
  world.grid.push(freshRow(world.rand));
  return true;
}

// Let the tiles above a gap in a column drop down to fill it.
function collapseColumn(world, col) {
  const kept = [];
  for (let r = ROWS - 1; r >= 0; r--) {
    if (world.grid[r][col]) kept.push(world.grid[r][col]);
  }
  for (let r = ROWS - 1; r >= 0; r--) {
    world.grid[r][col] = kept[ROWS - 1 - r] ?? null;
  }
}

// Find a tile the player can use for this letter: an exact plain tile first,
// then an exact gold one, and only then a wild star. A wild star found early
// in the scan must never beat an exact tile found later, or the star gets
// spent on a letter the well already holds. Tiles already picked for the
// current word are skipped. Returns { row, col, tile } or null.
export function findTileFor(world, letter) {
  const picked = new Set(world.selection.map((s) => `${s.row},${s.col}`));
  let gold = null;
  let wild = null;
  for (let r = ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < COLS; c++) {
      if (picked.has(`${r},${c}`)) continue;
      const tile = world.grid[r][c];
      if (!tile) continue;
      if (tile.wild) {
        if (!wild) wild = { row: r, col: c, tile };
        continue;
      }
      if (tile.letter === letter) {
        if (!tile.gold) return { row: r, col: c, tile };
        if (!gold) gold = { row: r, col: c, tile };
      }
    }
  }
  return gold ?? wild;
}

// Type one letter: pick a tile for it and add it to the word in progress.
// Returns true when a tile was found, false when the letter is not on show.
export function typeLetter(world, letter) {
  if (world.screen !== 'playing') return false;
  const found = findTileFor(world, letter.toUpperCase());
  if (!found) return false;
  world.selection.push({ row: found.row, col: found.col, letter: letter.toUpperCase(), gold: !!found.tile.gold, wild: !!found.tile.wild });
  return true;
}

// Drop the last typed letter, giving its tile back to the well.
export function backspace(world) {
  world.selection.pop();
}

// Give every picked tile back and start the word over.
export function clearSelection(world) {
  world.selection.length = 0;
}

// Score one word: its letters' values, times the length bonus, doubled when
// a gold tile is in it and doubled again when it chains off the last word
// (its first letter is the last word's last letter).
export function scoreWord(word, usedGold, chained) {
  let sum = 0;
  for (const ch of word) sum += LETTER_VALUE[ch] ?? 1;
  let points = sum * lengthMultiplier(word.length);
  if (usedGold) points *= GOLD_MULTIPLIER;
  if (chained) points *= CHAIN_MULTIPLIER;
  return points;
}

function setMessage(world, text, kind) {
  world.message = { text, kind, age: 0 };
}

// Submit the word in progress. A word under three letters or outside the
// dictionary is refused with a shake and a message; a good word clears its
// tiles, pays its points and may raise the level.
export function submitWord(world) {
  if (world.screen !== 'playing') return false;
  const word = currentWord(world);
  if (word.length < MIN_WORD) {
    setMessage(world, `Too short — words need ${MIN_WORD} letters or more.`, 'bad');
    world.shake = 0.35;
    return false;
  }
  if (!isValidWord(word)) {
    setMessage(world, `"${word}" is not in the word list — try another.`, 'bad');
    world.shake = 0.35;
    return false;
  }
  const usedGold = world.selection.some((s) => s.gold);
  const chained = world.lastWord.length > 0 && word[0] === world.lastWord[world.lastWord.length - 1];
  const points = scoreWord(word, usedGold, chained);
  world.score += points;
  world.wordsCleared += 1;
  world.lettersCleared += word.length;
  const prevWord = world.lastWord;
  world.lastWord = word;
  const level = 1 + Math.floor(world.wordsCleared / WORDS_PER_LEVEL);
  if (level > world.level) {
    world.level = level;
    world.popups.push({ text: `LEVEL ${level} — letters rise faster!`, x: 640, y: 300, age: 0, color: '#ffd34d' });
  }
  let label = `+${points}  ${word}`;
  if (usedGold) label += '  ★ gold ×2';
  if (chained) label += `  ⛓ chain ×${CHAIN_MULTIPLIER}`;
  world.popups.push({ text: label, x: 640, y: 240, age: 0, color: '#58d6c9' });
  setMessage(world, chained ? `Chained! ${word} starts with ${prevWord}'s last letter — chain ×${CHAIN_MULTIPLIER}, keep it going.` : `"${word}" cleared! ${points} points.`, 'good');
  for (const s of world.selection) world.grid[s.row][s.col] = null;
  const cols = [...new Set(world.selection.map((s) => s.col))];
  for (const col of cols) collapseColumn(world, col);
  clearSelection(world);
  return true;
}

// The clock: rows rise on their timer, popups fade, the shake settles.
export function step(world, dt) {
  if (world.screen !== 'playing') return;
  world.riseIn -= dt;
  if (world.riseIn <= 0) {
    world.riseIn += riseIntervalSeconds(world.level);
    pushRow(world);
  }
  world.message.age += dt;
  world.shake = Math.max(0, world.shake - dt);
  for (const p of world.popups) p.age += dt;
  world.popups = world.popups.filter((p) => p.age < 2.2);
}

// Start a fresh game from the title screen.
export function startGame(world) {
  const fresh = createWorld(world.seed + 1);
  fresh.best = world.best;
  fresh.screen = 'playing';
  return fresh;
}

// Every word the autopilot (and a hint) could spell from the tiles on show:
// scan the dictionary against the letters available, longest first.
export function findPlayableWord(world) {
  const counts = {};
  let wilds = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = world.grid[r][c];
      if (!tile) continue;
      if (tile.wild) wilds += 1;
      else counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
    }
  }
  const byLength = [...WORD_SET].sort((a, b) => b.length - a.length);
  for (const word of byLength) {
    const need = {};
    for (const ch of word) need[ch] = (need[ch] ?? 0) + 1;
    let spare = wilds;
    let ok = true;
    for (const ch of Object.keys(need)) {
      const have = counts[ch] ?? 0;
      if (need[ch] > have) {
        spare -= need[ch] - have;
        if (spare < 0) { ok = false; break; }
      }
    }
    if (ok) return word;
  }
  return null;
}

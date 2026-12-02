// Word Cascade: every number that tunes the game lives here, so the rest of
// the code reads like rules instead of magic constants.

export const TILE = 56; // pixels per tile side
export const COLS = 8; // the well is 8 tiles wide
export const ROWS = 10; // and 10 rows tall before it spills over
export const WELL_X = 96; // well's left edge on the 1280x720 canvas
export const WELL_TOP = 118; // well's top edge (row 0 sits here)
export const WELL_BOTTOM = WELL_TOP + ROWS * TILE;

export const MIN_WORD = 3; // words shorter than this never count
export const MAX_WORD = 13; // the longest word the dictionary holds

// How often a fresh row of letters rises, in seconds, by level. Level rises
// every 6 cleared words; the well gets faster until it bottoms out at 4 s.
export function riseIntervalSeconds(level) {
  return Math.max(4, 11 - level);
}
export const WORDS_PER_LEVEL = 6;

// A letter's point value, Scrabble-style: common letters are cheap.
export const LETTER_VALUE = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// Long words pay a length bonus on top of their letters.
export function lengthMultiplier(wordLength) {
  if (wordLength >= 7) return 3;
  if (wordLength >= 6) return 2;
  return 1;
}

// Roughly how often each letter appears in a fresh row: a weighted bag that
// mirrors English frequency, so vowels and everyday consonants show up most.
export const LETTER_BAG =
  'EEEEEEEEEEEE' + // E x12
  'AAAAAAAAA' + // A x9
  'IIIIIIIII' + // I x9
  'OOOOOOOO' + // O x8
  'NNNNNN' + 'RRRRRR' + 'TTTTTT' + // N, R, T x6
  'LLLL' + 'SSSS' + 'UUUU' + 'DDDD' + // L, S, U, D x4
  'GGG' + // G x3
  'BB' + 'CC' + 'MM' + 'PP' + 'FF' + 'HH' + 'VV' + 'WW' + 'YY' + // x2
  'K' + 'J' + 'X' + 'Q' + 'Z'; // x1

export const GOLD_CHANCE = 0.08; // a fresh tile glows gold this often
export const WILD_CHANCE = 0.04; // a fresh tile is a wild star this often
export const GOLD_MULTIPLIER = 2; // any gold tile in the word doubles it
export const CHAIN_MULTIPLIER = 2; // a chained word (see world.js) doubles it

// Colours for the whole game, one palette so the screens feel like one game.
export const COLORS = {
  bgTop: '#101a2e',
  bgBottom: '#0a0f1c',
  wellBg: '#131f38',
  wellLine: '#2b3d63',
  tile: '#e8eefc',
  tileText: '#16213a',
  goldTile: '#ffd34d',
  goldText: '#4a3200',
  wildTile: '#b78cff',
  wildText: '#241040',
  usedTile: '#3d5a8f',
  accent: '#58d6c9',
  danger: '#ff5d6c',
  muted: '#8fa3c8',
  text: '#f2f5ff',
  panel: '#182747',
  panelLine: '#33477a',
};

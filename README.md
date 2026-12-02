# Word Cascade

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sendycrypto67-lgtm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sendycrypto67-lgtm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![license: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Word Cascade** — the word game where the letters rise like water. A make.fun entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Letters rise from the bottom of a well, one row at a time. Type a word from the letters on show and press Enter: a real word (3+ letters) clears its tiles and scores. If a tile crosses the red spill line, the well overflows and the game ends.

The twist: **gold tiles double a whole word**, **★ wild tiles stand in for any letter**, and **chaining words** — starting the next word with the last word's last letter — doubles the next word. Long words pay a length bonus, and every 6 cleared words the letters rise faster.

## How to play

- **Keyboard:** type letters to build a word · `Enter` play it · `Backspace` undo a letter · `Esc` clear the word
- **Mouse:** click a tile to add its letter, click a picked tile to take it back
- **P** pause · **M** mute · **R** restart

## Run it

No install, no network — plain static files:

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` — the page, a single canvas
- `game/src/config.js` — tuning: well size, rise speed, letter values, colours
- `game/src/words.js` — the dictionary of words the game accepts
- `game/src/world.js` — the rules: rising rows, typing, scoring, chains
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized WebAudio sound, no audio files
- `game/src/shots.js` — staged states for the screenshots
- `main.ts` — hands `game/` and `screenshots/` in as the entry

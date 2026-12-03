# PIVOT★ — Build a Word Game People Want to Play

A 75-second word blitz with one rule that changes everything: **every word you play must hold the ★ pivot letter.**

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/2993262905/word-game-people-want-to-play/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/2993262905/word-game-people-want-to-play/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## How to play

1. **Spell words from your 7 letter tiles.** Tap tiles or type on the keyboard — 3 letters or more, any real word from a 4,500-word dictionary of common English.
2. **Every word must contain the ★ pivot letter.** No star, no points. The rack is built around one seed word, so there is always a way in — but the best words are the ones you spot, not the ones handed to you.
3. **Long words and rare letters pay more.** Letter values run Scrabble-style (Q/Z 10, J/X 8, common letters 1), with a bonus for length.
4. **Chain words without a miss and your multiplier climbs** — ×1.25, ×1.50, … up to ×3. One bad word resets the chain.
5. **150 points levels you up:** +10 seconds and a fresh rack with a new ★ letter. Stuck? Buy fresh letters for 15 points, or shuffle for free.

75 seconds on the clock. How far can you climb? Best score is kept in your browser.

## Controls

- Type letters or click tiles to spell · **Enter** banks a word · **Backspace** undoes a letter · **Esc** clears
- Buttons: Shuffle (free) · Fresh letters (−15 points) · Clear · Bank word

## Run it

No install, no network — plain static files:

```
node serve.ts        # then open http://localhost:8080
```

or open `game/index.html` through any static server. `?shot=start|play|end&seed=1` stages the three screenshot scenes deterministically.

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to the output and writes `dossier.json` with the vendored `vendor/makefun-game.ts`
- `game/index.html` + `game/style.css` — the page and its look
- `game/src/game.js` — the rules: rack dealing, scoring, chains, levels, timer
- `game/src/ui.js` — the screens: title / how-to-play, play, game over
- `game/src/words.js` — the 4,500-word dictionary (most-common English words, 3–7 letters) and letter values
- `game/src/shots.js` — deterministic staged scenes for the screenshots
- `game/src/random.js` — seeded RNG
- `screenshots/` — real renders of the game in a browser: the how-to-play screen, a round in progress, the end of a round

Word list source: the 20,000 most common English words (first20hours/google-10000-english), filtered to 3–7 letters.

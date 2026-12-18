# Ember Tide · 余烬潮汐

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/leoyu-lili1/ember-tide-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/leoyu-lili1/ember-tide-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Ember Tide （余烬潮汐）** is an original single-player card battler:
you, the Ember Knight, duel the Tidecaller on a green-felt table. Both
sides have 30 HP and 3 energy a turn. Every card is drawn in code — no
images, no files, no network — and every sound is synthesized live.

## How it plays

- **24 cards, four elements:** Flame, Wave, Leaf and Stone, each told apart
  by colour and by a code-drawn glyph. Attacks deal 3–9 damage, guards add
  4–7 shield, restores heal 3–6 HP, insights draw 2–3 cards.
- **Tide Combo:** play two cards of the same element in one turn and the
  second gains +2 to its effect — so a turn is a small puzzle: one big card,
  or two small ones that chain?
- **A turn:** draw up to five cards, spend 3 energy, then End Turn. The
  Tidecaller answers with 1–2 cards of its own: it heals when hurt, guards
  when exposed, and hits hardest when you are low.
- **Win or lose:** break the Tidecaller to 0 HP for the victory flourish;
  fall to 0 yourself and the tide takes your embers. Score is damage dealt
  plus a win bonus.
- **Controls:** click a card to select it, click the Tidecaller (or the card
  again) to play it. Keys: 1–5 play a card, E end turn, Space / Enter start,
  M mute, R restart.

## Files

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (table size, elements, layout), `deck.js` (the 24 cards,
  drawing and shuffling), `state.js` (turns, rules, the Tidecaller's AI),
  `render.js` (the felt table, cards, glyphs, HP bars, overlays),
  `audio.js` (synthesized WebAudio sounds), `input.js` (mouse + keyboard),
  `shots.js` (URL staging for screenshots only), `main.js` (boot + loop).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

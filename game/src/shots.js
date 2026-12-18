// Ember Tide · 余烬潮汐 — screenshot staging, URL params only.
// Puts the game into states normal play can reach; it changes no rules.
//   ?screen=title            the title screen
//   ?screen=play             a mid-game table (with &php= &ehp= &turn= &score=)
//   ?screen=win              the win screen
//   ?screen=loss             the loss screen
// Example: ?screen=play&php=22&ehp=14&turn=6&score=48

import { startGame } from './state.js';

function num(q, key, fallback) {
  const v = parseInt(q.get(key) || '', 10);
  return Number.isNaN(v) ? fallback : v;
}

/** Apply the staging params to the live game `g`. Call once after boot. */
export function applyShots(g) {
  const q = new URLSearchParams(window.location.search);
  const screen = q.get('screen');
  if (!screen) return;
  if (screen === 'title') {
    g.screen = 'title';
    return;
  }
  startGame(g);
  // A fixed mid-game hand, so the play screenshot always shows a full,
  // readable hand with a mix of costs and elements.
  const fixedHand = [
    { id: 901, name: 'Wildfire', el: 'flame', cost: 2, kind: 'atk', val: 7 },
    { id: 902, name: 'Tide Wall', el: 'wave', cost: 2, kind: 'shield', val: 7 },
    { id: 903, name: 'Thorn Whip', el: 'leaf', cost: 1, kind: 'atk', val: 4 },
    { id: 904, name: 'Spring Mend', el: 'leaf', cost: 2, kind: 'heal', val: 6 },
    { id: 905, name: 'Ember Slash', el: 'flame', cost: 1, kind: 'atk', val: 4 },
  ];
  if (screen === 'play') {
    g.player.hand = fixedHand;
    g.player.hp = num(q, 'php', 22);
    g.player.shield = num(q, 'pshield', 4);
    g.enemy.hp = num(q, 'ehp', 14);
    g.enemy.shield = num(q, 'eshield', 0);
    g.turn = num(q, 'turn', 6);
    g.score = num(q, 'score', 48);
    g.damageDealt = num(q, 'score', 48);
    g.selected = 0;
    g.lastElement = 'flame';
    g.log = [
      'You played Ember Slash — 4 damage (Tide Combo +2!).',
      'Tidecaller played Tide Wall — +7 shield.',
      'Turn 6 — your move.',
    ];
    return;
  }
  if (screen === 'win') {
    g.enemy.hp = 0;
    g.player.hp = num(q, 'php', 18);
    g.turn = num(q, 'turn', 9);
    g.damageDealt = 42;
    g.cardsPlayed = 14;
    g.score = num(q, 'score', 92);
    g.screen = 'win';
    g.phase = 'over';
    g.winBurst = 1;
    return;
  }
  if (screen === 'loss') {
    g.player.hp = 0;
    g.enemy.hp = num(q, 'ehp', 11);
    g.turn = num(q, 'turn', 8);
    g.damageDealt = 27;
    g.cardsPlayed = 11;
    g.score = num(q, 'score', 27);
    g.screen = 'loss';
    g.phase = 'over';
  }
}

// Ember Tide · 余烬潮汐 — game state, turns and rules.
// One match: you (the Ember Knight) against the Tidecaller. Both start at
// 30 HP with 3 energy a turn. Playing cards costs energy; ending your turn
// lets the Tidecaller answer, then you draw back up to five cards.

import { MAX_ENERGY, MAX_HP, HAND_SIZE, COMBO_BONUS } from './config.js';
import { buildDeck, drawCards } from './deck.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSS = 'loss';

function freshSide() {
  return { hp: MAX_HP, maxHp: MAX_HP, shield: 0, energy: MAX_ENERGY, hand: [], deck: [], discard: [] };
}

/** A brand-new match, still on the title screen. */
export function createGame() {
  return {
    screen: SCREEN_TITLE,
    phase: 'player', // 'player' | 'ai' | 'over'
    turn: 1,
    player: freshSide(),
    enemy: freshSide(),
    selected: -1, // index into the player's hand, -1 = none
    lastElement: null, // element of the last card played this turn (combo)
    log: ['Welcome to Ember Tide.'],
    score: 0,
    damageDealt: 0,
    cardsPlayed: 0,
    muted: false,
    floaters: [], // floating damage/heal numbers {x, y, text, color, t}
    aiQueue: [], // timed AI steps {at, fn}
    aiTimer: 0,
    shake: 0,
    winBurst: 0,
  };
}

/** Deal both sides in and start turn 1. */
export function startGame(g) {
  const fresh = createGame();
  fresh.muted = g.muted;
  Object.assign(g, fresh);
  g.player.deck = buildDeck();
  g.enemy.deck = buildDeck();
  drawCards(g.player, HAND_SIZE);
  drawCards(g.enemy, HAND_SIZE);
  g.screen = SCREEN_PLAY;
  g.phase = 'player';
  g.log = ['Turn 1 — your move. Play a card, then End Turn.'];
}

/** Damage soaks shield first, then HP. Returns the HP damage taken. */
export function dealDamage(target, amount) {
  let left = amount;
  if (target.shield > 0) {
    const soaked = Math.min(target.shield, left);
    target.shield -= soaked;
    left -= soaked;
  }
  const hpTaken = Math.min(target.hp, left);
  target.hp -= hpTaken;
  return hpTaken;
}

function addFloater(g, x, y, text, color) {
  g.floaters.push({ x, y, text, color, t: 0 });
  if (g.floaters.length > 12) g.floaters.shift();
}

function say(g, line) {
  g.log.unshift(line);
  if (g.log.length > 3) g.log.length = 3;
}

/**
 * Play the card at `handIndex` from `side` ('player' | 'enemy').
 * Attacks hit the other side; shield/heal/draw help the side playing.
 * Returns true when the card was played.
 */
export function playCard(g, who, handIndex) {
  if (g.screen !== SCREEN_PLAY) return false;
  const side = who === 'player' ? g.player : g.enemy;
  const foe = who === 'player' ? g.enemy : g.player;
  const card = side.hand[handIndex];
  if (!card || side.energy < card.cost) return false;

  const combo = g.lastElement === card.el;
  const val = card.val + (combo ? COMBO_BONUS : 0);
  side.energy -= card.cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(card);
  g.lastElement = card.el;
  g.cardsPlayed++;
  if (who === 'player') g.selected = -1;

  const whoName = who === 'player' ? 'You' : 'Tidecaller';
  if (card.kind === 'atk') {
    const taken = dealDamage(foe, val);
    if (who === 'player') {
      g.damageDealt += taken;
      g.score += taken;
    }
    addFloater(g, who === 'player' ? 640 : 640, who === 'player' ? 120 : 330, `-${taken}`, '#ff6b5e');
    if (val >= 7) g.shake = 10;
    say(g, `${whoName} played ${card.name} — ${taken} damage${combo ? ' (Tide Combo +2!)' : ''}.`);
  } else if (card.kind === 'shield') {
    side.shield += val;
    addFloater(g, 640, who === 'player' ? 330 : 120, `+${val} shield`, '#7ec8ff');
    say(g, `${whoName} played ${card.name} — +${val} shield${combo ? ' (Tide Combo +2!)' : ''}.`);
  } else if (card.kind === 'heal') {
    const healed = Math.min(side.maxHp - side.hp, val);
    side.hp += healed;
    addFloater(g, 640, who === 'player' ? 330 : 120, `+${healed} HP`, '#7be495');
    say(g, `${whoName} played ${card.name} — healed ${healed}${combo ? ' (Tide Combo +2!)' : ''}.`);
  } else {
    drawCards(side, val);
    say(g, `${whoName} played ${card.name} — drew ${val} cards${combo ? ' (Tide Combo +2!)' : ''}.`);
  }

  checkEnd(g);
  return true;
}

/** Win when the Tidecaller hits 0 HP, lose when you do. */
export function checkEnd(g) {
  if (g.screen !== SCREEN_PLAY) return;
  if (g.enemy.hp <= 0) {
    g.screen = SCREEN_WIN;
    g.phase = 'over';
    g.score += 50;
    g.winBurst = 1;
    say(g, 'The Tidecaller falls. The tide is yours!');
  } else if (g.player.hp <= 0) {
    g.screen = SCREEN_LOSS;
    g.phase = 'over';
    say(g, 'Your embers gutter out…');
  }
}

/** The Tidecaller picks 1–2 cards: heal when hurt, shield when exposed, else its hardest hit. */
export function aiChoose(g) {
  const hand = g.enemy.hand;
  const picks = [];
  let energy = g.enemy.energy;
  const usable = hand
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.cost <= energy)
    .sort((a, b) => {
      const score = (x) => {
        if (x.kind === 'heal' && g.enemy.hp <= 12) return 100 + x.val;
        if (x.kind === 'shield' && g.enemy.shield === 0) return 60 + x.val;
        if (x.kind === 'atk') return 40 + x.val;
        if (x.kind === 'heal') return 20 + x.val;
        if (x.kind === 'shield') return 10 + x.val;
        return 5 + x.val;
      };
      return score(b.c) - score(a.c);
    });
  for (const { c, i } of usable) {
    if (picks.length >= 2 || c.cost > energy) continue;
    // A second card only when it still leaves a punch: skip a weak second pick.
    if (picks.length === 1 && c.kind === 'draw') continue;
    picks.push(i);
    energy -= c.cost;
  }
  // Indices shift as cards leave the hand: play from the highest index down.
  return picks.sort((a, b) => b - a);
}

/** Queue the Tidecaller's turn as timed steps, so the player can watch it play. */
export function beginAiTurn(g) {
  g.phase = 'ai';
  g.aiTimer = 0;
  g.aiQueue = [];
  const picks = aiChoose(g);
  picks.forEach((idx, n) => {
    g.aiQueue.push({ at: 0.6 + n * 0.9, fn: () => playCard(g, 'enemy', idx) });
  });
  g.aiQueue.push({
    at: 0.6 + picks.length * 0.9 + 0.5,
    fn: () => {
      if (g.screen !== SCREEN_PLAY) return;
      g.enemy.shield = 0;
      g.enemy.energy = MAX_ENERGY;
      g.turn++;
      g.player.shield = 0;
      g.player.energy = MAX_ENERGY;
      g.lastElement = null;
      drawCards(g.player, Math.max(0, HAND_SIZE - g.player.hand.length));
      drawCards(g.enemy, Math.max(0, HAND_SIZE - g.enemy.hand.length));
      g.phase = 'player';
      say(g, `Turn ${g.turn} — your move.`);
    },
  });
}

/** End the player's turn and hand the table to the Tidecaller. */
export function endTurn(g) {
  if (g.screen !== SCREEN_PLAY || g.phase !== 'player') return false;
  g.selected = -1;
  say(g, 'You end your turn. The Tidecaller stirs…');
  beginAiTurn(g);
  return true;
}

/** Advance timers: AI queue, floaters, shake, win burst. dt is seconds. */
export function update(g, dt) {
  if (g.phase === 'ai') {
    g.aiTimer += dt;
    while (g.aiQueue.length > 0 && g.aiQueue[0].at <= g.aiTimer) {
      const step = g.aiQueue.shift();
      step.fn();
    }
  }
  for (const f of g.floaters) f.t += dt;
  g.floaters = g.floaters.filter((f) => f.t < 1.1);
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);
  if (g.winBurst > 0) g.winBurst = Math.max(0, g.winBurst - dt * 0.4);
}

// Ember Tide · 余烬潮汐 — mouse and keyboard input, in virtual table pixels.
// Click a card to select it; click the Tidecaller (or the card again) to
// play it. Keys: 1–5 play a card, E ends the turn, Space/Enter starts,
// M mutes, R restarts.

import { VIEW_H, VIEW_W } from './config.js';
import { endTurn, playCard, SCREEN_LOSS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, startGame } from './state.js';
import { sfx, setMuted } from './audio.js';

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function insideCircle(px, py, c) {
  const dx = px - (c.x + c.r);
  const dy = py - (c.y + c.r);
  return dx * dx + dy * dy <= c.r * c.r;
}

/**
 * Handle a click at virtual (vx, vy). `layout` is the frame's computeLayout.
 * Returns true when the click did something.
 */
export function handleClick(g, vx, vy, layout) {
  if (g.screen === SCREEN_TITLE) {
    if (inside(vx, vy, layout.start)) {
      sfx.turn();
      startGame(g);
      return true;
    }
    return false;
  }
  if (g.screen === SCREEN_WIN || g.screen === SCREEN_LOSS) {
    if (inside(vx, vy, layout.again)) {
      sfx.turn();
      startGame(g);
      return true;
    }
    return false;
  }
  if (inside(vx, vy, layout.mute)) {
    g.muted = !g.muted;
    setMuted(g.muted);
    sfx.click();
    return true;
  }
  if (inside(vx, vy, layout.restart)) {
    sfx.turn();
    startGame(g);
    return true;
  }
  if (g.screen !== SCREEN_PLAY || g.phase !== 'player') return false;

  // A selected card, clicked again, plays at once.
  for (let i = 0; i < layout.playerCards.length; i++) {
    if (inside(vx, vy, layout.playerCards[i])) {
      const card = g.player.hand[i];
      if (!card) return false;
      if (g.selected === i) {
        return tryPlay(g, i);
      }
      if (card.cost > g.player.energy) {
        sfx.click();
        return true;
      }
      g.selected = i;
      sfx.select();
      return true;
    }
  }
  // Clicking the Tidecaller plays the selected card on them.
  if (g.selected >= 0 && (insideCircle(vx, vy, layout.enemyPortrait) || inside(vx, vy, layout.enemyHp))) {
    return tryPlay(g, g.selected);
  }
  // Clicking the End Turn button.
  if (inside(vx, vy, layout.endTurn)) {
    if (endTurn(g)) sfx.turn();
    return true;
  }
  g.selected = -1;
  return false;
}

/** Play the selected card, with the right sound for what it did. */
export function tryPlay(g, index) {
  const card = g.player.hand[index];
  if (!card || g.player.energy < card.cost) {
    sfx.click();
    return false;
  }
  const kind = card.kind;
  if (!playCard(g, 'player', index)) return false;
  if (kind === 'atk') sfx.hit();
  else if (kind === 'heal') sfx.heal();
  else if (kind === 'shield') sfx.shield();
  else sfx.draw();
  if (g.screen === SCREEN_WIN) sfx.win();
  else if (g.screen === SCREEN_LOSS) sfx.lose();
  return true;
}

/** Keyboard: digits play, E ends turn, M mutes, R restarts, Space/Enter starts. */
export function handleKey(g, key) {
  const k = key.toLowerCase();
  if (k === 'm') {
    g.muted = !g.muted;
    setMuted(g.muted);
    return true;
  }
  if (k === 'r' && g.screen !== SCREEN_TITLE) {
    sfx.turn();
    startGame(g);
    return true;
  }
  if (g.screen === SCREEN_TITLE && (key === ' ' || key === 'Enter')) {
    sfx.turn();
    startGame(g);
    return true;
  }
  if ((g.screen === SCREEN_WIN || g.screen === SCREEN_LOSS) && (key === ' ' || key === 'Enter')) {
    sfx.turn();
    startGame(g);
    return true;
  }
  if (g.screen !== SCREEN_PLAY || g.phase !== 'player') return false;
  if (k === 'e' || key === 'Enter') {
    if (endTurn(g)) sfx.turn();
    return true;
  }
  const digit = parseInt(k, 10);
  if (digit >= 1 && digit <= 5) {
    const i = digit - 1;
    if (g.player.hand[i]) {
      if (g.selected === i) return tryPlay(g, i);
      g.selected = i;
      sfx.select();
      return true;
    }
  }
  return false;
}

/** Convert a pointer event on the canvas to virtual table pixels. */
export function toVirtual(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

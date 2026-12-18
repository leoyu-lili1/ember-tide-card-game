// Ember Tide · 余烬潮汐 — boot and frame loop.
// Fits the 1280x480 table into the window, advances timers, and draws.
// Exposes window.EmberTide for play-testing: { game, startGame, playCard, endTurn }.

import { VIEW_H, VIEW_W } from './config.js';
import { createGame, startGame, update, endTurn, playCard } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, toVirtual } from './input.js';
import { applyShots } from './shots.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = createGame();
let hover = -1;
let layout = null;
let last = performance.now();

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(game, dt);
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const ox = (canvas.width - VIEW_W * scale) / 2;
  const oy = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0e1a12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  layout = render(ctx, game, hover);
  requestAnimationFrame(frame);
}

function announce() {
  const top = game.log[0] || '';
  status.textContent = `Ember Tide. ${game.screen}. You ${game.player.hp} HP, Tidecaller ${game.enemy.hp} HP, score ${game.score}. ${top}`;
}

canvas.addEventListener('pointermove', (e) => {
  if (!layout || game.screen !== 'play') { hover = -1; return; }
  const v = toVirtual(canvas, e);
  hover = -1;
  layout.playerCards.forEach((r, i) => {
    if (v.x >= r.x && v.x <= r.x + r.w && v.y >= r.y && v.y <= r.y + r.h) hover = i;
  });
});

canvas.addEventListener('pointerdown', (e) => {
  if (!layout) return;
  const v = toVirtual(canvas, e);
  if (handleClick(game, v.x, v.y, layout)) announce();
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
  if (handleKey(game, e.key)) announce();
});

window.addEventListener('resize', resize);
setMuted(game.muted);
resize();
applyShots(game);
announce();
requestAnimationFrame(frame);

// Play-testing handle: the same functions the clicks call.
window.EmberTide = {
  game,
  startGame: () => startGame(game),
  playCard: (i) => playCard(game, 'player', i),
  endTurn: () => endTurn(game),
};

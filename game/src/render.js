// Ember Tide · 余烬潮汐 — everything the eye sees, drawn in code on one canvas.
// No images: the felt table, the cards, the element glyphs and the portraits
// are all canvas shapes. The layout is computed once per frame in virtual
// 1280x480 pixels and shared with input.js for hit testing.

import { COLORS, ELEMENTS, LAYOUT, VIEW_W, VIEW_H } from './config.js';
import { effectText } from './deck.js';
import { SCREEN_LOSS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** Draw one element glyph (flame / wave / leaf / stone) centred at (cx, cy). */
export function drawGlyph(ctx, elKey, cx, cy, s, color) {
  const el = ELEMENTS[elKey];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.12;
  ctx.lineCap = 'round';
  if (el.glyph === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.6, s * 0.55, 0, s * 0.8);
    ctx.bezierCurveTo(-s * 0.6, s * 0.55, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = el.light;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.35, s * 0.1, s * 0.25, s * 0.5, 0, s * 0.55);
    ctx.bezierCurveTo(-s * 0.25, s * 0.5, -s * 0.35, s * 0.1, 0, -s * 0.25);
    ctx.fill();
  } else if (el.glyph === 'wave') {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * s * 0.55, 0, s * 0.42, Math.PI * 0.15, Math.PI * 0.85, false);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, s * 0.45, s * 0.42, Math.PI * 1.15, Math.PI * 1.85, false);
    ctx.stroke();
  } else if (el.glyph === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.8);
    ctx.bezierCurveTo(s * 0.8, -s * 0.3, s * 0.7, s * 0.7, 0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.8, -s * 0.3, 0, -s * 0.8);
    ctx.fill();
    ctx.strokeStyle = el.dark;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7);
    ctx.lineTo(0, s * 0.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const px = Math.cos(a) * s * 0.8;
      const py = Math.sin(a) * s * 0.8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = el.light;
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.25, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** All clickable / readable rects for the current frame, in virtual pixels. */
export function computeLayout(g) {
  const { cardW, cardH, cardGap, enemyCardW, enemyCardH } = LAYOUT;
  const handW = 5 * cardW + 4 * cardGap;
  const handX = (VIEW_W - handW) / 2;
  const playerCards = g.player.hand.map((c, i) => ({
    x: handX + i * (cardW + cardGap),
    y: LAYOUT.handY - (g.selected === i ? 22 : 0),
    w: cardW,
    h: cardH,
  }));
  const enemyCards = g.enemy.hand.map((c, i) => ({
    x: 648 + i * (enemyCardW + 10),
    y: LAYOUT.enemyY + 4,
    w: enemyCardW,
    h: enemyCardH,
  }));
  return {
    playerCards,
    enemyCards,
    enemyPortrait: { x: 53, y: 66, r: 52 },
    endTurn: { x: 1052, y: 208, w: 204, h: 54 },
    mute: { x: 1148, y: 8, w: 54, h: 30 },
    restart: { x: 1208, y: 8, w: 54, h: 30 },
    start: { x: VIEW_W / 2 - 190, y: 360, w: 380, h: 52 },
    again: { x: VIEW_W / 2 - 150, y: 314, w: 300, h: 52 },
    playerHp: { x: 24, y: 336, w: 184, h: 22 },
    enemyHp: { x: 184, y: 88, w: 360, h: 22 },
  };
}

function drawHpBar(ctx, x, y, w, h, hp, maxHp, label) {
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, frac > 0.5 ? '#5ec96a' : frac > 0.25 ? '#e8b64c' : '#e5484d');
  grad.addColorStop(1, frac > 0.5 ? '#2f9e4f' : frac > 0.25 ? '#c98f1b' : '#b32a2e');
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(10, (w - 4) * frac), h - 4, 7);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  text(ctx, `${label}  ${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 0.5, 14, '#fff', 'center');
}

function drawEnergy(ctx, x, y, have, max, size = 11) {
  for (let i = 0; i < max; i++) {
    ctx.save();
    ctx.translate(x + i * (size * 2 + 8), y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < have ? COLORS.gold : 'rgba(255,255,255,0.18)';
    ctx.strokeStyle = '#7a5a2e';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

function drawCardBack(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#274b63';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 7);
  ctx.strokeStyle = 'rgba(232,182,76,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawGlyph(ctx, 'wave', x + w / 2, y + h / 2, Math.min(w, h) * 0.22, COLORS.gold);
}

function drawCard(ctx, card, rect, opts) {
  const { x, y, w, h } = rect;
  const el = ELEMENTS[card.el];
  const affordable = opts.affordable !== false;
  ctx.save();
  if (opts.hover) ctx.translate(0, -6);
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = affordable ? COLORS.paper : '#cfc4a8';
  ctx.fill();
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.strokeStyle = opts.selected ? COLORS.gold : el.dark;
  ctx.stroke();
  // Element band with glyph and name (name shrinks to fit the band).
  rr(ctx, x + 6, y + 6, w - 12, 46, 8);
  ctx.fillStyle = el.color;
  ctx.fill();
  drawGlyph(ctx, card.el, x + 26, y + 29, 15, '#fff');
  let nameSize = 16;
  ctx.font = `bold ${nameSize}px Georgia, 'Times New Roman', serif`;
  while (nameSize > 11 && ctx.measureText(card.name).width > w - 62) {
    nameSize -= 1;
    ctx.font = `bold ${nameSize}px Georgia, 'Times New Roman', serif`;
  }
  text(ctx, card.name, x + 48, y + 30, nameSize, '#fff', 'left');
  // Cost gem.
  ctx.beginPath();
  ctx.arc(x + w - 24, y + 52, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#2b6cb0';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(card.cost), x + w - 24, y + 53, 16, '#fff');
  // Big effect number.
  const big = card.kind === 'atk' ? `DMG ${card.val}` : card.kind === 'shield' ? `BLK ${card.val}` : card.kind === 'heal' ? `HEAL ${card.val}` : `DRAW ${card.val}`;
  text(ctx, big, x + w / 2, y + 96, 34, el.dark);
  // Effect words + element line.
  text(ctx, effectText(card), x + w / 2, y + 132, 13, '#4a3f30');
  text(ctx, `${el.name} · ${card.kind === 'atk' ? 'Attack' : card.kind === 'shield' ? 'Guard' : card.kind === 'heal' ? 'Restore' : 'Insight'}`, x + w / 2, y + 152, 11, COLORS.muted);
  ctx.restore();
}

function drawTable(ctx) {
  const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 80, VIEW_W / 2, VIEW_H / 2, 760);
  grad.addColorStop(0, COLORS.feltLight);
  grad.addColorStop(0.6, COLORS.felt);
  grad.addColorStop(1, COLORS.feltDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = COLORS.tableEdge;
  ctx.lineWidth = 10;
  rr(ctx, 5, 5, VIEW_W - 10, VIEW_H - 10, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(VIEW_W / 2, VIEW_H / 2 + 6, 470, 190, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHeader(ctx, g, layout) {
  text(ctx, 'EMBER TIDE', 24, 24, 22, COLORS.gold, 'left');
  text(ctx, '余烬潮汐', 168, 25, 14, '#cfe3d4', 'left');
  text(ctx, `Turn ${g.turn}`, VIEW_W / 2 - 130, 24, 16, '#fff');
  text(ctx, `Score ${g.score}`, VIEW_W / 2 + 40, 24, 16, '#fff');
  const phase = g.phase === 'ai' ? 'Tidecaller’s turn…' : 'Your turn';
  text(ctx, phase, VIEW_W / 2 + 220, 24, 14, g.phase === 'ai' ? '#ffd9a8' : '#bfe6ff');
  for (const [btn, label] of [[layout.mute, g.muted ? 'Muted' : 'Sound'], [layout.restart, 'Restart']]) {
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2, 12, '#f5e9c8');
  }
}

function drawEnemy(ctx, g, layout) {
  const p = layout.enemyPortrait;
  ctx.beginPath();
  ctx.arc(p.x + p.r, p.y + p.r, p.r, 0, Math.PI * 2);
  ctx.fillStyle = '#1d3a4d';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  drawGlyph(ctx, 'wave', p.x + p.r, p.y + p.r - 6, 34, '#7ec8ff');
    text(ctx, 'TIDECALLER', 184, 70, 18, '#fff', 'left');
  text(ctx, 'the tide answers every ember', 330, 70, 13, '#bcd8c2', 'left');
  drawHpBar(ctx, layout.enemyHp.x, layout.enemyHp.y, layout.enemyHp.w, layout.enemyHp.h, g.enemy.hp, g.enemy.maxHp, 'HP');
  if (g.enemy.shield > 0) text(ctx, `Shield ${g.enemy.shield}`, 560, 99, 14, '#7ec8ff', 'left');
  drawEnergy(ctx, 184, 132, g.enemy.energy, 3);
  text(ctx, 'energy', 250, 132, 12, '#bcd8c2', 'left');
  g.enemy.hand.forEach((c, i) => drawCardBack(ctx, layout.enemyCards[i].x, layout.enemyCards[i].y, layout.enemyCards[i].w, layout.enemyCards[i].h));
  text(ctx, 'Tidecaller’s hand', 648, 176, 12, '#bcd8c2', 'left');
  text(ctx, `deck ${g.enemy.deck.length}`, 1080, 176, 12, '#bcd8c2', 'left');
}

function drawMid(ctx, g, layout) {
  const b = layout.endTurn;
  const canEnd = g.screen === SCREEN_PLAY && g.phase === 'player';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = canEnd ? COLORS.gold : 'rgba(255,255,255,0.15)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = canEnd ? COLORS.goldDark : '#777';
  ctx.stroke();
  text(ctx, 'END TURN', b.x + b.w / 2, b.y + b.h / 2, 20, canEnd ? COLORS.ink : '#bbb');
  text(ctx, 'press E', b.x + b.w / 2, b.y + b.h - 12, 11, canEnd ? COLORS.ink : '#999');
  // Log, newest first.
  g.log.forEach((line, i) => {
    text(ctx, line, VIEW_W / 2 - 40, 214 + i * 22, 15 - i, i === 0 ? '#fff' : 'rgba(255,255,255,0.65)');
  });
  if (g.lastElement) {
    const el = ELEMENTS[g.lastElement];
    text(ctx, `Tide Combo: match ${el.name} for +2`, 24, 214, 14, el.light, 'left');
    drawGlyph(ctx, g.lastElement, 40, 244, 13, el.color);
    text(ctx, 'chain the same element', 62, 244, 12, '#bcd8c2', 'left');
  }
  text(ctx, 'Click a card to select it — click the Tidecaller (or the card again) to play it.', VIEW_W / 2 - 40, 282, 12, '#bcd8c2');
}

function drawPlayer(ctx, g, layout, hover) {
  text(ctx, 'YOU · Ember Knight', 24, 312, 16, '#fff', 'left');
  drawHpBar(ctx, layout.playerHp.x, layout.playerHp.y, layout.playerHp.w, layout.playerHp.h, g.player.hp, g.player.maxHp, 'HP');
  if (g.player.shield > 0) text(ctx, `Shield ${g.player.shield}`, 24, 372, 14, '#7ec8ff', 'left');
  text(ctx, 'Energy', 24, 396, 13, '#bcd8c2', 'left');
  drawEnergy(ctx, 24, 420, g.player.energy, 3);
  text(ctx, `deck ${g.player.deck.length} · discard ${g.player.discard.length}`, 24, 452, 12, '#bcd8c2', 'left');
  g.player.hand.forEach((card, i) => {
    drawCard(ctx, card, layout.playerCards[i], {
      selected: g.selected === i,
      hover: hover === i,
      affordable: card.cost <= g.player.energy && g.phase === 'player',
    });
  });
  text(ctx, 'Keys: 1-5 play - E end turn - M mute - R restart', 1264, 280, 12, '#bcd8c2', 'right');
}

function drawFloaters(ctx, g) {
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1);
    text(ctx, f.text, f.x, f.y - f.t * 46, 26, f.color);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, g) {
  drawTable(ctx);
  // Title first, then a fan of five face-up cards beneath it.
  text(ctx, 'EMBER TIDE', VIEW_W / 2, 52, 48, COLORS.gold);
  text(ctx, '余 烬 潮 汐', VIEW_W / 2, 90, 20, '#eaf5ec');
  const fan = [0, 1, 2, 3, 4].map((i) => ({ name: ['Ember Slash', 'Tide Crash', 'Thorn Whip', 'Stone Bulwark', 'Spark Insight'][i], el: ['flame', 'wave', 'leaf', 'stone', 'flame'][i], cost: [1, 2, 1, 1, 2][i], kind: ['atk', 'atk', 'atk', 'shield', 'draw'][i], val: [4, 6, 4, 5, 3][i] }));
  fan.forEach((card, i) => {
    ctx.save();
    ctx.translate(640 + (i - 2) * 138, 196);
    ctx.rotate((i - 2) * 0.07);
    ctx.translate(-75, -84);
    drawCard(ctx, card, { x: 0, y: 0, w: 150, h: 168 }, {});
    ctx.restore();
  });
  text(ctx, 'A card duel against the Tidecaller — 30 HP, 3 energy a turn, and the tide always answers.', VIEW_W / 2, 316, 16, '#fff');
  text(ctx, 'Match an element twice in a turn for a +2 Tide Combo. Break the Tidecaller to 0 HP to win.', VIEW_W / 2, 340, 14, '#cfe3d4');
  const b = { x: VIEW_W / 2 - 190, y: 360, w: 380, h: 52 };
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.strokeStyle = COLORS.goldDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'BEGIN THE DUEL', VIEW_W / 2, b.y + 26, 22, COLORS.ink);
  text(ctx, 'Click or press Space / Enter  ·  1–5 play cards  ·  E end turn  ·  M mute', VIEW_W / 2, 436, 13, '#cfe3d4');
  text(ctx, 'All art drawn in code · all sound synthesized · no network', VIEW_W / 2, 460, 12, '#9db8a5');
}

function drawEnd(ctx, g, won) {
  ctx.fillStyle = 'rgba(8,16,12,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = VIEW_W / 2 - 290;
  const py = 78;
  rr(ctx, px, py, 580, 324, 18);
  ctx.fillStyle = won ? '#fdf6e3' : '#241d1d';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = won ? COLORS.gold : '#7a4a4a';
  ctx.stroke();
  if (won) {
    // Ember burst: rising sparks drawn from fixed positions.
    for (let i = 0; i < 40; i++) {
      const seed = (i * 2654435761) % 1000 / 1000;
      const x = px + 20 + seed * 540;
      const y = py + 300 - ((seed * 7 + g.winBurst * 3) % 1) * 280;
      ctx.globalAlpha = 0.35 + seed * 0.5;
      ctx.fillStyle = i % 3 === 0 ? '#ff7a3c' : COLORS.gold;
      ctx.beginPath();
      ctx.arc(x, y, 2 + seed * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    text(ctx, 'VICTORY', VIEW_W / 2, py + 62, 44, '#b3740a');
    text(ctx, 'The Tidecaller falls — the tide is yours!', VIEW_W / 2, py + 112, 17, '#4a3f30');
  } else {
    for (let i = 0; i < 24; i++) {
      const seed = (i * 40503) % 1000 / 1000;
      ctx.globalAlpha = 0.25 + seed * 0.4;
      ctx.fillStyle = '#7ec8ff';
      ctx.fillRect(px + 30 + seed * 520, py + 40 + ((seed * 13) % 1) * 260, 2, 14);
    }
    ctx.globalAlpha = 1;
    text(ctx, 'DEFEAT', VIEW_W / 2, py + 62, 44, '#e5484d');
    text(ctx, 'Your embers gutter out beneath the tide…', VIEW_W / 2, py + 112, 17, '#e8d5d5');
  }
  text(ctx, `Turns played: ${g.turn}    Damage dealt: ${g.damageDealt}    Cards played: ${g.cardsPlayed}`, VIEW_W / 2, py + 158, 16, won ? '#4a3f30' : '#e8d5d5');
  text(ctx, `Final score: ${g.score}`, VIEW_W / 2, py + 198, 24, won ? '#b3740a' : '#e5484d');
  const b = { x: VIEW_W / 2 - 150, y: py + 236, w: 300, h: 52 };
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = won ? COLORS.gold : '#e5484d';
  ctx.fill();
  text(ctx, 'PLAY AGAIN  (R)', VIEW_W / 2, b.y + 26, 20, '#fff');
  text(ctx, 'Ember Tide · an original card duel', VIEW_W / 2, py + 306, 12, won ? '#8a7a5a' : '#9a7a7a');
}

/** Draw the whole game for this frame. `hover` is the hovered hand index (-1 = none). */
export function render(ctx, g, hover) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  const layout = computeLayout(g);
  if (g.screen === SCREEN_TITLE) {
    drawTitle(ctx, g);
    ctx.restore();
    return layout;
  }
  drawTable(ctx);
  drawHeader(ctx, g, layout);
  drawEnemy(ctx, g, layout);
  drawMid(ctx, g, layout);
  drawPlayer(ctx, g, layout, hover);
  drawFloaters(ctx, g);
  if (g.screen === SCREEN_WIN) drawEnd(ctx, g, true);
  else if (g.screen === SCREEN_LOSS) drawEnd(ctx, g, false);
  ctx.restore();
  return layout;
}

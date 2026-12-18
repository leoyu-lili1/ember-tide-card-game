// Ember Tide · 余烬潮汐 — the deck: 24 original cards across four elements.
// Each card: a name, an element, an energy cost, and one effect.
//   atk    — deal damage to the opponent
//   shield — gain block that soaks the next hits
//   heal   — restore your own HP
//   draw   — draw more cards into your hand

// kind, value and cost are tuned so a 3-energy turn always offers a real
// choice: one big card, or two small ones, or a defence plus a draw.
export const CARD_DEFS = [
  // Flame attacks
  { name: 'Ember Slash', el: 'flame', cost: 1, kind: 'atk', val: 4 },
  { name: 'Cinder Jab', el: 'flame', cost: 1, kind: 'atk', val: 3 },
  { name: 'Wildfire', el: 'flame', cost: 2, kind: 'atk', val: 7 },
  { name: 'Inferno', el: 'flame', cost: 3, kind: 'atk', val: 9 },
  // Wave attacks
  { name: 'Tide Crash', el: 'wave', cost: 2, kind: 'atk', val: 6 },
  { name: 'Wave Blade', el: 'wave', cost: 1, kind: 'atk', val: 4 },
  { name: 'Drench', el: 'wave', cost: 1, kind: 'atk', val: 3 },
  // Leaf attacks
  { name: 'Thorn Whip', el: 'leaf', cost: 1, kind: 'atk', val: 4 },
  { name: 'Bramble Snare', el: 'leaf', cost: 2, kind: 'atk', val: 5 },
  { name: 'Leaf Dart', el: 'leaf', cost: 1, kind: 'atk', val: 3 },
  // Stone attacks
  { name: 'Boulder Toss', el: 'stone', cost: 2, kind: 'atk', val: 6 },
  { name: 'Stone Spike', el: 'stone', cost: 2, kind: 'atk', val: 5 },
  { name: 'Quake Slam', el: 'stone', cost: 3, kind: 'atk', val: 8 },
  // Shields
  { name: 'Stone Bulwark', el: 'stone', cost: 1, kind: 'shield', val: 5 },
  { name: 'Tide Wall', el: 'wave', cost: 2, kind: 'shield', val: 7 },
  { name: 'Leaf Guard', el: 'leaf', cost: 1, kind: 'shield', val: 4 },
  { name: 'Ember Ward', el: 'flame', cost: 2, kind: 'shield', val: 6 },
  // Heals
  { name: 'Spring Mend', el: 'leaf', cost: 2, kind: 'heal', val: 6 },
  { name: 'Ember Heart', el: 'flame', cost: 2, kind: 'heal', val: 5 },
  { name: 'Tide Soothe', el: 'wave', cost: 1, kind: 'heal', val: 4 },
  { name: 'Stone Salve', el: 'stone', cost: 1, kind: 'heal', val: 3 },
  // Draws
  { name: 'Swift Current', el: 'wave', cost: 1, kind: 'draw', val: 2 },
  { name: 'Windfall Leaf', el: 'leaf', cost: 1, kind: 'draw', val: 2 },
  { name: 'Spark Insight', el: 'flame', cost: 2, kind: 'draw', val: 3 },
];

let nextId = 1;

/** A fresh copy of one card definition, with its own id for the table. */
export function makeCard(def) {
  return { id: nextId++, name: def.name, el: def.el, cost: def.cost, kind: def.kind, val: def.val };
}

/** A fresh shuffled 24-card deck. */
export function buildDeck() {
  const deck = CARD_DEFS.map(makeCard);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Draw `n` cards from a side's deck into its hand, reshuffling the discard when empty. */
export function drawCards(side, n) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) return;
      side.deck = side.discard;
      side.discard = [];
      for (let k = side.deck.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [side.deck[k], side.deck[j]] = [side.deck[j], side.deck[k]];
      }
    }
    side.hand.push(side.deck.pop());
  }
}

/** Human words for a card's effect, shown on the card face. */
export function effectText(card) {
  if (card.kind === 'atk') return `Deal ${card.val} damage`;
  if (card.kind === 'shield') return `Gain ${card.val} shield`;
  if (card.kind === 'heal') return `Heal ${card.val} HP`;
  return `Draw ${card.val} cards`;
}

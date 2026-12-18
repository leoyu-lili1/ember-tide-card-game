// Ember Tide · 余烬潮汐 — shared constants: table size, colours, elements.
// The game is drawn on a virtual 1280x480 table and scaled to the window,
// so the 1280x480 screenshots and a normal desktop window show the same game.

export const VIEW_W = 1280;
export const VIEW_H = 480;

export const MAX_HP = 30;
export const MAX_ENERGY = 3;
export const HAND_SIZE = 5;

// Four elements. Each carries a colour, a glyph drawn in code, and a label,
// so suits are told apart by colour AND shape, never by text alone.
export const ELEMENTS = {
  flame: { name: 'Flame', color: '#ff7a3c', dark: '#c33d12', light: '#ffd9a8', glyph: 'flame' },
  wave: { name: 'Wave', color: '#3fa9f5', dark: '#145a9e', light: '#bfe6ff', glyph: 'wave' },
  leaf: { name: 'Leaf', color: '#58b368', dark: '#1f6b34', light: '#c8f0cd', glyph: 'leaf' },
  stone: { name: 'Stone', color: '#b08954', dark: '#6b4a22', light: '#ecd9b8', glyph: 'stone' },
};
export const ELEMENT_KEYS = ['flame', 'wave', 'leaf', 'stone'];

// Table palette.
export const COLORS = {
  felt: '#1d5c38',
  feltDark: '#123d24',
  feltLight: '#2a7a4b',
  tableEdge: '#7a5a2e',
  gold: '#e8b64c',
  goldDark: '#9a741f',
  ink: '#1c1410',
  paper: '#fdf6e3',
  paperEdge: '#d8c9a3',
  red: '#e5484d',
  blue: '#3fa9f5',
  muted: '#8a97a3',
};

// Layout of the 1280x480 table (all in virtual pixels).
export const LAYOUT = {
  headerH: 46,
  enemyY: 54,
  enemyH: 128,
  midY: 192,
  midH: 92,
  handY: 296,
  cardW: 150,
  cardH: 168,
  cardGap: 14,
  enemyCardW: 74,
  enemyCardH: 102,
};

// Combo rule: playing a card whose element matches the last card played
// this turn adds +2 to its effect.
export const COMBO_BONUS = 2;

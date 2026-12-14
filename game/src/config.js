// Every number the rules use, in one place. The combat maths is exact integer arithmetic:
// HIT is a sum of named terms clamped to 5..95, damage is a min..max range, and the only
// fraction in the game is the expected value, shown to one decimal and computed from the same
// terms the preview shows.

export const VIEW = { width: 1280, height: 720 };

/** The board: 9 by 9 diamonds. A tile is 72 by 36 px, each terrace level lifts it 16 px. */
export const BOARD = { cols: 9, rows: 9, tileW: 80, tileH: 40, lift: 16 };

/** The combat maths. Each term has the name the HIT breakdown shows. */
export const HIT = {
  base: 90,
  heightPerLevel: 10,
  rangeFree: 2,
  rangeOver: 5,
  guard: 10,
  flank: 8,
  rally: 10,
  waterFooting: 10,
  blind: 20,
  min: 5,
  max: 95,
};

/** Damage: attack minus armour, then a 0..2 spread; water adds its own on a push. */
export const DAMAGE = {
  variance: [0, 1, 2],
  shallowBonus: 2,
  deepBonus: 4,
  collision: 2,
};

/** Expected value of a blind resolve, in the same units as HP: hit share * mean damage, minus the AP price and the counter risk. */
export const EV = { blindBaseHit: 35, apPrice: 3, counterRisk: 4 };

/** Floodgate: one terrace opens each round, six levels, and the boss's slam is telegraphed two rounds ahead. */
export const FLOOD = { levels: 6, slamTelegraph: 2, slamLift: 2, wetDamage: 1, drownDamage: 2 };

/** Morale prices and gains. */
export const MORALE = { max: 30, shovePrice: 5, gatePrice: 0, chainGain: 5, killGain: 4, burn: 10 };

/** A unit's turn: AP it may spend, and the price of each order. */
export const TURN = { moveCost: 1, strikeAp: 1, shoveAp: 1, gateAp: 2, endRecover: 1 };

/** The orders bar: the card sizes share one formula with the click test in input.js. */
export const ORDERS = { pad: 12, gap: 8, shown: 7, maxWidth: 168, minWidth: 104, top: 32, height: 56 };

export function orderCardWidth(barWidth, count) {
  const n = Math.max(1, Math.min(count || ORDERS.shown, ORDERS.shown));
  const fit = (barWidth - ORDERS.pad * 2 - ORDERS.gap * (n - 1)) / n;
  return Math.max(ORDERS.minWidth, Math.min(ORDERS.maxWidth, fit));
}

/** Campaign economy, multiplied by the difficulty's reward factor and rounded down. */
export const REWARD = { base: 80, perKill: 2, perChain: 5, perFloodCombo: 5, noLoss: 10 };

export const PALETTE = {
  paper: '#f6efe0',
  paperEdge: '#e6d9c1',
  ink: '#22303a',
  inkSoft: '#5a6b74',
  line: '#b9a98c',
  jade: '#7fd0a0',
  jadeDark: '#4fa97c',
  jadeLight: '#a8e4bf',
  water: '#7fd9ea',
  waterDeep: '#2f8fd0',
  waterInk: '#1d5e93',
  sand: '#e8d6a8',
  gold: '#f0b53f',
  goldDark: '#c98a1f',
  red: '#df5a44',
  redDark: '#a83a2b',
  plum: '#8d5bd6',
  blue: '#4d7fd6',
  white: '#fffdf6',
  shadow: 'rgba(34,48,58,0.16)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';

/** Where the run's progress is kept between visits (this browser only). */
export const SAVE_KEY = 'floodgate-ledger.run.v1';

// The valley board: nine by nine tiles, each with a terrace height and a depth of water. The
// floodgate raises the water one terrace each round; a tile's water is how far the flood sits
// above its floor, so the lowest terraces go deep first and the high stone never floods.
//
// A map may hand in a layout (nine strings of terrain ids, front row first) or a style the
// generator builds from its seed; the same seed always gives the same valley.

import { BOARD } from '../config.js';
import { terrain } from '../data/terrains.js';
import { createRandom, pick } from './rand.js';

/** The terrain a generated tile takes at a height, before the flood decides its water. */
const BY_HEIGHT = {
  0: ['channel', 'channel', 'shallows', 'silt', 'deepwater'],
  1: ['terrace', 'terrace', 'paddy', 'fallow', 'reedbed', 'mudflat'],
  2: ['stone', 'stairs', 'watchpost', 'scaffold', 'sandbag'],
  3: ['shrine', 'floodgate', 'watchpost'],
};

/** Heights of a style at (col,row): the shape of the valley each map family draws. */
const STYLES = {
  valley: (c, r) => Math.max(0, 3 - Math.floor((c + r) / 5)),
  stair: (c, r) => Math.max(0, 3 - Math.floor((c + 2 * r) / 6)),
  basin: (c, r) => Math.max(0, 3 - Math.floor(Math.hypot(c - 4, r - 4) / 2.2)),
  delta: (c, r) => (Math.abs(c - r) <= 1 ? 0 : Math.max(0, 2 - Math.floor(Math.abs(c - r) / 3))),
  gorge: (c, r) => (c >= 3 && c <= 5 ? 0 : c < 3 ? 2 : 1),
  weir: (c, r) => (r === 4 ? 0 : r < 4 ? 2 : 1),
  bowl: (c, r) => Math.max(0, 2 - Math.floor(Math.hypot(c - 3, r - 5) / 2)),
  shelf: (c, r) => Math.max(0, 3 - Math.floor(r / 3)),
};

export const BOARD_STYLES = Object.keys(STYLES);

/**
 * Build a board. `layout` (optional) is nine strings of terrain ids; otherwise `style` and
 * `seed` generate one. The floodgate stands on the highest corner tile of the back row.
 */
export function createBoard({ layout = null, style = 'valley', seed = 1 } = {}) {
  const random = createRandom(seed);
  const tiles = [];
  const index = new Map();
  for (let row = 0; row < BOARD.rows; row += 1) {
    const cells = layout ? layout[row].trim().split(/\s+/) : null;
    for (let col = 0; col < BOARD.cols; col += 1) {
      let id;
      if (cells) id = cells[col] ?? 'terrace';
      else {
        const height = STYLES[style] ? STYLES[style](col, row) : 1;
        const options = BY_HEIGHT[Math.min(3, height)] ?? BY_HEIGHT[1];
        id = pick(random, options);
        if (random() < 0.18) id = height === 0 ? 'shallows' : height === 1 ? 'terrace' : 'stone';
      }
      const face = terrain(id);
      const tile = {
        col,
        row,
        terrainId: id,
        terrain: face,
        elev: face.height,
        water: 0,
        depth: 'none',
        unit: null,
      };
      tiles.push(tile);
      index.set(`${col},${row}`, tile);
    }
  }
  // The gate: the highest tile of the back row, and stone round it, so the gate always stands.
  let gate = null;
  for (const tile of tiles) {
    if (tile.row !== 0) continue;
    if (gate === null || tile.elev > gate.elev) gate = tile;
  }
  if (gate !== null) {
    gate.terrainId = 'floodgate';
    gate.terrain = terrain('floodgate');
    gate.elev = 3;
    if (gate.row + 1 < BOARD.rows) {
      const below = index.get(`${gate.col},${gate.row + 1}`);
      if (below) {
        below.terrainId = 'stone';
        below.terrain = terrain('stone');
        below.elev = 1;
      }
    }
  }
  return createBoardState(tiles, index, gate);
}

function createBoardState(tiles, index, gate) {
  const state = {
    tiles,
    index,
    gate,
    floodLevel: 0,
    heldRounds: 0,
    /** The terrace the next flood will reach, or null when the gate is at its top. */
    nextTerrace() {
      if (state.floodLevel >= 6) return null;
      return tiles.filter((tile) => tile.elev === state.floodLevel + 1 && tile.terrain.flood !== 'none').length;
    },
    at(col, row) {
      return index.get(`${col},${row}`) ?? null;
    },
  };
  updateWater(state);
  return state;
}

/** How deep a tile stands at a flood level: none, shallow or deep. */
function depthAt(tile, floodLevel) {
  if (tile.terrain.flood === 'none') return 'none';
  const over = floodLevel - tile.elev;
  if (over <= 0) return 'none';
  // The channel bed is deep as soon as the water reaches it; terraces take two levels to go under.
  if (tile.terrain.depth === 'deep') return 'deep';
  if (tile.terrain.flood === 'shallow') return 'shallow';
  return over >= 2 ? 'deep' : 'shallow';
}

/** Recompute every tile's water after the gate moves. Units caught in new water get wet. */
export function updateWater(board) {
  for (const tile of board.tiles) {
    const depth = depthAt(tile, board.floodLevel);
    tile.depth = depth;
    tile.water = depth === 'deep' ? 2 : depth === 'shallow' ? 1 : 0;
    if (tile.unit && depth === 'deep') {
      tile.unit.statuses.soggy = Math.max(tile.unit.statuses.soggy ?? 0, 2);
    } else if (tile.unit && depth === 'shallow') {
      tile.unit.statuses.wet = Math.max(tile.unit.statuses.wet ?? 0, 2);
    }
  }
}

/** Open the gate one terrace: the round's end. A held gate spends its hold instead. */
export function advanceFlood(board) {
  if (board.heldRounds > 0) {
    board.heldRounds -= 1;
    return { opened: false, held: true, level: board.floodLevel };
  }
  if (board.floodLevel < 6) board.floodLevel += 1;
  updateWater(board);
  return { opened: true, held: false, level: board.floodLevel };
}

/** A boss slam: the gate jumps two terraces at once. */
export function slamFlood(board, lift = 2) {
  board.floodLevel = Math.min(6, board.floodLevel + lift);
  updateWater(board);
  return board.floodLevel;
}

/** The cheapest open path from a tile, as a list of steps, for the shove preview. */
export function walkable(board, tile) {
  return tile !== null && tile.terrain.cost < 90;
}

/** The neighbour one step from a tile, or null at the edge. */
export function neighbour(board, tile, dc, dr) {
  if (dc === 0 && dr === 0) return null;
  return board.at(tile.col + dc, tile.row + dr);
}

/** The four diagonal and four straight neighbours, in a fixed order. */
export const STEPS = [
  { dc: 1, dr: 0 },
  { dc: -1, dr: 0 },
  { dc: 0, dr: 1 },
  { dc: 0, dr: -1 },
  { dc: 1, dr: 1 },
  { dc: -1, dr: -1 },
  { dc: 1, dr: -1 },
  { dc: -1, dr: 1 },
];

// The 18 terrains of the valley. Each one is a terrace face: a colour, a rule, and what the
// rules read from it (cover, footing, passability, the flood's reach). `depth` is what a unit
// standing there stands in: none, shallow (half sunk) or deep (fully in the water).
// `flood` is the depth the terrain takes when the floodgate reaches its level.

export const TERRAINS = {
  terrace: { name: 'Terrace', fill: '#e9dcae', edge: '#c9b57e', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'shallow', note: 'Dry rice terrace. Open ground.' },
  fallow: { name: 'Fallow', fill: '#d9c79a', edge: '#b6a271', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'shallow', note: 'Ploughed and bare. Open ground.' },
  paddy: { name: 'Paddy', fill: '#a7d47a', edge: '#7fae55', height: 1, cost: 2, cover: 0, depth: 'shallow', flood: 'shallow', note: 'Knee-deep rice. Costs 2 to enter; -10 HIT to strike from it.' },
  reedbed: { name: 'Reedbed', fill: '#8fbf7a', edge: '#658f56', height: 1, cost: 2, cover: 1, depth: 'shallow', flood: 'shallow', note: 'Tall reeds: +1 cover against blows from range 3 or more; -10 HIT.' },
  mudflat: { name: 'Mudflat', fill: '#c2a273', edge: '#9a7c50', height: 1, cost: 2, cover: 0, depth: 'shallow', flood: 'shallow', note: 'Slick mud. Costs 2 to enter; a shove into it goes 2 tiles further.' },
  stone: { name: 'Stone Walk', fill: '#cfcabc', edge: '#a9a294', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'none', note: 'Paved walk. Never floods: the floodgate cannot reach it.' },
  stairs: { name: 'Stairs', fill: '#ded2b0', edge: '#baa97f', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'none', note: 'Between terraces: a move up or down one level costs 1.' },
  bridge: { name: 'Bridge', fill: '#c9a06f', edge: '#a0784a', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'none', note: 'Over the channel: the tile below can be deep water and the bridge stays dry.' },
  shallows: { name: 'Shallows', fill: '#9fe0e6', edge: '#6cbfc9', height: 0, cost: 2, cover: 0, depth: 'shallow', flood: 'deep', note: 'Water to the ankle: -10 HIT, and a shove into it takes +2 damage.' },
  channel: { name: 'Channel', fill: '#6fc3dc', edge: '#4a9bb4', height: 0, cost: 2, cover: 0, depth: 'shallow', flood: 'deep', note: 'The open channel. -10 HIT; a shove into it takes +2 damage.' },
  deepwater: { name: 'Deep Water', fill: '#3f93cd', edge: '#2b6d9e', height: 0, cost: 99, cover: 0, depth: 'deep', flood: 'deep', note: 'Nothing walks here. A shove into it takes +4 damage and the unit is swept to the nearest bank.' },
  silt: { name: 'Silt', fill: '#b9a77e', edge: '#958259', height: 0, cost: 2, cover: 0, depth: 'shallow', flood: 'deep', note: 'The channel floor: costs 2; -10 HIT.' },
  sandbag: { name: 'Sandbag Wall', fill: '#d8c08a', edge: '#ae9663', height: 2, cost: 2, cover: 2, depth: 'none', flood: 'none', note: 'A rampart: +2 cover, and a blow from below it loses 10 more HIT.' },
  floodgate: { name: 'Floodgate', fill: '#b7b3c9', edge: '#8b87a3', height: 3, cost: 2, cover: 0, depth: 'none', flood: 'none', note: 'The gate itself: impassable; hold the Gate order beside it.' },
  watchpost: { name: 'Watchpost', fill: '#e3c98f', edge: '#b89a5e', height: 2, cost: 1, cover: 0, depth: 'none', flood: 'none', note: 'High ground: +10 HIT from here, and range is counted from its top.' },
  shrine: { name: 'Shrine', fill: '#e7d3e8', edge: '#b79cba', height: 1, cost: 1, cover: 0, depth: 'none', flood: 'none', note: 'A quiet stone: a unit that ends its turn here regains 2 morale.' },
  scaffold: { name: 'Scaffold', fill: '#cfa87c', edge: '#9d764e', height: 1, cost: 1, cover: 1, depth: 'none', flood: 'none', note: 'Planks and posts: +1 cover, and it never floods.' },
  spillway: { name: 'Spillway', fill: '#a8d8d4', edge: '#7cb0ac', height: 0, cost: 3, cover: 0, depth: 'shallow', flood: 'deep', note: 'Rushing overflow: costs 3 to enter; -10 HIT.' },
};

export const TERRAIN_IDS = Object.keys(TERRAINS);

/** A terrain record by id, with its id kept for the board. */
export function terrain(id) {
  const entry = TERRAINS[id] ?? TERRAINS.terrace;
  return { id, ...entry };
}

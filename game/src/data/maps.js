// The 24 maps: eight per act, each a terraced valley with its own shape, foes and purse.
// `kind` is 'normal', 'elite' or 'boss'; a boss map names its boss and the boss is added to
// the deploy. `par` is the round count the ledger expects; `reward` is the base purse before
// the difficulty and the run's reward modifiers.

export const MAPS_RAW = {
  // ── Act I: the lower terraces ───────────────────────────────────────
  a1_1: { name: 'First Terrace', act: 1, index: 1, kind: 'normal', style: 'valley', seed: 101, par: 6, reward: 80, deploy: ['silt_fish', 'silt_fish'], twist: 'none', note: 'Two fish and a gate that has not opened yet.' },
  a1_2: { name: 'Reed Margin', act: 1, index: 2, kind: 'normal', style: 'shelf', seed: 102, par: 6, reward: 85, deploy: ['marsh_crab', 'otter'], twist: 'none', note: 'The reeds hide a crab and an otter.' },
  a1_3: { name: 'Gatehouse Steps', act: 1, index: 3, kind: 'boss', style: 'stair', seed: 103, par: 10, reward: 140, deploy: ['gate_crab', 'silt_fish'], boss: 'gatekeeper', twist: 'firstBoss', note: 'The Gatekeeper holds the wheel.' },
  a1_4: { name: 'Paddy Run', act: 1, index: 4, kind: 'normal', style: 'valley', seed: 104, par: 7, reward: 90, deploy: ['leech', 'frog_knight', 'silt_fish'], twist: 'none', note: 'Knee-deep water the whole way.' },
  a1_5: { name: 'Crab Flats', act: 1, index: 5, kind: 'elite', style: 'basin', seed: 105, par: 8, reward: 110, deploy: ['marsh_crab', 'marsh_crab', 'otter_raider'], twist: 'elite', note: 'Shells all the way down.' },
  a1_6: { name: 'Spawning Weir', act: 1, index: 6, kind: 'boss', style: 'weir', seed: 106, par: 10, reward: 150, deploy: ['silt_mother_spawn', 'silt_mother_spawn'], boss: 'silt_mother', twist: 'firstBoss', note: 'The Silt Mother is dropping spawn as she walks.' },
  a1_7: { name: 'Heron Shallows', act: 1, index: 7, kind: 'normal', style: 'delta', seed: 107, par: 7, reward: 95, deploy: ['heron', 'eel', 'otter'], twist: 'none', note: 'Something tall in the shallows.' },
  a1_8: { name: 'The Weir Gate', act: 1, index: 8, kind: 'boss', style: 'gorge', seed: 108, par: 11, reward: 160, deploy: ['mire_warden', 'silt_fish'], boss: 'weir_warden', twist: 'actEnd', note: 'Act I ends at the weir.' },

  // ── Act II: the drowned middle ──────────────────────────────────────
  a2_1: { name: 'Drowned Orchard', act: 2, index: 1, kind: 'normal', style: 'valley', seed: 201, par: 7, reward: 110, deploy: ['bog_hound', 'reed_weaver', 'frog_lancer'], twist: 'none', note: 'The trees are still standing. Mostly.' },
  a2_2: { name: 'Witch Hollow', act: 2, index: 2, kind: 'boss', style: 'bowl', seed: 202, par: 11, reward: 180, deploy: ['bog_witch'], boss: 'bog_witch_queen', twist: 'floodFast', note: 'The Bog Witch Queen sours the water.' },
  a2_3: { name: 'Otter Reach', act: 2, index: 3, kind: 'normal', style: 'delta', seed: 203, par: 8, reward: 115, deploy: ['otter_raider', 'eel', 'storm_eel'], twist: 'none', note: 'Everything here can swim but you.' },
  a2_4: { name: 'Mud Terraces', act: 2, index: 4, kind: 'elite', style: 'shelf', seed: 204, par: 9, reward: 140, deploy: ['mud_golem', 'boar', 'mire_herald'], twist: 'elite', note: 'Heavy things on soft ground.' },
  a2_5: { name: 'Herald\'s Deep', act: 2, index: 5, kind: 'boss', style: 'basin', seed: 205, par: 12, reward: 190, deploy: ['drowned_soldier', 'mire_herald'], boss: 'drowned_herald', twist: 'floodFast', note: 'The Drowned Herald calls the tide.' },
  a2_6: { name: 'Bog Causeway', act: 2, index: 6, kind: 'normal', style: 'weir', seed: 206, par: 8, reward: 120, deploy: ['tusked_boar', 'bog_witch', 'silt_fish'], twist: 'none', note: 'A narrow road over nothing.' },
  a2_7: { name: 'Flooded Fields', act: 2, index: 7, kind: 'normal', style: 'valley', seed: 207, par: 8, reward: 125, deploy: ['drowned_drifter', 'mire_warden', 'flood_hound'], twist: 'none', note: 'The whole field is one shade of blue.' },
  a2_8: { name: 'The Mud Colossus', act: 2, index: 8, kind: 'boss', style: 'gorge', seed: 208, par: 12, reward: 200, deploy: ['mud_golem', 'boar'], boss: 'mud_colossus', twist: 'actEnd', note: 'Act II ends in the slide.' },

  // ── Act III: the deep gate ──────────────────────────────────────────
  a3_1: { name: 'Wing Over Water', act: 3, index: 1, kind: 'boss', style: 'delta', seed: 301, par: 12, reward: 210, deploy: ['heron_scout', 'heron'], boss: 'heron_prince', twist: 'floodFast', note: 'The Heron Prince strikes from the reeds.' },
  a3_2: { name: 'Black Sluice', act: 3, index: 2, kind: 'normal', style: 'gorge', seed: 302, par: 9, reward: 140, deploy: ['deep_hound', 'bog_witch', 'drowned_soldier'], twist: 'none', note: 'The water is darker than the channel.' },
  a3_3: { name: 'Crab Gate', act: 3, index: 3, kind: 'elite', style: 'stair', seed: 303, par: 10, reward: 170, deploy: ['gate_crab', 'gate_crab', 'mire_captain'], twist: 'elite', note: 'The hinges are alive.' },
  a3_4: { name: 'Spring Tide', act: 3, index: 4, kind: 'boss', style: 'bowl', seed: 304, par: 13, reward: 220, deploy: ['flood_hound', 'storm_eel'], boss: 'flood_spirit', twist: 'floodFast', note: 'The Flood Spirit is the tide.' },
  a3_5: { name: 'The Long Stair', act: 3, index: 5, kind: 'normal', style: 'stair', seed: 305, par: 9, reward: 145, deploy: ['mud_golem', 'blood_leech', 'reed_weaver'], twist: 'none', note: 'Climb into the flood instead of out of it.' },
  a3_6: { name: 'Marshal\'s Ground', act: 3, index: 6, kind: 'boss', style: 'weir', seed: 306, par: 13, reward: 230, deploy: ['drowned_soldier', 'mire_captain'], boss: 'mire_marshal', twist: 'floodFast', note: 'The Mire Marshal has an army of the wet.' },
  a3_7: { name: 'Last Dry Terrace', act: 3, index: 7, kind: 'normal', style: 'shelf', seed: 307, par: 10, reward: 150, deploy: ['tusked_boar', 'deep_hound', 'mire_herald'], twist: 'none', note: 'The last ground above the water.' },
  a3_8: { name: 'The Deep Gate', act: 3, index: 8, kind: 'boss', style: 'basin', seed: 308, par: 14, reward: 260, deploy: ['drowned_soldier', 'flood_hound', 'deep_hound'], boss: 'deep_gate', twist: 'finalBoss', note: 'The gate under the gate. End the ledger here.' },
};

/** Every map by id, each record carrying its own id. */
export const MAPS = Object.fromEntries(Object.entries(MAPS_RAW).map(([id, entry]) => [id, { id, ...entry }]));

export const MAP_IDS = Object.keys(MAPS);

/** The maps of one act, in order. */
export function mapsOfAct(act) {
  return MAP_IDS.filter((id) => MAPS[id].act === act);
}

/** A map record by id, with the id kept. */
export function mapRecord(id) {
  const entry = MAPS[id];
  if (!entry) throw new Error(`unknown map: ${id}`);
  return { id, ...entry };
}

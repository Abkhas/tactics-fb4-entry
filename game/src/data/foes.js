// The 28 foes of the mire. A foe sheet is the same shape as a class sheet, plus `range` (how
// far its plain strike reaches) and `push` (tiles its strike shoves). Foe skills reuse the
// shared skill list, so a bog witch's soak is the same mechanic as a sluicer's.

export const FOES = {
  silt_fish: { name: 'Silt Fish', role: 'Swarm', hp: 10, atk: 6, armour: 0, move: 4, ap: 2, guard: 0, initiative: 8, range: 1, push: 0, color: '#9fe0e6', silhouette: 'fish', skills: [], note: 'Small, quick, always in twos.' },
  gutter_fish: { name: 'Gutter Fish', role: 'Swarm', hp: 12, atk: 7, armour: 1, move: 4, ap: 2, guard: 0, initiative: 9, range: 1, push: 0, color: '#6fc3dc', silhouette: 'fish', skills: ['sluice_mark'], note: 'Carries the channel on its back.' },
  marsh_crab: { name: 'Marsh Crab', role: 'Bulwark', hp: 20, atk: 7, armour: 3, move: 2, ap: 2, guard: 1, initiative: 4, range: 1, push: 0, color: '#df5a44', silhouette: 'crab', skills: [], note: 'A shell that pinches.' },
  gate_crab: { name: 'Gate Crab', role: 'Bulwark', hp: 24, atk: 8, armour: 4, move: 2, ap: 2, guard: 1, initiative: 3, range: 1, push: 0, color: '#c98a1f', silhouette: 'crab', skills: ['warden_hold'], note: 'Nests in the hinges of the gate.' },
  leech: { name: 'Leech', role: 'Drainer', hp: 14, atk: 6, armour: 0, move: 3, ap: 2, guard: 0, initiative: 6, range: 1, push: 0, color: '#8d5bd6', silhouette: 'leech', skills: ['mend_poultice'], note: 'Heals itself with what it takes.' },
  blood_leech: { name: 'Blood Leech', role: 'Drainer', hp: 18, atk: 8, armour: 1, move: 3, ap: 2, guard: 0, initiative: 6, range: 1, push: 0, color: '#a83a2b', silhouette: 'leech', skills: ['mend_kit'], note: 'Bigger, and it remembers being hurt.' },
  frog_knight: { name: 'Frog Knight', role: 'Jumper', hp: 18, atk: 8, armour: 1, move: 3, ap: 3, guard: 0, initiative: 7, range: 1, push: 0, color: '#7fd0a0', silhouette: 'frog', skills: ['reed_step'], note: 'Crosses water like stone.' },
  frog_lancer: { name: 'Frog Lancer', role: 'Jumper', hp: 22, atk: 9, armour: 2, move: 3, ap: 3, guard: 0, initiative: 7, range: 2, push: 1, color: '#4fa97c', silhouette: 'frog', skills: ['drifter_reach'], note: 'Lands, then reaches.' },
  eel: { name: 'Eel', role: 'Slipper', hp: 12, atk: 7, armour: 0, move: 5, ap: 2, guard: 0, initiative: 11, range: 2, push: 0, color: '#4d7fd6', silhouette: 'eel', skills: [], note: 'Wriggles out of every hold.' },
  storm_eel: { name: 'Storm Eel', role: 'Slipper', hp: 16, atk: 9, armour: 0, move: 5, ap: 2, guard: 0, initiative: 12, range: 2, push: 0, color: '#2b6d9e', silhouette: 'eel', skills: ['lamp_dazzle'], note: 'Crackles before the flood.' },
  heron: { name: 'Heron', role: 'Stalker', hp: 14, atk: 8, armour: 0, move: 3, ap: 2, guard: 0, initiative: 9, range: 3, push: 0, color: '#f6efe0', silhouette: 'heron', skills: [], note: 'Stabs from the shallows.' },
  heron_scout: { name: 'Heron Scout', role: 'Stalker', hp: 16, atk: 9, armour: 1, move: 4, ap: 2, guard: 0, initiative: 10, range: 3, push: 0, color: '#e6d9c1', silhouette: 'heron', skills: ['look_far'], note: 'Sees you first.' },
  otter: { name: 'Otter', role: 'Raider', hp: 18, atk: 8, armour: 1, move: 4, ap: 2, guard: 0, initiative: 8, range: 1, push: 1, color: '#c98a1f', silhouette: 'otter', skills: [], note: 'Grabs and drags.' },
  otter_raider: { name: 'Otter Raider', role: 'Raider', hp: 22, atk: 9, armour: 2, move: 4, ap: 3, guard: 0, initiative: 8, range: 1, push: 1, color: '#8a6a2f', silhouette: 'otter', skills: ['chain_hook'], note: 'Hooks what it cannot reach.' },
  boar: { name: 'Mire Boar', role: 'Charger', hp: 24, atk: 9, armour: 2, move: 4, ap: 2, guard: 0, initiative: 5, range: 1, push: 2, color: '#a83a2b', silhouette: 'boar', skills: [], note: 'Charges in a straight line.' },
  tusked_boar: { name: 'Tusked Boar', role: 'Charger', hp: 28, atk: 10, armour: 3, move: 4, ap: 2, guard: 0, initiative: 5, range: 1, push: 2, color: '#7a2a1f', silhouette: 'boar', skills: ['chain_shove'], note: 'Shoves what the charge misses.' },
  mire_warden: { name: 'Mire Warden', role: 'Shield', hp: 26, atk: 8, armour: 3, move: 3, ap: 3, guard: 1, initiative: 5, range: 1, push: 0, color: '#4fa97c', silhouette: 'shield', skills: ['warden_hold'], note: 'Holds the causeway.' },
  drowned_drifter: { name: 'Drowned Drifter', role: 'Reach', hp: 20, atk: 9, armour: 1, move: 3, ap: 3, guard: 0, initiative: 7, range: 3, push: 0, color: '#5a6b74', silhouette: 'spear', skills: ['drifter_reach'], note: 'Spear still in hand.' },
  mud_golem: { name: 'Mud Golem', role: 'Heavy', hp: 34, atk: 10, armour: 4, move: 2, ap: 2, guard: 1, initiative: 3, range: 1, push: 1, color: '#95825a', silhouette: 'golem', skills: [], note: 'Slow, and impossible to push.' },
  bog_witch: { name: 'Bog Witch', role: 'Hexer', hp: 18, atk: 7, armour: 1, move: 3, ap: 3, guard: 0, initiative: 8, range: 2, push: 0, color: '#8d5bd6', silhouette: 'witch', skills: ['sluice_mark', 'lamp_dazzle'], note: 'Sours the water before you drink.' },
  mire_herald: { name: 'Mire Herald', role: 'Morale', hp: 20, atk: 7, armour: 1, move: 3, ap: 3, guard: 0, initiative: 8, range: 2, push: 0, color: '#df5a44', silhouette: 'banner', skills: ['her_fanfare'], note: 'Lifts the mire with a sour cry.' },
  flood_hound: { name: 'Flood Hound', role: 'Hunter', hp: 16, atk: 8, armour: 1, move: 5, ap: 2, guard: 0, initiative: 10, range: 1, push: 0, color: '#3f93cd', silhouette: 'hound', skills: [], note: 'Runs the waterline.' },
  deep_hound: { name: 'Deep Hound', role: 'Hunter', hp: 20, atk: 10, armour: 2, move: 5, ap: 2, guard: 0, initiative: 10, range: 1, push: 1, color: '#2b6d9e', silhouette: 'hound', skills: ['chain_lash'], note: 'Deeper water, longer teeth.' },
  silt_mother_spawn: { name: 'Spawn', role: 'Swarm', hp: 8, atk: 5, armour: 0, move: 4, ap: 2, guard: 0, initiative: 9, range: 1, push: 0, color: '#7fd9ea', silhouette: 'fish', skills: [], note: 'Hatched in the same breath.' },
  drowned_soldier: { name: 'Drowned Soldier', role: 'Line', hp: 24, atk: 9, armour: 3, move: 3, ap: 3, guard: 1, initiative: 6, range: 1, push: 0, color: '#4d7fd6', silhouette: 'shield', skills: ['warden_jab'], note: 'Still in formation, still wet.' },
  mire_captain: { name: 'Mire Captain', role: 'Officer', hp: 28, atk: 10, armour: 3, move: 3, ap: 3, guard: 0, initiative: 7, range: 2, push: 1, color: '#c98a1f', silhouette: 'banner', skills: ['bail_rally', 'chain_shove'], note: 'The mire moves when it shouts.' },
  reed_weaver: { name: 'Reed Weaver', role: 'Binder', hp: 18, atk: 8, armour: 1, move: 3, ap: 3, guard: 0, initiative: 7, range: 2, push: 0, color: '#a7d47a', silhouette: 'reed', skills: ['drifter_pin'], note: 'Weaves a hold out of reeds.' },
  bog_hound: { name: 'Bog Hound', role: 'Hunter', hp: 18, atk: 9, armour: 1, move: 5, ap: 2, guard: 0, initiative: 10, range: 1, push: 0, color: '#8a6a2f', silhouette: 'hound', skills: [], note: 'Smells the dry terrace.' },
};

export const FOE_IDS = Object.keys(FOES);

/** The 10 bosses, one per act in the ratio 3, 3, 4. Each telegraphs its flood slam. */
export const BOSSES = {
  gatekeeper: { name: 'The Gatekeeper', act: 1, hp: 60, atk: 11, armour: 4, move: 3, ap: 3, guard: 1, initiative: 6, range: 2, push: 1, color: '#b7b3c9', silhouette: 'gate', skills: ['warden_counter'], slam: 'Flood Slam', slamDamage: 8, slamRadius: 4, telegraph: 2, note: 'The hand on the wheel. It opens the gate when it likes.' },
  silt_mother: { name: 'Silt Mother', act: 1, hp: 55, atk: 10, armour: 2, move: 3, ap: 3, guard: 0, initiative: 5, range: 1, push: 0, color: '#7fd9ea', silhouette: 'fish', skills: ['mend_tonics'], slam: 'Spawning Tide', slamDamage: 6, slamRadius: 5, telegraph: 2, note: 'Every spawn is a drop of her.' },
  weir_warden: { name: 'The Weir Warden', act: 1, hp: 65, atk: 11, armour: 4, move: 3, ap: 3, guard: 1, initiative: 5, range: 1, push: 1, color: '#4fa97c', silhouette: 'shield', skills: ['warden_brace'], slam: 'Weir Break', slamDamage: 8, slamRadius: 4, telegraph: 2, note: 'Keeps the weir with its body.' },
  bog_witch_queen: { name: 'Bog Witch Queen', act: 2, hp: 70, atk: 11, armour: 2, move: 3, ap: 4, guard: 0, initiative: 8, range: 3, push: 0, color: '#8d5bd6', silhouette: 'witch', skills: ['sluice_mark', 'lamp_smoke'], slam: 'Sour Flood', slamDamage: 7, slamRadius: 5, telegraph: 2, note: 'Speaks to the water and it listens.' },
  drowned_herald: { name: 'The Drowned Herald', act: 2, hp: 72, atk: 12, armour: 3, move: 3, ap: 3, guard: 0, initiative: 9, range: 2, push: 1, color: '#4d7fd6', silhouette: 'banner', skills: ['her_fanfare', 'her_dirge'], slam: 'Dirge of the Deep', slamDamage: 8, slamRadius: 5, telegraph: 2, note: 'Announces the flood before it comes.' },
  mud_colossus: { name: 'Mud Colossus', act: 2, hp: 85, atk: 12, armour: 5, move: 2, ap: 3, guard: 1, initiative: 3, range: 1, push: 2, color: '#95825a', silhouette: 'golem', skills: ['stone_raise'], slam: 'Mud Slide', slamDamage: 10, slamRadius: 4, telegraph: 2, note: 'The bank itself, walking.' },
  heron_prince: { name: 'The Heron Prince', act: 2, hp: 68, atk: 12, armour: 2, move: 4, ap: 4, guard: 0, initiative: 11, range: 3, push: 0, color: '#f6efe0', silhouette: 'heron', skills: ['drifter_reach', 'look_far'], slam: 'Wing Storm', slamDamage: 7, slamRadius: 6, telegraph: 2, note: 'Strikes from above the reeds.' },
  flood_spirit: { name: 'The Flood Spirit', act: 3, hp: 80, atk: 12, armour: 3, move: 4, ap: 4, guard: 0, initiative: 10, range: 2, push: 1, color: '#7fd9ea', silhouette: 'wave', skills: ['sluice_open', 'chain_lash'], slam: 'Spring Tide', slamDamage: 9, slamRadius: 6, telegraph: 2, note: 'It is the flood, wearing a shape.' },
  mire_marshal: { name: 'The Mire Marshal', act: 3, hp: 90, atk: 13, armour: 4, move: 3, ap: 4, guard: 1, initiative: 7, range: 2, push: 1, color: '#c98a1f', silhouette: 'banner', skills: ['bail_oversee', 'chain_shove'], slam: 'Marshal\'s Order', slamDamage: 9, slamRadius: 5, telegraph: 2, note: 'Commands the drowned like a line.' },
  deep_gate: { name: 'The Deep Gate', act: 3, hp: 110, atk: 14, armour: 5, move: 3, ap: 4, guard: 1, initiative: 6, range: 2, push: 1, color: '#2b6d9e', silhouette: 'gate', skills: ['warden_counter', 'sluice_open'], slam: 'The Last Sluice', slamDamage: 12, slamRadius: 7, telegraph: 2, note: 'The gate under the gate. It has been open a long time.' },
};

export const BOSS_IDS = Object.keys(BOSSES);

/** A foe sheet by id, with the id kept. */
export function foeSheet(id) {
  const entry = FOES[id];
  if (!entry) throw new Error(`unknown foe: ${id}`);
  return { id, ...entry };
}

/** A boss sheet by id, with the id kept and boss fields kept apart from the foe shape. */
export function bossSheet(id) {
  const entry = BOSSES[id];
  if (!entry) throw new Error(`unknown boss: ${id}`);
  return { id, ...entry, kind: 'boss' };
}

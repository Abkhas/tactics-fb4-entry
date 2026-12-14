// The 36 relics: permanent finds that modify the whole party for the rest of the run.
// `effect` keys are summed by core/units.js (hp, atk, armour, move, ap, hit, push, morale,
// heal, floodDelay, reward, guard); `rarity` sets how often the camp offers one.

export const RELICS = {
  brass_wheel: { name: 'Brass Wheel', rarity: 'common', effect: { floodDelay: 1 }, note: 'A sluice wheel, worn smooth: the flood waits one more round each battle.' },
  ledger_pin: { name: 'Ledger Pin', rarity: 'common', effect: { atk: 1 }, note: 'A pin from the old ledger: every strike +1 damage.' },
  reed_hat: { name: 'Reed Hat', rarity: 'common', effect: { hp: 2 }, note: 'Woven wide: every party member +2 HP.' },
  stone_weight: { name: 'Stone Weight', rarity: 'common', effect: { push: 1 }, note: 'A weight cut by a mason: every push goes one tile further.' },
  canal_map: { name: 'Canal Map', rarity: 'common', effect: { move: 1 }, note: 'The old channels, drawn: +1 move for everyone.' },
  ferry_ticket: { name: 'Ferry Ticket', rarity: 'common', effect: { morale: 2 }, note: 'Unused, still good: +2 starting morale.' },
  lamp_oil: { name: 'Lamp Oil', rarity: 'common', effect: { hit: 3 }, note: 'Clear light: +3 HIT.' },
  menders_satchel: { name: 'Satchel of the Mender', rarity: 'common', effect: { heal: 2 }, note: 'Bandages and salve: every heal restores 2 more.' },
  paddy_sickle: { name: 'Paddy Sickle', rarity: 'common', effect: { atk: 1, armour: -1 }, note: 'Sharp, and it leaves you open: +1 damage, -1 armour.' },
  gate_key: { name: 'Gate Key', rarity: 'common', effect: { guard: 1 }, note: 'A key for a lock nobody found: +1 brace.' },
  boat_pole: { name: 'Boat Pole', rarity: 'common', effect: { move: 1, ap: -1 }, note: 'Long reach, slow hands: +1 move, -1 AP.' },
  tide_bell: { name: 'Tide Bell', rarity: 'uncommon', effect: { hit: 4, morale: 3 }, note: 'Rings before the water: +4 HIT, +3 morale.' },
  heron_feather: { name: 'Heron Feather', rarity: 'uncommon', effect: { hit: 5 }, note: 'A steady eye: +5 HIT.' },
  otter_gloves: { name: 'Otter Gloves', rarity: 'uncommon', effect: { push: 1, move: 1 }, note: 'Grip and go: +1 push, +1 move.' },
  frog_charm: { name: 'Frog Charm', rarity: 'uncommon', effect: { hp: 4, move: 1 }, note: 'The luck of a frog: +4 HP, +1 move.' },
  eel_oil: { name: 'Eel Oil', rarity: 'uncommon', effect: { armour: 2 }, note: 'Slick, not soft: +2 armour.' },
  boar_tusk: { name: 'Boar Tusk', rarity: 'uncommon', effect: { atk: 2, armour: -1 }, note: 'Heavy and honest: +2 damage, -1 armour.' },
  silt_jar: { name: 'Silt Jar', rarity: 'uncommon', effect: { ap: 1 }, note: 'A taste of the mire: +1 AP each turn.' },
  watch_post: { name: 'Watch Lens', rarity: 'uncommon', effect: { hit: 4, move: -1 }, note: 'Sees far, walks slow: +4 HIT, -1 move.' },
  drowned_coin: { name: 'Drowned Coin', rarity: 'uncommon', effect: { reward: 15 }, note: 'Still spends: +15% campaign reward.' },
  marsh_bell: { name: 'Marsh Bell', rarity: 'uncommon', effect: { morale: 4, heal: 1 }, note: 'A low note that steadies: +4 morale, +1 heal.' },
  water_combs: { name: 'Water Combs', rarity: 'uncommon', effect: { hp: 6 }, note: 'Keeps the wet out of your hair: +6 HP.' },
  heron_mask: { name: 'Heron Mask', rarity: 'rare', effect: { hit: 6, guard: 1 }, note: 'A long calm face: +6 HIT, +1 brace.' },
  flood_crown: { name: 'Flood Crown', rarity: 'rare', effect: { ap: 1, floodDelay: 1 }, note: 'Worn by the gate: +1 AP, the flood waits one round.' },
  deep_lantern: { name: 'Deep Lantern', rarity: 'rare', effect: { hit: 5, hp: 5 }, note: 'Burns under water: +5 HIT, +5 HP.' },
  gatekeeper_ring: { name: 'Gatekeeper\'s Ring', rarity: 'rare', effect: { guard: 1, armour: 1 }, note: 'The hand on the wheel, remembered: +1 brace, +1 armour.' },
  silt_pearl: { name: 'Silt Pearl', rarity: 'rare', effect: { atk: 2, push: 1 }, note: 'Ground from a shell: +2 damage, +1 push.' },
  herald_drum: { name: 'Herald Drum', rarity: 'rare', effect: { morale: 5, ap: 1 }, note: 'One beat, one more order: +5 morale, +1 AP.' },
  terraced_seal: { name: 'Terraced Seal', rarity: 'rare', effect: { hp: 8, guard: 1 }, note: 'The mark of the valley: +8 HP, +1 brace.' },
  sluice_key: { name: 'Sluice Key', rarity: 'rare', effect: { floodDelay: 2 }, note: 'Turns the gate against itself: the flood waits two more rounds.' },
  mireglass: { name: 'Mireglass', rarity: 'rare', effect: { hit: 8, hp: -4 }, note: 'Sees through bog and bone: +8 HIT, -4 HP.' },
  boatman_oath: { name: 'Boatman\'s Oath', rarity: 'rare', effect: { move: 2, armour: 1 }, note: 'Never leave a passenger: +2 move, +1 armour.' },
  warden_shield: { name: 'Warden Shield', rarity: 'epic', effect: { armour: 3, guard: 1 }, note: 'Notched and kept: +3 armour, +1 brace.' },
  floodgate_gear: { name: 'Floodgate Gear', rarity: 'epic', effect: { floodDelay: 1, atk: 2 }, note: 'A cog from the gate itself: +2 damage, the flood waits one round.' },
  drowned_ledger: { name: 'Drowned Ledger', rarity: 'epic', effect: { reward: 30, ap: 1 }, note: 'Every page still counts: +30% reward, +1 AP.' },
  mire_heart: { name: 'Mire Heart', rarity: 'epic', effect: { hp: 10, atk: 2, hit: 4 }, note: 'Still beating: +10 HP, +2 damage, +4 HIT.' },
};

export const RELIC_IDS = Object.keys(RELICS);

export const RARITIES = {
  common: { weight: 55, color: '#5a6b74' },
  uncommon: { weight: 28, color: '#4fa97c' },
  rare: { weight: 13, color: '#4d7fd6' },
  epic: { weight: 4, color: '#8d5bd6' },
};

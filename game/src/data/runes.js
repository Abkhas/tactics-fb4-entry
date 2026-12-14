// The 28 runes: carved marks a party member wears, one per slot. A rune's `slot` decides where
// it fits (weapon, guard, tide or word); its `effect` is summed the same way a relic's is.

export const RUNES = {
  rune_flint: { name: 'Rune of Flint', slot: 'weapon', effect: { atk: 1 }, note: '+1 damage.' },
  rune_iron: { name: 'Rune of Iron', slot: 'weapon', effect: { atk: 2, move: -1 }, note: '+2 damage, -1 move.' },
  rune_reed: { name: 'Rune of Reeds', slot: 'weapon', effect: { hit: 3 }, note: '+3 HIT.' },
  rune_boat: { name: 'Rune of Boats', slot: 'weapon', effect: { push: 1 }, note: '+1 push.' },
  rune_stone: { name: 'Rune of Stone', slot: 'guard', effect: { armour: 2 }, note: '+2 armour.' },
  rune_shell: { name: 'Rune of Shells', slot: 'guard', effect: { armour: 1, guard: 1 }, note: '+1 armour, +1 brace.' },
  rune_willow: { name: 'Rune of Willow', slot: 'guard', effect: { hp: 6 }, note: '+6 HP.' },
  rune_heron: { name: 'Rune of Herons', slot: 'guard', effect: { hp: 3, hit: 2 }, note: '+3 HP, +2 HIT.' },
  rune_tide: { name: 'Rune of Tides', slot: 'tide', effect: { floodDelay: 1 }, note: 'The flood waits one round.' },
  rune_sluice: { name: 'Rune of Sluices', slot: 'tide', effect: { ap: 1 }, note: '+1 AP.' },
  rune_lantern: { name: 'Rune of Lanterns', slot: 'tide', effect: { hit: 4, hp: -2 }, note: '+4 HIT, -2 HP.' },
  rune_mire: { name: 'Rune of Mire', slot: 'tide', effect: { morale: 3 }, note: '+3 morale.' },
  rune_word: { name: 'Rune of Words', slot: 'word', effect: { morale: 2, heal: 1 }, note: '+2 morale, +1 heal.' },
  rune_drum: { name: 'Rune of Drums', slot: 'word', effect: { ap: 1, move: -1 }, note: '+1 AP, -1 move.' },
  rune_ledger: { name: 'Rune of Ledgers', slot: 'word', effect: { reward: 10 }, note: '+10% campaign reward.' },
  rune_oath: { name: 'Rune of Oaths', slot: 'word', effect: { guard: 1 }, note: '+1 brace.' },
  rune_gate: { name: 'Rune of Gates', slot: 'tide', effect: { floodDelay: 2, ap: -1 }, note: 'The flood waits two rounds, -1 AP.' },
  rune_silt: { name: 'Rune of Silt', slot: 'guard', effect: { hp: 4, move: 1 }, note: '+4 HP, +1 move.' },
  rune_frog: { name: 'Rune of Frogs', slot: 'weapon', effect: { move: 1, atk: -1 }, note: '+1 move, -1 damage.' },
  rune_egret: { name: 'Rune of Egrets', slot: 'weapon', effect: { hit: 2, push: 1 }, note: '+2 HIT, +1 push.' },
  rune_drumhead: { name: 'Rune of Drumheads', slot: 'word', effect: { morale: 4 }, note: '+4 morale.' },
  rune_quarry: { name: 'Rune of Quarries', slot: 'guard', effect: { armour: 1, hp: 2 }, note: '+1 armour, +2 HP.' },
  rune_wheel: { name: 'Rune of Wheels', slot: 'tide', effect: { floodDelay: 1, hit: 2 }, note: 'The flood waits one round, +2 HIT.' },
  rune_ebb: { name: 'Rune of Ebb', slot: 'tide', effect: { move: 1, hp: 2 }, note: '+1 move, +2 HP.' },
  rune_herald: { name: 'Rune of Heralds', slot: 'word', effect: { morale: 2, ap: 1 }, note: '+2 morale, +1 AP.' },
  rune_mason: { name: 'Rune of Masons', slot: 'guard', effect: { armour: 1, guard: 1, move: -1 }, note: '+1 armour, +1 brace, -1 move.' },
  rune_deep: { name: 'Rune of the Deep', slot: 'weapon', effect: { atk: 3, hp: -3 }, note: '+3 damage, -3 HP.' },
  rune_flood: { name: 'Rune of the Flood', slot: 'tide', effect: { ap: 1, floodDelay: 1, hit: -2 }, note: '+1 AP, the flood waits one round, -2 HIT.' },
};

export const RUNE_IDS = Object.keys(RUNES);
export const RUNE_SLOTS = ['weapon', 'guard', 'tide', 'word'];

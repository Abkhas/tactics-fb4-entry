// The 24 edicts: the valley's laws for one battle, offered before it and picked one at a time.
// `effect` is summed like a relic's; `twist` is a rule the battle reads directly (more foes,
// a faster flood, a richer purse). `offer` says where an edict can appear: normal, elite, boss.

export const EDICTS = {
  edict_tithe: { name: 'Tithe of the Gate', offer: 'normal', effect: { reward: 20 }, twist: 'reward', note: 'The gate takes its share: +20% reward this battle.' },
  edict_swell: { name: 'Swell', offer: 'normal', twist: 'floodFast', note: 'The flood rises two terraces this round instead of one.' },
  edict_calm: { name: 'Calm Water', offer: 'normal', twist: 'floodSlow', note: 'The flood holds one round longer.' },
  edict_heavy_air: { name: 'Heavy Air', offer: 'normal', twist: 'noFlank', note: 'No flank bonus this battle: the mire stands shoulder to shoulder.' },
  edict_fog: { name: 'Fog Bank', offer: 'normal', twist: 'blind', note: 'Strikes beyond range 1 are blind: -20 HIT.' },
  edict_thin_bank: { name: 'Thin Bank', offer: 'normal', twist: 'moreFoes', note: 'Two more foes fill the mire.' },
  edict_bounty: { name: 'Bounty', offer: 'normal', effect: { reward: 10 }, twist: 'eliteFoes', note: '+1 elite foe, +10% reward.' },
  edict_iron_ration: { name: 'Iron Ration', offer: 'normal', effect: { ap: 1 }, twist: 'noRest', note: '+1 AP, but the shrine gives nothing.' },
  edict_silk_road: { name: 'Silk Road', offer: 'normal', effect: { move: 1 }, twist: 'noGate', note: '+1 move; the Hold Gate order is closed this battle.' },
  edict_tally: { name: 'Tally', offer: 'normal', twist: 'countChain', note: 'The flood combo counts double for the ledger.' },
  edict_mist: { name: 'Mist', offer: 'normal', twist: 'missExtra', note: 'Every miss costs 1 morale.' },
  edict_rice_bowl: { name: 'Full Rice Bowl', offer: 'normal', effect: { hp: 4 }, twist: 'moreFoes', note: '+4 HP, two more foes.' },
  edict_watchfire: { name: 'Watchfire', offer: 'elite', effect: { hit: 5 }, twist: 'eliteFoes', note: '+5 HIT, +1 elite foe.' },
  edict_deep_drum: { name: 'Deep Drum', offer: 'elite', effect: { atk: 2 }, twist: 'floodFast', note: '+2 damage; the flood rises faster.' },
  edict_broken_weir: { name: 'Broken Weir', offer: 'elite', effect: { push: 1 }, twist: 'moreFoes', note: '+1 push, two more foes.' },
  edict_drowned_bell: { name: 'Drowned Bell', offer: 'elite', effect: { morale: 4 }, twist: 'bossEarly', note: '+4 morale; the boss telegraphs one round sooner.' },
  edict_gate_oath: { name: 'Gate Oath', offer: 'elite', effect: { guard: 1 }, twist: 'noGate', note: '+1 brace; the Hold Gate order is closed.' },
  edict_silt_price: { name: 'Silt Price', offer: 'elite', effect: { armour: 2, move: -1 }, twist: 'reward', note: '+2 armour, -1 move, +20% reward.' },
  edict_last_watch: { name: 'Last Watch', offer: 'boss', effect: { hit: 4, ap: 1 }, twist: 'bossHeavy', note: 'The boss hits harder: +4 HIT, +1 AP.' },
  edict_flood_oath: { name: 'Flood Oath', offer: 'boss', effect: { atk: 2, push: 1 }, twist: 'bossFast', note: 'The boss slams a round sooner: +2 damage, +1 push.' },
  edict_ledger_black: { name: 'Black Ledger', offer: 'boss', effect: { reward: 40 }, twist: 'bossHeavy', note: 'The boss hits harder: +40% reward.' },
  edict_heron_crown: { name: 'Heron Crown', offer: 'boss', effect: { hit: 5, hp: 5 }, twist: 'blind', note: '+5 HIT, +5 HP, but strikes beyond range 1 are blind.' },
  edict_deep_tithe: { name: 'Deep Tithe', offer: 'boss', effect: { ap: 1, atk: 1 }, twist: 'floodFast', note: '+1 AP, +1 damage; the flood rises faster.' },
  edict_mire_law: { name: 'Mire Law', offer: 'boss', effect: { hp: 8, armour: 1 }, twist: 'moreFoes', note: '+8 HP, +1 armour, two more foes.' },
};

export const EDICT_IDS = Object.keys(EDICTS);

/** The edicts offered at a battle of a kind: 'normal', 'elite' or 'boss'. */
export function edictsFor(kind) {
  return EDICT_IDS.filter((id) => EDICTS[id].offer === kind);
}

// The 14 classes of the ledger's side. A class is a sheet of numbers and four skills; the
// camp can recruit any of them and a run carries up to four. `guard` is a class's own brace:
// blows against it lose 10 HIT even when it has not spent an order.

export const CLASSES = {
  warden: { name: 'Warden', role: 'Anchor', hp: 24, atk: 7, armour: 3, move: 3, ap: 3, guard: 1, initiative: 5, color: '#7fd0a0', silhouette: 'shield', skills: ['warden_hold', 'warden_jab', 'warden_brace', 'warden_counter'], note: 'Stands where the water comes and does not move.' },
  drifter: { name: 'Drifter', role: 'Reach', hp: 18, atk: 8, armour: 1, move: 3, ap: 3, guard: 0, initiative: 7, color: '#f0b53f', silhouette: 'spear', skills: ['drifter_reach', 'drifter_sweep', 'drifter_rush', 'drifter_pin'], note: 'Strikes from the length of the terrace away.' },
  reedwalker: { name: 'Reedwalker', role: 'Skirmisher', hp: 16, atk: 8, armour: 1, move: 4, ap: 3, guard: 0, initiative: 9, color: '#a7d47a', silhouette: 'reed', skills: ['reed_wade', 'reed_step', 'reed_ambush', 'reed_dance'], note: 'The paddy is a road to her, not a weight.' },
  baillie: { name: 'Baillie', role: 'Officer', hp: 18, atk: 7, armour: 1, move: 3, ap: 3, guard: 0, initiative: 6, color: '#8d5bd6', silhouette: 'banner', skills: ['bail_rally', 'bail_oversee', 'bail_levy', 'bail_command'], note: 'Moves the others by voice alone.' },
  mender: { name: 'Mender', role: 'Healer', hp: 15, atk: 5, armour: 1, move: 3, ap: 3, guard: 0, initiative: 6, color: '#f6efe0', silhouette: 'leaf', skills: ['mend_poultice', 'mend_clean', 'mend_tonics', 'mend_kit'], note: 'Keeps the line standing one poultice at a time.' },
  sluicer: { name: 'Sluicer', role: 'Gatemaster', hp: 18, atk: 6, armour: 1, move: 3, ap: 3, guard: 0, initiative: 8, color: '#7fd9ea', silhouette: 'wheel', skills: ['sluice_hold', 'sluice_open', 'sluice_dam', 'sluice_mark'], note: 'Knows the weight of the wheel to the ounce.' },
  chainman: { name: 'Chainman', role: 'Pusher', hp: 20, atk: 8, armour: 2, move: 3, ap: 3, guard: 0, initiative: 5, color: '#df5a44', silhouette: 'chain', skills: ['chain_shove', 'chain_hook', 'chain_domino', 'chain_lash'], note: 'Every shove she makes is worth two.' },
  lookout: { name: 'Lookout', role: 'Spotter', hp: 15, atk: 7, armour: 0, move: 4, ap: 3, guard: 0, initiative: 10, color: '#4d7fd6', silhouette: 'eye', skills: ['look_far', 'look_flare', 'look_call', 'look_watch'], note: 'Sees the slam before the water knows.' },
  quartermaster: { name: 'Quartermaster', role: 'Support', hp: 18, atk: 6, armour: 2, move: 3, ap: 3, guard: 0, initiative: 4, color: '#c98a1f', silhouette: 'crate', skills: ['quart_issue', 'quart_supply', 'quart_gear', 'quart_hands'], note: 'Gives the line one more of whatever it lacks.' },
  lamplighter: { name: 'Lamplighter', role: 'Controller', hp: 15, atk: 6, armour: 0, move: 3, ap: 3, guard: 0, initiative: 9, color: '#e7d3e8', silhouette: 'lamp', skills: ['lamp_lantern', 'lamp_dazzle', 'lamp_smoke', 'lamp_night'], note: 'Dazzles what the flood is about to reach.' },
  stonewright: { name: 'Stonewright', role: 'Builder', hp: 20, atk: 7, armour: 2, move: 2, ap: 3, guard: 1, initiative: 4, color: '#cfcabc', silhouette: 'mallet', skills: ['stone_raise', 'stone_quarry', 'stone_pave', 'stone_wall'], note: 'Builds the high ground she then stands on.' },
  boatwoman: { name: 'Boatwoman', role: 'Ferry', hp: 16, atk: 8, armour: 1, move: 3, ap: 3, guard: 0, initiative: 7, color: '#3f93cd', silhouette: 'boat', skills: ['boat_pole', 'boat_ferry', 'boat_harpoon', 'boat_wake'], note: 'The channel is a road and she knows it.' },
  herald: { name: 'Herald', role: 'Morale', hp: 18, atk: 6, armour: 1, move: 3, ap: 3, guard: 0, initiative: 8, color: '#f0b53f', silhouette: 'drum', skills: ['her_cry', 'her_drum', 'her_fanfare', 'her_dirge'], note: 'One drumbeat is one more order for everyone.' },
  ledgerkeeper: { name: 'Ledgerkeeper', role: 'Finisher', hp: 17, atk: 9, armour: 1, move: 3, ap: 3, guard: 0, initiative: 6, color: '#5a6b74', silhouette: 'book', skills: ['led_tally', 'led_audit', 'led_reckon', 'led_balance'], note: 'Counts the odds, then settles them.' },
};

export const CLASS_IDS = Object.keys(CLASSES);

/** The four the camp starts with new runs: one of each role a first fight needs. */
export const STARTING_CLASSES = ['warden', 'drifter', 'reedwalker', 'mender'];

/** A class record by id, with the id kept. */
export function classSheet(id) {
  const entry = CLASSES[id];
  if (!entry) throw new Error(`unknown class: ${id}`);
  return { id, ...entry };
}

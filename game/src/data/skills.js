// The 56 skills: four for each of the 14 classes. A skill is data, not code: the battle
// reads its fields and does the same thing for every one of them, so the numbers here are the
// numbers the HIT and DMG panels show. Fields:
//   ap      AP the skill spends
//   range   grid distance it reaches (0 = self only)
//   push    tiles it shoves the target away
//   pull    tiles it drags the target closer
//   dmg     damage added on top of the attacker's strike
//   hits    how many blows it lands (each rolled separately)
//   heal    HP it restores to the target (ally or self)
//   status  {name, rounds} left on the target
//   apGive  AP handed to an ally
//   morale  morale gained by the user
//   flood   terraces it opens (or holds, when negative)
//   blind   true when it works without line of sight
//   target  'unit' | 'ally' | 'self' | 'tile'

export const SKILLS = {
  // ── Warden: the shield of the terrace ────────────────────────────────
  warden_hold: { name: 'Hold the Line', ap: 1, range: 0, target: 'self', status: { name: 'guard', rounds: 2 }, desc: 'Brace: incoming blows lose 10 HIT until your next turn ends.' },
  warden_jab: { name: 'Pike Jab', ap: 1, range: 1, dmg: 1, desc: 'A short thrust: +1 damage.' },
  warden_brace: { name: 'Brace the Gate', ap: 2, range: 2, target: 'ally', status: { name: 'guard', rounds: 2 }, desc: 'Give an ally within 2 the guard status.' },
  warden_counter: { name: 'Counterpike', ap: 2, range: 1, dmg: 2, push: 1, desc: 'Thrust and shove: +2 damage, push 1.' },

  // ── Drifter: long reach ──────────────────────────────────────────────
  drifter_reach: { name: 'Long Reach', ap: 1, range: 3, dmg: 0, desc: 'Strike a target up to 3 away.' },
  drifter_sweep: { name: 'Sweep', ap: 2, range: 1, push: 1, aoe: 1, desc: 'Shove every enemy beside you 1 tile and hit each.' },
  drifter_rush: { name: 'Spear Rush', ap: 2, range: 2, dmg: 1, move: 1, desc: 'Step 1 toward the target, then strike it: +1 damage.' },
  drifter_pin: { name: 'Pin', ap: 1, range: 2, status: { name: 'rooted', rounds: 2 }, desc: 'Root a target within 2: it cannot move next turn.' },

  // ── Reedwalker: the paddies are home ────────────────────────────────
  reed_wade: { name: 'Wade', ap: 1, range: 0, target: 'self', status: { name: 'rally', rounds: 2 }, move: 2, desc: 'Gain 2 move this turn; water costs you nothing.' },
  reed_step: { name: 'Reed Step', ap: 2, range: 4, target: 'tile', desc: 'Shift to any water tile within 4.' },
  reed_ambush: { name: 'Ambush', ap: 2, range: 2, dmg: 3, desc: 'Strike from cover: +3 damage when you stand in reeds or water.' },
  reed_dance: { name: 'Water Dance', ap: 1, range: 0, target: 'self', status: { name: 'guard', rounds: 1 }, desc: 'A quick brace: guard for one round.' },

  // ── Baillie: the voice of the terrace ────────────────────────────────
  bail_rally: { name: 'Rally Cry', ap: 1, range: 3, target: 'ally', morale: 6, status: { name: 'rally', rounds: 2 }, desc: 'An ally within 3 gains 6 morale and rally.' },
  bail_oversee: { name: 'Oversee', ap: 2, range: 3, target: 'ally', status: { name: 'rally', rounds: 3 }, desc: 'An ally within 3 gains +10 HIT for 3 rounds.' },
  bail_levy: { name: 'Levy Call', ap: 2, range: 0, target: 'self', morale: 8, desc: 'Gain 8 morale; every ally beside you gains 3.' },
  bail_command: { name: 'Command Push', ap: 2, range: 2, target: 'ally', apGive: 2, desc: 'Hand an ally within 2 two AP.' },

  // ── Mender: kin to the paddy ─────────────────────────────────────────
  mend_poultice: { name: 'Poultice', ap: 1, range: 2, target: 'ally', heal: 6, desc: 'Heal an ally within 2 for 6.' },
  mend_clean: { name: 'Clean Water', ap: 1, range: 2, target: 'ally', cure: ['wet', 'soggy'], desc: 'Wash the water out of an ally: ends wet and soggy.' },
  mend_tonics: { name: 'Tonics', ap: 2, range: 0, target: 'self', heal: 4, aoe: 2, desc: 'Heal every ally within 2 for 4.' },
  mend_kit: { name: 'Field Kit', ap: 2, range: 1, target: 'ally', heal: 4, status: { name: 'guard', rounds: 1 }, desc: 'Heal 4 and brace an ally beside you.' },

  // ── Sluicer: hands on the gate wheel ─────────────────────────────────
  sluice_hold: { name: 'Hold Wheel', ap: 1, range: 1, flood: -1, morale: 2, desc: 'Hold the gate beside you: the flood waits one round.' },
  sluice_open: { name: 'Open Sluice', ap: 1, range: 1, flood: 1, desc: 'Open the gate early: the flood rises one terrace now.' },
  sluice_dam: { name: 'Dam', ap: 2, range: 2, target: 'tile', desc: 'Block a tile within 2 with sandbags.' },
  sluice_mark: { name: 'Spillway Mark', ap: 1, range: 3, status: { name: 'wet', rounds: 2 }, desc: 'Soak a target within 3: wet footing for 2 rounds.' },

  // ── Chainman: the hand on your back ──────────────────────────────────
  chain_shove: { name: 'Hard Shove', ap: 1, range: 1, push: 2, desc: 'Push 2 tiles for no morale.' },
  chain_hook: { name: 'Hook', ap: 1, range: 2, pull: 1, dmg: 1, desc: 'Drag a target within 2 one tile closer: +1 damage.' },
  chain_domino: { name: 'Domino', ap: 2, range: 1, push: 1, aoe: 1, desc: 'Push every adjacent enemy 1 tile and hit each.' },
  chain_lash: { name: 'Chain Lash', ap: 2, range: 2, dmg: 2, push: 1, desc: 'Lash a target within 2: +2 damage and push 1.' },

  // ── Lookout: eyes across the water ───────────────────────────────────
  look_far: { name: 'Far Sight', ap: 1, range: 0, target: 'self', status: { name: 'rally', rounds: 3 }, desc: 'Widen your view: +10 HIT for 3 rounds.' },
  look_flare: { name: 'Flare', ap: 1, range: 4, target: 'ally', cure: ['wet'], desc: 'Mark the way: an ally within 4 loses wet footing.' },
  look_call: { name: 'Call Shot', ap: 1, range: 3, target: 'ally', status: { name: 'rally', rounds: 1 }, desc: 'Call the shot for an ally within 3: +10 HIT for one strike.' },
  look_watch: { name: 'Overwatch', ap: 2, range: 0, target: 'self', status: { name: 'guard', rounds: 2 }, dmg: 1, desc: 'Watch and wait: guard, and your next strike gains +1 damage.' },

  // ── Quartermaster: what the camp carries ────────────────────────────
  quart_issue: { name: 'Issue Gear', ap: 1, range: 2, target: 'ally', apGive: 1, desc: 'Hand an ally within 2 one AP.' },
  quart_supply: { name: 'Supplies', ap: 1, range: 2, target: 'ally', morale: 5, desc: 'An ally within 2 gains 5 morale.' },
  quart_gear: { name: 'Gear Up', ap: 2, range: 2, target: 'ally', status: { name: 'guard', rounds: 2 }, heal: 3, desc: 'Brace and patch an ally within 2.' },
  quart_hands: { name: 'Quick Hands', ap: 1, range: 0, target: 'self', move: 2, desc: 'Two more move this turn.' },

  // ── Lamplighter: the camp's night watch ─────────────────────────────
  lamp_lantern: { name: 'Lantern', ap: 1, range: 3, target: 'ally', cure: ['blind'], desc: 'Light the way: an ally within 3 is no longer blind.' },
  lamp_dazzle: { name: 'Dazzle', ap: 1, range: 2, status: { name: 'stun', rounds: 1 }, desc: 'Flash a target within 2: it loses 2 AP next turn.' },
  lamp_smoke: { name: 'Smoke', ap: 2, range: 3, target: 'tile', aoe: 1, desc: 'Smoke a 3x3 area: enemies inside are dazzled.' },
  lamp_night: { name: 'Night Watch', ap: 1, range: 0, target: 'self', status: { name: 'guard', rounds: 1 }, desc: 'See in the dark: guard this round, blind does not touch you.' },

  // ── Stonewright: the valley's masons ────────────────────────────────
  stone_raise: { name: 'Raise Cover', ap: 2, range: 1, target: 'tile', desc: 'Build a sandbag wall on a tile beside you.' },
  stone_quarry: { name: 'Quarry', ap: 1, range: 2, dmg: 2, desc: 'Hurl stone: +2 damage.' },
  stone_pave: { name: 'Pave', ap: 2, range: 2, target: 'tile', desc: 'Lay stone on a tile within 2: it never floods.' },
  stone_wall: { name: 'Hold Wall', ap: 1, range: 0, target: 'self', status: { name: 'guard', rounds: 2 }, desc: 'Set your shoulder: guard for 2 rounds.' },

  // ── Boatwoman: the channel is a road ────────────────────────────────
  boat_pole: { name: 'Pole', ap: 1, range: 3, dmg: 1, desc: 'Pole the boat into a target within 3: +1 damage.' },
  boat_ferry: { name: 'Ferry', ap: 2, range: 2, target: 'ally', pull: 1, desc: 'Pull an ally within 2 one tile to you.' },
  boat_harpoon: { name: 'Harpoon', ap: 2, range: 3, pull: 2, dmg: 2, desc: 'Drag a target within 3 two tiles closer: +2 damage.' },
  boat_wake: { name: 'Wake', ap: 1, range: 2, dmg: 2, desc: 'A churned strike: +2 damage, +3 in water.' },

  // ── Herald: the drum and the cry ────────────────────────────────────
  her_cry: { name: 'Cry', ap: 1, range: 0, target: 'self', morale: 6, desc: 'Gain 6 morale.' },
  her_drum: { name: 'Drum', ap: 2, range: 2, target: 'ally', apGive: 1, morale: 3, desc: 'An ally within 2 gains 1 AP and 3 morale.' },
  her_fanfare: { name: 'Fanfare', ap: 1, range: 3, target: 'ally', status: { name: 'rally', rounds: 2 }, desc: 'An ally within 3 gains rally for 2 rounds.' },
  her_dirge: { name: 'Dirge', ap: 2, range: 2, status: { name: 'stun', rounds: 1 }, desc: 'A target within 2 loses heart: dazzled.' },

  // ── Ledgerkeeper: the books must balance ────────────────────────────
  led_tally: { name: 'Tally', ap: 1, range: 2, dmg: 1, desc: 'A counted blow: +1 damage, and +1 more per chain link.' },
  led_audit: { name: 'Audit', ap: 1, range: 3, target: 'ally', status: { name: 'rally', rounds: 1 }, desc: 'Read the odds for an ally within 3: +10 HIT.' },
  led_reckon: { name: 'Reckon', ap: 2, range: 2, dmg: 2, desc: 'Settle accounts: +2 damage, doubled against a target in water.' },
  led_balance: { name: 'Balance', ap: 1, range: 0, target: 'self', apGive: 1, morale: 2, desc: 'Square the books: regain 1 AP and 2 morale.' },
};

export const SKILL_IDS = Object.keys(SKILLS);

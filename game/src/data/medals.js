// The 20 medals, kept across runs on this browser. `test` reads one stat bag
// (maps, chains, floodCombos, kills, flawless, depth, held, bosses, completed) and returns true
// when the run earned it. Each has a tier (bronze, silver, gold) and a line for the camp.

export const MEDALS = {
  first_blood: { name: 'First Blood', tier: 'bronze', test: (s) => s.kills >= 1, note: 'Win your first battle.' },
  hold_the_line: { name: 'Hold the Line', tier: 'bronze', test: (s) => s.held >= 1, note: 'Hold the gate at least once.' },
  chain_three: { name: 'Chain of Three', tier: 'bronze', test: (s) => s.chains >= 3, note: 'Push a foe through 3 tiles in one shove.' },
  flood_ten: { name: 'Ten Terraces', tier: 'bronze', test: (s) => s.floodCombos >= 10, note: 'Push 10 foes into water over your runs.' },
  act_one: { name: 'Lower Terraces', tier: 'bronze', test: (s) => s.bosses >= 1, note: 'Beat your first boss.' },
  flawless: { name: 'Dry Ledger', tier: 'silver', test: (s) => s.flawless >= 1, note: 'Win a battle without losing a party member.' },
  deep_push: { name: 'Deep Push', tier: 'silver', test: (s) => s.depth >= 1, note: 'Push a foe into deep water.' },
  chain_five: { name: 'Domino Line', tier: 'silver', test: (s) => s.chains >= 5, note: 'Push a foe through 5 tiles in one shove.' },
  flood_fifty: { name: 'Fifty Folded', tier: 'silver', test: (s) => s.floodCombos >= 50, note: 'Push 50 foes into water over your runs.' },
  act_two: { name: 'Drowned Middle', tier: 'silver', test: (s) => s.bosses >= 4, note: 'Beat four bosses.' },
  gate_held: { name: 'Gate Held', tier: 'silver', test: (s) => s.held >= 10, note: 'Hold the gate 10 times over your runs.' },
  no_blind: { name: 'Clear Eye', tier: 'silver', test: (s) => s.maps >= 12, note: 'Clear 12 maps.' },
  act_three: { name: 'Deep Gate', tier: 'gold', test: (s) => s.bosses >= 8, note: 'Beat eight bosses.' },
  ledger_closed: { name: 'Ledger Closed', tier: 'gold', test: (s) => s.completed >= 1, note: 'Finish a run: beat the Deep Gate.' },
  chain_seven: { name: 'Seven Links', tier: 'gold', test: (s) => s.chains >= 7, note: 'Push a foe through 7 tiles in one shove.' },
  flood_hundred: { name: 'Hundred Terraces', tier: 'gold', test: (s) => s.floodCombos >= 100, note: 'Push 100 foes into water over your runs.' },
  all_bosses: { name: 'Every Gate', tier: 'gold', test: (s) => (s.bossSet?.length ?? 0) >= 10, note: 'Beat all 10 bosses.' },
  perfect_run: { name: 'Perfect Ledger', tier: 'gold', test: (s) => s.flawlessRun >= 1, note: 'Finish a run without losing a party member.' },
  floodmark: { name: 'Floodmark', tier: 'gold', test: (s) => s.floodmark >= 1, note: 'Win a map on Floodmark.' },
  twenty_four: { name: 'All Terraces', tier: 'gold', test: (s) => s.maps >= 24, note: 'Clear all 24 maps in one run.' },
};

export const MEDAL_IDS = Object.keys(MEDALS);

export const TIERS = {
  bronze: { color: '#c98a1f', label: 'bronze' },
  silver: { color: '#9aa6ad', label: 'silver' },
  gold: { color: '#f0b53f', label: 'gold' },
};

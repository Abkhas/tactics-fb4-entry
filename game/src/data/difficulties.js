// The 6 difficulties. Each one scales the mire's HP and damage, the purse, and how fast the
// flood climbs; `first` marks the one a new run starts at.

export const DIFFICULTIES = {
  novice: { name: 'Novice', hp: 0.8, atk: 0.8, reward: 0.8, floodStart: 0, note: 'For a first walk through the valley. The mire is softer and the purse thinner.' },
  steady: { name: 'Steady', hp: 1, atk: 1, reward: 1, floodStart: 0, note: 'The valley as it is written.' },
  sharp: { name: 'Sharp', hp: 1.15, atk: 1.1, reward: 1.15, floodStart: 0, note: 'The mire hits a little harder and pays a little better.' },
  grim: { name: 'Grim', hp: 1.3, atk: 1.25, reward: 1.3, floodStart: 1, note: 'The gate starts one terrace open.' },
  dire: { name: 'Dire', hp: 1.5, atk: 1.4, reward: 1.5, floodStart: 1, note: 'Wet from the first round.' },
  floodmark: { name: 'Floodmark', hp: 1.75, atk: 1.6, reward: 1.8, floodStart: 2, note: 'The gate is already two terraces open. The valley is showing you everything.' },
};

export const DIFFICULTY_IDS = Object.keys(DIFFICULTIES);

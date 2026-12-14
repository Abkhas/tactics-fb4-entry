// The 3 acts of a run. Each act is 8 maps, opens with a briefing and closes on its last boss.
// `floodFloor` is the terrace the gate starts at in that act: the middle act begins higher.

export const ACTS = {
  1: {
    name: 'Act I · The Lower Terraces',
    short: 'Act I',
    floodFloor: 0,
    briefing: 'The gate has begun to open. Hold the lower terraces, learn the wheel, and keep the ledger above the waterline.',
    outro: 'The weir is yours. The water is not.',
    color: '#7fd0a0',
  },
  2: {
    name: 'Act II · The Drowned Middle',
    short: 'Act II',
    floodFloor: 1,
    briefing: 'The middle terraces are already wet. The mire has learned your name. Give it nothing to read.',
    outro: 'The middle is drowned. You are still standing in it.',
    color: '#7fd9ea',
  },
  3: {
    name: 'Act III · The Deep Gate',
    short: 'Act III',
    floodFloor: 2,
    briefing: 'The deep gate is open and the valley is pouring through it. Go down. Balance the book.',
    outro: 'The ledger is closed. The valley keeps its water.',
    color: '#4d7fd6',
  },
};

export const ACT_IDS = [1, 2, 3];

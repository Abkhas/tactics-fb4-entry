// The campaign: a run is a party, a purse of marks, the relics and runes it has taken, and a
// place on the 24-map road. Battles pay into it, the camp spends it, and medals are kept
// across runs. Everything is plain data so a run saves as one JSON object.

import { CLASSES, STARTING_CLASSES, classSheet } from '../data/classes.js';
import { DIFFICULTIES } from '../data/difficulties.js';
import { MAPS, MAP_IDS, mapsOfAct } from '../data/maps.js';
import { MEDALS } from '../data/medals.js';
import { RELICS, RELIC_IDS, RARITIES } from '../data/relics.js';
import { RUNES, RUNE_IDS } from '../data/runes.js';
import { ACTS } from '../data/acts.js';
import { SAVE_KEY } from '../config.js';
import { createRandom, hashSeed, pick, shuffle } from './rand.js';

const NAMES = ['Wren', 'Ito', 'Mara', 'Sable', 'Oda', 'Ferro', 'Juniper', 'Kestrel', 'Bram', 'Nell'];

/** A fresh run: four starting classes, steady difficulty, the first map. */
export function newRun({ difficulty = 'steady', seed = 'floodgate' } = {}) {
  const run = {
    version: 1,
    difficulty,
    seed,
    act: 1,
    mapIndex: 0,
    marks: 60,
    clears: [],
    relics: [],
    runes: [],
    medals: emptyMedals(),
    party: STARTING_CLASSES.map((classId, i) => ({
      classId,
      name: NAMES[i % NAMES.length],
      level: 1,
      xp: 0,
      runes: [],
    })),
    stats: emptyStats(),
    camps: 0,
    finished: false,
  };
  return run;
}

function emptyMedals() {
  const out = {};
  for (const id of Object.keys(MEDALS)) out[id] = false;
  return out;
}

function emptyStats() {
  return { maps: 0, chains: 0, floodCombos: 0, kills: 0, flawless: 0, depth: 0, held: 0, bosses: 0, completed: 0, bossSet: [], flawlessRun: 0, floodmark: 0 };
}

/** The map the run stands on now. */
export function currentMap(run) {
  const actMaps = mapsOfAct(run.act);
  return MAPS[actMaps[run.mapIndex]] ?? MAPS[MAP_IDS[MAP_IDS.length - 1]];
}

/** The party as the linker wants it: class sheets, levels, runes. */
export function partyForBattle(run) {
  return run.party.map((member) => ({
    name: member.name,
    classId: member.classId,
    sheet: classSheet(member.classId),
    level: member.level,
    runes: member.runes,
  }));
}

/** The run's relic, rune and edict choices for the next battle. */
export function runForBattle(run, edicts = []) {
  return {
    difficulty: run.difficulty,
    relics: run.relics,
    runes: run.runes,
    edicts,
  };
}

/**
 * Fold a won battle into the run: marks, xp, medals, and the next map. Returns what changed,
 * so the victory ledger can show it.
 */
export function applyVictory(run, battle, map) {
  const difficulty = DIFFICULTIES[run.difficulty] ?? DIFFICULTIES.steady;
  const result = battle.result;
  const base = map.reward + 80 + result.kills * 2 + result.bestChain * 5 + result.floodCombos * 5 + (result.flawless ? 10 : 0);
  const marks = Math.round(base * difficulty.reward * (1 + (battle.rules.reward ?? 0) / 100) * (1 + ((run.stats.marksBonus ?? 0) / 100)));
  run.marks += marks;
  run.clears.push(map.id);
  const stats = run.stats;
  stats.maps += 1;
  stats.kills += result.kills;
  stats.chains = Math.max(stats.chains, result.bestChain);
  stats.floodCombos += result.floodCombos;
  stats.held += result.held;
  if (result.flawless) stats.flawless += 1;
  if (!stats.bossSet.includes(map.boss)) {
    if (map.boss) {
      stats.bossSet.push(map.boss);
      stats.bosses += 1;
    }
  }
  if (run.difficulty === 'floodmark') stats.floodmark = 1;
  for (const member of run.party) {
    member.xp += 1;
    if (member.xp >= member.level * 2) {
      member.xp = 0;
      member.level = Math.min(6, member.level + 1);
    }
  }
  const earned = checkMedals(run);
  advance(run);
  return { marks, medals: earned, finished: run.finished };
}

/** A lost battle: the run steps back one map (never below the start) and keeps its marks. */
export function applyDefeat(run) {
  run.mapIndex = Math.max(0, run.mapIndex - 1);
  return { marks: 0, steppedBack: true };
}

function advance(run) {
  run.mapIndex += 1;
  if (run.mapIndex >= mapsOfAct(run.act).length) {
    if (run.act >= 3) {
      run.finished = true;
      run.stats.completed += 1;
      if (run.stats.flawless > 0) run.stats.flawlessRun = 1;
      return;
    }
    run.act += 1;
    run.mapIndex = 0;
  }
  run.camps += 1;
}

/** Test every medal, flip the new ones, and return their ids. */
export function checkMedals(run) {
  const earned = [];
  for (const [id, medal] of Object.entries(MEDALS)) {
    if (run.medals[id]) continue;
    if (medal.test(run.stats)) {
      run.medals[id] = true;
      earned.push(id);
    }
  }
  return earned;
}

/** The camp's offers for this visit: a relic, a rune, a recruit and a level-up, all priced. */
export function campOffers(run) {
  const random = createRandom(hashSeed(`${run.seed}:${run.act}:${run.mapIndex}:${run.camps}`));
  const relics = shuffle(random, RELIC_IDS).slice(0, 3).map((id) => ({ id, ...RELICS[id], price: relicPrice(RELICS[id]) }));
  const runes = shuffle(random, RUNE_IDS).slice(0, 2).map((id) => ({ id, ...RUNES[id], price: 45 }));
  const classIds = shuffle(random, Object.keys(CLASSES)).slice(0, 2);
  const recruits = classIds.map((id) => ({ id, ...CLASSES[id], price: 70 }));
  return {
    relics,
    runes,
    recruits,
    levelUp: { price: 50 },
    rest: { price: 0 },
  };
}

function relicPrice(relic) {
  const weight = RARITIES[relic.rarity]?.weight ?? 50;
  return Math.round(40 + (60 - weight) * 2);
}

/** Buy one camp offer. Returns a short line for the camp's reply, or null when unaffordable. */
export function buy(run, kind, id = null, memberIndex = null) {
  const offers = campOffers(run);
  if (kind === 'relic') {
    const offer = offers.relics.find((r) => r.id === id);
    if (!offer || run.marks < offer.price || run.relics.includes(id)) return null;
    run.marks -= offer.price;
    run.relics.push(id);
    return `Taken: ${offer.name}.`;
  }
  if (kind === 'rune') {
    const offer = offers.runes.find((r) => r.id === id);
    if (!offer || run.marks < offer.price) return null;
    run.marks -= offer.price;
    run.runes.push(id);
    return `Attuned: ${offer.name}.`;
  }
  if (kind === 'recruit') {
    const offer = offers.recruits.find((r) => r.id === id);
    if (!offer || run.marks < offer.price || run.party.length >= 6) return null;
    run.marks -= offer.price;
    run.party.push({ classId: id, name: pick(createRandom(run.marks + 7), NAMES), level: 1, xp: 0, runes: [] });
    return `Recruited: ${offer.name}.`;
  }
  if (kind === 'level') {
    const member = run.party[memberIndex ?? 0];
    if (!member || run.marks < offers.levelUp.price) return null;
    run.marks -= offers.levelUp.price;
    member.level = Math.min(6, member.level + 1);
    return `Level up: ${member.name} is now level ${member.level}.`;
  }
  if (kind === 'rest') {
    for (const member of run.party) member.level = Math.max(1, member.level);
    return 'Rested. The party is whole.';
  }
  return null;
}

/** The camp's saved answer, for the shot and for tests. */
export function campLine(run) {
  const act = ACTS[run.act];
  return `${act.name} · map ${run.mapIndex + 1}/8 · ${run.marks} marks`;
}

/** Save the run to this browser's storage (silently does nothing when storage is closed). */
export function saveRun(run) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(run));
    return true;
  } catch {
    return false;
  }
}

/** Load the saved run, if any and if it is this version. */
export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const run = JSON.parse(raw);
    if (run?.version !== 1) return null;
    run.stats.bossSet = run.stats.bossSet ?? [];
    return run;
  } catch {
    return null;
  }
}

export function clearRun() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* storage closed: nothing to clear */
  }
}

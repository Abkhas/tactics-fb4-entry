// Builds a battle from a map, a party and a run: the board, the ledger's units, the mire's
// foes, the boss, and the battle's own record of the flood. Difficulty scales the mire's HP and
// damage; relics, runes and edicts scale the party and the rules.

import { BOARD } from '../config.js';
import { DIFFICULTIES } from '../data/difficulties.js';
import { EDICTS } from '../data/edicts.js';
import { bossSheet, foeSheet } from '../data/foes.js';
import { RELICS } from '../data/relics.js';
import { RUNES } from '../data/runes.js';
import { ACTS } from '../data/acts.js';
import { createBoard } from './board.js';
import { hashSeed } from './rand.js';
import { makeUnit, resetIds, sumMods } from './units.js';

/** Deploy spots for the mire: the back third of the board, left to right, skipping water. */
function deploySpots(board, count) {
  const spots = [];
  for (let row = 0; row < 3 && spots.length < count; row += 1) {
    for (let col = 0; col < BOARD.cols && spots.length < count; col += 1) {
      const tile = board.at(col, row);
      if (!tile || tile.terrain.cost >= 90 || tile.unit) continue;
      if (tile.terrainId === 'floodgate') continue;
      spots.push(tile);
    }
  }
  return spots;
}

/** Deploy spots for the ledger: the front two rows, driest first. */
function partySpots(board, count) {
  const front = [];
  for (let row = BOARD.rows - 1; row >= BOARD.rows - 2; row -= 1) {
    for (let col = 0; col < BOARD.cols; col += 1) {
      const tile = board.at(col, row);
      if (!tile || tile.terrain.cost >= 90 || tile.unit) continue;
      front.push(tile);
    }
  }
  front.sort((a, b) => a.water - b.water || a.elev - b.elev);
  return front.slice(0, count);
}

/** The difficulty-adjusted sheet of a foe or boss. */
function scaled(sheet, difficulty) {
  return {
    ...sheet,
    hp: Math.max(1, Math.round(sheet.hp * difficulty.hp)),
    atk: Math.max(1, Math.round(sheet.atk * difficulty.atk)),
  };
}

/**
 * Assemble the battle's units. `party` is a list of {classId, level, name?, runes?}; `run` is
 * {relics, runes, edicts, difficulty}. Returns { board, units, boss, mods, rules }.
 */
export function linkBattle({ map, party, run }) {
  resetIds();
  const difficultyId = run.difficulty ?? 'steady';
  const difficulty = DIFFICULTIES[difficultyId] ?? DIFFICULTIES.steady;
  const edictIds = run.edicts ?? [];
  const edictList = edictIds.map((id) => EDICTS[id]).filter(Boolean);
  const relicList = (run.relics ?? []).map((id) => RELICS[id]).filter(Boolean);
  const runeList = (run.runes ?? []).map((id) => RUNES[id]).filter(Boolean);
  const mods = sumMods([...relicList, ...runeList, ...edictList]);

  const board = createBoard({ style: map.style, seed: map.seed + hashSeed(String(map.id)) });
  board.floodLevel = Math.min(6, (ACTS[map.act]?.floodFloor ?? 0) + difficulty.floodStart);

  const rules = {
    elite: map.kind === 'elite',
    noFlank: edictList.some((e) => e.twist === 'noFlank'),
    blind: edictList.some((e) => e.twist === 'blind'),
    noRest: edictList.some((e) => e.twist === 'noRest'),
    noGate: edictList.some((e) => e.twist === 'noGate'),
    countChain: edictList.some((e) => e.twist === 'countChain'),
    missCost: edictList.some((e) => e.twist === 'missExtra'),
    floodFast: edictList.some((e) => e.twist === 'floodFast') || map.twist === 'floodFast',
    floodSlow: edictList.some((e) => e.twist === 'floodSlow'),
    bossEarly: edictList.some((e) => e.twist === 'bossEarly'),
    bossHeavy: edictList.some((e) => e.twist === 'bossHeavy'),
    bossFast: edictList.some((e) => e.twist === 'bossFast'),
    reward: (mods.reward ?? 0) + (edictList.some((e) => e.twist === 'reward') ? 20 : 0),
  };

  const units = [];
  const spots = partySpots(board, party.length);
  party.forEach((member, i) => {
    const spot = spots[i];
    if (!spot) return;
    const memberRunes = (member.runes ?? []).map((id) => RUNES[id]).filter(Boolean);
    const memberMods = sumMods([...relicList, ...runeList, ...memberRunes, ...edictList]);
    const unit = makeUnit({
      side: 'ledger',
      kind: 'hero',
      name: member.name,
      sheet: member.sheet,
      col: spot.col,
      row: spot.row,
      level: member.level ?? 1,
      mods: memberMods,
    });
    spot.unit = unit;
    units.push(unit);
  });

  const foes = [...map.deploy];
  const eliteCount = rules.elite ? 2 : map.kind === 'elite' ? 2 : edictList.some((e) => e.twist === 'eliteFoes') ? 1 : 0;
  const extra = (edictList.some((e) => e.twist === 'moreFoes') ? 2 : 0) + eliteCount;
  const roster = [...foes];
  while (roster.length < foes.length + extra) roster.push(foes[roster.length % Math.max(1, foes.length)] ?? 'silt_fish');

  let boss = null;
  if (map.boss) {
    const sheet = bossSheet(map.boss);
    boss = makeUnit({
      side: 'mire',
      kind: 'boss',
      name: sheet.name,
      sheet: scaled(sheet, difficulty),
      col: 4,
      row: 0,
      level: 3 + map.act,
      mods: null,
      color: sheet.color,
      silhouette: sheet.silhouette,
      role: 'Boss',
    });
    boss.slam = { name: sheet.slam, damage: Math.round(sheet.slamDamage * difficulty.atk), radius: sheet.slamRadius };
    boss.telegraph = Math.max(1, sheet.telegraph - (rules.bossEarly ? 1 : 0));
    boss.roundsLeft = boss.telegraph;
    units.push(boss);
  }

  const foeSpots = deploySpots(board, roster.length + (boss ? 0 : 0));
  roster.forEach((foeId, i) => {
    const sheet = foeSheet(foeId);
    const spot = foeSpots[i];
    if (!spot) return;
    const unit = makeUnit({
      side: 'mire',
      kind: 'foe',
      name: sheet.name,
      sheet: scaled(sheet, difficulty),
      col: spot.col,
      row: spot.row,
      level: 1 + Math.floor(map.index / 2),
      color: sheet.color,
      silhouette: sheet.silhouette,
      role: sheet.role,
    });
    unit.range = sheet.range ?? 1;
    unit.push = sheet.push ?? 0;
    spot.unit = unit;
    units.push(unit);
  });

  if (boss) {
    const gate = board.gate;
    const beside = gate ? board.at(gate.col, gate.row + 1) : null;
    if (beside && !beside.unit) {
      beside.unit = boss;
      boss.col = beside.col;
      boss.row = beside.row;
    }
  }

  return { board, units, boss, mods, rules, difficulty, difficultyId, map, edition: { edictIds } };
}

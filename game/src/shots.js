// The four staged screens (the cover battle, the campaign road, the camp, the victory ledger)
// built from the same engine and the same data as a live game, so a screenshot can never show
// a number the game cannot produce. Every unit is placed by hand for the frame; the previews
// are the real preview functions.

import { ACTS } from './data/acts.js';
import { classSheet } from './data/classes.js';
import { MAPS } from './data/maps.js';
import { RELIC_IDS } from './data/relics.js';
import { SKILLS } from './data/skills.js';
import { createBoard, updateWater } from './core/board.js';
import { beginTurn } from './core/units.js';
import { makeUnit } from './core/units.js';
import { foeSheet } from './data/foes.js';
import { campOffers, newRun } from './core/campaign.js';
import { linkBattle } from './core/linker.js';
import { createBattle, log, ordersFor, previewShove, previewStrike } from './core/battle.js';

/** The cover valley: dry upper terraces, a deep channel, and the long drop at the right edge. */
const COVER_LAYOUT = [
  'stone watchpost stone floodgate stone shrine stone watchpost stone',
  'sandbag terrace stairs terrace paddy terrace terrace deepwater sandbag',
  'terrace paddy reedbed terrace shallows terrace reedbed paddy terrace',
  'paddy terrace terrace terrace terrace terrace terrace terrace paddy',
  'terrace reedbed shallows channel deepwater channel shallows reedbed terrace',
  'mudflat terrace terrace paddy terrace terrace terrace paddy terrace',
  'terrace terrace paddy reedbed terrace mudflat terrace terrace terrace',
  'fallow terrace stairs terrace terrace stairs terrace terrace fallow',
  'terrace paddy terrace fallow terrace terrace paddy terrace terrace',
];

function putUnit(battle, unit, col, row) {
  for (const tile of battle.board.tiles) if (tile.unit === unit) tile.unit = null;
  const tile = battle.board.at(col, row);
  if (!tile) throw new Error(`no tile ${col},${row}`);
  if (tile.unit && tile.unit !== unit) throw new Error(`tile ${col},${row} is taken`);
  unit.col = col;
  unit.row = row;
  tile.unit = unit;
  return tile;
}

function member(name, classId, level = 2) {
  return { name, classId, sheet: classSheet(classId), level, runes: [] };
}

function orderOf(battle) {
  battle.order = battle.units
    .filter((u) => u.alive)
    .sort((a, b) => b.initiative - a.initiative || (a.side === 'ledger' ? -1 : 1) - (b.side === 'ledger' ? -1 : 1))
    .map((u) => u.id);
}

/** The cover: the Chainman's lash, the exact HIT, the KILL, the push into deep water. */
function coverShot() {
  const run = { difficulty: 'steady', relics: [], runes: [], edicts: [] };
  const party = [
    member('Wren', 'warden', 3),
    member('Ito', 'chainman', 3),
    member('Mara', 'drifter', 2),
    member('Sable', 'mender', 2),
  ];
  const battle = createBattle(linkBattle({ map: MAPS.a1_3, party, run }), 11);
  battle.board = createBoard({ layout: COVER_LAYOUT });
  battle.board.floodLevel = 1;
  updateWater(battle.board);
  for (const unit of battle.units) {
    for (const tile of battle.board.tiles) if (tile.unit === unit) tile.unit = null;
  }
  const byName = (name) => battle.units.find((u) => u.name === name);
  const chainman = byName('Ito');
  const warden = byName('Wren');
  const drifter = byName('Mara');
  const mender = byName('Sable');
  const boss = battle.boss;
  const crab = battle.units.find((u) => u.side === 'mire' && u.kind === 'foe' && u.silhouette === 'crab');
  const fish = battle.units.find((u) => u.side === 'mire' && u.kind === 'foe' && u.silhouette === 'fish');

  // A wounded Mire Warden to be lashed over the edge.
  const sheet = foeSheet('mire_warden');
  const target = makeUnit({
    side: 'mire',
    kind: 'foe',
    name: sheet.name,
    sheet,
    col: 5,
    row: 1,
    level: 1,
    color: sheet.color,
    silhouette: sheet.silhouette,
    role: sheet.role,
  });
  target.hp = 10;
  target.range = sheet.range;
  target.push = sheet.push;
  battle.units.push(target);

  putUnit(battle, chainman, 4, 1);
  putUnit(battle, warden, 5, 2);
  putUnit(battle, drifter, 2, 3);
  putUnit(battle, mender, 3, 3);
  putUnit(battle, target, 5, 1);
  if (boss) putUnit(battle, boss, 3, 1);
  if (crab) putUnit(battle, crab, 6, 5);
  if (fish) putUnit(battle, fish, 2, 6);

  orderOf(battle);
  battle.activeId = chainman.id;
  battle.phase = 'player';
  beginTurn(chainman);
  chainman.morale = 14;
  target.statuses.guard = 0;

  log(battle, 'Round 1: the gate opens a terrace.', 'flood');
  log(battle, 'Wren takes the watchpost and braces.', 'note');
  log(battle, 'The Mire Warden holds the causeway.', 'enemy');
  log(battle, 'Ito chains a Silt Fish into the shallows, 2 links.', 'chain');
  log(battle, 'The Gatekeeper sets its hand on the wheel.', 'boss');

  const preview = previewStrike(battle, chainman, target, SKILLS.chain_lash);
  const shove = previewShove(battle, chainman, target, SKILLS.chain_lash.push);
  const orders = ordersFor(battle, chainman).map((o) => ({ ...o, enabled: o.id === 'gate' ? true : o.enabled }));
  const tag = [
    { text: `${preview.terms.hit}% HIT`, size: 14, weight: 900 },
    { text: `${preview.damage.lo}–${preview.damage.hi} DMG · ${preview.verdict}`, size: 11, weight: 700 },
    { text: `${shove.links} LINKS · +${shove.water} DEEP`, size: 10, weight: 600, color: '#f0b53f' },
  ];
  return {
    screen: 'battle',
    battle,
    selection: { unit: chainman, orderId: 'chain_lash' },
    preview,
    target,
    orders,
    tag,
    telegraph: boss?.alive ? { centre: { col: boss.col, row: boss.row }, radius: boss.slam?.radius ?? 4 } : null,
    hint: 'Click the Mire Warden to lash it over the edge.',
    hintKey: 'LMB · target',
    marks: 128,
    difficulty: 'steady',
    mapName: MAPS.a1_3.name,
    actName: ACTS[1].short,
  };
}

function stagedRun() {
  const run = newRun({ difficulty: 'steady', seed: 'cover' });
  run.party = [
    member('Wren', 'warden', 4),
    member('Ito', 'chainman', 3),
    member('Mara', 'drifter', 3),
    member('Sable', 'mender', 3),
    member('Oda', 'lookout', 2),
  ];
  run.marks = 240;
  run.act = 2;
  run.mapIndex = 3;
  run.clears = ['a1_1', 'a1_2', 'a1_3', 'a1_4', 'a1_5', 'a1_6', 'a1_7', 'a1_8', 'a2_1', 'a2_2'];
  run.relics = RELIC_IDS.slice(0, 5);
  run.camps = 10;
  return run;
}

function campaignShot() {
  return { screen: 'campaign', run: stagedRun() };
}

function campShot() {
  const run = stagedRun();
  return {
    screen: 'camp',
    run,
    offers: campOffers(run),
    message: 'Taken: the rune of Flint. +1 damage.',
  };
}

function ledgerShot() {
  const run = stagedRun();
  run.act = 2;
  run.mapIndex = 2;
  run.marks = 386;
  const battle = createBattle(
    linkBattle({
      map: MAPS.a2_3,
      party: run.party.map((m) => ({ name: m.name, classId: m.classId, sheet: m.sheet, level: m.level, runes: [] })),
      run: { difficulty: 'steady', relics: run.relics, runes: [], edicts: [] },
    }),
    5,
  );
  battle.round = 7;
  battle.kills = 5;
  battle.bestChain = 3;
  battle.floodCombo = 3;
  battle.heldThisBattle = 1;
  battle.reward = 0;
  battle.result = {
    won: true,
    map: MAPS.a2_3.id,
    rounds: 7,
    kills: 5,
    floodCombos: 3,
    bestChain: 3,
    held: 1,
    fallen: 0,
    flawless: true,
    reward: 0,
  };
  return {
    screen: 'victory',
    battle,
    map: MAPS.a2_3,
    run,
    marks: 176,
    medals: ['first_blood', 'hold_the_line', 'deep_push', 'chain_three'],
  };
}

/** Build the scene for a shot name, or null. */
export function stageShot(name) {
  if (name === 'flood') return coverShot();
  if (name === 'road') return campaignShot();
  if (name === 'camp') return campShot();
  if (name === 'ledger') return ledgerShot();
  return null;
}

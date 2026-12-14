// The battle: turn order, movement, the three orders (strike, shove, hold gate), skills, the
// chain-push, the flood, the boss's telegraph, and the mire's turn. The rules here are the
// numbers in config.js, and every preview comes from the same functions the resolve uses.

import { DAMAGE, FLOOD, MORALE, TURN } from '../config.js';
import { SKILLS } from '../data/skills.js';
import { advanceFlood, slamFlood, STEPS } from './board.js';
import { armourOf, beginTurn, endTurn, gainMorale, hurt, isGuarded, moveBudget, payMorale, heal, statusLine } from './units.js';
import { blindExpectedValue, damageRange, hitTerms, killChance, pushWaterBonus, strikeVerdict } from './compute.js';
import { tileDistance, stepTowards } from './iso.js';
import { createRandom, randInt } from './rand.js';

const MAX_LINKS = 8;

/** Start a battle from the assembled units. */
export function createBattle(link, seed = 7) {
  const battle = {
    ...link,
    round: 1,
    turn: 0,
    order: [],
    activeId: null,
    phase: 'player',
    log: [],
    random: createRandom(seed),
    floodCombo: 0,
    chains: 0,
    bestChain: 0,
    heldThisBattle: 0,
    kills: 0,
    reward: 0,
    result: null,
    effects: [],
  };
  startRound(battle);
  return battle;
}

/** The turn order of a round: initiative high first, the ledger winning ties. */
function buildOrder(battle) {
  return battle.units
    .filter((u) => u.alive)
    .sort((a, b) => b.initiative - a.initiative || (a.side === 'ledger' ? -1 : 1) - (b.side === 'ledger' ? -1 : 1))
    .map((u) => u.id);
}

function unitById(battle, id) {
  return battle.units.find((u) => u.id === id) ?? null;
}

export function activeUnit(battle) {
  return unitById(battle, battle.activeId);
}

export function livingOf(battle, side) {
  return battle.units.filter((u) => u.alive && u.side === side);
}

function startRound(battle) {
  battle.order = buildOrder(battle);
  battle.turn = 0;
  beginNextTurn(battle);
}

function beginNextTurn(battle) {
  while (battle.turn < battle.order.length) {
    const unit = unitById(battle, battle.order[battle.turn]);
    if (unit && unit.alive) {
      battle.activeId = unit.id;
      beginTurn(unit);
      if (unit.side === 'mire') battle.phase = 'enemy';
      else battle.phase = 'player';
      return;
    }
    battle.turn += 1;
  }
  endRound(battle);
}

/** The next unit's turn, or the next round when the order is done. */
export function nextTurn(battle) {
  const current = activeUnit(battle);
  if (current) {
    endTurn(current);
    if (current.side === 'ledger' && !battle.rules.noRest) {
      const tile = tileOf(battle, current);
      if (tile && tile.terrainId === 'shrine') gainMorale(current, 2);
    }
  }
  battle.turn += 1;
  beginNextTurn(battle);
}

/** End of a round: the gate opens (or holds), the boss counts down, the water settles. */
function endRound(battle) {
  if (battle.phase === 'won' || battle.phase === 'lost') return;
  if (!battle.rules.floodSlow) {
    const step = battle.rules.floodFast ? 2 : 1;
    for (let i = 0; i < step; i += 1) {
      const result = advanceFlood(battle.board);
      if (result.opened) log(battle, `The floodgate opens: terrace ${result.level} goes under.`, 'flood');
    }
  } else {
    log(battle, 'Calm water: the flood holds this round.', 'flood');
  }
  // Once the gate has nothing left to open, the valley is under and the tide takes everyone.
  if (battle.board.floodLevel >= FLOOD.levels) {
    for (const unit of battle.units) {
      if (!unit.alive) continue;
      const took = hurt(unit, FLOOD.drownDamage);
      log(battle, `The valley is under: ${unit.name} takes ${took.took} from the tide.`, 'flood');
      if (!unit.alive) killCredit(battle, null, unit);
    }
  }
  for (const unit of battle.units) {
    if (!unit.alive) continue;
    const tile = tileOf(battle, unit);
    if (tile && tile.depth === 'deep') {
      const took = hurt(unit, FLOOD.wetDamage + 1);
      log(battle, `${unit.name} is caught in deep water: ${took.took} damage.`, 'flood');
      if (!unit.alive) killCredit(battle, null, unit);
    } else if (tile && tile.depth === 'shallow' && unit.statuses.wet === 0) {
      unit.statuses.wet = 1;
    }
  }
  tickBoss(battle);
  battle.round += 1;
  checkEnd(battle);
  if (battle.phase === 'won' || battle.phase === 'lost') return;
  startRound(battle);
}

/** The boss's telegraph: one round less each round, then the slam. */
function tickBoss(battle) {
  const boss = battle.boss;
  if (!boss || !boss.alive) return;
  boss.roundsLeft -= 1;
  if (boss.roundsLeft > 0) {
    log(battle, `${boss.name}: ${boss.slam.name} in ${boss.roundsLeft} round${boss.roundsLeft === 1 ? '' : 's'}.`, 'boss');
    return;
  }
  const bossTile = tileOf(battle, boss);
  slamFlood(battle.board, FLOOD.slamLift);
  log(battle, `${boss.name} slams the gate: the flood jumps two terraces!`, 'boss');
  for (const unit of livingOf(battle, 'ledger')) {
    const tile = tileOf(battle, unit);
    const near = bossTile ? tileDistance(bossTile, tile) <= boss.slam.radius : false;
    const wet = tile && tile.depth !== 'none';
    if (!near && !wet) continue;
    const took = hurt(unit, Math.max(1, boss.slam.damage - armourOf(unit)));
    log(battle, `${unit.name} is caught by ${boss.slam.name}: ${took.took} damage.`, 'boss');
    if (!unit.alive) killCredit(battle, boss, unit);
  }
  boss.roundsLeft = Math.max(2, boss.telegraph + 1);
}

/** Record a kill for the killer (or none), and its morale. */
function killCredit(battle, killer, victim) {
  if (killer && killer.side === 'ledger') {
    killer.kills += 1;
    gainMorale(killer, MORALE.killGain);
  }
  if (victim.side === 'mire') battle.kills += 1;
}

/** Has the battle ended? Sets the phase and the result record. */
function checkEnd(battle) {
  if (livingOf(battle, 'mire').length === 0) {
    battle.phase = 'won';
    finish(battle, true);
  } else if (livingOf(battle, 'ledger').length === 0) {
    battle.phase = 'lost';
    finish(battle, false);
  }
}

function finish(battle, won) {
  const fallen = battle.units.filter((u) => u.side === 'ledger' && !u.alive).length;
  battle.result = {
    won,
    map: battle.map.id,
    rounds: battle.round,
    kills: battle.kills,
    floodCombos: battle.floodCombo,
    bestChain: battle.bestChain,
    held: battle.heldThisBattle,
    fallen,
    flawless: won && fallen === 0,
    reward: won ? battle.reward : 0,
  };
  log(battle, won ? 'The mire breaks. The ledger balances.' : 'The ledger closes in the water.', won ? 'win' : 'loss');
}

/** Add a line to the battle log (the last 40 lines are kept). */
export function log(battle, text, kind = 'note') {
  battle.log.push({ round: battle.round, text, kind });
  if (battle.log.length > 40) battle.log.shift();
}

/** The tile a unit stands on, or null. */
export function tileOf(battle, unit) {
  return battle.board.at(unit.col, unit.row);
}

/** Move a unit to a tile, keeping the board's back-references true. */
function place(battle, unit, tile) {
  const from = tileOf(battle, unit);
  if (from) from.unit = null;
  unit.col = tile.col;
  unit.row = tile.row;
  tile.unit = unit;
}

/**
 * Every tile a unit can reach this turn, as a map of "col,row" to the move cost spent.
 * Water is passable while it is shallow; deep water and occupied tiles are not.
 */
export function reachable(battle, unit) {
  const budget = moveBudget(unit);
  const start = tileOf(battle, unit);
  const seen = new Map();
  if (!start) return seen;
  seen.set(`${start.col},${start.row}`, 0);
  let frontier = [start];
  while (frontier.length > 0) {
    const next = [];
    for (const tile of frontier) {
      const spent = seen.get(`${tile.col},${tile.row}`);
      for (const step of STEPS) {
        const to = battle.board.at(tile.col + step.dc, tile.row + step.dr);
        if (!to || to.unit || to.terrain.cost >= 90) continue;
        const cost = to.terrain.cost + (to.elev > tile.elev ? 1 : 0);
        const total = spent + cost;
        if (total > budget) continue;
        const key = `${to.col},${to.row}`;
        if (seen.has(key) && seen.get(key) <= total) continue;
        seen.set(key, total);
        next.push(to);
      }
    }
    frontier = next;
  }
  seen.delete(`${start.col},${start.row}`);
  return seen;
}

/** Walk a unit to a reachable tile; returns the cost or null. */
export function doMove(battle, unit, tile) {
  const spots = reachable(battle, unit);
  const cost = spots.get(`${tile.col},${tile.row}`);
  if (cost === undefined || unit.ap === undefined) return null;
  if (moveBudget(unit) < cost) return null;
  place(battle, unit, tile);
  unit.moveLeft -= cost;
  unit.hasMoved = true;
  return cost;
}

/** What a strike from `attacker` on `target` would do, with every HIT term named. */
export function previewStrike(battle, attacker, target, skill = null) {
  const aTile = tileOf(battle, attacker);
  const tTile = tileOf(battle, target);
  const range = tileDistance(aTile, tTile);
  const height = aTile.elev - tTile.elev;
  const flank = !battle.rules.noFlank && battle.units.some((u) => u.alive && u !== attacker && u.side === attacker.side && tileDistance(tileOf(battle, u), tTile) <= 1);
  const blind = (battle.rules.blind && range > 1) || attacker.statuses.blind > 0;
  const terms = hitTerms({
    range,
    height,
    guard: isGuarded(target),
    flank,
    rally: attacker.statuses.rally > 0,
    waterFooting: aTile.depth !== 'none',
    blind,
  });
  const push = skill?.push ?? 0;
  const shove = push > 0 ? previewShove(battle, attacker, target, push) : null;
  const pushWater = shove?.water ?? 0;
  const attack = attacker.atk + (skill?.dmg ?? 0);
  const damage = damageRange({ attack, armour: armourOf(target), pushWater });
  const verdict = strikeVerdict(damage.lo, damage.hi, target.hp);
  const kill = killChance(damage.lo, damage.hi, target.hp);
  const ev = blind ? blindExpectedValue({ hit: terms.hit, lo: damage.lo, hi: damage.hi }) : null;
  return { terms, damage, verdict, kill, ev, range, height, flank, blind, pushWater, pushPath: shove?.path ?? [], pushLinks: shove?.links ?? 0, landing: shove?.path.at(-1) ?? null };
}

/** What a shove from `attacker` on `target` would do: the path, the links, the water at the end. */
export function previewShove(battle, attacker, target, power = 1) {
  const aTile = tileOf(battle, attacker);
  const tTile = tileOf(battle, target);
  const dir = stepTowards(aTile, tTile);
  const range = tileDistance(aTile, tTile);
  const height = aTile.elev - tTile.elev;
  const flank = !battle.rules.noFlank && battle.units.some((u) => u.alive && u !== attacker && u.side === attacker.side && tileDistance(tileOf(battle, u), tTile) <= 1);
  const blind = (battle.rules.blind && range > 1) || attacker.statuses.blind > 0;
  const terms = hitTerms({ range, height, guard: isGuarded(target), flank, rally: attacker.statuses.rally > 0, waterFooting: aTile.depth !== 'none', blind });
  const path = [];
  let probe = tTile;
  let collided = null;
  let water = 0;
  for (let i = 0; i < Math.min(MAX_LINKS, 1 + power); i += 1) {
    const next = battle.board.at(probe.col + dir.dc, probe.row + dir.dr);
    if (!next) break;
    if (next.unit) {
      collided = next.unit;
      break;
    }
    if (next.depth !== 'none') {
      path.push(next);
      water = pushWaterBonus(next.depth);
      break;
    }
    if (next.terrain.cost >= 90) break;
    path.push(next);
    probe = next;
  }
  const links = path.length;
  const base = Math.max(1, Math.floor(attacker.atk / 2));
  const damage = base + links + water + (collided ? DAMAGE.collision : 0);
  return { path, links, water, collided, damage, kills: damage >= target.hp, terms, range, height, flank, blind };
}

/** The AP-priced orders a unit can give right now, plus its skills. */
export function ordersFor(battle, unit) {
  const gate = battle.board.gate;
  const besideGate = gate && tileDistance(tileOf(battle, unit), gate) <= 1;
  const list = [
    { id: 'strike', name: 'STRIKE', ap: TURN.strikeAp, morale: 0, enabled: unit.ap >= TURN.strikeAp, detail: '1 AP · 0 morale' },
    { id: 'shove', name: 'SHOVE', ap: TURN.shoveAp, morale: MORALE.shovePrice, enabled: unit.ap >= TURN.shoveAp && unit.morale >= MORALE.shovePrice, detail: '1 AP · 5 morale' },
    { id: 'gate', name: 'HOLD GATE', ap: TURN.gateAp, morale: 0, enabled: !battle.rules.noGate && Boolean(besideGate) && unit.ap >= TURN.gateAp, detail: '2 AP · delays flood' },
  ];
  for (const skillId of unit.skills) {
    const skill = SKILLS[skillId];
    if (!skill) continue;
    list.push({
      id: skillId,
      name: skill.name.toUpperCase(),
      ap: skill.ap,
      morale: 0,
      enabled: unit.ap >= skill.ap,
      detail: `${skill.ap} AP · ${skill.target === 'ally' ? 'ally' : skill.target === 'self' ? 'self' : `range ${skill.range}`}`,
      skill,
    });
  }
  return list;
}

/** Resolve a plain strike. */
export function doStrike(battle, attacker, target) {
  if (attacker.ap < TURN.strikeAp) return null;
  const preview = previewStrike(battle, attacker, target);
  attacker.ap -= TURN.strikeAp;
  attacker.hasActed = true;
  const roll = randInt(battle.random, 1, 100);
  if (roll > preview.terms.hit) {
    log(battle, `${attacker.name} strikes ${target.name}: MISS (${roll} > ${preview.terms.hit}).`, 'miss');
    if (battle.rules.missCost) gainMorale(attacker, -1);
    return { hit: false, roll, preview };
  }
  const dmg = randInt(battle.random, preview.damage.lo, preview.damage.hi);
  const took = hurt(target, dmg);
  log(battle, `${attacker.name} strikes ${target.name}: ${dmg} damage (${roll} <= ${preview.terms.hit}).`, 'hit');
  if (!target.alive) killCredit(battle, attacker, target);
  checkEnd(battle);
  return { hit: true, roll, dmg, took, preview };
}

/** Push a unit along its path, chain through water, collide with units. Pays nothing itself. */
function pushUnit(battle, attacker, target, power, withDamage) {
  const preview = previewShove(battle, attacker, target, power);
  let landing = null;
  for (const tile of preview.path) {
    place(battle, target, tile);
    landing = tile;
  }
  const took = withDamage ? hurt(target, preview.damage) : null;
  if (preview.collided && withDamage) hurt(preview.collided, DAMAGE.collision);
  const links = preview.links;
  if (links > 0) {
    attacker.chainLinks += links;
    gainMorale(attacker, MORALE.chainGain * links);
    battle.chains += links;
    battle.bestChain = Math.max(battle.bestChain, links);
  }
  if (landing && landing.depth !== 'none') {
    battle.floodCombo += battle.rules.countChain ? 2 : 1;
    log(battle, `${target.name} is pushed into ${landing.depth} water${took ? `: ${took.took} damage` : ''}, chain ${links}.`, 'chain');
  } else if (links > 0) {
    log(battle, `${attacker.name} shoves ${target.name} ${links} tile${links === 1 ? '' : 's'}${took ? `: ${took.took} damage` : ''}.`, 'push');
  }
  if (took && !target.alive) killCredit(battle, attacker, target);
  checkEnd(battle);
  return { ...preview, took, landing };
}

/** Resolve the SHOVE order: 1 AP and 5 morale for the push and its damage. */
export function doShove(battle, attacker, target, power = 1) {
  if (attacker.ap < TURN.shoveAp) return null;
  if (!payMorale(attacker, MORALE.shovePrice)) return null;
  attacker.ap -= TURN.shoveAp;
  attacker.hasActed = true;
  const preview = previewShove(battle, attacker, target, power);
  const roll = randInt(battle.random, 1, 100);
  if (roll > preview.terms.hit) {
    log(battle, `${attacker.name} shoves ${target.name}: MISS (${roll} > ${preview.terms.hit}).`, 'miss');
    return { miss: true, roll, preview };
  }
  return pushUnit(battle, attacker, target, power, true);
}

/** The HOLD GATE order: delay the flood one round, brace, and gain a little morale. */
export function doHoldGate(battle, unit) {
  if (battle.rules.noGate || unit.ap < TURN.gateAp) return null;
  const gate = battle.board.gate;
  if (!gate || tileDistance(tileOf(battle, unit), gate) > 1) return null;
  unit.ap -= TURN.gateAp;
  battle.board.heldRounds += 1;
  battle.heldThisBattle += 1;
  unit.statuses.guard = Math.max(unit.statuses.guard, 2);
  gainMorale(unit, 3);
  log(battle, `${unit.name} holds the gate: the flood waits a round.`, 'gate');
  return { held: battle.board.heldRounds };
}

/** Use a skill from the skill list. The battle applies its fields, whatever they are. */
export function doSkill(battle, unit, skillId, targetTile = null, targetUnit = null) {
  const skill = SKILLS[skillId];
  if (!skill || unit.ap < skill.ap) return null;
  unit.ap -= skill.ap;
  unit.hasActed = true;
  if (skill.flood) {
    if (skill.flood < 0) battle.board.heldRounds += -skill.flood;
    else {
      battle.board.floodLevel = Math.min(6, battle.board.floodLevel + skill.flood);
      slamFlood(battle.board, 0);
    }
    log(battle, `${unit.name} uses ${skill.name}: the gate moves.`, 'gate');
  }
  if (skill.morale) gainMorale(unit, skill.morale);
  if (skill.move) unit.moveLeft += skill.move;
  if (skill.heal && targetUnit) heal(targetUnit, skill.heal + (battle.mods.heal ?? 0));
  if (skill.apGive && targetUnit) targetUnit.ap = Math.min(targetUnit.maxAp, targetUnit.ap + skill.apGive);
  if (skill.status && targetUnit) targetUnit.statuses[skill.status.name] = Math.max(targetUnit.statuses[skill.status.name] ?? 0, skill.status.rounds);
  if (skill.cure && targetUnit) for (const name of skill.cure) targetUnit.statuses[name] = 0;
  if (skill.push && targetUnit) pushUnit(battle, unit, targetUnit, skill.push, false);
  if (skill.dmg && targetUnit) {
    const preview = previewStrike(battle, unit, targetUnit, skill);
    const roll = randInt(battle.random, 1, 100);
    if (roll <= preview.terms.hit) {
      const dmg = randInt(battle.random, preview.damage.lo, preview.damage.hi);
      const took = hurt(targetUnit, dmg);
      log(battle, `${unit.name} uses ${skill.name} on ${targetUnit.name}: ${dmg} damage.`, 'hit');
      if (!targetUnit.alive) killCredit(battle, unit, targetUnit);
    } else log(battle, `${unit.name} uses ${skill.name}: MISS.`, 'miss');
  }
  if (skill.pull && targetUnit) {
    const dir = stepTowards(tileOf(battle, targetUnit), tileOf(battle, unit));
    const next = battle.board.at(targetUnit.col + dir.dc, targetUnit.row + dir.dr);
    if (next && !next.unit && next.terrain.cost < 90) place(battle, targetUnit, next);
  }
  if (skill.target === 'tile' && targetTile) {
    if (skillId === 'stone_raise') targetTile.terrainId = 'sandbag';
    if (skillId === 'stone_pave') targetTile.terrainId = 'stone';
  }
  checkEnd(battle);
  return { skill };
}

/** The mire's turn, one step: move toward the nearest foe, then strike or use a skill. */
export function aiStep(battle) {
  const unit = activeUnit(battle);
  if (!unit || unit.side !== 'mire') return null;
  const targets = livingOf(battle, 'ledger');
  if (targets.length === 0) return null;
  const here = tileOf(battle, unit);
  targets.sort((a, b) => tileDistance(here, tileOf(battle, a)) - tileDistance(here, tileOf(battle, b)));
  const target = targets[0];
  const targetTile = tileOf(battle, target);
  const range = unit.range ?? 1;
  if (tileDistance(here, targetTile) > range) {
    const spots = reachable(battle, unit);
    let best = null;
    let bestDist = tileDistance(here, targetTile);
    for (const [key, cost] of spots) {
      const [col, row] = key.split(',').map(Number);
      const tile = battle.board.at(col, row);
      const dist = tileDistance(tile, targetTile);
      if (dist < bestDist || (dist === bestDist && tile.elev > (best ? best.elev : here.elev))) {
        best = tile;
        bestDist = dist;
      }
      void cost;
    }
    if (best) doMove(battle, unit, best);
  }
  const now = tileOf(battle, unit);
  if (tileDistance(now, targetTile) <= range && unit.ap > 0) {
    const hit = doStrike(battle, unit, target);
    if (hit) log(battle, `${unit.name} turns on ${target.name}.`, 'enemy');
  } else if (unit.ap >= 1) {
    const skill = unit.skills.map((id) => SKILLS[id]).find((s) => s && s.status && s.range >= tileDistance(now, targetTile));
    if (skill) doSkill(battle, unit, unit.skills.find((id) => SKILLS[id] === skill), targetTile, target);
  }
  return { acted: true };
}

/** The unit's short card line. */
export function unitLine(unit) {
  return `${unit.name} ${unit.hp}/${unit.maxHp} · AP ${unit.ap}/${unit.maxAp} · morale ${unit.morale} · ${statusLine(unit)}`;
}

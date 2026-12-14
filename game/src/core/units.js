// Units: one fighter on the board, built from a class sheet (the ledger's side) or a foe sheet
// (the mire's), with the modifiers of relics, runes and edicts folded in. A unit owns its HP,
// AP, morale and the statuses the flood and the blows leave on it. Nothing here draws.

import { MORALE } from '../config.js';

let nextId = 1;

/** The empty status bag: every unit carries all of them, counting down at its turn's end. */
export function freshStatuses() {
  return { guard: 0, wet: 0, soggy: 0, rally: 0, stun: 0, rooted: 0, blind: 0 };
}

/**
 * Build a unit from a resolved sheet. `mods` (optional) is the sum of the run's relics, runes
 * and edicts: plain numbers added to the sheet's own.
 */
export function makeUnit({ side, name, sheet, col, row, level = 1, mods = null, color, silhouette, role, skills = null, kind = 'foe' }) {
  const add = mods ?? {};
  const maxHp = Math.max(1, Math.round((sheet.hp + (add.hp ?? 0)) * (1 + 0.12 * (level - 1))));
  return {
    id: nextId++,
    side,
    kind,
    name,
    role: role ?? sheet.role ?? 'Fighter',
    color: color ?? sheet.color ?? '#7fd0a0',
    silhouette: silhouette ?? sheet.silhouette ?? 'round',
    col,
    row,
    level,
    maxHp,
    hp: maxHp,
    atk: Math.max(1, sheet.atk + (add.atk ?? 0)),
    armour: Math.max(0, (sheet.armour ?? 0) + (add.armour ?? 0)),
    guardBase: sheet.guard ?? 0,
    move: Math.max(1, (sheet.move ?? 3) + (add.move ?? 0)),
    maxAp: Math.max(1, (sheet.ap ?? 3) + (add.ap ?? 0)),
    ap: 0,
    moveLeft: 0,
    morale: Math.round(5 + (add.morale ?? 0)),
    maxMorale: MORALE.max,
    initiative: sheet.initiative ?? 5,
    skills: skills ?? sheet.skills ?? [],
    statuses: freshStatuses(),
    hasMoved: false,
    hasActed: false,
    alive: true,
    kills: 0,
    chainLinks: 0,
    damageTaken: 0,
  };
}

/** A unit's sheet modifiers: relics, runes and edicts summed through one key list. */
export function sumMods(entries, keys = ['hp', 'atk', 'armour', 'move', 'ap', 'hit', 'push', 'morale', 'heal', 'floodDelay', 'reward', 'guard']) {
  const total = {};
  for (const entry of entries) {
    const effect = entry?.effect;
    if (!effect) continue;
    for (const key of keys) if (typeof effect[key] === 'number') total[key] = (total[key] ?? 0) + effect[key];
  }
  return total;
}

/** Is the target braced this round? Guard status or the class's own guard. */
export function isGuarded(unit) {
  return unit.statuses.guard > 0 || unit.guardBase > 0;
}

/** The move points left this turn, less the weight of soaked gear. */
export function moveBudget(unit) {
  return Math.max(0, unit.moveLeft - (unit.statuses.soggy > 0 ? 1 : 0));
}

/** Armour against a blow: base, plus silt for a soaked target. */
export function armourOf(unit) {
  return unit.armour + (unit.statuses.soggy > 0 ? 1 : 0);
}

/** At the start of a unit's turn: refill AP and move, and count its statuses down one. */
export function beginTurn(unit) {
  unit.ap = unit.maxAp;
  unit.moveLeft = unit.move;
  unit.hasMoved = false;
  unit.hasActed = false;
  if (unit.statuses.stun > 0) {
    unit.ap = Math.max(0, unit.ap - 2);
    unit.statuses.stun -= 1;
  }
  if (unit.statuses.rally > 0) unit.statuses.rally -= 1;
}

/** At the end of a unit's turn: guard and rooted lapse, and the wet and soggy count down. */
export function endTurn(unit) {
  if (unit.statuses.guard > 0) unit.statuses.guard -= 1;
  if (unit.statuses.rooted > 0) unit.statuses.rooted -= 1;
  if (unit.statuses.wet > 0) unit.statuses.wet -= 1;
  if (unit.statuses.soggy > 0) unit.statuses.soggy -= 1;
}

/** Gain morale, up to the cap. */
export function gainMorale(unit, amount) {
  unit.morale = Math.min(unit.maxMorale, unit.morale + amount);
}

/** Spend morale; false when the unit cannot pay the price. */
export function payMorale(unit, amount) {
  if (unit.morale < amount) return false;
  unit.morale -= amount;
  return true;
}

/** Apply damage; returns what happened (down, overkill). */
export function hurt(unit, amount) {
  const took = Math.max(0, Math.round(amount));
  unit.hp = Math.max(0, unit.hp - took);
  unit.damageTaken += took;
  if (unit.hp === 0) unit.alive = false;
  return { took, down: !unit.alive };
}

/** Heal, not past the maximum. */
export function heal(unit, amount) {
  const before = unit.hp;
  unit.hp = Math.min(unit.maxHp, unit.hp + Math.max(0, Math.round(amount)));
  return unit.hp - before;
}

/** The unit's one-line state, for the card and the log. */
export function statusLine(unit) {
  const marks = [];
  if (unit.statuses.guard > 0) marks.push(`guard ${unit.statuses.guard}`);
  if (unit.statuses.wet > 0) marks.push(`wet ${unit.statuses.wet}`);
  if (unit.statuses.soggy > 0) marks.push(`soggy ${unit.statuses.soggy}`);
  if (unit.statuses.rally > 0) marks.push(`rally ${unit.statuses.rally}`);
  if (unit.statuses.stun > 0) marks.push(`stunned ${unit.statuses.stun}`);
  if (unit.statuses.rooted > 0) marks.push(`rooted ${unit.statuses.rooted}`);
  return marks.length === 0 ? 'clear' : marks.join(' · ');
}

/** Reset the id counter (a new run starts its numbering at 1, so a replay is the same battle). */
export function resetIds() {
  nextId = 1;
}

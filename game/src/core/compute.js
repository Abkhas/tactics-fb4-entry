// The combat maths, exact and shared by the preview and the resolve: the HIT breakdown is a
// list of named integer terms, damage is a min..max range from attack, armour and terrain, and
// the expected value of a blind resolve is derived from the same numbers, never estimated.
//
// HIT = clamp(90 + 10*(height - target height) - 5*(range - 2) - 10*guard
//             + 8*flank + 10*rally - 10*water footing - 20*blind, 5, 95)
// DMG = [max(1, attack - armour) + lo, ... + hi] + water bonus on a push into water
// EV  = (HIT/100) * mean(DMG) - AP price - counter risk      (blind resolves only)

import { DAMAGE, EV, HIT } from '../config.js';

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

/**
 * The HIT terms of one strike. `range` is the grid distance to the target, `height` the
 * difference of elevations (attacker minus target), `guard` whether the target is braced,
 * `flank` whether another ally of the attacker stands beside the target, `waterFooting`
 * whether the target stands in water, `blind` whether the attacker cannot see the target.
 * Every term is returned, so the HIT breakdown can show each one and their exact sum.
 */
export function hitTerms({ range, height, guard = false, flank = false, rally = false, waterFooting = false, blind = false }) {
  const terms = [
    { name: 'base', value: HIT.base },
    { name: 'height', value: HIT.heightPerLevel * height },
    { name: 'range', value: -HIT.rangeOver * Math.max(0, range - HIT.rangeFree) },
  ];
  if (guard) terms.push({ name: 'guard', value: -HIT.guard });
  if (flank) terms.push({ name: 'flank', value: HIT.flank });
  if (rally) terms.push({ name: 'rally', value: HIT.rally });
  if (waterFooting) terms.push({ name: 'wet footing', value: -HIT.waterFooting });
  if (blind) terms.push({ name: 'blind', value: -HIT.blind });
  const raw = terms.reduce((sum, term) => sum + term.value, 0);
  const hit = clamp(raw, HIT.min, HIT.max);
  return { terms, raw, hit, clamped: hit !== raw };
}

/**
 * The damage range of one strike: attack minus armour, floored at 1, spread over the
 * configured variance, plus the water bonus when the blow shoves a unit into water.
 */
export function damageRange({ attack, armour, variance = [0, 1, 2], pushWater = 0, bonus = 0 }) {
  const base = Math.max(1, attack - armour) + bonus;
  const lo = base + variance[0] + pushWater;
  const hi = base + variance[variance.length - 1] + pushWater;
  return { lo, hi, mean: (lo + hi) / 2, base, pushWater };
}

/** The water bonus of a shove: deep water pays more than the shallows. */
export function pushWaterBonus(depth) {
  if (depth === 'deep') return DAMAGE.deepBonus;
  if (depth === 'shallow') return DAMAGE.shallowBonus;
  return 0;
}

/**
 * Expected value of resolving a strike with no full information (a blind resolve): the hit
 * share times the mean damage, less the AP it spends and the counter it may draw. Negative
 * EV means the resolve costs more, on average, than it returns, and the order shows that.
 */
export function blindExpectedValue({ hit, lo, hi, apPrice = EV.apPrice, counterRisk = EV.counterRisk }) {
  const mean = (lo + hi) / 2;
  const value = (hit / 100) * mean - apPrice - counterRisk;
  return {
    hit,
    mean,
    apPrice,
    counterRisk,
    value,
    shown: (Math.round(value * 10) / 10).toFixed(1),
    negative: value < 0,
  };
}

/** The exact share of a damage range that reaches `hp` or more: how a KILL is decided. */
export function killChance(lo, hi, hp) {
  if (hp <= lo) return 1;
  if (hp > hi) return 0;
  return (hi - hp + 1) / (hi - lo + 1);
}

/** A hit's one-line verdict: MISS, HIT or KILL, from the target's HP and the range. */
export function strikeVerdict(lo, hi, hp) {
  if (hp <= lo) return 'KILL';
  if (hi >= hp) return 'KILL?';
  return 'HIT';
}

/** Percent, rounded to the nearest whole, for labels that are not exact. */
export function percent(share) {
  return `${Math.round(share * 100)}%`;
}

/** The exact HIT sum as one line, e.g. "90 +10 -5 =95". */
export function hitSumLine(terms) {
  const parts = terms.map((term, index) => (index === 0 ? `${term.value}` : `${term.value >= 0 ? '+' : '-'}${Math.abs(term.value)}`));
  return parts.join(' ');
}

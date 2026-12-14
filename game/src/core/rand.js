// A small seeded random number generator (mulberry32): the same seed gives the same battle,
// which is what makes the screenshot scenes and the damage spreads repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [low, high], both ends included. */
export function randInt(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

/** One element of `list`, chosen by `random`. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}

/** A shuffled copy of `list` (Fisher-Yates on the seeded generator). */
export function shuffle(random, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A seed from a short string, so ?seed=floodgate names the same battle every time. */
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

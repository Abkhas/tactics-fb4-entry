// The panels around the board: the header, turn order, the unit card, the HIT breakdown, the
// DMG / KILL readout, the priced orders, morale, the flood gauge, the boss telegraph, the log
// and the footer counts. Paper, ink and one accent per idea, so the board stays the loudest
// thing on the screen.

import { FONT, MORALE, ORDERS, PALETTE, orderCardWidth } from '../config.js';
import { CLASS_IDS } from '../data/classes.js';
import { FOE_IDS, BOSS_IDS } from '../data/foes.js';
import { MAP_IDS } from '../data/maps.js';
import { RELIC_IDS } from '../data/relics.js';
import { RUNE_IDS } from '../data/runes.js';
import { MEDAL_IDS } from '../data/medals.js';
import { SKILL_IDS } from '../data/skills.js';
import { EDICT_IDS } from '../data/edicts.js';
import { TERRAIN_IDS } from '../data/terrains.js';
import { DIFFICULTY_IDS } from '../data/difficulties.js';
import { chip, roundRect, text, withAlpha } from './draw.js';

export const COUNTS = {
  classes: CLASS_IDS.length,
  skills: SKILL_IDS.length,
  relics: RELIC_IDS.length,
  runes: RUNE_IDS.length,
  foes: FOE_IDS.length,
  bosses: BOSS_IDS.length,
  maps: MAP_IDS.length,
  terrains: TERRAIN_IDS.length,
  edicts: EDICT_IDS.length,
  medals: MEDAL_IDS.length,
  acts: 3,
  difficulties: DIFFICULTY_IDS.length,
};

export function panel(ctx, x, y, w, h, { fill = PALETTE.paper, edge = PALETTE.line, radius = 12, alpha = 0.96 } = {}) {
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = withAlpha(fill, alpha);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function caption(ctx, label, x, y, color = PALETTE.inkSoft) {
  text(ctx, label.toUpperCase(), x, y, { size: 10, weight: 800, color });
}

/** Canvas text has no tracking, so caps labels breathe with a small space between letters. */
function tracked(label) {
  return label.toUpperCase().split('').join(' ');
}

export function captionTracked(ctx, label, x, y, color = PALETTE.inkSoft, align = 'left') {
  text(ctx, tracked(label), x, y, { size: 9, weight: 800, color, align });
}

/** The header: title on the left, the map and round on the right. */
export function drawHeader(ctx, { mapName, actName, round, marks, difficulty, width = 1280 }) {
  text(ctx, 'FLOODGATE', 20, 26, { size: 22, weight: 900, color: PALETTE.ink });
  const titleWidth = measure(ctx, 'FLOODGATE', 22, 900);
  text(ctx, 'LEDGER', 20 + titleWidth + 7, 26, { size: 22, weight: 900, color: PALETTE.goldDark });
  text(ctx, 'a turn-based tactics game of the terraced valley', 20 + titleWidth + measure(ctx, 'LEDGER', 22, 900) + 20, 27, { size: 11, weight: 500, color: PALETTE.inkSoft });
  text(ctx, `${actName} · ${mapName}`, width - 20, 19, { size: 12, weight: 700, color: PALETTE.ink, align: 'right' });
  text(ctx, `ROUND ${round} · ${marks} MARKS · ${difficulty.toUpperCase()}`, width - 20, 36, { size: 10, weight: 700, color: PALETTE.inkSoft, align: 'right', mono: true });
}

function measure(ctx, value, size, weight) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(value).width;
  ctx.restore();
  return w;
}

function wrap(ctx, value, maxWidth, size, weight) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = value.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines;
}

/** The turn-order strip: every living unit in this round's order, the active one lit. */
export function drawOrderStrip(ctx, x, y, w, battle) {
  panel(ctx, x, y, w, 78);
  captionTracked(ctx, 'Turn order', x + 12, y + 15);
  const ids = battle.order ?? [];
  const shown = ids.slice(0, 9);
  shown.forEach((id, i) => {
    const unit = battle.units.find((u) => u.id === id);
    if (!unit) return;
    const cx = x + 22 + i * 31;
    const cy = y + 50;
    const active = unit.id === battle.activeId;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = unit.side === 'ledger' ? PALETTE.jadeLight : withAlpha(PALETTE.red, 0.35);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.gold : withAlpha(PALETTE.ink, 0.25);
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.stroke();
    text(ctx, unit.name.slice(0, 2), cx, cy + 0.5, { size: 10, weight: 800, color: PALETTE.ink, align: 'center' });
    if (active) text(ctx, 'NOW', cx, cy + 21, { size: 8, weight: 800, color: PALETTE.goldDark, align: 'center' });
  });
  if (ids.length > shown.length) text(ctx, `+${ids.length - shown.length}`, x + w - 20, y + 50, { size: 10, weight: 700, color: PALETTE.inkSoft, align: 'right' });
}

/** The selected unit's card: name, side, HP, AP, morale, statuses. */
export function drawUnitCard(ctx, x, y, w, unit) {
  const h = 92;
  panel(ctx, x, y, w, h);
  ctx.beginPath();
  ctx.arc(x + 26, y + 30, 15, 0, Math.PI * 2);
  ctx.fillStyle = unit.color;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, unit.name, x + 48, y + 24, { size: 15, weight: 800 });
  text(ctx, `${unit.side === 'ledger' ? 'THE LEDGER' : unit.kind === 'boss' ? 'BOSS · THE MIRE' : 'THE MIRE'} · ${unit.role} · LV ${unit.level}`, x + 48, y + 40, { size: 9, weight: 700, color: PALETTE.inkSoft });
  text(ctx, `${unit.hp}`, x + 14, y + 62, { size: 16, weight: 900, color: unit.hp / unit.maxHp > 0.35 ? PALETTE.ink : PALETTE.red });
  text(ctx, `/ ${unit.maxHp} HP`, x + 14 + measure(ctx, `${unit.hp}`, 16, 900) + 3, y + 63, { size: 10, weight: 700, color: PALETTE.inkSoft });
  // AP pips and morale.
  caption(ctx, 'AP', x + 14, y + 78);
  for (let i = 0; i < unit.maxAp; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 32 + i * 11, y + 78, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = i < unit.ap ? PALETTE.gold : withAlpha(PALETTE.ink, 0.15);
    ctx.fill();
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.3);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  caption(ctx, 'Morale', x + 86, y + 78);
  text(ctx, `${unit.morale}`, x + 124, y + 78, { size: 11, weight: 800 });
  const status = Object.entries(unit.statuses).filter(([, n]) => n > 0).map(([name, n]) => `${name} ${n}`);
  text(ctx, status.length ? status.join(' · ') : 'clear', x + w - 12, y + 78, { size: 9, weight: 700, color: PALETTE.inkSoft, align: 'right' });
  return h;
}

/**
 * The HIT breakdown: the exact integer terms of the strike and their sum, or the expected
 * value when the strike is blind. Returns the panel height.
 */
export function drawHitPanel(ctx, x, y, w, preview) {
  const lines = [];
  if (preview.ev) {
    const ev = preview.ev;
    const h = 108;
    panel(ctx, x, y, w, h, { edge: withAlpha(PALETTE.red, 0.45) });
    captionTracked(ctx, 'Blind resolve · expected value', x + 12, y + 16, PALETTE.redDark);
    text(ctx, `${ev.shown} EV`, x + 12, y + 42, { size: 24, weight: 900, color: ev.negative ? PALETTE.red : PALETTE.jadeDark });
    text(ctx, `${ev.hit}% × ${ev.mean.toFixed(1)} mean − ${ev.apPrice} AP − ${ev.counterRisk} counter`, x + 12, y + 66, { size: 11, weight: 600, color: PALETTE.ink, mono: true });
    text(ctx, ev.negative ? 'Negative: the resolve costs more than it returns.' : 'Positive: worth the AP.', x + 12, y + 88, { size: 10, weight: 700, color: ev.negative ? PALETTE.redDark : PALETTE.jadeDark });
    return h;
  }
  const terms = preview.terms.terms.map((t) => `${t.value >= 0 && t.name !== 'base' ? '+' : ''}${t.value} ${t.name}`).join('  ');
  for (const line of wrap(ctx, terms, w - 24, 10, 700)) lines.push(line);
  const h = 64 + lines.length * 14 + 8;
  panel(ctx, x, y, w, h);
  captionTracked(ctx, 'HIT breakdown', x + 12, y + 16);
  text(ctx, `${preview.terms.hit}%`, x + 12, y + 42, { size: 26, weight: 900, color: preview.terms.hit >= 70 ? PALETTE.jadeDark : preview.terms.hit >= 40 ? PALETTE.goldDark : PALETTE.red });
  text(ctx, `range ${preview.range} · height ${preview.height >= 0 ? '+' : ''}${preview.height}${preview.flank ? ' · flank' : ''}`, x + 92, y + 36, { size: 9, weight: 700, color: PALETTE.inkSoft });
  text(ctx, preview.terms.clamped ? `clamped from ${preview.terms.raw}` : 'exact sum', x + 92, y + 50, { size: 9, weight: 700, color: preview.terms.clamped ? PALETTE.redDark : PALETTE.inkSoft, mono: true });
  lines.forEach((line, i) => text(ctx, line, x + 12, y + 62 + i * 14, { size: 10, weight: 700, color: PALETTE.ink, mono: true }));
  const sumY = y + 62 + lines.length * 14 + 2;
  text(ctx, `= ${preview.terms.hit}`, x + 12, sumY, { size: 11, weight: 900, color: PALETTE.ink, mono: true });
  return h;
}

/** The DMG readout: the range, and KILL when the low end already kills. */
export function drawDamagePanel(ctx, x, y, w, target, preview) {
  const h = 70;
  panel(ctx, x, y, w, h);
  captionTracked(ctx, 'Damage', x + 12, y + 16);
  text(ctx, `${preview.damage.lo}–${preview.damage.hi}`, x + 12, y + 42, { size: 24, weight: 900, color: PALETTE.ink });
  const kill = preview.verdict === 'KILL';
  const chipLabel = preview.verdict;
  chip(ctx, x + w - 12 - (kill ? 62 : 70), y + 28, kill ? 62 : 70, 26, chipLabel, {
    fill: kill ? PALETTE.red : preview.verdict === 'KILL?' ? withAlpha(PALETTE.red, 0.25) : withAlpha(PALETTE.jade, 0.4),
    edge: kill ? PALETTE.redDark : preview.verdict === 'KILL?' ? PALETTE.redDark : PALETTE.jadeDark,
    color: kill ? PALETTE.white : PALETTE.ink,
    size: 12,
  });
  text(ctx, `${target.name} · ${target.hp} HP${preview.pushWater ? ` · push +${preview.pushWater}` : ''}`, x + 12, y + 58, { size: 9, weight: 700, color: PALETTE.inkSoft });
  return h;
}

/**
 * The orders bar: each order as a button with its price (AP and morale) and, when disabled,
 * the reason. Skills sit beside the three orders.
 */
export function drawOrders(ctx, x, y, w, orders, selectedId, { time = 0 } = {}) {
  const h = 96;
  const n = Math.max(1, Math.min(orders.length, ORDERS.shown));
  const gap = ORDERS.gap;
  const bw = orderCardWidth(w, n);
  panel(ctx, x, y, Math.min(w, ORDERS.pad * 2 + n * (bw + gap) - gap), h);
  captionTracked(ctx, 'Orders', x + 12, y + 15);
  orders.slice(0, ORDERS.shown).forEach((order, i) => {
    const bx = x + ORDERS.pad + i * (bw + gap);
    const by = y + ORDERS.top;
    const enabled = order.enabled;
    const selected = order.id === selectedId;
    roundRect(ctx, bx, by, bw, 56, 9);
    ctx.fillStyle = selected ? PALETTE.ink : enabled ? withAlpha(PALETTE.paper, 0.9) : withAlpha(PALETTE.paperEdge, 0.5);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : enabled ? PALETTE.line : withAlpha(PALETTE.line, 0.5);
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    if (selected) {
      ctx.setLineDash([4, 3]);
      ctx.lineDashOffset = -time / 80;
      roundRect(ctx, bx - 3, by - 3, bw + 6, 62, 11);
      ctx.strokeStyle = withAlpha(PALETTE.gold, 0.8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const color = selected ? PALETTE.paper : enabled ? PALETTE.ink : withAlpha(PALETTE.inkSoft, 0.6);
    text(ctx, order.name, bx + bw / 2, by + 20, { size: 11, weight: 800, color, align: 'center' });
    text(ctx, order.detail, bx + bw / 2, by + 38, { size: 9, weight: 600, color: selected ? withAlpha(PALETTE.paper, 0.7) : PALETTE.inkSoft, align: 'center', mono: true });
    if (!enabled) {
      text(ctx, 'unavailable', bx + bw / 2, by + 49, { size: 8, weight: 700, color: withAlpha(PALETTE.red, 0.8), align: 'center' });
    }
  });
  const hint = orders.length > 7 ? `+${orders.length - 7}` : '';
  if (hint) text(ctx, hint, x + w - 16, y + 15, { size: 10, weight: 800, color: PALETTE.inkSoft, align: 'right' });
  return h;
}

/** Morale and the flood gauge: six terraces, the open ones filled, held rounds noted. */
export function drawFloodPanel(ctx, x, y, w, board, { morale = 0, maxMorale = MORALE.max } = {}) {
  const h = 128;
  panel(ctx, x, y, w, h);
  captionTracked(ctx, 'Floodgate', x + 12, y + 16);
  text(ctx, `terrace ${board.floodLevel} / 6`, x + w - 12, y + 16, { size: 10, weight: 800, color: PALETTE.waterInk, align: 'right', mono: true });
  // Six bars, filled from the bottom: the flood climbs the terraces.
  for (let i = 0; i < 6; i += 1) {
    const bx = x + 14 + i * ((w - 28) / 6);
    const bw = (w - 28) / 6 - 6;
    const open = i < board.floodLevel;
    roundRect(ctx, bx, y + 30, bw, 34, 4);
    ctx.fillStyle = open ? withAlpha(PALETTE.waterDeep, 0.75) : withAlpha(PALETTE.paperEdge, 0.9);
    ctx.fill();
    ctx.strokeStyle = open ? PALETTE.waterInk : PALETTE.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    if (open) {
      ctx.save();
      roundRect(ctx, bx, y + 30, bw, 34, 4);
      ctx.clip();
      ctx.strokeStyle = withAlpha(PALETTE.white, 0.5);
      for (let k = 0; k < 3; k += 1) {
        ctx.beginPath();
        ctx.moveTo(bx - 4, y + 38 + k * 9);
        ctx.quadraticCurveTo(bx + bw / 2, y + 34 + k * 9, bx + bw + 4, y + 38 + k * 9);
        ctx.stroke();
      }
      ctx.restore();
    }
    text(ctx, `${i + 1}`, bx + bw / 2, y + 72, { size: 9, weight: 700, color: open ? PALETTE.waterInk : PALETTE.inkSoft, align: 'center', mono: true });
  }
  text(ctx, board.heldRounds > 0 ? `HELD ${board.heldRounds} round${board.heldRounds === 1 ? '' : 's'}` : 'opens at round end', x + 12, y + 92, { size: 9, weight: 800, color: board.heldRounds > 0 ? PALETTE.goldDark : PALETTE.inkSoft });
  caption(ctx, 'Morale', x + 12, y + 112);
  roundRect(ctx, x + 62, y + 107, w - 74, 9, 4.5);
  ctx.fillStyle = withAlpha(PALETTE.ink, 0.12);
  ctx.fill();
  roundRect(ctx, x + 62, y + 107, Math.max(4, (w - 74) * (morale / maxMorale)), 9, 4.5);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  text(ctx, `${morale} / ${maxMorale}`, x + w - 12, y + 112, { size: 9, weight: 800, color: PALETTE.inkSoft, align: 'right', mono: true });
  return h;
}

/** The boss telegraph: who, what, and the rounds left, in the boss's own red. */
export function drawBossPanel(ctx, x, y, w, boss) {
  if (!boss) return 0;
  const h = 76;
  panel(ctx, x, y, w, h, { edge: withAlpha(PALETTE.red, 0.55), fill: '#fbf0ea' });
  captionTracked(ctx, 'Boss telegraph', x + 12, y + 16, PALETTE.redDark);
  text(ctx, boss.name, x + 12, y + 34, { size: 13, weight: 800 });
  text(ctx, boss.slam.name, x + 12, y + 52, { size: 11, weight: 700, color: PALETTE.redDark });
  text(ctx, `in ${boss.roundsLeft} round${boss.roundsLeft === 1 ? '' : 's'} · ${boss.slam.damage} dmg · radius ${boss.slam.radius}`, x + 12, y + 67, { size: 9, weight: 700, color: PALETTE.inkSoft, mono: true });
  // Countdown pips.
  for (let i = 0; i < boss.telegraph; i += 1) {
    ctx.beginPath();
    ctx.arc(x + w - 22 - i * 14, y + 52, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < boss.roundsLeft ? PALETTE.red : withAlpha(PALETTE.red, 0.2);
    ctx.fill();
  }
  return h;
}

/** The battle log: the last few lines, the newest bright. */
export function drawLog(ctx, x, y, w, lines, max = 5) {
  const shown = lines.slice(-max);
  const h = 26 + shown.length * 17;
  panel(ctx, x, y, w, h);
  captionTracked(ctx, 'Ledger log', x + 12, y + 15);
  shown.forEach((line, i) => {
    const newest = i === shown.length - 1;
    const color = line.kind === 'flood' || line.kind === 'boss' ? PALETTE.waterInk : line.kind === 'win' ? PALETTE.jadeDark : line.kind === 'loss' ? PALETTE.redDark : line.kind === 'chain' ? PALETTE.goldDark : PALETTE.ink;
    text(ctx, `R${line.round}`, x + 12, y + 33 + i * 17, { size: 8, weight: 800, color: PALETTE.inkSoft, mono: true });
    text(ctx, line.text, x + 36, y + 33 + i * 17, { size: 10, weight: newest ? 700 : 500, color: newest ? color : withAlpha(PALETTE.ink, 0.75), alpha: newest ? 1 : 0.9 });
  });
  return h;
}

/** A hint line under the board: what the next click does. */
export function drawHint(ctx, x, y, w, message, key = null) {
  text(ctx, message, x, y, { size: 11, weight: 600, color: PALETTE.inkSoft });
  if (key) {
    chip(ctx, x + w - 96, y - 9, 96, 20, key, { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 10 });
  }
}

/** The footer counts: every content table's real length, in one mono line. */
export function drawFooter(ctx, width, height, extra = '') {
  const parts = [
    `${COUNTS.classes} CLASSES`,
    `${COUNTS.skills} SKILLS`,
    `${COUNTS.relics} RELICS`,
    `${COUNTS.runes} RUNES`,
    `${COUNTS.foes} FOES`,
    `${COUNTS.bosses} BOSSES`,
    `${COUNTS.maps} MAPS`,
    `${COUNTS.terrains} TERRAINS`,
    `${COUNTS.edicts} EDICTS`,
    `${COUNTS.medals} MEDALS`,
    `${COUNTS.acts} ACTS`,
    `${COUNTS.difficulties} DIFFICULTIES`,
  ];
  text(ctx, parts.join('  ·  '), 20, height - 12, { size: 8.5, weight: 700, color: PALETTE.inkSoft, mono: true });
  if (extra) text(ctx, extra, width - 20, height - 12, { size: 8.5, weight: 700, color: PALETTE.inkSoft, align: 'right', mono: true });
}

/** The victory ledger numerals: big, tabular, one per column. */
export function statColumn(ctx, x, y, w, big, label, sub = '') {
  text(ctx, big, x, y, { size: 26, weight: 900, color: PALETTE.ink, align: 'center' });
  caption(ctx, label, x, y + 20, PALETTE.inkSoft);
  if (sub) text(ctx, sub, x, y + 34, { size: 9, weight: 600, color: PALETTE.inkSoft, align: 'center' });
  void w;
}

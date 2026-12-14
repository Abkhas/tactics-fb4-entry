// The screens around a battle: the title, the campaign road, the camp, and the victory
// ledger. Each one is a full 1280x720 scene drawn from the run's plain data, so the same
// function serves the live game and a screenshot.

import { PALETTE } from '../config.js';
import { ACTS } from '../data/acts.js';
import { CLASSES } from '../data/classes.js';
import { DIFFICULTIES, DIFFICULTY_IDS } from '../data/difficulties.js';
import { MAPS, mapsOfAct } from '../data/maps.js';
import { MEDALS, TIERS } from '../data/medals.js';
import { RELICS } from '../data/relics.js';
import { RUNES } from '../data/runes.js';
import { chip, drawBackdrop, roundRect, text, withAlpha } from './draw.js';
import { captionTracked, drawFooter, panel, statColumn } from './hud.js';

const RAIL = 280;

/** Break a sentence into lines of at most `max` characters, on word bounds. */
function wrapLines(value, max) {
  const lines = [];
  let line = '';
  for (const word of value.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const LAYOUT = { rail: RAIL, boardX: 624 };

function title(ctx, x, y, big, small, color = PALETTE.ink) {
  ctx.save();
  ctx.font = `900 ${big}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textBaseline = 'middle';
  const w = ctx.measureText('FLOODGATE').width;
  ctx.fillStyle = color;
  ctx.fillText('FLOODGATE', x, y);
  ctx.fillStyle = PALETTE.goldDark;
  ctx.fillText('LEDGER', x + w + big * 0.22, y);
  ctx.restore();
  if (small) {
    ctx.save();
    ctx.font = `600 ${small}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText('a turn-based tactics game of the terraced valley', x + 2, y + big * 0.62);
    ctx.restore();
  }
}

/** The title screen: the name, the flood's one line, difficulty chips and the start key. */
export function drawTitle(ctx, { width, height, difficulty = 'steady', time = 0 }) {
  drawBackdrop(ctx, width, height, time);
  // A small stylised valley in the corner.
  ctx.save();
  ctx.translate(width - 300, 210);
  ctx.globalAlpha = 0.85;
  for (let i = 5; i >= 0; i -= 1) {
    roundRect(ctx, -260 + i * 26, i * 26, 520 - i * 52, 26, 4);
    ctx.fillStyle = i % 2 === 0 ? '#cfe6b8' : '#a7d47a';
    ctx.fill();
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.18);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  roundRect(ctx, -240, 6, 480, 16, 4);
  ctx.fillStyle = withAlpha(PALETTE.water, 0.85);
  ctx.fill();
  ctx.restore();
  title(ctx, 80, 250, 76, 16);
  ctx.save();
  ctx.font = '500 17px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The gate opens one terrace each round. Push the mire into the water.', 82, 330);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Hold the gate to buy a round. Chain the pushes for more.', 82, 358);
  ctx.restore();
  captionTracked(ctx, 'Difficulty', 82, 420);
  DIFFICULTY_IDS.forEach((id, i) => {
    const d = DIFFICULTIES[id];
    const bx = 82 + i * 150;
    const on = id === difficulty;
    chip(ctx, bx, 436, 140, 34, d.name, { fill: on ? PALETTE.ink : PALETTE.paper, edge: on ? PALETTE.gold : PALETTE.line, color: on ? PALETTE.paper : PALETTE.ink, size: 12, weight: 800 });
    if (on) {
      ctx.save();
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText(d.note.slice(0, 46), bx, 486);
      ctx.restore();
    }
  });
  chip(ctx, 82, 530, 232, 42, 'PRESS ENTER · BEGIN THE RUN', { fill: PALETTE.gold, edge: PALETTE.goldDark, color: PALETTE.ink, size: 12, weight: 900 });
  captionTracked(ctx, '← → change difficulty   ·   Enter begin   ·   C continue a saved run', 82, 596, PALETTE.inkSoft);
  drawFooter(ctx, width, height, 'v1.0');
}

/** The campaign road: the 24 maps in three act columns, cleared and current ones marked. */
export function drawCampaign(ctx, { width, height, run, time = 0 }) {
  drawBackdrop(ctx, width, height, time);
  title(ctx, 32, 58, 34, 0);
  captionTracked(ctx, `${run.marks} marks · ${DIFFICULTIES[run.difficulty]?.name ?? run.difficulty} · ${run.party.length} in the party`, width - 32, 40, PALETTE.inkSoft, 'right');
  text(ctx, `${run.clears.length} / 24 maps cleared`, width - 32 - 260, 58, { size: 13, weight: 800, color: PALETTE.ink });
  [1, 2, 3].forEach((act, i) => {
    const x = 60 + i * 400;
    const y = 120;
    const actMaps = mapsOfAct(act);
    panel(ctx, x, y, 360, 500);
    text(ctx, ACTS[act].name, x + 16, y + 24, { size: 14, weight: 900, color: PALETTE.ink });
    const brief = wrapLines(ACTS[act].briefing, 72);
    if (brief.length > 2) {
      brief.length = 2;
      brief[1] = `${brief[1].replace(/\s+\S*$/, '')}…`;
    }
    brief.forEach((line, k) => text(ctx, line, x + 16, y + 44 + k * 12, { size: 9, weight: 500, color: PALETTE.inkSoft }));
    actMaps.forEach((mapId, k) => {
      const map = MAPS[mapId];
      const ny = y + 78 + k * 50;
      const cleared = run.clears.includes(mapId);
      const current = run.act === act && run.mapIndex === k && !run.finished;
      roundRect(ctx, x + 14, ny, 332, 40, 8);
      ctx.fillStyle = current ? withAlpha(PALETTE.gold, 0.22) : cleared ? withAlpha(PALETTE.jade, 0.18) : withAlpha(PALETTE.paperEdge, 0.45);
      ctx.fill();
      ctx.strokeStyle = current ? PALETTE.goldDark : cleared ? PALETTE.jadeDark : PALETTE.line;
      ctx.lineWidth = current ? 2 : 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 36, ny + 20, 10, 0, Math.PI * 2);
      ctx.fillStyle = map.kind === 'boss' ? PALETTE.red : map.kind === 'elite' ? PALETTE.plum : cleared ? PALETTE.jadeDark : PALETTE.inkSoft;
      ctx.fill();
      if (cleared) {
        ctx.strokeStyle = PALETTE.white;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + 31, ny + 20);
        ctx.lineTo(x + 35, ny + 25);
        ctx.lineTo(x + 42, ny + 14);
        ctx.stroke();
      }
      text(ctx, map.name, x + 54, ny + 15, { size: 11, weight: 800 });
      text(ctx, `${map.kind.toUpperCase()} · par ${map.par} · ${map.reward} base`, x + 54, ny + 29, { size: 8, weight: 700, color: PALETTE.inkSoft, mono: true });
      if (current) chip(ctx, x + 332 - 66, ny + 12, 58, 18, 'HERE', { fill: PALETTE.gold, edge: PALETTE.goldDark, color: PALETTE.ink, size: 9 });
    });
  });
  panel(ctx, 60, 636, 1160, 46);
  captionTracked(ctx, 'Party', 76, 659);
  run.party.forEach((member, i) => {
    const sheet = CLASSES[member.classId];
    ctx.beginPath();
    ctx.arc(150 + i * 172, 659, 12, 0, Math.PI * 2);
    ctx.fillStyle = sheet?.color ?? PALETTE.jade;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, `${member.name} · ${sheet?.name ?? member.classId} ${member.level}`, 168 + i * 172, 659, { size: 10, weight: 700 });
  });
  chip(ctx, 1040, 645, 166, 26, 'ENTER · TO THE CAMP', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 10 });
  drawFooter(ctx, width, height);
}

/** The camp: what the purse can buy between battles. */
export function drawCamp(ctx, { width, height, run, offers, message = '', time = 0 }) {
  drawBackdrop(ctx, width, height, time);
  title(ctx, 32, 58, 30, 0);
  captionTracked(ctx, `Camp · ${ACTS[run.act].short} · ${run.marks} marks`, width - 32, 40, PALETTE.inkSoft, 'right');
  text(ctx, ACTS[run.act].name, width - 32, 58, { size: 13, weight: 800, align: 'right' });
  captionTracked(ctx, 'Relics for the run', 32, 110);
  offers.relics.forEach((relic, i) => {
    const x = 32 + i * 300;
    const y = 126;
    panel(ctx, x, y, 284, 150, { edge: RELICS[relic.id]?.rarity === 'epic' ? PALETTE.plum : PALETTE.line });
    text(ctx, relic.name, x + 16, y + 24, { size: 14, weight: 900 });
    chip(ctx, x + 16, y + 38, 74, 18, relic.rarity, { fill: withAlpha(PALETTE.plum, 0.15), edge: PALETTE.plum, color: PALETTE.plum, size: 8 });
    relic.note.split(' ').reduce((lines, word) => {
      lines[lines.length - 1] = `${lines[lines.length - 1]} ${word}`.trim();
      if (lines[lines.length - 1].length > 34) lines.push('');
      return lines;
    }, ['']).filter(Boolean).forEach((line, k) => text(ctx, line, x + 16, y + 70 + k * 13, { size: 9, weight: 500, color: PALETTE.inkSoft }));
    chip(ctx, x + 16, y + 114, 86, 24, `${relic.price} MARKS`, { fill: PALETTE.gold, edge: PALETTE.goldDark, color: PALETTE.ink, size: 9 });
    chip(ctx, x + 112, y + 114, 74, 24, '1 · TAKE', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 9 });
  });
  captionTracked(ctx, 'Runes for the party', 32, 302);
  offers.runes.forEach((rune, i) => {
    const x = 32 + i * 300;
    const y = 318;
    panel(ctx, x, y, 284, 126);
    text(ctx, rune.name, x + 16, y + 24, { size: 13, weight: 900 });
    chip(ctx, x + 16, y + 38, 74, 18, rune.slot, { fill: withAlpha(PALETTE.water, 0.25), edge: PALETTE.waterInk, color: PALETTE.waterInk, size: 8 });
    text(ctx, rune.note, x + 16, y + 70, { size: 9, weight: 500, color: PALETTE.inkSoft });
    chip(ctx, x + 16, y + 90, 86, 24, `${rune.price} MARKS`, { fill: PALETTE.gold, edge: PALETTE.goldDark, color: PALETTE.ink, size: 9 });
    chip(ctx, x + 112, y + 90, 74, 24, '2 · TAKE', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 9 });
  });
  captionTracked(ctx, 'Recruits', 32, 470);
  offers.recruits.forEach((recruit, i) => {
    const x = 32 + i * 300;
    const y = 486;
    panel(ctx, x, y, 284, 100);
    ctx.beginPath();
    ctx.arc(x + 30, y + 30, 16, 0, Math.PI * 2);
    ctx.fillStyle = recruit.color;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, recruit.name, x + 54, y + 24, { size: 14, weight: 900 });
    text(ctx, `${recruit.role} · ${recruit.hp} HP · ${recruit.atk} ATK`, x + 54, y + 40, { size: 9, weight: 700, color: PALETTE.inkSoft, mono: true });
    chip(ctx, x + 16, y + 64, 86, 24, `${recruit.price} MARKS`, { fill: PALETTE.gold, edge: PALETTE.goldDark, color: PALETTE.ink, size: 9 });
    chip(ctx, x + 112, y + 64, 90, 24, '3 · RECRUIT', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 9 });
  });
  panel(ctx, 932, 110, 316, 476);
  captionTracked(ctx, 'The party', 948, 132);
  run.party.forEach((member, i) => {
    const sheet = CLASSES[member.classId];
    const y = 156 + i * 44;
    ctx.beginPath();
    ctx.arc(962, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = sheet?.color ?? PALETTE.jade;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, `${member.name} · ${sheet?.name ?? member.classId}`, 984, y - 5, { size: 11, weight: 800 });
    text(ctx, `LV ${member.level} · ${member.xp ?? 0}/${member.level * 2} xp · ${member.runes?.length ?? 0} runes`, 984, y + 9, { size: 8, weight: 700, color: PALETTE.inkSoft, mono: true });
  });
  captionTracked(ctx, 'Relics held', 948, 470);
  run.relics.slice(-6).forEach((id, i) => text(ctx, RELICS[id]?.name ?? id, 948 + (i % 2) * 156, 488 + Math.floor(i / 2) * 14, { size: 9, weight: 700, color: PALETTE.inkSoft }));
  captionTracked(ctx, 'Marks', 948, 556);
  text(ctx, `${run.marks}`, 1010, 556, { size: 16, weight: 900 });
  if (message) chip(ctx, 32, 610, 520, 30, message, { fill: withAlpha(PALETTE.jade, 0.3), edge: PALETTE.jadeDark, color: PALETTE.ink, size: 10 });
  chip(ctx, 932, 610, 316, 30, 'ENTER · NEXT BATTLE', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 11 });
  drawFooter(ctx, width, height);
}

/** The victory ledger: what the battle paid, in exact numbers. */
export function drawVictory(ctx, { width, height, battle, map, run, marks, medals = [], time = 0 }) {
  drawBackdrop(ctx, width, height, time);
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = PALETTE.jade;
  ctx.beginPath();
  ctx.arc(width / 2, 200, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, 'THE LEDGER BALANCES', width / 2, 96, { size: 40, weight: 900, align: 'center' });
  text(ctx, `${map.name} · cleared in ${battle.result.rounds} rounds`, width / 2, 134, { size: 14, weight: 600, color: PALETTE.inkSoft, align: 'center' });
  panel(ctx, 120, 168, width - 240, 190);
  const cols = [
    [`${battle.result.rounds}`, 'ROUNDS', `par ${map.par}`],
    [`${battle.result.kills}`, 'KILLS', `${battle.units.filter((u) => u.side === 'mire').length} in the mire`],
    [`${battle.result.bestChain}`, 'BEST CHAIN', 'links'],
    [`${battle.result.floodCombos}`, 'FLOOD COMBO', 'pushed in'],
    [`${battle.result.held}`, 'GATE HELD', 'rounds'],
    [`+${marks}`, 'MARKS', `${run.marks} in the purse`],
  ];
  cols.forEach(([big, label, sub], i) => {
    statColumn(ctx, 190 + i * ((width - 380) / 5), 210, 0, big, label, sub);
    if (i < cols.length - 1) {
      ctx.strokeStyle = withAlpha(PALETTE.line, 0.7);
      ctx.beginPath();
      ctx.moveTo(190 + i * ((width - 380) / 5) + (width - 380) / 10, 196);
      ctx.lineTo(190 + i * ((width - 380) / 5) + (width - 380) / 10, 330);
      ctx.stroke();
    }
  });
  chip(ctx, width / 2 - 90, 326, 180, 26, battle.result.flawless ? 'FLAWLESS · DRY LEDGER' : 'CLEARED', { fill: battle.result.flawless ? PALETTE.jade : PALETTE.paperEdge, edge: battle.result.flawless ? PALETTE.jadeDark : PALETTE.line, color: PALETTE.ink, size: 10 });
  captionTracked(ctx, 'Medals earned', 120, 392);
  if (medals.length === 0) text(ctx, 'none this battle', 120, 414, { size: 11, weight: 600, color: PALETTE.inkSoft });
  medals.slice(0, 4).forEach((id, i) => {
    const medal = MEDALS[id];
    if (!medal) return;
    const x = 120 + i * 250;
    panel(ctx, x, 404, 236, 44);
    ctx.beginPath();
    ctx.arc(x + 22, 426, 10, 0, Math.PI * 2);
    ctx.fillStyle = TIERS[medal.tier].color;
    ctx.fill();
    text(ctx, medal.name, x + 40, 420, { size: 11, weight: 800 });
    text(ctx, medal.tier, x + 40, 434, { size: 8, weight: 700, color: PALETTE.inkSoft });
  });
  panel(ctx, 120, 470, width - 240, 92);
  captionTracked(ctx, 'The next map', 136, 492);
  text(ctx, nextName(run), 136, 514, { size: 16, weight: 900 });
  text(ctx, `${run.clears.length}/24 maps cleared · act ${run.act} · ${DIFFICULTIES[run.difficulty]?.name ?? run.difficulty}`, 136, 536, { size: 10, weight: 700, color: PALETTE.inkSoft, mono: true });
  chip(ctx, width - 320, 496, 180, 32, 'ENTER · THE CAMP', { fill: PALETTE.ink, edge: null, color: PALETTE.paper, size: 11 });
  drawFooter(ctx, width, height);
}

function nextName(run) {
  const actMaps = mapsOfAct(run.act);
  const id = actMaps[run.mapIndex];
  return id && MAPS[id] ? `${MAPS[id].name} · ${ACTS[run.act].short}` : 'The road is complete.';
}

export { RAIL };

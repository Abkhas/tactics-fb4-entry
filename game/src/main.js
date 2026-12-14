// FLOODGATE LEDGER: the game. One canvas at a fixed 1280x720 logical size, the screens in
// screens.js and battleview.js, the rules in core/, and this file as the driver: the run, the
// current battle, the selection, the mire's turn, the save, and the `?shot=` still mode.

import { VIEW } from './config.js';
import { DIFFICULTY_IDS, DIFFICULTIES } from './data/difficulties.js';
import { SKILLS } from './data/skills.js';
import { aiStep, activeUnit, createBattle, doHoldGate, doMove, doShove, doSkill, doStrike, nextTurn, ordersFor, previewShove, previewStrike, tileOf } from './core/battle.js';
import { linkBattle } from './core/linker.js';
import { tileDistance } from './core/iso.js';
import { applyDefeat, applyVictory, buy, campOffers, currentMap, loadRun, newRun, partyForBattle, runForBattle, saveRun } from './core/campaign.js';
import { drawBattleView, BATTLE_LAYOUT } from './render/battleview.js';
import { drawCamp, drawCampaign, drawTitle, drawVictory } from './render/screens.js';
import { attachInput, makeBoardAt } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = {
  screen: 'title',
  difficulty: 'steady',
  run: null,
  battle: null,
  selection: null,
  hover: null,
  preview: null,
  target: null,
  hint: '',
  hintKey: null,
  message: '',
  time: 0,
  nextAi: 0,
  endAt: 0,
  reward: null,
  offers: null,
  shot: null,
};

/* ------------------------------------------------------------------ sizing */

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${Math.round((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - VIEW.height * scale) / 2)}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/* ------------------------------------------------------------------- run flow */

function beginRun(run) {
  state.run = run;
  state.screen = 'campaign';
  state.message = '';
}

function enterCamp() {
  state.screen = 'camp';
  state.offers = campOffers(state.run);
  state.message = '';
}

function startBattle() {
  const run = state.run;
  const map = currentMap(run);
  const battle = createBattle(linkBattle({ map, party: partyForBattle(run), run: runForBattle(run) }), Math.floor(Math.random() * 100000));
  state.battle = battle;
  state.screen = 'battle';
  state.selection = null;
  state.preview = null;
  state.target = null;
  state.hint = 'Click one of your units, then an order.';
  state.hintKey = 'LMB · select';
  state.nextAi = 0;
  state.endAt = 0;
  announce(`Round 1, ${map.name}. The floodgate is at terrace ${battle.board.floodLevel}.`);
}

function finishBattle() {
  const { battle, run } = state;
  const map = battle.map;
  if (battle.phase === 'won') {
    state.reward = applyVictory(run, battle, map);
    state.screen = 'victory';
    saveRun(run);
  } else {
    applyDefeat(run);
    state.screen = 'campaign';
    state.message = 'The mire holds the terrace. The run steps back one map.';
    saveRun(run);
  }
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

/* ------------------------------------------------------------------ selection */

function selectUnit(unit) {
  state.selection = { unit, orderId: null };
  state.preview = null;
  state.target = null;
  state.hint = `${unit.name} · ${unit.ap} AP. Pick an order.`;
  state.hintKey = `${unit.ap} AP`;
  announce(`${unit.name}, ${unit.hp} of ${unit.maxHp} HP, ${unit.ap} AP, morale ${unit.morale}.`);
}

function clearOrder() {
  if (!state.selection) return;
  state.selection.orderId = null;
  state.preview = null;
  state.target = null;
}

function afterAction() {
  const { battle } = state;
  if (battle.phase === 'won' || battle.phase === 'lost') {
    state.endAt = state.time + 900;
    return;
  }
  const unit = state.selection?.unit;
  if (!unit || unit.ap <= 0 || !unit.alive) {
    endTurn();
    return;
  }
  state.hint = `${unit.name} · ${unit.ap} AP left.`;
}

function endTurn() {
  const { battle } = state;
  if (!battle || battle.phase === 'won' || battle.phase === 'lost') return;
  state.selection = null;
  state.preview = null;
  state.target = null;
  nextTurn(battle);
  state.nextAi = state.time + 380;
  if (battle.phase === 'enemy') {
    state.hint = 'The mire moves.';
    state.hintKey = 'AI';
  } else {
    const unit = activeUnit(battle);
    state.hint = unit ? `${unit.name} is next.` : '';
    state.hintKey = unit ? 'LMB · select' : null;
  }
}

function previewFor(unit, orderId, target) {
  if (!target) return null;
  if (orderId === 'strike') return previewStrike(battle(), unit, target);
  if (orderId === 'shove') return previewShove(battle(), unit, target);
  const skill = SKILLS[orderId];
  if (skill) return previewStrike(battle(), unit, target, skill);
  return null;
}

function battle() {
  return state.battle;
}

/* ------------------------------------------------------------------- actions */

function chooseOrder(index) {
  const { battle } = state;
  const unit = state.selection?.unit;
  if (!battle || !unit) return;
  const orders = ordersFor(battle, unit);
  const order = orders[index];
  if (!order) return;
  if (!order.enabled) {
    state.hint = `${order.name} is unavailable right now.`;
    return;
  }
  if (order.id === 'gate') {
    doHoldGate(battle, unit);
    afterAction();
    return;
  }
  if (order.skill && order.skill.target === 'self') {
    doSkill(battle, unit, order.id, tileOf(battle, unit), unit);
    afterAction();
    return;
  }
  state.selection.orderId = order.id;
  const skill = order.skill;
  const target = skill?.target === 'ally' ? 'an ally' : skill?.target === 'tile' ? 'a tile' : 'a target';
  state.hint = `${order.name}: click ${target}.`;
  state.hintKey = 'LMB · target';
}

function resolveOn(tile) {
  const { battle } = state;
  const unit = state.selection?.unit;
  const orderId = state.selection?.orderId;
  if (!battle || !unit || !orderId || !tile) return;
  const target = tile.unit;
  const range = SKILLS[orderId]?.range ?? 1;
  const dist = tileDistance(tileOf(battle, unit), tile);
  if (orderId === 'strike' || orderId === 'shove') {
    if (!target || target.side !== 'mire') return;
    if (dist > 1) {
      state.hint = 'Too far: strike and shove reach one tile.';
      return;
    }
    if (orderId === 'strike') doStrike(battle, unit, target);
    else doShove(battle, unit, target);
    afterAction();
    return;
  }
  const skill = SKILLS[orderId];
  if (!skill) return;
  if (skill.target === 'ally') {
    if (!target || target.side !== 'ledger') return;
    doSkill(battle, unit, orderId, tile, target);
    afterAction();
    return;
  }
  if (skill.target === 'tile') {
    doSkill(battle, unit, orderId, tile, target ?? null);
    afterAction();
    return;
  }
  if (!target || target.side !== 'mire') return;
  if (dist > skill.range) {
    state.hint = `${skill.name} reaches ${skill.range} tiles.`;
    return;
  }
  doSkill(battle, unit, orderId, tile, target);
  afterAction();
}

function clickTile(tile) {
  const { battle } = state;
  if (!battle || !tile) return;
  const unit = tile.unit;
  const active = activeUnit(battle);
  const selected = state.selection?.unit;
  if (selected && state.selection.orderId) {
    const isTarget = unit && (unit.side === 'mire' || SKILLS[state.selection.orderId]?.target === 'ally');
    const isTile = SKILLS[state.selection.orderId]?.target === 'tile';
    if (isTarget || (isTile && !unit)) {
      resolveOn(tile);
      return;
    }
  }
  if (unit && unit.side === 'ledger' && unit === active) {
    selectUnit(unit);
    return;
  }
  if (unit && unit.side === 'mire' && selected) {
    state.target = unit;
    state.preview = previewFor(selected, state.selection.orderId ?? 'strike', unit);
    return;
  }
  if (!unit && selected && selected === active) {
    const cost = doMove(battle, selected, tile);
    if (cost !== null) {
      state.hint = `${selected.name} moved (${cost} move).`;
      const orders = ordersFor(battle, selected);
      if (orders.every((o) => !o.enabled)) endTurn();
    }
  }
}

function hoverTile(tile) {
  state.hover = tile;
  if (!tile) return;
  const { battle } = state;
  if (!battle || !state.selection?.unit) return;
  const selected = state.selection.unit;
  if (tile.unit && tile.unit.side === 'mire') {
    state.target = tile.unit;
    state.preview = previewFor(selected, state.selection.orderId ?? 'strike', tile.unit);
  } else {
    state.target = null;
    state.preview = null;
  }
}

/* ------------------------------------------------------------------- screens */

function key(keyName) {
  const { screen } = state;
  if (screen === 'title') {
    if (keyName === 'Enter') beginRun(newRun({ difficulty: state.difficulty }));
    else if (keyName === 'ArrowLeft' || keyName === 'ArrowRight') {
      const i = DIFFICULTY_IDS.indexOf(state.difficulty);
      const next = (i + (keyName === 'ArrowRight' ? 1 : DIFFICULTY_IDS.length - 1)) % DIFFICULTY_IDS.length;
      state.difficulty = DIFFICULTY_IDS[next];
    } else if (keyName === 'c' || keyName === 'C') {
      const run = loadRun();
      if (run) beginRun(run);
    }
    return;
  }
  if (screen === 'campaign') {
    if (keyName === 'Enter') {
      if (state.run.finished) beginRun(newRun({ difficulty: state.run.difficulty }));
      else enterCamp();
    }
    return;
  }
  if (screen === 'camp') {
    if (keyName === 'Enter') startBattle();
    else if (keyName === '1') take('relic');
    else if (keyName === '2') take('rune');
    else if (keyName === '3') take('recruit');
    return;
  }
  if (screen === 'battle') {
    if (keyName === 'Escape') clearOrder();
    else if (keyName === 'Enter' || keyName === ' ') {
      if (state.battle?.phase === 'player') endTurn();
    } else if (/^[1-7]$/.test(keyName)) chooseOrder(Number(keyName) - 1);
    return;
  }
  if (screen === 'victory') {
    if (keyName === 'Enter') {
      state.screen = 'campaign';
      state.reward = null;
      enterCamp();
    }
  }
}

function take(kind) {
  const run = state.run;
  const offers = state.offers;
  if (!offers) return;
  let id = null;
  if (kind === 'relic') id = offers.relics.find((r) => run.marks >= r.price && !run.relics.includes(r.id))?.id ?? null;
  if (kind === 'rune') id = offers.runes.find((r) => run.marks >= r.price)?.id ?? null;
  if (kind === 'recruit') id = offers.recruits.find((r) => run.marks >= r.price && run.party.length < 6)?.id ?? null;
  if (!id) {
    state.message = 'Nothing there the purse can take.';
    return;
  }
  const line = buy(run, kind, id);
  state.message = line ?? 'The purse is short.';
  saveRun(run);
}

/* --------------------------------------------------------------------- draw */

function drawBattle() {
  const { battle } = state;
  if (!battle) return;
  const selected = state.selection?.unit ?? null;
  const unit = selected;
  const orders = unit && battle.phase === 'player' ? ordersFor(battle, unit) : [];
  const preview = state.preview ?? (selected && state.target ? previewFor(selected, state.selection?.orderId ?? 'strike', state.target) : null);
  const shove = preview && selected && state.target ? previewShove(battle, selected, state.target, SKILLS[state.selection?.orderId]?.push ?? 1) : null;
  const tag = preview && state.target
    ? [
        { text: `${preview.terms.hit}% HIT`, size: 14, weight: 900 },
        { text: `${preview.damage.lo}–${preview.damage.hi} DMG · ${preview.verdict}`, size: 11, weight: 700 },
        ...(shove && shove.links > 0 ? [{ text: `${shove.links} LINKS · +${shove.water} WATER`, size: 10, weight: 600, color: '#f0b53f' }] : []),
      ]
    : null;

  drawBattleView(ctx, {
    battle,
    selection: state.selection,
    preview,
    target: state.target,
    orders,
    tag,
    hover: state.hover,
    hoverUnit: state.hover?.unit ?? null,
    hint: state.hint,
    hintKey: state.hintKey,
    marks: state.run?.marks ?? 0,
    difficulty: state.run?.difficulty ?? 'steady',
    mapName: battle.map?.name ?? '',
    actName: battle.map ? `ACT ${battle.map.act}` : '',
    telegraph: battle.boss?.alive ? { centre: { col: battle.boss.col, row: battle.boss.row }, radius: battle.boss.slam?.radius ?? 4 } : null,
    time: state.time,
  });
}

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.shot) {
    const shot = state.shot;
    if (shot.screen === 'battle') {
      drawBattleView(ctx, shot);
    } else if (shot.screen === 'campaign') {
      drawCampaign(ctx, { width: VIEW.width, height: VIEW.height, run: shot.run, time: state.time });
    } else if (shot.screen === 'camp') {
      drawCamp(ctx, { width: VIEW.width, height: VIEW.height, run: shot.run, offers: shot.offers, message: shot.message, time: state.time });
    } else if (shot.screen === 'victory') {
      drawVictory(ctx, { width: VIEW.width, height: VIEW.height, battle: shot.battle, map: shot.map, run: shot.run, marks: shot.marks, medals: shot.medals, time: state.time });
    }
    ctx.restore();
    return;
  }
  if (state.screen === 'title') {
    drawTitle(ctx, { width: VIEW.width, height: VIEW.height, difficulty: state.difficulty, time: state.time });
  } else if (state.screen === 'campaign') {
    drawCampaign(ctx, { width: VIEW.width, height: VIEW.height, run: state.run, time: state.time });
  } else if (state.screen === 'camp') {
    drawCamp(ctx, { width: VIEW.width, height: VIEW.height, run: state.run, offers: state.offers, message: state.message, time: state.time });
  } else if (state.screen === 'battle') {
    drawBattle();
  } else if (state.screen === 'victory') {
    drawVictory(ctx, {
      width: VIEW.width,
      height: VIEW.height,
      battle: state.battle,
      map: state.battle.map,
      run: state.run,
      marks: state.reward?.marks ?? 0,
      medals: state.reward?.medals ?? [],
      time: state.time,
    });
  }
  ctx.restore();
}

/* --------------------------------------------------------------------- loop */

function update(now) {
  const { battle } = state;
  if (state.shot) return;
  if (state.screen === 'battle' && battle) {
    if (battle.phase === 'enemy' && now >= state.nextAi) {
      aiStep(battle);
      if (battle.phase === 'won' || battle.phase === 'lost') {
        state.endAt = now + 900;
      } else {
        nextTurn(battle);
        state.nextAi = now + 380;
        if (battle.phase === 'player') {
          const unit = activeUnit(battle);
          state.hint = unit ? `${unit.name} is next.` : '';
          state.hintKey = unit ? 'LMB · select' : null;
        }
      }
    }
    // The battle can also end on the player's own clock (a drowning at round end), not only after an AI step.
    if ((battle.phase === 'won' || battle.phase === 'lost') && !state.endAt) state.endAt = now + 900;
    if ((battle.phase === 'won' || battle.phase === 'lost') && now >= state.endAt) {
      finishBattle();
    }
  }
}

function frame(now) {
  state.time = now;
  update(now);
  draw();
  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------------- boot */

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  state.shot = stageShot(shotName) ?? { screen: 'campaign', run: newRun() };
} else {
  const origin = { x: BATTLE_LAYOUT.boardX, y: BATTLE_LAYOUT.boardY };
  const boardAt = makeBoardAt(() => state.battle?.board ?? null, () => origin);
  attachInput(canvas, {
    boardAt: (x, y) => (state.screen === 'battle' ? boardAt(x, y) : null),
    onTile: (tile) => {
      if (state.screen === 'battle') clickTile(tile);
    },
    onOrder: (index) => {
      if (state.screen === 'battle') chooseOrder(index);
    },
    onHover: (tile) => {
      if (state.screen === 'battle') hoverTile(tile);
    },
    onKey: key,
    orderBar: {
      x: BATTLE_LAYOUT.left,
      y: BATTLE_LAYOUT.ordersY,
      width: VIEW.width - BATTLE_LAYOUT.left * 2,
      count: () => {
        const unit = state.selection?.unit;
        return state.battle && unit ? ordersFor(state.battle, unit).length : 0;
      },
    },
  });
}

window.addEventListener('resize', () => {
  resize();
  draw();
});

resize();
requestAnimationFrame((now) => {
  state.time = now;
  draw();
  if (!state.shot || params.get('animate') === '1') requestAnimationFrame(frame);
});

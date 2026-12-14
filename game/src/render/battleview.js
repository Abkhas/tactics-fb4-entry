// The battle view: the valley in the middle, the reading rail on the left (turn order, the
// unit card, the HIT breakdown, the damage), the washing rail on the right (the flood, the
// boss, the log), the orders bar across the bottom and the footer counts.

import { VIEW } from '../config.js';
import { drawBoard } from './draw.js';
import {
  drawBossPanel,
  drawDamagePanel,
  drawFloodPanel,
  drawFooter,
  drawHeader,
  drawHitPanel,
  drawHint,
  drawLog,
  drawOrderStrip,
  drawOrders,
  drawUnitCard,
} from './hud.js';
import { centreOf } from './draw.js';

export const BATTLE_LAYOUT = {
  left: 12,
  rail: 260,
  boardX: 624,
  boardY: 96,
  right: 1008,
  ordersY: 560,
};

/**
 * Draw one battle screen. `view` holds {battle, selection, preview, target, hover,
 * hoverUnit, hint, hintKey, time, round, marks, difficulty, mapName, actName}.
 */
export function drawBattleView(ctx, view) {
  const { battle, time = 0 } = view;
  const L = BATTLE_LAYOUT;
  const origin = { x: L.boardX, y: L.boardY };
  const selected = view.selection?.unit ?? null;

  drawHeader(ctx, {
    mapName: view.mapName ?? battle.map?.name ?? '',
    actName: view.actName ?? '',
    round: battle.round,
    marks: view.marks ?? 0,
    difficulty: view.difficulty ?? battle.difficultyId ?? 'steady',
    width: VIEW.width,
  });

  drawBoard(ctx, battle.board, origin, {
    selected,
    target: view.target ?? null,
    hover: view.hover ?? null,
    hoverUnit: view.hoverUnit ?? null,
    path: view.preview?.pushPath ?? view.path ?? null,
    telegraph: view.telegraph ?? null,
    tag: view.tag ?? null,
    tagCentre: view.target ? centreOf(origin, battle.board.at(view.target.col, view.target.row) ?? view.target) : null,
    time,
  });

  let y = 84;
  drawOrderStrip(ctx, L.left, y, L.rail, battle);
  y += 88;
  if (selected) {
    drawUnitCard(ctx, L.left, y, L.rail, selected);
    y += 100;
  }
  if (view.preview && view.target) {
    y += drawHitPanel(ctx, L.left, y, L.rail, view.preview) + 8;
    y += drawDamagePanel(ctx, L.left, y, L.rail, view.target, view.preview) + 8;
  }

  let ry = 84;
  ry += drawFloodPanel(ctx, L.right, ry, L.rail, battle.board, { morale: selected?.morale ?? 0 }) + 10;
  if (battle.boss?.alive) ry += drawBossPanel(ctx, L.right, ry, L.rail, battle.boss) + 10;
  drawLog(ctx, L.right, ry, L.rail, battle.log, 5);

  const orders = view.orders ?? [];
  if (orders.length > 0) {
    drawOrders(ctx, L.left, L.ordersY, VIEW.width - L.left * 2, orders, view.selection?.orderId ?? null, { time });
  }
  if (view.hint) drawHint(ctx, 300, 528, 340, view.hint, view.hintKey);

  drawFooter(ctx, VIEW.width, VIEW.height, view.footer ?? '');
}

// The isometric renderer: the terraced valley, the flood, the units and every overlay the
// battle draws on the board (range, push path, telegraph, preview tags). Only shapes and text:
// layout and cards live in hud.js and screens.js.

import { BOARD, FONT, PALETTE } from '../config.js';
import { diamond, diamondPath, tileCentre } from '../core/iso.js';

/** Mix a hex colour toward white (t > 0) or black (t < 0). */
export function shade(hex, t) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const to = t >= 0 ? 255 : 0;
  const k = Math.abs(t);
  r = Math.round(r + (to - r) * k);
  g = Math.round(g + (to - g) * k);
  b = Math.round(b + (to - b) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, value, x, y, { size = 13, weight = 500, color = PALETTE.ink, align = 'left', mono = false, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${mono ? 'ui-monospace, Consolas, monospace' : FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
  ctx.restore();
}

export function chip(ctx, x, y, w, h, label, { fill = PALETTE.paper, edge = PALETTE.line, color = PALETTE.ink, size = 11, weight = 700 } = {}) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, label, x + w / 2, y + h / 2 + 0.5, { size, weight, color, align: 'center' });
}

/** The board's origin for a given screen width, so the valley stays centred. */
export function boardOrigin(view = 1280) {
  const width = (BOARD.cols + BOARD.rows) * (BOARD.tileW / 2);
  return { x: Math.round(view / 2 - width / 2 + BOARD.tileW / 2), y: 150 };
}

/** A tile's centre on screen. */
export function centreOf(origin, tile) {
  return tileCentre(origin, tile.col, tile.row, tile.elev);
}

/** Sort tiles back to front for drawing. */
function paintOrder(tiles) {
  return tiles.slice().sort((a, b) => a.col + a.row - (b.col + b.row) || a.elev - b.elev);
}

/**
 * Draw the whole valley. `ui` may hold {hover, selected, reach, path, telegraph, targets}.
 */
export function drawBoard(ctx, board, origin, ui = {}) {
  const floor = origin.y + (BOARD.rows + BOARD.cols) * (BOARD.tileH / 2) + 34;
  const order = paintOrder(board.tiles);
  for (const tile of order) {
    const centre = centreOf(origin, tile);
    drawColumn(ctx, tile, centre, floor);
  }
  for (const tile of order) {
    const centre = centreOf(origin, tile);
    drawTop(ctx, tile, centre);
  }
  if (ui.reach) {
    for (const key of ui.reach.keys()) {
      const [col, row] = key.split(',').map(Number);
      const tile = board.at(col, row);
      if (!tile) continue;
      const centre = centreOf(origin, tile);
      diamondPath(ctx, centre);
      ctx.fillStyle = withAlpha(PALETTE.jade, 0.38);
      ctx.fill();
      ctx.strokeStyle = withAlpha(PALETTE.jadeDark, 0.8);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  if (ui.telegraph) {
    const { centre: from, radius, color = PALETTE.red } = ui.telegraph;
    for (const tile of board.tiles) {
      const centre = centreOf(origin, tile);
      const dist = Math.max(Math.abs(tile.col - from.col), Math.abs(tile.row - from.row));
      if (dist > radius || dist === 0) continue;
      diamondPath(ctx, centre);
      ctx.fillStyle = withAlpha(color, dist % 2 === 0 ? 0.24 : 0.14);
      ctx.fill();
      ctx.strokeStyle = withAlpha(color, 0.55);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  if (ui.path && ui.path.length > 0) {
    for (const tile of ui.path) {
      const centre = centreOf(origin, tile);
      diamondPath(ctx, centre);
      ctx.fillStyle = withAlpha(PALETTE.gold, 0.4);
      ctx.fill();
      ctx.strokeStyle = PALETTE.goldDark;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawChevrons(ctx, ui.path.map((tile) => centreOf(origin, tile)));
  }
  if (ui.hover) {
    const centre = centreOf(origin, ui.hover);
    diamondPath(ctx, centre);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Units, back to front with the board.
  const units = board.tiles.filter((tile) => tile.unit).sort((a, b) => a.col + a.row - (b.col + b.row));
  for (const tile of units) {
    const centre = centreOf(origin, tile);
    const unit = tile.unit;
    const selected = ui.selected === unit;
    const target = ui.target === unit;
    drawUnit(ctx, unit, centre, { selected, target, hover: ui.hoverUnit === unit, time: ui.time ?? 0 });
  }
  if (ui.tag) drawTag(ctx, ui.tag, ui.tagCentre);
}

function drawColumn(ctx, tile, centre, floor) {
  const face = tile.terrain;
  const topY = centre.y;
  const bottomY = Math.min(floor, topY + 230);
  const hw = BOARD.tileW / 2;
  const hh = BOARD.tileH / 2;
  const left = { x: centre.x - hw, y: topY };
  const right = { x: centre.x + hw, y: topY };
  const bottom = { x: centre.x, y: topY + hh };
  const depth = bottomY - bottom.y;
  if (depth > 0) {
    // The two visible faces of the terrace wall.
    ctx.beginPath();
    ctx.moveTo(left.x, left.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.lineTo(bottom.x, bottom.y + depth);
    ctx.lineTo(left.x, left.y + depth);
    ctx.closePath();
    ctx.fillStyle = shade(face.fill, -0.24);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(right.x, right.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.lineTo(bottom.x, bottom.y + depth);
    ctx.lineTo(right.x, right.y + depth);
    ctx.closePath();
    ctx.fillStyle = shade(face.fill, -0.4);
    ctx.fill();
    // Terrace courses: thin lines down the wall.
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.14);
    ctx.lineWidth = 1;
    for (let y = 10; y < depth; y += 14) {
      ctx.beginPath();
      ctx.moveTo(left.x, left.y + y);
      ctx.lineTo(bottom.x, bottom.y + y);
      ctx.lineTo(right.x, right.y + y);
      ctx.stroke();
    }
  }
}

function drawTop(ctx, tile, centre) {
  const face = tile.terrain;
  diamondPath(ctx, centre);
  ctx.fillStyle = face.fill;
  ctx.fill();
  if (tile.water > 0) {
    diamondPath(ctx, centre);
    ctx.fillStyle = withAlpha(tile.depth === 'deep' ? PALETTE.waterDeep : PALETTE.water, tile.depth === 'deep' ? 0.72 : 0.5);
    ctx.fill();
    ctx.save();
    diamondPath(ctx, centre);
    ctx.clip();
    ctx.strokeStyle = withAlpha(PALETTE.white, 0.65);
    ctx.lineWidth = 1.4;
    for (let i = -1; i < 3; i += 1) {
      const y = centre.y + i * 9 + ((tile.col * 7 + tile.row * 3) % 5);
      ctx.beginPath();
      ctx.moveTo(centre.x - 18, y);
      ctx.quadraticCurveTo(centre.x, y - 5, centre.x + 18, y);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    drawPattern(ctx, tile, centre);
  }
  diamondPath(ctx, centre);
  ctx.strokeStyle = withAlpha(PALETTE.ink, 0.22);
  ctx.lineWidth = 1;
  ctx.stroke();
  if (tile.terrainId === 'floodgate') drawGate(ctx, centre, tile.water);
}

function drawPattern(ctx, tile, centre) {
  const id = tile.terrainId;
  ctx.save();
  diamondPath(ctx, centre);
  ctx.clip();
  const ink = withAlpha(PALETTE.ink, 0.16);
  if (id === 'paddy' || id === 'terrace' || id === 'fallow' || id === 'mudflat') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(centre.x - 22 + Math.abs(i) * 6, centre.y + i * 6);
      ctx.lineTo(centre.x + 22 - Math.abs(i) * 6, centre.y + i * 6);
      ctx.stroke();
    }
  } else if (id === 'stone' || id === 'stairs' || id === 'scaffold') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(centre.x + i * 14 - 8, centre.y - 4);
      ctx.lineTo(centre.x + i * 14 + 8, centre.y + 4);
      ctx.stroke();
    }
  } else if (id === 'reedbed') {
    ctx.strokeStyle = withAlpha(PALETTE.jadeDark, 0.7);
    ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i += 1) {
      const x = centre.x + i * 9;
      ctx.beginPath();
      ctx.moveTo(x, centre.y + 8);
      ctx.quadraticCurveTo(x + 2, centre.y - 2, x + 4, centre.y - 9);
      ctx.stroke();
    }
  } else if (id === 'sandbag') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(centre.x - 16 + i * 4, centre.y - 2 + i * 5);
      ctx.lineTo(centre.x + 16 - i * 4, centre.y - 2 + i * 5);
      ctx.stroke();
    }
  } else if (id === 'shrine') {
    ctx.fillStyle = withAlpha(PALETTE.red, 0.8);
    ctx.fillRect(centre.x - 1, centre.y - 12, 2, 12);
    ctx.fillRect(centre.x - 9, centre.y - 11, 18, 2);
    ctx.fillRect(centre.x - 6, centre.y - 6, 12, 2);
  } else if (id === 'watchpost') {
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centre.x, centre.y + 8);
    ctx.lineTo(centre.x, centre.y - 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(centre.x, centre.y - 14);
    ctx.lineTo(centre.x + 12, centre.y - 10);
    ctx.lineTo(centre.x, centre.y - 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The gate: two posts, a lintel and a wheel, taller when the flood is high. */
function drawGate(ctx, centre, water) {
  const x = centre.x;
  const y = centre.y;
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = shade(PALETTE.gold, 0.15);
  ctx.fillRect(x - 13, y - 26, 5, 30);
  ctx.fillRect(x + 8, y - 26, 5, 30);
  ctx.fillRect(x - 17, y - 31, 34, 6);
  ctx.strokeRect(x - 13, y - 26, 5, 30);
  ctx.strokeRect(x + 8, y - 26, 5, 30);
  ctx.strokeRect(x - 17, y - 31, 34, 6);
  // The wheel.
  ctx.beginPath();
  ctx.arc(x, y - 13, 7, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldDark;
  for (let i = 0; i < 4; i += 1) {
    const a = (Math.PI / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * 7, y - 13 - Math.sin(a) * 7);
    ctx.lineTo(x + Math.cos(a) * 7, y - 13 + Math.sin(a) * 7);
    ctx.stroke();
  }
  if (water > 0) {
    ctx.fillStyle = withAlpha(PALETTE.waterDeep, 0.5);
    ctx.fillRect(x - 15, y + 2, 30, 6);
  }
  ctx.restore();
}

/** Arrow heads along a push path. */
function drawChevrons(ctx, points) {
  ctx.save();
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.fillStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const prev = i === 0 ? null : points[i - 1];
    const dx = prev ? p.x - prev.x : 0;
    const dy = prev ? p.y - prev.y : 1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const bx = p.x - ux * 8;
    const by = p.y - uy * 8;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - uy * 7, by + ux * 7);
    ctx.lineTo(bx + uy * 7, by - ux * 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ── Units ─────────────────────────────────────────────────────────────

const SHAPES = {
  shield(ctx) { ctx.beginPath(); ctx.moveTo(-11, -26); ctx.lineTo(11, -26); ctx.lineTo(11, -12); ctx.quadraticCurveTo(11, 2, 0, 7); ctx.quadraticCurveTo(-11, 2, -11, -12); ctx.closePath(); },
  spear(ctx) { ctx.beginPath(); ctx.moveTo(-3, -30); ctx.lineTo(3, -30); ctx.lineTo(3, 5); ctx.lineTo(-3, 5); ctx.closePath(); ctx.moveTo(0, -38); ctx.lineTo(6, -28); ctx.lineTo(-6, -28); ctx.closePath(); },
  reed(ctx) { ctx.beginPath(); ctx.moveTo(0, 5); ctx.quadraticCurveTo(-6, -18, -2, -34); ctx.quadraticCurveTo(2, -18, 4, 5); ctx.closePath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-12, -12, -6, -24); ctx.quadraticCurveTo(-4, -10, -4, 3); ctx.closePath(); },
  banner(ctx) { ctx.beginPath(); ctx.moveTo(-2, 5); ctx.lineTo(-2, -34); ctx.lineTo(2, -34); ctx.lineTo(2, 5); ctx.closePath(); ctx.moveTo(3, -33); ctx.lineTo(18, -27); ctx.lineTo(3, -19); ctx.closePath(); },
  leaf(ctx) { ctx.beginPath(); ctx.moveTo(0, 5); ctx.quadraticCurveTo(-14, -14, 0, -32); ctx.quadraticCurveTo(14, -14, 0, 5); ctx.closePath(); },
  wheel(ctx) { ctx.beginPath(); ctx.arc(0, -16, 13, 0, Math.PI * 2); ctx.moveTo(0, -16); },
  chain(ctx) { ctx.beginPath(); ctx.arc(-6, -12, 6, 0, Math.PI * 2); ctx.arc(6, -22, 6, 0, Math.PI * 2); ctx.rect(-3, 2, 6, 6); },
  eye(ctx) { ctx.beginPath(); ctx.moveTo(-14, -18); ctx.quadraticCurveTo(0, -32, 14, -18); ctx.quadraticCurveTo(0, -4, -14, -18); ctx.closePath(); },
  crate(ctx) { ctx.beginPath(); ctx.rect(-11, -26, 22, 22); ctx.rect(-11, -26, 22, 22); },
  lamp(ctx) { ctx.beginPath(); ctx.moveTo(-5, -30); ctx.lineTo(5, -30); ctx.lineTo(9, -16); ctx.lineTo(-9, -16); ctx.closePath(); ctx.rect(-3, -4, 6, 9); },
  mallet(ctx) { ctx.beginPath(); ctx.rect(-13, -30, 26, 10); ctx.rect(-3, -20, 6, 24); },
  boat(ctx) { ctx.beginPath(); ctx.moveTo(-16, -10); ctx.quadraticCurveTo(0, 2, 16, -10); ctx.lineTo(10, -16); ctx.lineTo(-10, -16); ctx.closePath(); ctx.moveTo(0, -16); ctx.lineTo(0, -32); },
  drum(ctx) { ctx.beginPath(); ctx.ellipse(0, -18, 12, 14, 0, 0, Math.PI * 2); },
  book(ctx) { ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(12, -26); ctx.lineTo(12, -6); ctx.lineTo(-12, -6); ctx.closePath(); ctx.moveTo(-12, -26); ctx.quadraticCurveTo(0, -30, 12, -26); },
  fish(ctx) { ctx.beginPath(); ctx.ellipse(2, -12, 13, 7, -0.2, 0, Math.PI * 2); ctx.moveTo(-10, -12); ctx.lineTo(-18, -18); ctx.lineTo(-18, -6); ctx.closePath(); },
  crab(ctx) { ctx.beginPath(); ctx.ellipse(0, -8, 12, 8, 0, 0, Math.PI * 2); ctx.rect(-18, -12, 8, 4); ctx.rect(10, -12, 8, 4); },
  leech(ctx) { ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(-12, -12, 0, -30); ctx.quadraticCurveTo(12, -12, 0, 4); ctx.closePath(); },
  frog(ctx) { ctx.beginPath(); ctx.ellipse(0, -8, 13, 9, 0, 0, Math.PI * 2); ctx.arc(-8, -16, 4, 0, Math.PI * 2); ctx.arc(8, -16, 4, 0, Math.PI * 2); },
  eel(ctx) { ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-4, -30, 8, -18); ctx.quadraticCurveTo(18, -8, 14, -24); ctx.closePath(); },
  heron(ctx) { ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-2, -22); ctx.lineTo(4, 4); ctx.closePath(); ctx.moveTo(-2, -22); ctx.quadraticCurveTo(0, -36, 12, -28); ctx.lineTo(6, -20); ctx.closePath(); },
  otter(ctx) { ctx.beginPath(); ctx.ellipse(0, -10, 11, 13, 0, 0, Math.PI * 2); ctx.arc(0, -25, 5, 0, Math.PI * 2); },
  boar(ctx) { ctx.beginPath(); ctx.ellipse(0, -10, 13, 10, 0, 0, Math.PI * 2); ctx.moveTo(-10, -14); ctx.lineTo(-16, -24); ctx.lineTo(-6, -18); ctx.closePath(); },
  golem(ctx) { ctx.beginPath(); ctx.rect(-13, -28, 26, 24); ctx.rect(-18, -24, 5, 14); ctx.rect(13, -24, 5, 14); },
  witch(ctx) { ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(0, -34); ctx.lineTo(14, 4); ctx.closePath(); ctx.arc(0, -38, 4, 0, Math.PI * 2); },
  hound(ctx) { ctx.beginPath(); ctx.ellipse(0, -8, 14, 7, 0, 0, Math.PI * 2); ctx.moveTo(10, -12); ctx.lineTo(16, -22); ctx.lineTo(6, -16); ctx.closePath(); },
  gate(ctx) { ctx.beginPath(); ctx.rect(-14, -30, 28, 26); ctx.moveTo(-8, -30); ctx.lineTo(-8, -4); ctx.lineTo(8, -4); ctx.lineTo(8, -30); },
  wave(ctx) { ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-8, -18, 0, -6); ctx.quadraticCurveTo(8, 6, 16, -6); ctx.quadraticCurveTo(8, -26, 0, -14); ctx.quadraticCurveTo(-8, -2, -16, -6); ctx.closePath(); },
  round(ctx) { ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI * 2); },
};

/**
 * One unit: a soft base shadow, the silhouette, an HP bar, AP pips, and a ring when selected
 * or targeted. Bosses draw larger with a crown.
 */
export function drawUnit(ctx, unit, centre, { selected = false, target = false, hover = false, time = 0 } = {}) {
  const boss = unit.kind === 'boss';
  const scale = boss ? 1.65 : 1.4;
  const x = centre.x;
  const y = centre.y;
  const bob = Math.sin(time / 600 + unit.id) * 1.2;
  ctx.save();
  // Base.
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 17 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = withAlpha(PALETTE.ink, 0.16);
  ctx.fill();
  if (selected || target) {
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 21, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = target ? PALETTE.red : PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -time / 60;
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (hover) {
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 20, 9, 0, 0, Math.PI * 2);
    ctx.strokeStyle = withAlpha(PALETTE.ink, 0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.translate(x, y - 18 + bob);
  ctx.scale(scale, scale);
  const shape = SHAPES[unit.silhouette] ?? SHAPES.round;
  ctx.lineJoin = 'round';
  ctx.fillStyle = unit.color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  shape(ctx);
  ctx.fill();
  ctx.stroke();
  // A lighter inner mark for heroes: a small collar.
  if (unit.side === 'ledger') {
    ctx.beginPath();
    ctx.arc(0, 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(PALETTE.white, 0.85);
    ctx.fill();
  }
  if (boss) {
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.lineTo(-6, -52);
    ctx.lineTo(0, -45);
    ctx.lineTo(6, -52);
    ctx.lineTo(10, -44);
    ctx.closePath();
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  // HP bar.
  const hpw = 30 * scale;
  const hpx = x - hpw / 2;
  const hpy = y - (boss ? 66 : 52) + bob;
  roundRect(ctx, hpx, hpy, hpw, 5, 2.5);
  ctx.fillStyle = withAlpha(PALETTE.ink, 0.22);
  ctx.fill();
  const share = Math.max(0, unit.hp / unit.maxHp);
  roundRect(ctx, hpx, hpy, Math.max(2, hpw * share), 5, 2.5);
  ctx.fillStyle = unit.side === 'ledger' ? (share > 0.5 ? PALETTE.jadeDark : share > 0.25 ? PALETTE.gold : PALETTE.red) : PALETTE.red;
  ctx.fill();
  // AP pips.
  for (let i = 0; i < unit.maxAp; i += 1) {
    ctx.beginPath();
    ctx.arc(hpx + 3 + i * 6, hpy - 6, 2, 0, Math.PI * 2);
    ctx.fillStyle = i < unit.ap ? PALETTE.gold : withAlpha(PALETTE.ink, 0.18);
    ctx.fill();
  }
}

/** A small rounded tag over a tile: the HIT or DMG preview. */
export function drawTag(ctx, lines, centre) {
  const width = Math.max(...lines.map((line) => line.text.length * 7.2)) + 24;
  const height = lines.length * 17 + 12;
  const x = centre.x - width / 2;
  const y = centre.y - 74 - height;
  roundRect(ctx, x, y, width, height, 8);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  lines.forEach((line, i) => {
    text(ctx, line.text, centre.x, y + 14 + i * 17, { size: line.size ?? 12, weight: line.weight ?? 600, color: line.color ?? PALETTE.paper, align: 'center' });
  });
}

/** A soft backdrop wash behind the board: sun, hills, mist. */
export function drawBackdrop(ctx, width, height, time = 0) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#fbf6ea');
  grad.addColorStop(0.55, '#f3ead7');
  grad.addColorStop(1, '#e9dcc2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(1080, 120, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = PALETTE.jadeDark;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(220, 380, 460, 500);
  ctx.quadraticCurveTo(700, 610, 900, 470);
  ctx.quadraticCurveTo(1120, 350, 1280, 470);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = PALETTE.waterDeep;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.quadraticCurveTo(300, 520, 640, 600);
  ctx.quadraticCurveTo(980, 680, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Drifting mist.
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = PALETTE.white;
  for (let i = 0; i < 3; i += 1) {
    const x = ((time / 90 + i * 420) % 1600) - 200;
    ctx.beginPath();
    ctx.ellipse(x, 170 + i * 60, 130, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export { diamond, tileCentre };

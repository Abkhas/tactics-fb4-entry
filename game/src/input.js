// Pointer and key input for the canvas: a click is a tile (or an order button), a key is a
// shortcut. Everything is reported in the 1280x720 logical space, whatever the window size.

import { VIEW, BOARD } from './config.js';

/** A pointer event in logical canvas coordinates. */
function logicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/**
 * The order button under a point of the orders bar, as an index, or -1.
 * Matches drawOrders: button i starts at x + 12 + i * 112, 56 tall from y + 26.
 */
export function orderAt(point, barX, barY) {
  const bw = 104;
  const gap = 8;
  const by = barY + 26;
  if (point.y < by || point.y > by + 56) return -1;
  for (let i = 0; i < 7; i += 1) {
    const bx = barX + 12 + i * (bw + gap);
    if (point.x >= bx && point.x <= bx + bw) return i;
  }
  return -1;
}

/**
 * Wire the canvas. Handlers: { onTile(tile|null), onOrder(index), onKey(key), onHover(tile|null) }.
 * `boardAt(x, y)` resolves a logical point to a tile (main.js owns the board origin).
 */
export function attachInput(canvas, { boardAt, onTile, onOrder, onKey, onHover, orderBar }) {
  const point = (event) => logicalPoint(canvas, event);

  canvas.addEventListener('pointermove', (event) => {
    const p = point(event);
    onHover?.(boardAt(p.x, p.y), p);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = point(event);
    if (orderBar && event.button === 0) {
      const index = orderAt(p, orderBar.x, orderBar.y);
      if (index >= 0) {
        onOrder?.(index);
        return;
      }
    }
    if (event.button === 2) {
      onKey?.('Escape');
      return;
    }
    onTile?.(boardAt(p.x, p.y), p);
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter', 'Escape', 'Tab'].includes(key)) event.preventDefault();
    onKey?.(key);
  });
}

/** The tile under a logical point, on a board drawn at `origin`. */
export function makeBoardAt(getBoard, getOrigin) {
  return (x, y) => {
    const board = getBoard();
    const origin = getOrigin();
    if (!board || !origin) return null;
    // Test from the front of the paint order: the largest col+row that holds the point.
    let found = null;
    for (const tile of board.tiles) {
      const cx = origin.x + (tile.col - tile.row) * (BOARD.tileW / 2);
      const cy = origin.y + (tile.col + tile.row) * (BOARD.tileH / 2) - tile.elev * BOARD.lift;
      const dx = Math.abs(x - cx) / (BOARD.tileW / 2);
      const dy = Math.abs(y - cy) / (BOARD.tileH / 2);
      if (dx + dy > 1) continue;
      if (!found || tile.col + tile.row > found.col + found.row || (tile.col + tile.row === found.col + found.row && tile.elev > found.elev)) found = tile;
    }
    return found;
  };
}

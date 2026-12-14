// Isometric geometry: grid to screen, screen back to grid, and the diamond path every tile,
// range overlay and unit stand is drawn from. The board is a square grid drawn as diamonds:
// column grows down-right, row grows down-left, so (col - row) is the horizontal axis.

import { BOARD } from '../config.js';

export function tileOrigin(originX, originY) {
  return { x: originX, y: originY };
}

/** The centre of a tile's top face. */
export function tileCentre(origin, col, row, elev) {
  return {
    x: origin.x + (col - row) * (BOARD.tileW / 2),
    y: origin.y + (col + row) * (BOARD.tileH / 2) - elev * BOARD.lift,
  };
}

/** The four corners of a tile's top diamond, clockwise from the top. */
export function diamond(centre) {
  const hw = BOARD.tileW / 2;
  const hh = BOARD.tileH / 2;
  return [
    { x: centre.x, y: centre.y - hh },
    { x: centre.x + hw, y: centre.y },
    { x: centre.x, y: centre.y + hh },
    { x: centre.x - hw, y: centre.y },
  ];
}

export function diamondPath(context, centre) {
  const points = diamond(centre);
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) context.lineTo(points[i].x, points[i].y);
  context.closePath();
}

/** True when a screen point is inside the tile's top diamond. */
export function inDiamond(centre, x, y) {
  const dx = Math.abs(x - centre.x) / (BOARD.tileW / 2);
  const dy = Math.abs(y - centre.y) / (BOARD.tileH / 2);
  return dx + dy <= 1;
}

/**
 * The tile under a point: the frontmost (highest col+row, then highest elevation) diamond
 * that holds it, or null. Tiles are tested from the front so a tall terrace hides the one behind.
 */
export function tileAt(tiles, origin, x, y) {
  let found = null;
  for (const tile of tiles) {
    const centre = tileCentre(origin, tile.col, tile.row, tile.elev);
    if (!inDiamond(centre, x, y)) continue;
    if (found === null) found = tile;
    else if (tile.col + tile.row > found.col + found.row) found = tile;
    else if (tile.col + tile.row === found.col + found.row && tile.elev > found.elev) found = tile;
  }
  return found;
}

/** Chebyshev distance on the grid: a range-2 skill reaches every tile within 2 in both axes. */
export function tileDistance(a, b) {
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

/** The unit step from a to b, each axis -1, 0 or 1: the direction a push travels. */
export function stepTowards(from, to) {
  return {
    dc: Math.sign(to.col - from.col),
    dr: Math.sign(to.row - from.row),
  };
}

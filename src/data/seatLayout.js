/**
 * SEAT LAYOUT — People's Theatre, 22 Esna Park Drive
 * ----------------------------------------------------------------------
 * Seat numbers are transcribed directly from the venue's official
 * seat/pricing chart. Ground floor = 466 seats, mezzanine = 239 seats
 * (705 total).
 *
 * BLOCK STRUCTURE: the pricing chart itself divides the house into named
 * sections — ground floor: LEFT / CENTER LEFT / CENTER RIGHT / RIGHT (4
 * blocks); mezzanine: LEFT / CENTER / RIGHT (3 blocks). Each block owns a
 * fixed numeric range and a fixed horizontal slot on the map, identical
 * for every row. A seat's X position comes from its number's place
 * *within its block's own fixed range*, and blocks sit side by side with
 * a constant gap between them — so the aisle between two blocks is a
 * straight line by construction, not something inferred row by row from
 * which seat numbers happen to be missing.
 */

const GROUND_ROW_ORDER = ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q'];
const MEZZ_ROW_ORDER = ['S', 'T', 'U', 'W', 'X', 'Y', 'Z'];

// Seat numbers present in each row, as printed on the official seat chart.
const GROUND_SEATS = {
  B: [5, 6, 7, 8, 9, 10, 31, 32, 33, 34, 35, 36],
  C: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37],
  D: [4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
  E: [3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38],
  F: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  G: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  H: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  J: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  K: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  L: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  M: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  N: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  P: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
  Q: [2, 3, 4, 5, 6, 7, 8, 9, 10, 32, 33, 34, 35, 36, 37, 38, 39, 40],
};

const MEZZ_SEATS = {
  S: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40],
  T: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41, 42],
  U: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42],
  W: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41, 42],
  X: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42],
  Y: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32],
  Z: [1, 2, 3, 4],
};

// The chart's own named sections. Each block owns a fixed number range;
// its width on the map is fixed by that range, not by how many seats a
// given row actually has present within it.
const GROUND_BLOCKS = [
  { name: 'left', range: [1, 10] },
  { name: 'center-left', range: [11, 20] },
  { name: 'center-right', range: [21, 30] },
  { name: 'right', range: [31, 40] },
];

const MEZZ_BLOCKS = [
  { name: 'left', range: [1, 9] },
  { name: 'center', range: [10, 33] },
  { name: 'right', range: [34, 42] },
];

function computeBlockAnchors(blocks, seatSpacing, aisleGap) {
  const widths = blocks.map(({ range: [s, e] }) => (e - s) * seatSpacing);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + aisleGap * (blocks.length - 1);
  let cursor = 500 - totalWidth / 2;
  const anchors = blocks.map((block, i) => {
    const anchorStart = cursor;
    cursor += widths[i] + aisleGap;
    return { ...block, anchorStart, width: widths[i] };
  });
  // Boundary x (relative, pre-fan) between each pair of adjacent blocks —
  // used to draw the straight aisle divider.
  const boundaries = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const left = anchors[i];
    const right = anchors[i + 1];
    boundaries.push((left.anchorStart + left.width + right.anchorStart) / 2);
  }
  return { anchors, boundaries };
}

function buildFloor(rowOrder, seatsByRow, blocks, floor, { seatSpacing, rowSpacing, yOffset, curve, fanRate, aisleGap }) {
  const { anchors, boundaries } = computeBlockAnchors(blocks, seatSpacing, aisleGap);
  const seats = [];
  const rowLabels = [];
  const boundaryPointsByRow = []; // per row: [{x,y}] one per boundary

  rowOrder.forEach((row, rowIdx) => {
    const nums = seatsByRow[row];
    const y = yOffset + rowIdx * rowSpacing;
    const scale = 1 + rowIdx * fanRate;

    function scaledX(relX) {
      return 500 + (relX - 500) * scale;
    }
    function bowY(x) {
      if (!curve) return y;
      const d = (x - 500) / 500;
      return y - curve * d * d;
    }

    let minX = Infinity, maxX = -Infinity;

    anchors.forEach(({ range: [start, end], anchorStart }) => {
      nums
        .filter((n) => n >= start && n <= end)
        .forEach((n) => {
          const relX = anchorStart + (n - start) * seatSpacing;
          const x = scaledX(relX);
          const sy = bowY(x);
          seats.push({ id: `${row}${n}`, floor, row, number: n, x: Math.round(x), y: Math.round(sy) });
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
        });
    });

    if (minX === Infinity) { minX = 500; maxX = 500; } // row has no seats (shouldn't happen, safety only)

    rowLabels.push({ row, x: Math.round(minX - 22), y: Math.round(bowY(minX)), side: 'left' });
    rowLabels.push({ row, x: Math.round(maxX + 22), y: Math.round(bowY(maxX)), side: 'right' });

    boundaryPointsByRow.push(
      boundaries.map((relX) => {
        const x = scaledX(relX);
        return { x: Math.round(x), y: Math.round(bowY(x)) };
      })
    );
  });

  // Each of the 3 (ground) or 2 (mezzanine) block boundaries is drawn as
  // one continuous straight (or gently fanned) line the full height of
  // the section — it's a fixed structural divider, not inferred per row.
  const aisleThreads = boundaries.map((_, boundaryIdx) => boundaryPointsByRow.map((pts) => pts[boundaryIdx]));

  return { seats, rowLabels, aisleThreads, aisleTicks: [] };
}

export function buildGroundFloorLayout() {
  return buildFloor(GROUND_ROW_ORDER, GROUND_SEATS, GROUND_BLOCKS, 'ground', {
    seatSpacing: 15,
    rowSpacing: 32,
    yOffset: 50,
    curve: 16,
    fanRate: 0.014,
    aisleGap: 30,
  });
}

export function buildMezzanineLayout() {
  return buildFloor(MEZZ_ROW_ORDER, MEZZ_SEATS, MEZZ_BLOCKS, 'mezzanine', {
    seatSpacing: 15,
    rowSpacing: 32,
    yOffset: 50,
    curve: 12,
    fanRate: 0.014,
    aisleGap: 30,
  });
}

/** Flat seat list (no map coordinates needed) — used for seeding the database. */
export function buildAllSeats() {
  return [...buildGroundFloorLayout().seats, ...buildMezzanineLayout().seats];
}

export const SEAT_MAP_VIEWBOX = { width: 1000, height: 560 };

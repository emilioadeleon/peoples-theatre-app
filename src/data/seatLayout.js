/**
 * SEAT LAYOUT — People's Theatre, 22 Esna Park Drive — Seating Config A
 * ----------------------------------------------------------------------
 * Reconstructed from "PeoplesTheatre_Seating_Plan_All_Config__20240924.pdf"
 * (Config A: 449+18 ground floor / 239 mezzanine / 706 total).
 *
 * IMPORTANT: This was built by reading the seat labels and the "Removed
 * Seats" list printed on the plan. The block pattern (corners 1-10 &
 * 31-40, center 11-30 carved out by removals) is very consistent, so this
 * should be close to exact — but a handful of corner/accessible seats near
 * rows M-Q were approximated. Everything is defined ONCE, right here, as
 * plain data. If you spot a wrong seat ID, fix it in `GROUND_ROWS` or
 * `MEZZ_ROWS` below and every part of the app (map, DB seed, check-in)
 * updates automatically.
 *
 * LAYOUT STYLE ("Option D", chosen after comparing against the PDF):
 * Each row is split into up to 3 physical blocks (left corner, center,
 * right corner). The two aisles between blocks are anchored to a fixed
 * corridor position per row — NOT just centered independently — so the
 * aisles come out as genuinely straight lines rather than a wobbly path.
 * The corridor position leans outward by a fixed amount per row going
 * toward the back of the house, matching the way the room widens in the
 * PDF. Rows also bow gently upward at the ends (a slight fan toward the
 * stage), which is cosmetic only and does not affect aisle straightness.
 */

const GROUND_ROWS = [
  { row: 'B', blocks: [[5, 10], [31, 36]], removed: [] },
  { row: 'C', blocks: [[4, 10], [11, 19], [31, 37]], removed: [] },
  { row: 'D', blocks: [[1, 10], [11, 21], [31, 40]], removed: [11, 21] },
  { row: 'E', blocks: [[1, 10], [11, 30], [31, 40]], removed: [11, 30] },
  { row: 'F', blocks: [[1, 10], [11, 21], [31, 40]], removed: [11, 21] },
  { row: 'G', blocks: [[1, 10], [11, 30], [31, 40]], removed: [11, 30] },
  { row: 'H', blocks: [[1, 10], [11, 30], [31, 40]], removed: [11] },
  { row: 'J', blocks: [[1, 10], [11, 30], [31, 40]], removed: [30] },
  { row: 'K', blocks: [[1, 10], [11, 30], [31, 40]], removed: [11] },
  { row: 'L', blocks: [[1, 10], [11, 30], [31, 40]], removed: [11, 30] },
  { row: 'M', blocks: [[1, 10], [11, 21], [31, 40]], removed: [11, 21] },
  { row: 'N', blocks: [[1, 10], [11, 30], [31, 40]], removed: [30] },
  { row: 'P', blocks: [[1, 10], [11, 19], [31, 34]], removed: [] },
  { row: 'Q', blocks: [[1, 9], [32, 40]], removed: [] },
];

const MEZZ_ROWS = [
  { row: 'S', blocks: [[1, 9], [10, 33], [34, 42]], removed: [33] },
  { row: 'T', blocks: [[1, 9], [10, 33], [34, 42]], removed: [33] },
  { row: 'U', blocks: [[1, 9], [10, 33], [34, 42]], removed: [] },
  { row: 'W', blocks: [[1, 9], [10, 33], [34, 42]], removed: [33] },
  { row: 'X', blocks: [[1, 9], [10, 33], [34, 42]], removed: [] },
  { row: 'Y', blocks: [[1, 9], [10, 33], [34, 42]], removed: [] },
  { row: 'Z', blocks: [[1, 4]], removed: [] },
];

/** Split a row's blocks (minus removed seats) into left / center / right slot lists. */
function rowSlots(def) {
  const removedSet = new Set(def.removed);
  const lists = def.blocks
    .map(([s, e]) => {
      const nums = [];
      for (let n = s; n <= e; n++) if (!removedSet.has(n)) nums.push(n);
      return nums;
    })
    .filter((l) => l.length > 0);
  if (lists.length === 3) return { left: lists[0], center: lists[1], right: lists[2] };
  if (lists.length === 2) return { left: lists[0], center: null, right: lists[1] };
  return { left: lists[0], center: null, right: null };
}

function buildFloor(rowDefs, floor, { seatSpacing, rowSpacing, aisleGap, yOffset, lean, curve, centerCorridor }) {
  const baseXL = 500 - centerCorridor / 2;
  const baseXR = 500 + centerCorridor / 2;
  const seats = [];
  const rowLabels = [];
  const aisleLines = [];
  let prevXL = null, prevXR = null, prevY = null;

  rowDefs.forEach((def, rowIdx) => {
    const slots = rowSlots(def);
    const y = yOffset + rowIdx * rowSpacing;
    const XL = baseXL - rowIdx * lean;
    const XR = baseXR + rowIdx * lean;

    function bowY(seatX) {
      if (!curve) return y;
      const d = (seatX - 500) / 500;
      return y - curve * d * d;
    }

    let minX = Infinity, maxX = -Infinity;

    if (slots.left) {
      const n = slots.left.length;
      slots.left.forEach((num, i) => {
        const x = XL - aisleGap / 2 - (n - i) * seatSpacing + seatSpacing;
        seats.push({ id: `${def.row}${num}`, floor, row: def.row, number: num, x: Math.round(x), y: Math.round(bowY(x)) });
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      });
    }
    if (slots.center) {
      const n = slots.center.length;
      const corridorW = (XR - aisleGap / 2) - (XL + aisleGap / 2);
      const blockW = (n - 1) * seatSpacing;
      const startX = XL + aisleGap / 2 + Math.max(0, (corridorW - blockW) / 2);
      slots.center.forEach((num, i) => {
        const x = startX + i * seatSpacing;
        seats.push({ id: `${def.row}${num}`, floor, row: def.row, number: num, x: Math.round(x), y: Math.round(bowY(x)) });
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      });
    }
    if (slots.right) {
      slots.right.forEach((num, i) => {
        const x = XR + aisleGap / 2 + i * seatSpacing;
        seats.push({ id: `${def.row}${num}`, floor, row: def.row, number: num, x: Math.round(x), y: Math.round(bowY(x)) });
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      });
    }

    rowLabels.push({ row: def.row, x: Math.round(minX - 22), y, side: 'left' });
    rowLabels.push({ row: def.row, x: Math.round(maxX + 22), y, side: 'right' });

    if (prevY !== null) {
      aisleLines.push({ x1: prevXL, y1: prevY, x2: XL, y2: y });
      aisleLines.push({ x1: prevXR, y1: prevY, x2: XR, y2: y });
    }
    prevXL = XL; prevXR = XR; prevY = y;
  });

  return { seats, rowLabels, aisleLines };
}

export function buildGroundFloorLayout() {
  return buildFloor(GROUND_ROWS, 'ground', {
    seatSpacing: 16,
    rowSpacing: 32,
    aisleGap: 26,
    yOffset: 50,
    lean: 2.4,
    curve: 16,
    centerCorridor: 300,
  });
}

export function buildMezzanineLayout() {
  return buildFloor(MEZZ_ROWS, 'mezzanine', {
    seatSpacing: 16,
    rowSpacing: 32,
    aisleGap: 26,
    yOffset: 50,
    lean: 2.4,
    curve: 12,
    centerCorridor: 380,
  });
}

/** Flat seat list (no map coordinates needed) — used for seeding the database. */
export function buildAllSeats() {
  return [...buildGroundFloorLayout().seats, ...buildMezzanineLayout().seats];
}

export const SEAT_MAP_VIEWBOX = { width: 1000, height: 560 };

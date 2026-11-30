import { jaipurWinterShadowCasts, stadiumHitsAabb } from "./jaipur-shadow";
import { PANEL_GAP, PANEL_LONG, PANEL_SHORT, WALKWAY } from "./build-site-layout";

export {
  formatMm,
  formatPanelCapacityKw,
  PANEL_BRAND,
  PANEL_WP,
  PANEL_GAP,
  PANEL_LONG,
  PANEL_SHORT,
  WALKWAY,
  WALKWAY_MARGIN,
  WALKWAY_PATH,
} from "./build-site-layout";

/** Mahadev Plastic — rooftop 17 m E–W × 30 m N–S. */
export const ROOF_W = 17000;
export const ROOF_H = 30000;
/** Adjacent building roof directly south, same width as the main roof. */
export const ANNEX_W = ROOF_W;
/** 2 rows + E–W walk + 1 row, no spare: 2·2280 + 20 + 20 + 500 + 20 + 2280 = 7400 mm. */
export const ANNEX_H = 7400;
/** Annex panels: 14 across, centred — leaves ~300 mm (285 mm) at each side wall. */
export const ANNEX_PANELS_PER_ROW = 14;
export const ANNEX_ROWS = 3;
export const ANNEX_X = ROOF_W - ANNEX_W;
export const ANNEX_Y = ROOF_H;
export const TOTAL_H = ROOF_H + ANNEX_H;
export const SITE_PAD = Math.max(ROOF_W, TOTAL_H) * 0.08;
/** South parapet wall shades a strip up to 10 ft north of it — no panels there. */
export const SOUTH_WALL_SHADE_FT = 10;
export const SOUTH_WALL_SHADE = SOUTH_WALL_SHADE_FT * 304.8;
export const USABLE_H = ROOF_H - SOUTH_WALL_SHADE;

/** Exhaust pads match Mukesh / Hemant (1500 × 1000, Ø 2 ft × 2 ft cylinder). */
export const BLOCK_W = 1500;
export const BLOCK_H = 1000;
export const EXHAUST_COUNT = 4;
/** West wall → west edge of the single N–S line of pads. */
export const FROM_WEST = 7000;
export const FROM_EAST = ROOF_W - FROM_WEST - BLOCK_W;
/** North wall → first pad, and clear gap between consecutive pads (site measure). */
export const FROM_NORTH = 3000;
export const PAD_GAP_NS = 5000;
export const PAD_YS = Array.from({ length: EXHAUST_COUNT }, (_, i) => FROM_NORTH + i * (BLOCK_H + PAD_GAP_NS));
export const FROM_SOUTH = ROOF_H - PAD_YS[EXHAUST_COUNT - 1] - BLOCK_H;

export const MM_PER_FT = 304.8;
export const CIRCLE_DIA_FT = 2;
export const CIRCLE_DIA = CIRCLE_DIA_FT * MM_PER_FT;
export const CYLINDER_HEIGHT_FT = 2;
export const CYLINDER_H = CYLINDER_HEIGHT_FT * MM_PER_FT;
export const CYLINDER_HEIGHT_LABEL = `${CYLINDER_HEIGHT_FT} ft`;
/** Match Mukesh / Hemant: 90% of full winter-solstice cast. */
export const SHADOW_SCALE = 0.9;
export const JAIPUR_SHADOWS = jaipurWinterShadowCasts(CYLINDER_H).map((cast) => ({
  ...cast,
  lengthMm: cast.lengthMm * SHADOW_SCALE,
  dx: cast.dx * SHADOW_SCALE,
  dy: cast.dy * SHADOW_SCALE,
}));

type Rect = { x: number; y: number; w: number; h: number };
export type CylinderBlock = { n: number; x: number; y: number; cx: number; cy: number };

export type MahadevSiteLayout = {
  roofPanels: Rect[];
  rowStats: Array<{ y: number; h: number; count: number }>;
  /** E–W walk strips (full roof width). */
  ewWalks: Rect[];
  /** N–S walk strip, just west of the exhaust line. */
  nsWalks: Rect[];
  /** Adjacent south-east roof outline. */
  annex: Rect;
  /** E–W walk across the adjacent roof (separate from the main-roof walks). */
  annexWalks: Rect[];
  cylinderR: number;
  cylinders: CylinderBlock[];
  /** Row-band sizes N→S, e.g. [2, 2, 2]. */
  bands: number[];
};

function aabbHitsAabb(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bandDepth(rows: number) {
  return rows * PANEL_LONG + Math.max(0, rows - 1) * PANEL_GAP;
}

/**
 * Bands of portrait rows, first band flush north, last flush to the south-wall shade, middle
 * bands spaced evenly; one E–W walk centred in each gap between bands. The
 * N–S walk runs full depth just west of the exhaust line. Each row is packed
 * west → east, skipping pads, their winter shadows and walks.
 */
export function buildMahadevLayout(
  bands: number[],
  options: {
    /** West edge of each N–S walk, mm from the west wall. Default: one walk just west of the exhaust line. */
    nsWalkXs?: number[];
    /** Add one landscape (E–W long side) row in the leftover depth after the last band, above the shade. */
    landscapeTail?: boolean;
    /** Exhaust numbers (1 = northmost) to get one landscape panel just above and one just below. */
    landscapeAroundPads?: number[];
  } = {},
  ox = SITE_PAD,
  oy = SITE_PAD,
): MahadevSiteLayout {
  const depths = bands.map(bandDepth);
  const free = USABLE_H - depths.reduce((sum, d) => sum + d, 0);
  const gap = bands.length > 1 ? free / (bands.length - 1) : 0;
  if (free < -0.01 || (bands.length > 1 && gap < WALKWAY + PANEL_GAP * 2 - 0.01)) {
    throw new Error(`Mahadev bands ${bands.join("+")} do not fit with E–W walks`);
  }

  const cylinderR = CIRCLE_DIA / 2;
  const cylinders: CylinderBlock[] = PAD_YS.map((yMm, i) => {
    const x = ox + FROM_WEST;
    const y = oy + yMm;
    return { n: i + 1, x, y, cx: x + BLOCK_W / 2, cy: y + BLOCK_H / 2 };
  });
  const pads: Rect[] = cylinders.map((c) => ({ x: c.x, y: c.y, w: BLOCK_W, h: BLOCK_H }));

  const nsWalkXs = options.nsWalkXs ?? [FROM_WEST - PANEL_GAP - WALKWAY];
  const annex: Rect = { x: ox + ANNEX_X, y: oy + ANNEX_Y, w: ANNEX_W, h: ANNEX_H };
  const nsWalks: Rect[] = [
    /** N–S walks stop where the south-wall shadow starts. */
    ...nsWalkXs.map((xMm) => ({ x: ox + xMm, y: oy, w: WALKWAY, h: USABLE_H })),
  ];

  const rowYs: number[] = [];
  const ewWalks: Rect[] = [];
  let y = oy;
  bands.forEach((rows, bandIndex) => {
    for (let r = 0; r < rows; r += 1) rowYs.push(y + r * (PANEL_LONG + PANEL_GAP));
    y += depths[bandIndex];
    if (bandIndex < bands.length - 1) {
      ewWalks.push({ x: ox, y: y + (gap - WALKWAY) / 2, w: ROOF_W, h: WALKWAY });
      y += gap;
    }
  });

  /** Adjacent roof: 2 rows at its north wall, E–W walk, 1 row at its south wall. */
  const annexBands = [2, ANNEX_ROWS - 2];
  const annexRowYs: number[] = [];
  const annexWalks: Rect[] = [];
  {
    let ay = annex.y;
    annexBands.forEach((rows, i) => {
      for (let r = 0; r < rows; r += 1) annexRowYs.push(ay + r * (PANEL_LONG + PANEL_GAP));
      ay += bandDepth(rows);
      if (i < annexBands.length - 1) {
        annexWalks.push({ x: annex.x, y: ay + PANEL_GAP, w: ANNEX_W, h: WALKWAY });
        ay += PANEL_GAP + WALKWAY + PANEL_GAP;
      }
    });
    if (ay > annex.y + ANNEX_H + 0.01) throw new Error("Adjacent roof rows + walk do not fit");
  }
  const annexRowW = ANNEX_PANELS_PER_ROW * PANEL_SHORT + (ANNEX_PANELS_PER_ROW - 1) * PANEL_GAP;
  const annexStartX = annex.x + (ANNEX_W - annexRowW) / 2;

  const walls: Rect[] = [...nsWalks, ...ewWalks, ...pads];

  /** Left / right edge of whatever blocks this panel, or null when the spot is clear. */
  const blockingSpan = (panel: Rect): { left: number; right: number } | null => {
    let left = Infinity;
    let right = -Infinity;
    for (const r of walls) {
      if (!aabbHitsAabb(panel, r)) continue;
      left = Math.min(left, r.x);
      right = Math.max(right, r.x + r.w);
    }
    for (const c of cylinders) {
      for (const cast of JAIPUR_SHADOWS) {
        if (!stadiumHitsAabb(c.cx, c.cy, cylinderR, cast.dx, cast.dy, panel.x, panel.y, panel.w, panel.h)) continue;
        left = Math.min(left, Math.min(c.cx, c.cx + cast.dx) - cylinderR);
        right = Math.max(right, Math.max(c.cx, c.cx + cast.dx) + cylinderR);
      }
    }
    return left === Infinity ? null : { left, right };
  };

  /** West of the N–S walk: packed from the west wall eastward. East of it: flush to the east wall, packed westward. */
  /**
   * Main-roof segments between walls and N–S walks. The last (east) segment is
   * flush to the east wall; every other segment packs from its west edge.
   */
  const sortedWalks = [...nsWalks].sort((a, b) => a.x - b.x);
  const segments: Array<{ left: number; right: number; eastFlush: boolean }> = [];
  let segLeft = ox;
  sortedWalks.forEach((walk, i) => {
    segments.push({ left: segLeft, right: walk.x, eastFlush: false });
    segLeft = walk.x + walk.w + (i < sortedWalks.length - 1 ? PANEL_GAP : 0);
  });
  segments.push({ left: segLeft, right: ox + ROOF_W, eastFlush: true });
  const roofPanels: Rect[] = [];
  for (const rowY of annexRowYs) {
    for (let i = 0; i < ANNEX_PANELS_PER_ROW; i += 1) {
      roofPanels.push({ x: annexStartX + i * (PANEL_SHORT + PANEL_GAP), y: rowY, w: PANEL_SHORT, h: PANEL_LONG });
    }
  }
  const mainRows = rowYs.map((y) => ({ y, w: PANEL_SHORT, h: PANEL_LONG }));
  if (options.landscapeTail && rowYs.length > 0) {
    const tailY = rowYs[rowYs.length - 1] + PANEL_LONG + PANEL_GAP;
    if (tailY + PANEL_SHORT <= oy + USABLE_H + 0.01) mainRows.push({ y: tailY, w: PANEL_LONG, h: PANEL_SHORT });
  }
  for (const { y: rowY, w: pw, h: ph } of mainRows) {
    for (const seg of segments) {
      if (!seg.eastFlush) {
        let x = seg.left;
        while (x + pw <= seg.right + 0.01) {
          const panel = { x, y: rowY, w: pw, h: ph };
          const span = blockingSpan(panel);
          if (span) {
            x = Math.max(x + 1, span.right + PANEL_GAP);
            continue;
          }
          roofPanels.push(panel);
          x += pw + PANEL_GAP;
        }
        continue;
      }
      let x = seg.right - pw;
      while (x >= seg.left - 0.01) {
        const panel = { x, y: rowY, w: pw, h: ph };
        const span = blockingSpan(panel);
        if (span) {
          x = Math.min(x - 1, span.left - PANEL_GAP - pw);
          continue;
        }
        roofPanels.push(panel);
        x -= pw + PANEL_GAP;
      }
    }
  }
  /** Landscape panels tucked into the hole above / below chosen exhausts. */
  const clearSpot = (x: number, yy: number, w: number, h: number) => {
    const panel = { x, y: yy, w, h };
    const padded = { x: x - PANEL_GAP + 0.01, y: yy - PANEL_GAP + 0.01, w: w + PANEL_GAP * 2 - 0.02, h: h + PANEL_GAP * 2 - 0.02 };
    if (x < ox || x + w > ox + ROOF_W || yy < oy || yy + h > oy + USABLE_H) return false;
    if (roofPanels.some((p) => aabbHitsAabb(padded, p))) return false;
    return blockingSpan(panel) === null;
  };
  for (const n of options.landscapeAroundPads ?? []) {
    const pad = cylinders.find((c) => c.n === n);
    if (!pad) continue;
    const pw = PANEL_LONG;
    const ph = PANEL_SHORT;
    const rowAbove = rowYs.find((ry) => ry <= pad.y && ry + PANEL_LONG > pad.y);
    const rowBelow = rowYs.find((ry) => ry < pad.y + BLOCK_H && ry + PANEL_LONG >= pad.y + BLOCK_H);
    const xs: number[] = [];
    for (let x = pad.x - 3 * PANEL_LONG; x <= pad.x + BLOCK_W + 2 * PANEL_LONG; x += 5) xs.push(x);
    const place = (ys: number[]) => {
      for (const yy of ys) {
        const x = xs.find((cx) => clearSpot(cx, yy, pw, ph));
        if (x !== undefined) {
          roofPanels.push({ x, y: yy, w: pw, h: ph });
          return;
        }
      }
    };
    if (rowAbove !== undefined) {
      /** Row holding the pad's top first; if its shadow fills that, try the row above it. */
      const ys: number[] = [];
      for (let yy = rowAbove; yy + ph <= pad.y; yy += 5) ys.push(yy);
      const prevRow = rowAbove - (PANEL_LONG + PANEL_GAP);
      for (let yy = prevRow; yy + ph <= rowAbove + PANEL_LONG && yy + ph <= pad.y; yy += 5) {
        if (yy >= oy) ys.push(yy);
      }
      place(ys);
    }
    if (rowBelow !== undefined) {
      const ys: number[] = [];
      for (let yy = rowBelow + PANEL_LONG - ph; yy >= pad.y + BLOCK_H; yy -= 5) ys.push(yy);
      place(ys);
    }
  }
  roofPanels.sort((p, q) => p.y - q.y || p.x - q.x);

  const rowStatsMap = new Map<number, { y: number; h: number; count: number }>();
  for (const panel of roofPanels) {
    const key = Math.round(panel.y);
    const existing = rowStatsMap.get(key);
    if (existing) existing.count += 1;
    else rowStatsMap.set(key, { y: panel.y, h: panel.h, count: 1 });
  }
  const rowStats = [...rowStatsMap.values()].sort((a, b) => a.y - b.y);

  return { roofPanels, rowStats, ewWalks, nsWalks, annex, annexWalks, cylinderR, cylinders, bands };
}

/** Baseline: 2 + 4 + 2 + 2 rows, three E–W walks (2nd walk from north removed). */
export const MAHADEV_LAYOUT_BASELINE = buildMahadevLayout([2, 4, 2, 2]);
export const MAHADEV_BASELINE_META = {
  label: "Baseline layout",
  detail: "2 + 4 + 2 + 2 rows, three E–W walks",
} as const;

/**
 * Baseline 2.0: no E–W walks on the main roof — 11 rows straight from the north
 * wall — and two N–S walks splitting each row 4 | 5 | 4 panels.
 */
const V2_WALK1 = 4 * (PANEL_SHORT + PANEL_GAP);
/** Walk 2 shifted 205 mm east of the 4 | 5 | 4 split so rows 2, 4, 5, 7, 9, 10 gain one panel. */
const V2_WALK2 = V2_WALK1 + WALKWAY + PANEL_GAP + 5 * (PANEL_SHORT + PANEL_GAP) + 205;
export const MAHADEV_LAYOUT_BASELINE_V2 = buildMahadevLayout(
  [Math.floor((USABLE_H + PANEL_GAP) / (PANEL_LONG + PANEL_GAP))],
  { nsWalkXs: [V2_WALK1, V2_WALK2], landscapeTail: true, landscapeAroundPads: [2, 4] },
);
export const MAHADEV_BASELINE_V2_META = {
  label: "Baseline layout 2.0",
  detail: "11 rows + 1 landscape row, 3 landscape at exhausts 2 + 4, two N–S walks",
} as const;

/** Dense: 3 + 6 + 2 rows, two E–W walks (2nd walk from north removed). */
export const MAHADEV_LAYOUT_DENSE = buildMahadevLayout([3, 6, 2]);
export const MAHADEV_DENSE_META = {
  label: "Dense layout",
  detail: "3 + 6 + 2 rows, two E–W walks",
} as const;

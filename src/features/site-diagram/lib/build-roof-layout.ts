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

/**
 * Generic rectangular rooftop (Mahadev Plastic, Amsons, …): portrait panel rows,
 * optional exhaust pads with Jaipur winter shadows, optional south-wall shade
 * strip and optional adjacent roof directly south. All values in mm.
 */

/** Exhaust pads match Mukesh / Hemant (1500 × 1000, Ø 2 ft × 2 ft cylinder). */
export const BLOCK_W = 1500;
export const BLOCK_H = 1000;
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

export type Rect = { x: number; y: number; w: number; h: number };
export type CylinderBlock = { n: number; x: number; y: number; cx: number; cy: number };

export type RoofSite = {
  /** Main roof E–W and N–S. */
  roofW: number;
  roofH: number;
  /** Strip along the south wall shaded by the parapet (feet), no panels there. */
  southShadeFt?: number;
  /** Exhaust pads: top-left corner, mm from the west and north walls. */
  pads?: Array<{ x: number; y: number }>;
  /** Solid structures (sheds, fibre shades, stair rooms): no panels on them, winter shadow cast. */
  structures?: RoofStructure[];
  /** Adjacent roof directly south of the main roof. */
  annex?: {
    w: number;
    h: number;
    /** West edge, mm from the main roof's west wall. */
    x: number;
    /** Row bands N→S; one E–W walk between consecutive bands. */
    bands: number[];
    /** Portrait panels per row, centred E–W. */
    panelsPerRow: number;
  };
};

export type RoofStructure = {
  /** Top-left corner, mm from the west and north walls, plus size in mm. */
  x: number;
  y: number;
  w: number;
  h: number;
  heightMm: number;
  label: string;
  /** Panels may be mounted on top: the structure and its shadow do not block panels. */
  panelsOnTop?: boolean;
};

/** Convex polygon as [x, y] points. */
export type Polygon = Array<[number, number]>;

function convexHull(points: Polygon): Polygon {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Polygon = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Polygon = [];
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Separating-axis test: convex polygon vs axis-aligned rectangle (touching edges do not count). */
function polygonHitsRect(poly: Polygon, r: Rect): boolean {
  const rect: Polygon = [
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ];
  const axes: Array<[number, number]> = [
    [1, 0],
    [0, 1],
  ];
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    axes.push([-(y2 - y1), x2 - x1]);
  }
  for (const [ax, ay] of axes) {
    const len = Math.hypot(ax, ay);
    if (len < 1e-9) continue;
    const project = (pts: Polygon) => {
      let min = Infinity;
      let max = -Infinity;
      for (const [px, py] of pts) {
        const d = (px * ax + py * ay) / len;
        min = Math.min(min, d);
        max = Math.max(max, d);
      }
      return [min, max] as const;
    };
    const [aMin, aMax] = project(poly);
    const [bMin, bMax] = project(rect);
    if (aMax <= bMin + 0.01 || bMax <= aMin + 0.01) return false;
  }
  return true;
}

/** X-range of a convex polygon inside the horizontal band y0..y1 (null if it does not reach the band). */
function polygonXRangeInBand(poly: Polygon, y0: number, y1: number): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  const take = (x: number) => {
    min = Math.min(min, x);
    max = Math.max(max, x);
  };
  for (let i = 0; i < poly.length; i += 1) {
    const [xa, ya] = poly[i];
    const [xb, yb] = poly[(i + 1) % poly.length];
    if (ya >= y0 && ya <= y1) take(xa);
    for (const yy of [y0, y1]) {
      if ((ya - yy) * (yb - yy) < 0) take(xa + ((yy - ya) / (yb - ya)) * (xb - xa));
    }
  }
  return min === Infinity ? null : { min, max };
}

export type RoofGeometry = {
  roofW: number;
  roofH: number;
  totalH: number;
  sitePad: number;
  southShade: number;
  southShadeFt: number;
  usableH: number;
  /** Pads in mm from the walls (same order as cylinders). */
  pads: Array<{ x: number; y: number }>;
};

export type RoofSiteLayout = {
  site: RoofGeometry;
  roofPanels: Rect[];
  rowStats: Array<{ y: number; h: number; count: number }>;
  /** E–W walk strips (full roof width). */
  ewWalks: Rect[];
  /** N–S walk strips on the main roof. */
  nsWalks: Rect[];
  /** Adjacent roof outline, or null when there is none. */
  annex: Rect | null;
  /** Walks on the adjacent roof (separate from the main-roof walks). */
  annexWalks: Rect[];
  /** Deliberately empty E–W strips (no panels, no walk). */
  emptyStrips: Rect[];
  cylinderR: number;
  cylinders: CylinderBlock[];
  /** Structures placed on the canvas (same coordinates as panels). */
  structures: Array<Rect & { heightMm: number; label: string; panelsOnTop: boolean }>;
  /** Winter shadow polygons of the structures, one per solar hour. */
  structureShadows: Polygon[];
  /** Row-band sizes N→S, e.g. [2, 2, 2]. */
  bands: number[];
};

export type StackItem =
  | { kind: "rows"; count: number }
  | { kind: "landscape" }
  | { kind: "empty"; mm: number }
  | { kind: "walk" };

export type RoofLayoutOptions = {
  /**
   * West edge of each N–S walk, mm from the west wall. Default: one walk just
   * west of the first exhaust when there are pads, otherwise none.
   */
  nsWalkXs?: number[];
  /** Add one landscape (E–W long side) row in the leftover depth after the last band, above the shade. */
  landscapeTail?: boolean;
  /** Exhaust numbers (1 = northmost) to get one landscape panel just above and one just below. */
  landscapeAroundPads?: number[];
  /**
   * Explicit N→S stack, packed flush against the south wall (or shade) going
   * north; replaces `bands`. Panel items are 20 mm apart; rows sit flush
   * against an empty strip.
   */
  southStack?: StackItem[];
  /**
   * N→S stack packed flush against the north wall. With `southStack`, whatever
   * depth is left between the two stacks becomes one empty E–W strip.
   */
  northStack?: StackItem[];
  /**
   * Extra single panels, top-left corner in mm from the west / north walls.
   * Each is placed only if the spot is clear (no panel, structure, walk or shadow).
   */
  extraPanels?: Array<{ x: number; y: number; landscape?: boolean; overhang?: boolean }>;
  /** Pack the east-most segment from the west instead of flush to the east wall. */
  alignWest?: boolean;
};

function aabbHitsAabb(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bandDepth(rows: number) {
  return rows * PANEL_LONG + Math.max(0, rows - 1) * PANEL_GAP;
}

export function roofGeometry(site: RoofSite): RoofGeometry {
  const totalH = site.roofH + (site.annex?.h ?? 0);
  const southShadeFt = site.southShadeFt ?? 0;
  const southShade = southShadeFt * MM_PER_FT;
  return {
    roofW: site.roofW,
    roofH: site.roofH,
    totalH,
    sitePad: Math.max(site.roofW, totalH) * 0.08,
    southShade,
    southShadeFt,
    usableH: site.roofH - southShade,
    pads: site.pads ?? [],
  };
}

/**
 * Bands of portrait rows, first band flush north, last flush to the south-wall
 * shade (or wall), middle bands spaced evenly; one E–W walk centred in each gap
 * between bands. N–S walks run from the north wall to the shade. Each row is
 * packed between walks, skipping pads and their winter shadows; the east-most
 * segment is flush to the east wall.
 */
export function buildRoofLayout(site: RoofSite, bands: number[], options: RoofLayoutOptions = {}): RoofSiteLayout {
  const geo = roofGeometry(site);
  const { roofW, roofH, usableH } = geo;
  const ox = geo.sitePad;
  const oy = geo.sitePad;
  const depths = bands.map(bandDepth);
  const free = usableH - depths.reduce((sum, d) => sum + d, 0);
  const gap = bands.length > 1 ? free / (bands.length - 1) : 0;
  if (free < -0.01 || (bands.length > 1 && gap < WALKWAY + PANEL_GAP * 2 - 0.01)) {
    throw new Error(`Roof bands ${bands.join("+")} do not fit with E–W walks`);
  }

  const cylinderR = CIRCLE_DIA / 2;
  const cylinders: CylinderBlock[] = geo.pads.map((p, i) => {
    const x = ox + p.x;
    const y = oy + p.y;
    return { n: i + 1, x, y, cx: x + BLOCK_W / 2, cy: y + BLOCK_H / 2 };
  });
  const pads: Rect[] = cylinders.map((c) => ({ x: c.x, y: c.y, w: BLOCK_W, h: BLOCK_H }));

  /** Structures + their swept winter shadows (same 90% cast scale as the exhausts). */
  const structures = (site.structures ?? []).map((st) => ({
    x: ox + st.x,
    y: oy + st.y,
    w: st.w,
    h: st.h,
    heightMm: st.heightMm,
    label: st.label,
    panelsOnTop: st.panelsOnTop ?? false,
  }));
  const blockingStructures = structures.filter((st) => !st.panelsOnTop);
  const structureShadows: Polygon[] = blockingStructures.flatMap((st) =>
    jaipurWinterShadowCasts(st.heightMm).map((cast) => {
      const dx = cast.dx * SHADOW_SCALE;
      const dy = cast.dy * SHADOW_SCALE;
      const corners: Polygon = [
        [st.x, st.y],
        [st.x + st.w, st.y],
        [st.x + st.w, st.y + st.h],
        [st.x, st.y + st.h],
      ];
      return convexHull([...corners, ...corners.map(([px, py]) => [px + dx, py + dy] as [number, number])]);
    }),
  );

  const nsWalkXs = options.nsWalkXs ?? (geo.pads.length > 0 ? [geo.pads[0].x - PANEL_GAP - WALKWAY] : []);
  const nsWalks: Rect[] = nsWalkXs.map((xMm) => ({ x: ox + xMm, y: oy, w: WALKWAY, h: usableH }));

  const rowYs: number[] = [];
  const ewWalks: Rect[] = [];
  const emptyStrips: Rect[] = [];
  let y = oy;
  const landscapeYs: number[] = [];
  /**
   * Lay a stack along N–S from `start` in direction `dir` (+1 = southward from
   * the north wall, −1 = northward from the south wall). Panel items and walks
   * are 20 mm apart; nothing is added next to an empty strip. Returns the far edge.
   */
  const layStack = (items: StackItem[], start: number, dir: 1 | -1) => {
    let edge = start;
    let prev: StackItem["kind"] | null = null;
    const ordered = dir === 1 ? items : [...items].reverse();
    for (const item of ordered) {
      if (prev !== null && prev !== "empty" && item.kind !== "empty") edge += dir * PANEL_GAP;
      if (item.kind === "empty") {
        emptyStrips.push({ x: ox, y: dir === 1 ? edge : edge - item.mm, w: roofW, h: item.mm });
        edge += dir * item.mm;
      } else if (item.kind === "walk") {
        ewWalks.push({ x: ox, y: dir === 1 ? edge : edge - WALKWAY, w: roofW, h: WALKWAY });
        edge += dir * WALKWAY;
      } else {
        const count = item.kind === "rows" ? item.count : 1;
        const h = item.kind === "rows" ? PANEL_LONG : PANEL_SHORT;
        for (let i = 0; i < count; i += 1) {
          if (i > 0) edge += dir * PANEL_GAP;
          const top = dir === 1 ? edge : edge - h;
          (item.kind === "rows" ? rowYs : landscapeYs).push(top);
          edge += dir * h;
        }
      }
      prev = item.kind;
    }
    return edge;
  };
  if (options.northStack || options.southStack) {
    const northEnd = options.northStack ? layStack(options.northStack, oy, 1) : oy;
    const southEnd = options.southStack ? layStack(options.southStack, oy + usableH, -1) : oy + usableH;
    if (southEnd < northEnd - 0.01) throw new Error("North + south stacks do not fit the roof depth");
    if (options.northStack && options.southStack && southEnd - northEnd > 0.5) {
      emptyStrips.push({ x: ox, y: northEnd, w: roofW, h: southEnd - northEnd });
    }
    rowYs.sort((a, b) => a - b);
  }
  (options.northStack || options.southStack ? [] : bands).forEach((rows, bandIndex) => {
    for (let r = 0; r < rows; r += 1) rowYs.push(y + r * (PANEL_LONG + PANEL_GAP));
    y += depths[bandIndex];
    if (bandIndex < bands.length - 1) {
      ewWalks.push({ x: ox, y: y + (gap - WALKWAY) / 2, w: roofW, h: WALKWAY });
      y += gap;
    }
  });

  const roofPanels: Rect[] = [];

  /** Adjacent roof: bands from its north wall, E–W walk between bands, rows centred E–W. */
  let annex: Rect | null = null;
  const annexWalks: Rect[] = [];
  if (site.annex) {
    const a = site.annex;
    annex = { x: ox + a.x, y: oy + roofH, w: a.w, h: a.h };
    const annexRowYs: number[] = [];
    let ay = annex.y;
    a.bands.forEach((rows, i) => {
      for (let r = 0; r < rows; r += 1) annexRowYs.push(ay + r * (PANEL_LONG + PANEL_GAP));
      ay += bandDepth(rows);
      if (i < a.bands.length - 1) {
        annexWalks.push({ x: annex!.x, y: ay + PANEL_GAP, w: a.w, h: WALKWAY });
        ay += PANEL_GAP + WALKWAY + PANEL_GAP;
      }
    });
    if (ay > annex.y + a.h + 0.01) throw new Error("Adjacent roof rows + walk do not fit");
    const annexRowW = a.panelsPerRow * PANEL_SHORT + (a.panelsPerRow - 1) * PANEL_GAP;
    const annexStartX = annex.x + (a.w - annexRowW) / 2;
    for (const rowY of annexRowYs) {
      for (let i = 0; i < a.panelsPerRow; i += 1) {
        roofPanels.push({ x: annexStartX + i * (PANEL_SHORT + PANEL_GAP), y: rowY, w: PANEL_SHORT, h: PANEL_LONG });
      }
    }
  }

  const walls: Rect[] = [...nsWalks, ...ewWalks, ...pads, ...blockingStructures];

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
    for (const poly of structureShadows) {
      if (!polygonHitsRect(poly, panel)) continue;
      const range = polygonXRangeInBand(poly, panel.y, panel.y + panel.h);
      if (!range) continue;
      left = Math.min(left, range.min);
      right = Math.max(right, range.max);
    }
    return left === Infinity ? null : { left, right };
  };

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
  segments.push({ left: segLeft, right: ox + roofW, eastFlush: !options.alignWest });

  const mainRows = [
    ...rowYs.map((ry) => ({ y: ry, w: PANEL_SHORT, h: PANEL_LONG })),
    ...landscapeYs.map((ly) => ({ y: ly, w: PANEL_LONG, h: PANEL_SHORT })),
  ];
  if (options.landscapeTail && rowYs.length > 0) {
    const tailY = rowYs[rowYs.length - 1] + PANEL_LONG + PANEL_GAP;
    if (tailY + PANEL_SHORT <= oy + usableH + 0.01) mainRows.push({ y: tailY, w: PANEL_LONG, h: PANEL_SHORT });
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
  const clearSpot = (x: number, yy: number, w: number, h: number, overhang = false) => {
    const panel = { x, y: yy, w, h };
    if (overhang) {
      /** Past the E / W walls is allowed; still inside N–S and clear of panels / obstacles. */
      if (yy < oy || yy + h > oy + usableH) return false;
      const padded = { x: x - PANEL_GAP + 0.01, y: yy - PANEL_GAP + 0.01, w: w + PANEL_GAP * 2 - 0.02, h: h + PANEL_GAP * 2 - 0.02 };
      if (roofPanels.some((p) => aabbHitsAabb(padded, p))) return false;
      return blockingSpan(panel) === null;
    }
    const padded = { x: x - PANEL_GAP + 0.01, y: yy - PANEL_GAP + 0.01, w: w + PANEL_GAP * 2 - 0.02, h: h + PANEL_GAP * 2 - 0.02 };
    if (x < ox || x + w > ox + roofW || yy < oy || yy + h > oy + usableH) return false;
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
  for (const extra of options.extraPanels ?? []) {
    const pw = extra.landscape ? PANEL_LONG : PANEL_SHORT;
    const ph = extra.landscape ? PANEL_SHORT : PANEL_LONG;
    const px = ox + extra.x;
    const py = oy + extra.y;
    if (!clearSpot(px, py, pw, ph, extra.overhang)) throw new Error(`Extra panel at ${extra.x}, ${extra.y} is blocked`);
    roofPanels.push({ x: px, y: py, w: pw, h: ph });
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

  return {
    site: geo,
    roofPanels,
    rowStats,
    ewWalks,
    nsWalks,
    annex,
    annexWalks,
    emptyStrips,
    cylinderR,
    cylinders,
    structures,
    structureShadows,
    bands,
  };
}

/** Most portrait rows that fit in the usable depth with no E–W walk. */
export function maxRowsWithoutWalk(site: RoofSite): number {
  return Math.floor((roofGeometry(site).usableH + PANEL_GAP) / (PANEL_LONG + PANEL_GAP));
}

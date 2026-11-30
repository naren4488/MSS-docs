import {
  PANEL_GAP,
  PANEL_SHORT,
  WALKWAY,
  buildRoofLayout,
  maxRowsWithoutWalk,
  type RoofSite,
  type RoofSiteLayout,
} from "./build-roof-layout";

export {
  CIRCLE_DIA_FT,
  CYLINDER_HEIGHT_LABEL,
  PANEL_BRAND,
  PANEL_WP,
  formatPanelCapacityKw,
} from "./build-roof-layout";

export type MahadevSiteLayout = RoofSiteLayout;

/** Mahadev Plastic — rooftop 17 m E–W × 30 m N–S. */
export const ROOF_W = 17000;
export const ROOF_H = 30000;
export const EXHAUST_COUNT = 4;
/** West wall → west edge of the single N–S line of pads. */
export const FROM_WEST = 7000;
/** North wall → first pad, and clear gap between consecutive pads (site measure). */
export const FROM_NORTH = 3000;
export const PAD_GAP_NS = 5000;
const BLOCK_H = 1000;

export const MAHADEV_SITE: RoofSite = {
  roofW: ROOF_W,
  roofH: ROOF_H,
  /** South parapet wall shades a strip up to 10 ft north of it — no panels there. */
  southShadeFt: 10,
  pads: Array.from({ length: EXHAUST_COUNT }, (_, i) => ({
    x: FROM_WEST,
    y: FROM_NORTH + i * (BLOCK_H + PAD_GAP_NS),
  })),
  /**
   * Adjacent building directly south, same width: 2 rows + E–W walk + 1 row,
   * no spare (2·2280 + 20 + 20 + 500 + 20 + 2280 = 7400 mm). 14 panels per row,
   * centred — 285 mm at each side wall.
   */
  annex: { w: ROOF_W, h: 7400, x: 0, bands: [2, 1], panelsPerRow: 14 },
};

/** Baseline: 2 + 4 + 2 + 2 rows, three E–W walks (2nd walk from north removed). */
export const MAHADEV_LAYOUT_BASELINE = buildRoofLayout(MAHADEV_SITE, [2, 4, 2, 2]);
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
export const MAHADEV_LAYOUT_BASELINE_V2 = buildRoofLayout(MAHADEV_SITE, [maxRowsWithoutWalk(MAHADEV_SITE)], {
  nsWalkXs: [V2_WALK1, V2_WALK2],
  landscapeTail: true,
  landscapeAroundPads: [2, 4],
});
export const MAHADEV_BASELINE_V2_META = {
  label: "Baseline layout 2.0",
  detail: "11 rows + 1 landscape row, 3 landscape at exhausts 2 + 4, two N–S walks",
} as const;

/** Dense: 3 + 6 + 2 rows, two E–W walks (2nd walk from north removed). */
export const MAHADEV_LAYOUT_DENSE = buildRoofLayout(MAHADEV_SITE, [3, 6, 2]);
export const MAHADEV_DENSE_META = {
  label: "Dense layout",
  detail: "3 + 6 + 2 rows, two E–W walks",
} as const;

import { PANEL_GAP, PANEL_LONG, PANEL_SHORT, buildRoofLayout, type RoofSite } from "./build-roof-layout";

const FT = 304.8;

/**
 * New project — 30 × 30 ft roof with two 8.8 ft high fibre shades (site sketch):
 *   · 12 ft E–W × 20 ft N–S in the north-west corner (touching N and W walls), 10 ft open to the south wall;
 *   · 6 × 6 ft against the east wall, 24 ft from the west wall, 3.8 ft open to the south wall.
 */
export const NEW_PROJECT_SITE: RoofSite = {
  roofW: 30 * FT,
  roofH: 30 * FT,
  structures: [
    {
      x: 0,
      y: 0,
      w: 12 * FT,
      h: 20 * FT,
      heightMm: 8.8 * FT,
      label: "Fiber shade 12 × 20 ft",
      /** Owner: panels go on top of this one too. */
      panelsOnTop: true,
    },
    {
      x: 24 * FT,
      y: 20.2 * FT,
      w: 6 * FT,
      h: 6 * FT,
      heightMm: 8.8 * FT,
      label: "Fiber shade 6 × 6 ft",
      /** Owner: panels go on top of this one. */
      panelsOnTop: true,
    },
  ],
};

/**
 * Rows: one portrait row touching the south wall, packed from the west wall. 7 is the
 * most that fit in 30 ft (8 would need 9380 mm); the east ones sit over the 6 × 6 shade.
 */
/** Clear gap between the south-wall row and the row north of it. */
export const FIRST_ROW_GAP = 500;
export const FIRST_ROW_PANELS = 8;
const FIRST_ROW_W = FIRST_ROW_PANELS * PANEL_SHORT + (FIRST_ROW_PANELS - 1) * PANEL_GAP;
/** Negative = overhang past the west wall (same past the east wall). */
const FIRST_ROW_START = (30 * FT - FIRST_ROW_W) / 2;

export const NEW_PROJECT_LAYOUT = buildRoofLayout(NEW_PROJECT_SITE, [], {
  nsWalkXs: [],
  extraPanels: [
    /** Row 1 at the south wall: 8 panels (9380 mm) centred on the 9144 mm roof — 118 mm overhang each side. */
    ...Array.from({ length: FIRST_ROW_PANELS }, (_, i) => ({
      x: FIRST_ROW_START + i * (PANEL_SHORT + PANEL_GAP),
      y: 30 * FT - PANEL_LONG,
      overhang: true,
    })),
  /**
   * Two more rows of 3 north of the first row, touching the west wall (over the
   * 12 × 20 shade): 500 mm clear between the first and second row, 20 mm between rows 2 and 3.
   */
    ...[1, 2].flatMap((rowFromSouth) =>
      [0, 1, 2].map((col) => ({
        x: col * (PANEL_SHORT + PANEL_GAP),
        y: 30 * FT - PANEL_LONG - FIRST_ROW_GAP - rowFromSouth * PANEL_LONG - (rowFromSouth - 1) * PANEL_GAP,
      })),
    ),
  ],
});
export const NEW_PROJECT_LAYOUT_META = {
  label: "Rooftop layout",
  detail: "8 at the south wall (118 mm overhang each side) + 2 rows of 3 against the west wall",
} as const;

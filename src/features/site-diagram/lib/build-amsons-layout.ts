import { buildRoofLayout, type RoofSite } from "./build-roof-layout";

/** Amsons — clear rooftop 12 m E–W × 17 m N–S (no exhausts / wall shade measured yet). */
export const AMSONS_SITE: RoofSite = {
  roofW: 12000,
  roofH: 17000,
};

/**
 * North block touching the north wall: 2 rows, E–W walk, 2 rows. South block
 * touching the south wall: 2 rows + 1 landscape (E–W long side) row. Whatever
 * depth is left between them stays empty. 10 portrait / 5 landscape per row.
 */
export const AMSONS_LAYOUT = buildRoofLayout(AMSONS_SITE, [], {
  nsWalkXs: [],
  northStack: [{ kind: "rows", count: 2 }, { kind: "walk" }, { kind: "rows", count: 2 }],
  southStack: [{ kind: "rows", count: 2 }, { kind: "landscape" }],
});
export const AMSONS_LAYOUT_META = {
  label: "Layout",
  detail: "2 rows · walk · 2 rows · empty gap · 2 rows + 1 landscape row at the south wall",
} as const;

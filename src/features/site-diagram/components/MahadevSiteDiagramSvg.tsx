import {
  BLOCK_H,
  BLOCK_W,
  FROM_EAST,
  FROM_WEST,
  JAIPUR_SHADOWS,
  FROM_NORTH,
  FROM_SOUTH,
  PAD_GAP_NS,
  SOUTH_WALL_SHADE,
  SOUTH_WALL_SHADE_FT,
  PANEL_LONG,
  PANEL_SHORT,
  ANNEX_H,
  ANNEX_W,
  ROOF_H,
  TOTAL_H,
  ROOF_W,
  SITE_PAD,
  WALKWAY_MARGIN,
  WALKWAY_PATH,
  formatMm,
  formatPanelCapacityKw,
  type MahadevSiteLayout,
} from "../lib/build-mahadev-layout";
import { CylinderShadow, DimensionH, DimensionV, SolarPanel } from "./HemanthSiteDiagramSvg";

type Props = {
  layout: MahadevSiteLayout;
  idPrefix: string;
  ariaLabel?: string;
};

type Rect = { x: number; y: number; w: number; h: number };

/** 50 mm orange edges + yellow path, along the strip's long axis. */
function WalkStrip({ rect }: { rect: Rect }) {
  const horizontal = rect.w >= rect.h;
  if (horizontal) {
    return (
      <>
        <rect className="site-diagram-walkway-margin" x={rect.x} y={rect.y} width={rect.w} height={WALKWAY_MARGIN} />
        <rect
          className="site-diagram-walkway-margin"
          x={rect.x}
          y={rect.y + rect.h - WALKWAY_MARGIN}
          width={rect.w}
          height={WALKWAY_MARGIN}
        />
        <rect
          className="site-diagram-walkway-path"
          x={rect.x}
          y={rect.y + WALKWAY_MARGIN}
          width={rect.w}
          height={WALKWAY_PATH}
        />
      </>
    );
  }
  return (
    <>
      <rect className="site-diagram-walkway-margin" x={rect.x} y={rect.y} width={WALKWAY_MARGIN} height={rect.h} />
      <rect
        className="site-diagram-walkway-margin"
        x={rect.x + rect.w - WALKWAY_MARGIN}
        y={rect.y}
        width={WALKWAY_MARGIN}
        height={rect.h}
      />
      <rect className="site-diagram-walkway-path" x={rect.x + WALKWAY_MARGIN} y={rect.y} width={WALKWAY_PATH} height={rect.h} />
    </>
  );
}

export function MahadevSiteDiagramSvg({ layout, idPrefix, ariaLabel }: Props) {
  const pad = SITE_PAD;
  const ox = pad;
  const oy = pad;
  const fs = Math.max(ROOF_W, TOTAL_H) * 0.016;
  const fsDim = fs * 0.78;
  const tick = fs * 0.28;
  const halo = fsDim * 0.22;
  const labelRoom = Math.max(ROOF_W, TOTAL_H) * 0.06;
  const viewX = -labelRoom;
  const viewY = -labelRoom * 0.4;
  const svgW = ROOF_W + pad * 2 + labelRoom * 2;
  const svgH = TOTAL_H + pad * 2 + labelRoom * 0.85;
  const { roofPanels, rowStats, ewWalks, nsWalks, annex, annexWalks, cylinders, cylinderR } = layout;
  const fsBlock = fs * 0.7;
  const roofClipId = `${idPrefix}-roof-clip`;
  const portraitPatternId = `${idPrefix}-panel-cells-portrait`;
  const landscapePatternId = `${idPrefix}-panel-cells-landscape`;
  const panelCount = roofPanels.length;

  return (
    <svg
      className="site-diagram-svg site-diagram-svg--fill"
      viewBox={`${viewX} ${viewY} ${svgW} ${svgH}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={ariaLabel ?? `Rooftop ${formatMm(ROOF_W)} by ${formatMm(ROOF_H)} with ${panelCount} panels and ${cylinders.length} exhausts`}
    >
      <text className="site-diagram-compass-label" x={ox + ROOF_W / 2} y={oy - pad * 0.72} textAnchor="middle" fontSize={fs * 1.5}>
        N
      </text>
      <text
        className="site-diagram-compass-label"
        x={ox + ROOF_W / 2}
        y={oy + TOTAL_H + pad * 0.78}
        textAnchor="middle"
        fontSize={fs * 1.5}
      >
        S
      </text>
      <text
        className="site-diagram-compass-label"
        x={ox - pad * 0.88}
        y={oy + ROOF_H / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fs * 1.5}
      >
        W
      </text>
      <text
        className="site-diagram-compass-label"
        x={ox + ROOF_W + pad * 0.88}
        y={oy + ROOF_H * 0.14}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fs * 1.5}
      >
        E
      </text>
      <text
        className="site-diagram-row-summary"
        x={ox}
        y={oy - pad * 0.42}
        textAnchor="start"
        fontSize={fsDim * 0.85}
        stroke="#ffffff"
        strokeWidth={halo}
        paintOrder="stroke"
      >
        {formatPanelCapacityKw(panelCount)} · {rowStats.length} rows · {panelCount} panels
      </text>
      {rowStats.map((row, index) => (
        <text
          key={`${idPrefix}-row-stat-${index}`}
          className="site-diagram-row-stat"
          x={ox - pad * 0.18}
          y={row.y + row.h / 2}
          textAnchor="end"
          dominantBaseline="middle"
          fontSize={fsDim * 0.72}
          stroke="#ffffff"
          strokeWidth={halo * 0.85}
          paintOrder="stroke"
        >
          {index + 1} · {row.count}
        </text>
      ))}

      <defs>
        <clipPath id={roofClipId}>
          <rect x={ox} y={oy} width={ROOF_W} height={ROOF_H} />
          <rect x={annex.x} y={annex.y} width={annex.w} height={annex.h} />
        </clipPath>
        <pattern id={portraitPatternId} width={PANEL_SHORT / 6} height={PANEL_LONG / 12} patternUnits="userSpaceOnUse">
          <rect
            className="site-diagram-panel-cell"
            x={(PANEL_SHORT / 6) * 0.08}
            y={(PANEL_LONG / 12) * 0.08}
            width={(PANEL_SHORT / 6) * 0.84}
            height={(PANEL_LONG / 12) * 0.84}
          />
        </pattern>
        <pattern id={landscapePatternId} width={PANEL_LONG / 12} height={PANEL_SHORT / 6} patternUnits="userSpaceOnUse">
          <rect
            className="site-diagram-panel-cell"
            x={(PANEL_LONG / 12) * 0.08}
            y={(PANEL_SHORT / 6) * 0.08}
            width={(PANEL_LONG / 12) * 0.84}
            height={(PANEL_SHORT / 6) * 0.84}
          />
        </pattern>
      </defs>

      <rect className="site-diagram-roof" x={ox} y={oy} width={ROOF_W} height={ROOF_H} />
      <rect className="site-diagram-roof" x={annex.x} y={annex.y} width={annex.w} height={annex.h} />

      <g clipPath={`url(#${roofClipId})`}>
        {nsWalks.map((rect, i) => (
          <WalkStrip key={`${idPrefix}-ns-${i}`} rect={rect} />
        ))}
        {ewWalks.map((rect, i) => (
          <WalkStrip key={`${idPrefix}-ew-${i}`} rect={rect} />
        ))}
        {annexWalks.map((rect, i) => (
          <WalkStrip key={`${idPrefix}-annex-walk-${i}`} rect={rect} />
        ))}
      </g>

      <text
        className="site-diagram-area-label"
        x={ox + ROOF_W / 2}
        y={oy - pad * 0.22}
        textAnchor="middle"
        fontSize={fsDim}
        stroke="#ffffff"
        strokeWidth={halo}
        paintOrder="stroke"
      >
        Main roof · {formatMm(ROOF_W)} × {formatMm(ROOF_H)}
      </text>

      {/* Adjacent roof, south-east: width below, depth on the east side. */}
      <DimensionH
        x1={annex.x}
        x2={annex.x + annex.w}
        y={annex.y + annex.h + pad * 0.18}
        label={`Adjacent roof · ${formatMm(ANNEX_W)}`}
        fontSize={fsDim}
        tick={tick}
        halo={halo}
        labelSide="below"
      />
      <DimensionV
        x={ox + ROOF_W + pad * 0.28}
        y1={annex.y}
        y2={annex.y + annex.h}
        label={formatMm(ANNEX_H)}
        fontSize={fsDim}
        tick={tick}
        halo={halo}
        labelSide="end"
      />
      <DimensionV
        x={ox + ROOF_W + pad * 0.28}
        y1={oy}
        y2={oy + ROOF_H}
        label={formatMm(ROOF_H)}
        fontSize={fsDim}
        tick={tick}
        halo={halo}
        labelSide="end"
      />

      <g clipPath={`url(#${roofClipId})`}>
        {roofPanels.map((panel, index) => (
          <SolarPanel
            key={`${idPrefix}-panel-${index}`}
            x={panel.x}
            y={panel.y}
            width={panel.w}
            height={panel.h}
            portraitPatternId={portraitPatternId}
            landscapePatternId={landscapePatternId}
          />
        ))}
      </g>

      {cylinders.map((block) => (
        <g key={`${idPrefix}-block-${block.n}`}>
          <rect className="site-diagram-inner" x={block.x} y={block.y} width={BLOCK_W} height={BLOCK_H} />
          {block.n === 1 ? (
            <>
              <DimensionH
                x1={block.x}
                x2={block.x + BLOCK_W}
                y={block.y - tick * 2.2}
                label={formatMm(BLOCK_W)}
                fontSize={fsBlock * 0.85}
                tick={tick * 0.85}
                halo={halo}
                labelSide="above"
              />
              <DimensionV
                x={block.x + BLOCK_W + tick * 2.2}
                y1={block.y}
                y2={block.y + BLOCK_H}
                label={formatMm(BLOCK_H)}
                fontSize={fsBlock * 0.85}
                tick={tick * 0.85}
                halo={halo}
                labelSide="end"
              />
            </>
          ) : null}
        </g>
      ))}

      {/* South parapet wall shade — unusable strip along the south wall. */}
      <rect
        className="site-diagram-shadows"
        x={ox}
        y={oy + ROOF_H - SOUTH_WALL_SHADE}
        width={ROOF_W}
        height={SOUTH_WALL_SHADE}
      />
      <text
        className="site-diagram-area-label"
        x={ox + ROOF_W * 0.28}
        y={oy + ROOF_H - SOUTH_WALL_SHADE / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fsDim * 0.85}
        stroke="#ffffff"
        strokeWidth={halo}
        paintOrder="stroke"
      >
        South wall shadow · {SOUTH_WALL_SHADE_FT} ft
      </text>
      <DimensionV
        x={ox + ROOF_W * 0.72}
        y1={oy + ROOF_H - SOUTH_WALL_SHADE}
        y2={oy + ROOF_H}
        label={formatMm(SOUTH_WALL_SHADE)}
        fontSize={fsDim}
        tick={tick}
        halo={halo}
        labelSide="end"
      />

      <g className="site-diagram-shadows" clipPath={`url(#${roofClipId})`}>
        {cylinders.map((block) =>
          JAIPUR_SHADOWS.map((cast) => (
            <CylinderShadow
              key={`${idPrefix}-shadow-${block.n}-${cast.hour}`}
              cx={block.cx}
              cy={block.cy}
              r={cylinderR}
              dx={cast.dx}
              dy={cast.dy}
            />
          )),
        )}
      </g>

      {cylinders.map((block) => (
        <circle
          key={`${idPrefix}-cylinder-${block.n}`}
          className="site-diagram-circle"
          cx={block.cx}
          cy={block.cy}
          r={cylinderR}
        />
      ))}

      {/* West / east wall to the exhaust line, at pad 2. */}
      {cylinders[1] ? (
        <>
          <DimensionH
            x1={ox}
            x2={ox + FROM_WEST}
            y={cylinders[1].cy}
            label={formatMm(FROM_WEST)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="above"
          />
          <DimensionH
            x1={ox + ROOF_W - FROM_EAST}
            x2={ox + ROOF_W}
            y={cylinders[1].cy}
            label={formatMm(FROM_EAST)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="above"
          />
        </>
      ) : null}

      {/* N–S gaps: north wall → pad 1, pad → pad, last pad → south wall. */}
      {[
        { y1: oy, h: FROM_NORTH },
        ...cylinders.map((c, i) => ({
          y1: c.y + BLOCK_H,
          h: i === cylinders.length - 1 ? FROM_SOUTH : PAD_GAP_NS,
        })),
      ].map(({ y1, h }, i) => (
        <DimensionV
          key={`${idPrefix}-pad-gap-${i}`}
          x={ox + FROM_WEST + BLOCK_W / 2}
          y1={y1}
          y2={y1 + h}
          label={formatMm(h)}
          fontSize={fsDim}
          tick={tick}
          halo={halo}
          labelSide="end"
        />
      ))}
    </svg>
  );
}

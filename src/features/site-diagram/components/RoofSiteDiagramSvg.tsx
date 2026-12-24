import {
  BLOCK_H,
  BLOCK_W,
  JAIPUR_SHADOWS,
  PANEL_LONG,
  PANEL_SHORT,
  WALKWAY_MARGIN,
  WALKWAY_PATH,
  formatMm,
  formatPanelCapacityKw,
  type RoofSiteLayout,
} from "../lib/build-roof-layout";
import { CylinderShadow, DimensionH, DimensionV, SolarPanel } from "./HemanthSiteDiagramSvg";

type Props = {
  layout: RoofSiteLayout;
  idPrefix: string;
  ariaLabel?: string;
  /** Label roof / structure sizes in feet (with mm) instead of mm. */
  units?: "mm" | "ft";
  /** Draw the structures' winter shadows (default true). */
  showStructureShadows?: boolean;
};

/** "12 ft · 3658 mm" — feet to one decimal, trailing .0 dropped. */
function formatFtMm(mm: number): string {
  const ft = Math.round((mm / 304.8) * 10) / 10;
  return `${Number.isInteger(ft) ? ft : ft.toFixed(1)} ft · ${Math.round(mm)} mm`;
}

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

export function RoofSiteDiagramSvg({ layout, idPrefix, ariaLabel, units = "mm", showStructureShadows = true }: Props) {
  const fmt = units === "ft" ? formatFtMm : formatMm;
  const { roofW: ROOF_W, roofH: ROOF_H, totalH: TOTAL_H, sitePad: SITE_PAD, southShade, southShadeFt } = layout.site;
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
  const { roofPanels, rowStats, ewWalks, nsWalks, annex, annexWalks, emptyStrips, cylinders, cylinderR } = layout;
  const fsBlock = fs * 0.7;
  const roofClipId = `${idPrefix}-roof-clip`;
  const portraitPatternId = `${idPrefix}-panel-cells-portrait`;
  const landscapePatternId = `${idPrefix}-panel-cells-landscape`;
  const panelCount = roofPanels.length;
  const refPad = cylinders[1] ?? cylinders[0];
  const padsInOneLine = cylinders.length > 0 && cylinders.every((c) => Math.abs(c.x - cylinders[0].x) < 0.5);

  return (
    <svg
      className="site-diagram-svg site-diagram-svg--fill"
      viewBox={`${viewX} ${viewY} ${svgW} ${svgH}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={
        ariaLabel ??
        `Rooftop ${formatMm(ROOF_W)} by ${formatMm(ROOF_H)} with ${panelCount} panels and ${cylinders.length} exhausts`
      }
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
          {annex ? <rect x={annex.x} y={annex.y} width={annex.w} height={annex.h} /> : null}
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
      {annex ? <rect className="site-diagram-roof" x={annex.x} y={annex.y} width={annex.w} height={annex.h} /> : null}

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
        {annex ? "Main roof" : "Rooftop"} · {fmt(ROOF_W)} × {fmt(ROOF_H)}
      </text>

      {annex ? (
        <>
          {/* Adjacent roof: width below, depth on the east side. */}
          <DimensionH
            x1={annex.x}
            x2={annex.x + annex.w}
            y={annex.y + annex.h + pad * 0.18}
            label={`Adjacent roof · ${formatMm(annex.w)}`}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="below"
          />
          <DimensionV
            x={ox + ROOF_W + pad * 0.28}
            y1={annex.y}
            y2={annex.y + annex.h}
            label={formatMm(annex.h)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="end"
          />
        </>
      ) : (
        <DimensionH
          x1={ox}
          x2={ox + ROOF_W}
          y={oy + ROOF_H + pad * 0.18}
          label={fmt(ROOF_W)}
          fontSize={fsDim}
          tick={tick}
          halo={halo}
          labelSide="below"
        />
      )}
      <DimensionV
        x={ox + ROOF_W + pad * 0.28}
        y1={oy}
        y2={oy + ROOF_H}
        label={fmt(ROOF_H)}
        fontSize={fsDim}
        tick={tick}
        halo={halo}
        labelSide="end"
      />

      {/* Not clipped: a row may deliberately overhang the parapet (New Project). */}
      <g>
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

      {/* Structures (sheds, fibre shades): winter shadows, outline, label, size and gaps to the walls. */}
      {showStructureShadows ? (
        <g className="site-diagram-shadows" clipPath={`url(#${roofClipId})`}>
          {layout.structureShadows.map((poly, i) => (
            <polygon key={`${idPrefix}-st-shadow-${i}`} points={poly.map(([px, py]) => `${px},${py}`).join(" ")} />
          ))}
        </g>
      ) : null}
      {layout.structures.map((st, i) => {
        const cx = st.x + st.w / 2;
        const cy = st.y + st.h / 2;
        const fsSt = Math.min(fsDim, st.w * 0.09);
        const toWest = st.x - ox;
        const toEast = ox + ROOF_W - (st.x + st.w);
        const toSouth = oy + ROOF_H - (st.y + st.h);
        const inset = Math.min(st.w, st.h) * 0.12;
        return (
          <g key={`${idPrefix}-structure-${i}`}>
            <rect className="site-diagram-inner" x={st.x} y={st.y} width={st.w} height={st.h} />
            <text
              className="site-diagram-area-label"
              x={cx}
              y={cy - fsSt * 0.7}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fsSt}
              stroke="#ffffff"
              strokeWidth={halo}
              paintOrder="stroke"
            >
              {st.label}
            </text>
            <text
              className="site-diagram-area-label"
              x={cx}
              y={cy + fsSt * 0.7}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fsSt * 0.9}
              stroke="#ffffff"
              strokeWidth={halo}
              paintOrder="stroke"
            >
              Height {fmt(st.heightMm)}
            </text>
            <DimensionH
              x1={st.x}
              x2={st.x + st.w}
              y={st.y + inset}
              label={fmt(st.w)}
              fontSize={fsSt * 0.85}
              tick={tick * 0.85}
              halo={halo}
              labelSide="below"
            />
            <DimensionV
              x={st.x + inset}
              y1={st.y}
              y2={st.y + st.h}
              label={st.h > st.w * 1.2 ? fmt(st.h) : ""}
              fontSize={fsSt * 0.85}
              tick={tick * 0.85}
              halo={halo}
              labelSide="end"
            />
            {toEast > 1 ? (
              <DimensionH
                x1={st.x + st.w}
                x2={ox + ROOF_W}
                y={cy}
                label={fmt(toEast)}
                fontSize={fsDim}
                tick={tick}
                halo={halo}
                labelSide="above"
              />
            ) : null}
            {toWest > 1 ? (
              <DimensionH
                x1={ox}
                x2={st.x}
                y={oy + ROOF_H - Math.min(toSouth, st.h) / 2}
                label={fmt(toWest)}
                fontSize={fsDim}
                tick={tick}
                halo={halo}
                labelSide="above"
              />
            ) : null}
            {toSouth > 1 ? (
              <DimensionV
                x={toWest > 1 ? st.x + st.w * 0.5 : st.x + st.w * 0.25}
                y1={st.y + st.h}
                y2={oy + ROOF_H}
                label={fmt(toSouth)}
                fontSize={fsDim}
                tick={tick}
                halo={halo}
                labelSide={toWest > 1 ? "start" : "end"}
              />
            ) : null}
          </g>
        );
      })}

      {emptyStrips.map((strip, i) => (
        <g key={`${idPrefix}-empty-${i}`}>
          <text
            className="site-diagram-area-label"
            x={strip.x + strip.w * 0.3}
            y={strip.y + strip.h / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={fsDim * 0.85}
            stroke="#ffffff"
            strokeWidth={halo}
            paintOrder="stroke"
          >
            Empty space
          </text>
          <DimensionV
            x={strip.x + strip.w * 0.72}
            y1={strip.y}
            y2={strip.y + strip.h}
            label={formatMm(strip.h)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="end"
          />
        </g>
      ))}

      {southShade > 0 ? (
        <>
          {/* South parapet wall shade — unusable strip along the south wall. */}
          <rect className="site-diagram-shadows" x={ox} y={oy + ROOF_H - southShade} width={ROOF_W} height={southShade} />
          <text
            className="site-diagram-area-label"
            x={ox + ROOF_W * 0.28}
            y={oy + ROOF_H - southShade / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={fsDim * 0.85}
            stroke="#ffffff"
            strokeWidth={halo}
            paintOrder="stroke"
          >
            South wall shadow · {southShadeFt} ft
          </text>
          <DimensionV
            x={ox + ROOF_W * 0.72}
            y1={oy + ROOF_H - southShade}
            y2={oy + ROOF_H}
            label={formatMm(southShade)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="end"
          />
        </>
      ) : null}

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

      {/* West / east wall to the exhaust line, at pad 2 (or pad 1). */}
      {refPad ? (
        <>
          <DimensionH
            x1={ox}
            x2={refPad.x}
            y={refPad.cy}
            label={formatMm(refPad.x - ox)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="above"
          />
          <DimensionH
            x1={refPad.x + BLOCK_W}
            x2={ox + ROOF_W}
            y={refPad.cy}
            label={formatMm(ox + ROOF_W - refPad.x - BLOCK_W)}
            fontSize={fsDim}
            tick={tick}
            halo={halo}
            labelSide="above"
          />
        </>
      ) : null}

      {/* N–S gaps along a single exhaust line: north wall → pad 1, pad → pad, last pad → south wall. */}
      {padsInOneLine
        ? [oy, ...cylinders.map((c) => c.y + BLOCK_H)].map((y1, i) => {
            const y2 = i < cylinders.length ? cylinders[i].y : oy + ROOF_H;
            return (
              <DimensionV
                key={`${idPrefix}-pad-gap-${i}`}
                x={cylinders[0].x + BLOCK_W / 2}
                y1={y1}
                y2={y2}
                label={formatMm(y2 - y1)}
                fontSize={fsDim}
                tick={tick}
                halo={halo}
                labelSide="end"
              />
            );
          })
        : null}
    </svg>
  );
}

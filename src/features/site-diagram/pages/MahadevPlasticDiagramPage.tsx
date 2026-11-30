import { Link } from "react-router-dom";
import { DiagramShellPane } from "../components/DiagramPane";
import { MahadevSiteDiagramSvg } from "../components/MahadevSiteDiagramSvg";
import {
  CIRCLE_DIA_FT,
  CYLINDER_HEIGHT_LABEL,
  EXHAUST_COUNT,
  MAHADEV_BASELINE_META,
  MAHADEV_BASELINE_V2_META,
  MAHADEV_DENSE_META,
  MAHADEV_LAYOUT_BASELINE,
  MAHADEV_LAYOUT_BASELINE_V2,
  MAHADEV_LAYOUT_DENSE,
  PANEL_BRAND,
  PANEL_WP,
  formatPanelCapacityKw,
  type MahadevSiteLayout,
} from "../lib/build-mahadev-layout";
import { getSiteDiagramProject } from "../lib/site-diagram-projects";

const PROJECT = getSiteDiagramProject("mahadev-plastic")!;

function Pane({
  title,
  layout,
  idPrefix,
  note,
}: {
  title: string;
  layout: MahadevSiteLayout;
  idPrefix: string;
  note: string;
}) {
  const panelCount = layout.roofPanels.length;
  const capacity = formatPanelCapacityKw(panelCount);
  return (
    <DiagramShellPane
      title={title}
      status="locked"
      ariaLabel={`${PROJECT.name} ${title} site diagram`}
      pdfMeta={{
        projectName: PROJECT.name,
        diagramTitle: title,
        location: PROJECT.location,
        targetCapacity: PROJECT.capacityLabel,
        panelCount,
        panelCapacity: capacity,
        panelBrand: PANEL_BRAND,
        panelWp: PANEL_WP,
      }}
      summary={
        <>
          <strong>{panelCount}</strong> panels
          <span aria-hidden>·</span>
          <strong>{capacity}</strong>
          <span aria-hidden>·</span>
          {note}
        </>
      }
    >
      <MahadevSiteDiagramSvg layout={layout} idPrefix={idPrefix} ariaLabel={`${PROJECT.name} ${title} rooftop panel layout`} />
    </DiagramShellPane>
  );
}

export function MahadevPlasticDiagramPage() {
  return (
    <div className="page-shell page-shell--site-diagram">
      <header className="maker-toolbar site-diagram-toolbar">
        <div className="maker-heading">
          <p className="eyebrow">
            <Link to="/site-diagram" className="site-diagram-back">
              Site Diagrams
            </Link>
            <span aria-hidden> / </span>
            {PROJECT.capacityLabel}
          </p>
          <h1>{PROJECT.name}</h1>
          <p className="site-diagram-note">
            {PROJECT.location} · {EXHAUST_COUNT} × Ø {CIRCLE_DIA_FT} ft × {CYLINDER_HEIGHT_LABEL} exhaust · {PANEL_BRAND} {PANEL_WP} Wp
          </p>
        </div>
      </header>

      <div className="site-diagram-stack">
        <Pane
          title={MAHADEV_BASELINE_META.label}
          layout={MAHADEV_LAYOUT_BASELINE}
          idPrefix="mahadev-baseline"
          note={MAHADEV_BASELINE_META.detail}
        />
        <Pane
          title={MAHADEV_BASELINE_V2_META.label}
          layout={MAHADEV_LAYOUT_BASELINE_V2}
          idPrefix="mahadev-baseline-v2"
          note={MAHADEV_BASELINE_V2_META.detail}
        />
        <Pane
          title={MAHADEV_DENSE_META.label}
          layout={MAHADEV_LAYOUT_DENSE}
          idPrefix="mahadev-dense"
          note={MAHADEV_DENSE_META.detail}
        />
      </div>
    </div>
  );
}

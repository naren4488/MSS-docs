import { Link } from "react-router-dom";
import { DiagramShellPane } from "../components/DiagramPane";
import { RoofSiteDiagramSvg } from "../components/RoofSiteDiagramSvg";
import { AMSONS_LAYOUT, AMSONS_LAYOUT_META } from "../lib/build-amsons-layout";
import { PANEL_BRAND, PANEL_WP, formatPanelCapacityKw, type RoofSiteLayout } from "../lib/build-roof-layout";
import { getSiteDiagramProject } from "../lib/site-diagram-projects";

const PROJECT = getSiteDiagramProject("amsons")!;

function Pane({
  title,
  layout,
  idPrefix,
  note,
}: {
  title: string;
  layout: RoofSiteLayout;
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
      <RoofSiteDiagramSvg layout={layout} idPrefix={idPrefix} ariaLabel={`${PROJECT.name} ${title} rooftop panel layout`} />
    </DiagramShellPane>
  );
}

export function AmsonsDiagramPage() {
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
            {PROJECT.location} · clear roof, one E–W walk · {PANEL_BRAND} {PANEL_WP} Wp
          </p>
        </div>
      </header>

      <div className="site-diagram-stack">
        <Pane
          title={AMSONS_LAYOUT_META.label}
          layout={AMSONS_LAYOUT}
          idPrefix="amsons-layout"
          note={AMSONS_LAYOUT_META.detail}
        />
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { DiagramShellPane } from "../components/DiagramPane";
import { RoofSiteDiagramSvg } from "../components/RoofSiteDiagramSvg";
import { NEW_PROJECT_LAYOUT, NEW_PROJECT_LAYOUT_META } from "../lib/build-new-project-layout";
import { PANEL_BRAND, PANEL_WP, formatPanelCapacityKw } from "../lib/build-roof-layout";
import { getSiteDiagramProject } from "../lib/site-diagram-projects";

const PROJECT = getSiteDiagramProject("new-project")!;

export function NewProjectDiagramPage() {
  const layout = NEW_PROJECT_LAYOUT;
  const title = NEW_PROJECT_LAYOUT_META.label;
  const panelCount = layout.roofPanels.length;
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
            {PROJECT.location} · two fibre shades, 8.8 ft high · {PANEL_BRAND} {PANEL_WP} Wp
          </p>
        </div>
      </header>

      <div className="site-diagram-stack">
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
            panelCapacity: formatPanelCapacityKw(panelCount),
            panelBrand: PANEL_BRAND,
            panelWp: PANEL_WP,
          }}
          summary={
            <>
              <strong>{panelCount}</strong> panels
              <span aria-hidden>·</span>
              <strong>{formatPanelCapacityKw(panelCount)}</strong>
              <span aria-hidden>·</span>
              {NEW_PROJECT_LAYOUT_META.detail}
            </>
          }
        >
          <RoofSiteDiagramSvg
            layout={layout}
            idPrefix="new-project"
            units="ft"
            showStructureShadows={false}
            ariaLabel={`${PROJECT.name} rooftop with two fibre shades`}
          />
        </DiagramShellPane>
      </div>
    </div>
  );
}

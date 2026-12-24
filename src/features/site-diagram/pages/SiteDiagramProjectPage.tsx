import { Navigate, useParams } from "react-router-dom";
import { getSiteDiagramProject } from "../lib/site-diagram-projects";
import { AmsonsDiagramPage } from "./AmsonsDiagramPage";
import { HemanthTanwaniDiagramPage } from "./HemanthTanwaniDiagramPage";
import { MahadevPlasticDiagramPage } from "./MahadevPlasticDiagramPage";
import { NewProjectDiagramPage } from "./NewProjectDiagramPage";
import { MukeshKumawatDiagramPage } from "./MukeshKumawatDiagramPage";

export function SiteDiagramProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const project = projectId ? getSiteDiagramProject(projectId) : undefined;

  if (!project) {
    return <Navigate replace to="/site-diagram" />;
  }

  switch (project.id) {
    case "mukesh-kumawat-80kw":
      return <MukeshKumawatDiagramPage />;
    case "hemanth-tanwani-90kw":
      return <HemanthTanwaniDiagramPage />;
    case "mahadev-plastic":
      return <MahadevPlasticDiagramPage />;
    case "amsons":
      return <AmsonsDiagramPage />;
    case "new-project":
      return <NewProjectDiagramPage />;
    default:
      return <Navigate replace to="/site-diagram" />;
  }
}

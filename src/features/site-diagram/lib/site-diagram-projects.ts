export type SiteDiagramProject = {
  id: string;
  name: string;
  capacityKw: number;
  capacityLabel: string;
  location: string;
  status: "ready" | "draft";
  summary: string;
};

export const SITE_DIAGRAM_PROJECTS: SiteDiagramProject[] = [
  {
    id: "mukesh-kumawat-80kw",
    name: "Mukesh Kumawat",
    capacityKw: 80,
    capacityLabel: "80 kW",
    location: "Jaipur",
    status: "ready",
    summary: "Working + max-panels rooftop layouts",
  },
  {
    id: "hemanth-tanwani-90kw",
    name: "Hemant Tanwani",
    capacityKw: 90,
    capacityLabel: "90 kW",
    location: "Jaipur",
    status: "ready",
    summary: "Baseline + dense rooftop layouts (both locked)",
  },
  {
    id: "mahadev-plastic",
    name: "Mahadev Plastic",
    capacityKw: 108,
    capacityLabel: "97–108 kW",
    location: "17 × 30 m roof + 17 × 7.4 m adjacent roof",
    status: "ready",
    summary: "Baseline + dense rooftop layouts (both locked)",
  },
  {
    id: "amsons",
    name: "Amsons",
    capacityKw: 38,
    capacityLabel: "38.35 kW",
    location: "12 m E–W × 17 m N–S roof",
    status: "ready",
    summary: "One rooftop layout, E–W walk + middle empty gap (locked)",
  },
  {
    id: "new-project",
    name: "New Project",
    capacityKw: 8,
    capacityLabel: "8.26 kW",
    location: "30 × 30 ft roof",
    status: "draft",
    summary: "Rooftop with two fibre shades, 14 panels",
  },
];

export function getSiteDiagramProject(id: string): SiteDiagramProject | undefined {
  return SITE_DIAGRAM_PROJECTS.find((project) => project.id === id);
}

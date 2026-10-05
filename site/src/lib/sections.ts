export type SectionMeta = {
  id: string;
  label: string;
  depth: number; // meters, for the depth rail
};

export const SECTIONS: SectionMeta[] = [
  { id: "hero", label: "Surface", depth: 0 },
  { id: "how", label: "How it dives", depth: 700 },
  { id: "levels", label: "Risk levels", depth: 1500 },
  { id: "sample", label: "Sample dive", depth: 2300 },
  { id: "deployers", label: "Deployers", depth: 3000 },
  { id: "infra", label: "Infrastructure", depth: 3700 },
  { id: "tech", label: "Build", depth: 4400 },
  { id: "roadmap", label: "Roadmap", depth: 5200 },
  { id: "limits", label: "Limits", depth: 6000 },
];

export const MAX_DEPTH = 6000;

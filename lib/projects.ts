export interface Project {
  name: string;
  problem?: string;
  description: string;
  stack: string[];
  links?: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    name: "CN/CP Rail API Pipeline",
    problem: "Rail reporting ran on stale Geometrix data, blocking real-time decision making.",
    description: "Built a direct CN/CP API pipeline in Databricks using medallion architecture, giving analysts always-fresh query-ready tables. Replaced a manual infrequent refresh cycle entirely.",
    stack: ["Python", "Databricks", "SQL"],
  },
  {
    name: "Data Storefront",
    problem: "Accessing data products meant tracking down owners and manually requesting permissions.",
    description: "Built a self-serve storefront where users browse data products, submit requests that auto-generate FreshService tickets, trigger approval workflows, and provision Active Directory access automatically.",
    stack: ["TypeScript", "React", "Windows IIS"],
  },
  {
    name: "MMA Predictor Model",
    description: "Analyzes MMA fight statistics and predicts likely winners using machine learning.",
    stack: ["Python", "Flask", "TypeScript", "Node.js", "React"],
    links: [{ label: "GitHub", href: "https://github.com/ericmah123/mma-predictor-model" }],
  },
  {
    name: "EmploiFirst",
    description: "A job platform built around students: postings curated for them, with application tracking and clear communication so they get a fair shake.",
    stack: ["React", "Node.js", "MySQL"],
    links: [
      { label: "GitHub", href: "https://github.com/UAlberta-CMPUT401/f24project-EmploiF1rst" },
      { label: "Demo", href: "https://www.youtube.com/watch?v=z3FmimH-GF4" },
    ],
  },
];

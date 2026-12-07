// Edit this file to change what the profile says.
export type Featured = {
  repo: string;
  name?: string;
  description?: string;
  language?: string;
  meta?: string; // replaces the "updated <date>" footer
  private?: boolean; // shows a lock instead of the star count
};

export const config = {
  login: "lyaxsho",
  role: "Full-stack developer · AI enthusiast",
  tagline: "Solving practical problems to make the world an easier place to live.",
  available: true,
  // Project cards, in order. A plain name is one of your repos; "owner/repo" pulls from
  // another account. Fields given here override (or, for private repos, replace) the API data.
  featured: [
    {
      repo: "craxlexi/mujxyz",
      name: "AB/0",
      description: "Better SLCM for MUJ: instant marks alerts, SGPA/CGPA calculator, attendance, timetable.",
      language: "TypeScript",
      meta: "abzero.app",
      private: true,
    },
    { repo: "VoidBox" },
    { repo: "rephraserai" },
    { repo: "status" },
  ] as Featured[],
  stack: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL"] },
    { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
    { group: "Backend", items: ["Node.js", "Prisma", "PostgreSQL", "REST"] },
    { group: "AI", items: ["LLM APIs", "Prompt design", "Telegram bots"] },
  ],
};

export const theme = {
  bg: "#0a0a0b",
  panel: "#111113",
  line: "#232327",
  text: "#ededef",
  muted: "#8b8b93",
  faint: "#55555c",
  accent: "#c6f432",
  width: 840,
};

export const langColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  CSS: "#663399",
  HTML: "#e34c26",
  Shell: "#89e051",
  Other: "#55555c",
};

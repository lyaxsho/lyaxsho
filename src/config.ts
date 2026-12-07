// Edit this file to change what the profile says.
export type Featured = {
  repo: string;
  name?: string;
  description?: string;
  short?: string; // one-liner shown in the header's palette results
  language?: string;
  meta?: string; // replaces the "updated <date>" footer
  private?: boolean; // shows a lock instead of the star count
};

export const config = {
  login: "lyaxsho",
  role: "Full-stack developer · AI",
  tagline: "Solving practical problems to make the world an easier place to live.",
  query: "who is lyaxsho", // typed into the header's search bar
  available: true,
  // Project cards, in order. A plain name is one of your repos; "owner/repo" pulls from
  // another account. Fields given here override (or, for private repos, replace) the API data.
  featured: [
    {
      repo: "craxlexi/mujxyz",
      name: "AB/0",
      description: "Better SLCM for MUJ: instant marks alerts, SGPA/CGPA calculator, attendance, timetable.",
      short: "MUJ marks tracker",
      language: "TypeScript",
      meta: "abzero.app",
      private: true,
    },
    { repo: "VoidBox", short: "private file & note sharing" },
    { repo: "rephraserai", short: "AI rewriting & translation" },
    { repo: "status", short: "password-protected timeline" },
  ] as Featured[],
  stack: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL"] },
    { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
    { group: "Backend", items: ["Node.js", "Prisma", "PostgreSQL", "REST"] },
    { group: "AI", items: ["LLM APIs", "Prompt design", "Telegram bots"] },
  ],
};

export const theme = {
  bg: "#0c0c0e",
  panel: "#111114",
  row: "#16161a",
  line: "#211f27",
  text: "#ededef",
  muted: "#8b8b93",
  faint: "#55555c",
  accent: "#a78bfa", // violet
  accent2: "#f0abfc", // pink, for gradients
  deep: "#7c3aed",
  // Sentinel colour: render.tsx turns rects filled with it into a blinking caret.
  blink: "#a78bfb",
  width: 840,
};

// Language shades stay in the purple family so the cards read as one palette.
export const langShades = ["#a78bfa", "#7c3aed", "#f0abfc", "#c4b5fd", "#5b21b6", "#55555c"];

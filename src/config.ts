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
  role: "Software developer · CS @ MUJ",
  tagline: "I make useful things, from AI tools to small web apps.",
  query: "who is lyaxsh", // typed into the header's search bar
  available: true,
  // Project cards, in order. A plain name is one of your repos; "owner/repo" pulls from
  // another account. Fields given here override (or, for private repos, replace) the API data.
  featured: [
    {
      repo: "craxlexi/mujxyz",
      name: "AB/0",
      description: "Watches MUJ SLCM for new marks and grades, sends instant alerts and works out your CGPA.",
      short: "MUJ marks tracker",
      language: "Next.js",
      meta: "abzero.app",
      private: true,
    },
    {
      repo: "VoidBox",
      description: "Privacy-first file & note sharing on Telegram: AES-256, expiring links, in-browser previews.",
      short: "encrypted sharing on Telegram",
      meta: "voidbox.lyaxsh.com",
    },
    {
      repo: "rephraserai",
      name: "RephraserAI",
      description: "Rewrite, summarize, expand, shorten, translate (40+ languages) and search text with GPT-4.",
      short: "AI rewriting & translation",
      meta: "rephraserai.netlify.app",
    },
    {
      repo: "status",
      description: "Password-protected timeline with an admin console. Next.js, Prisma and shadcn/ui.",
      short: "private timeline app",
    },
  ] as Featured[],
  // From the resume plus what the repos actually use.
  stack: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java", "C"] },
    { group: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Framer Motion", "shadcn/ui"] },
    { group: "Backend", items: ["Node.js", "Express", "Prisma", "PostgreSQL", "MongoDB", "Supabase"] },
    { group: "Automation & AI", items: ["Telethon", "Telegram Bot API", "OpenAI API", "REST APIs"] },
    { group: "Ship", items: ["Vercel", "Netlify", "Git & GitHub"] },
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

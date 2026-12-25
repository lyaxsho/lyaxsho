// Edit this file to change what the profile says.
export type Featured = {
  repo?: string; // leave out for a product with no repo (then give a name; no star count is shown)
  name?: string;
  description?: string;
  short?: string; // one-liner shown in the header's palette results
  language?: string;
  meta?: string; // replaces the "updated <date>" footer
  private?: boolean; // shows a lock instead of the star count
  icon?: string; // square favicon in icons/ (png or svg); falls back to initials
  logo?: string; // wordmark shown instead of the name (media/, from `npm run capture`)
  logoHeight?: number; // px on the card
  screenshot?: string; // blurred card background (media/)
  crop?: [x: number, y: number, w: number, h: number]; // region of the screenshot to show
  dim?: number; // 0..1, darkens a light screenshot so the text stays readable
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
      name: "FlingeRing",
      description: "Drag a file, hold Ctrl, and every tool for it opens in a ring under your pointer.",
      short: "file tools in a ring",
      language: "Windows app",
      meta: "flingering.com",
      icon: "icons/flingering.png",
      logo: "media/flingering-logo.png",
      logoHeight: 22,
      screenshot: "media/flingering.png",
      crop: [30, 150, 700, 340],
      dim: 0.5,
    },
    {
      repo: "craxlexi/mujxyz",
      name: "AB/0",
      description: "Watches MUJ SLCM for new marks and grades, sends instant alerts and works out your CGPA.",
      short: "MUJ marks tracker",
      language: "Next.js",
      meta: "abzero.app",
      private: true,
      icon: "icons/abzero.png",
      logo: "media/abzero-logo.png",
      logoHeight: 26,
      screenshot: "media/abzero.png",
      crop: [300, 300, 1140, 560],
    },
    {
      repo: "VoidBox",
      description: "Privacy-first file & note sharing on Telegram: AES-256, expiring links, in-browser previews.",
      short: "encrypted sharing on Telegram",
      meta: "voidbox.lyaxsh.com",
      icon: "icons/voidbox.png",
      logo: "media/voidbox-logo.png",
      logoHeight: 44,
      screenshot: "media/voidbox.png",
      crop: [60, 170, 860, 420],
    },
    {
      repo: "rephraserai",
      name: "RephraserAI",
      description: "Rewrite, summarize, expand, shorten, translate (40+ languages) and search text with GPT-4.",
      short: "AI rewriting & translation",
      meta: "rephraserai.netlify.app",
      icon: "icons/rephraserai.svg",
      logo: "media/rephraserai-logo.png",
      logoHeight: 22,
      screenshot: "media/rephraserai.png",
      crop: [290, 390, 860, 420],
    },
  ] as Featured[],
  // From the resume plus what the repos actually use. Icons: see stackIcons below.
  stack: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java", "C"] },
    { group: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Framer Motion", "shadcn/ui"] },
    { group: "Backend", items: ["Node.js", "Express", "Prisma", "PostgreSQL", "MongoDB", "Supabase"] },
    { group: "Automation & AI", items: ["Telethon", "Telegram Bot API", "OpenAI API", "REST APIs"] },
    { group: "Ship", items: ["Vercel", "Netlify", "Git & GitHub"] },
  ],
};

// Toolbox chip -> Simple Icons export name (npm "simple-icons"), or a built-in glyph:
// "sparkle" for AI, "braces" for APIs. Chips without an entry show text only.
export const stackIcons: Record<string, string> = {
  TypeScript: "siTypescript",
  JavaScript: "siJavascript",
  Python: "siPython",
  Java: "siOpenjdk",
  C: "siC",
  React: "siReact",
  "Next.js": "siNextdotjs",
  Vite: "siVite",
  "Tailwind CSS": "siTailwindcss",
  "Framer Motion": "siFramer",
  "shadcn/ui": "siShadcnui",
  "Node.js": "siNodedotjs",
  Express: "siExpress",
  Prisma: "siPrisma",
  PostgreSQL: "siPostgresql",
  MongoDB: "siMongodb",
  Supabase: "siSupabase",
  Telethon: "siTelegram",
  "Telegram Bot API": "siTelegram",
  "OpenAI API": "sparkle",
  "REST APIs": "braces",
  Vercel: "siVercel",
  Netlify: "siNetlify",
  "Git & GitHub": "siGithub",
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

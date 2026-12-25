// Pulls everything the cards need from GitHub's public endpoints.
// Works without a token; set GITHUB_TOKEN to lift the 60 req/h rate limit.
import { config } from "./config";
import { blurredCover, sizedLogo } from "./media";

const headers: Record<string, string> = {
  "User-Agent": "profile-readme-renderer",
  Accept: "application/vnd.github+json",
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  html_url: string;
  pushed_at: string;
  meta?: string;
  private?: boolean;
  noRepo?: boolean;
  short?: string;
  icon?: string; // data URI
  logo?: { src: string; width: number; height: number };
  background?: string; // data URI, already blurred
};

export type Day = { date: string; level: number; count: number };

export type ProfileData = {
  name: string;
  login: string;
  bio: string;
  blog: string;
  avatar: string; // data URI
  followers: number;
  repos: Repo[];
  featured: Repo[];
  stars: number;
  languages: { name: string; pct: number }[];
  activity: { commits: number; repos: number; mergedPullRequests: number };
  contributions: { total: number; days: Day[] };
};

async function toDataUri(url: string) {
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  // GitHub sometimes mislabels avatars; sniff the real format from magic bytes.
  const type = buf[0] === 0x89 ? "image/png" : buf[0] === 0xff ? "image/jpeg" : (res.headers.get("content-type") ?? "image/png");
  return `data:${type};base64,${buf.toString("base64")}`;
}

async function contributions(login: string) {
  const response = await fetch(`https://github.com/users/${login}/contributions`);
  if (!response.ok) throw new Error(`GitHub contribution calendar → ${response.status}`);
  const html = await response.text();
  const total = Number(
    html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]?.replace(/,/g, "") ?? 0,
  );
  // Map cell id → count from the sr-only tooltips, then read each cell's date + level.
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(\d+|No) contribution/g)) {
    counts.set(m[1], m[2] === "No" ? 0 : Number(m[2]));
  }
  const days: Day[] = [];
  for (const m of html.matchAll(/data-date="([\d-]+)"\s+id="(contribution-day-component-[\d-]+)"\s+data-level="(\d)"/g)) {
    days.push({ date: m[1], level: Number(m[3]), count: counts.get(m[2]) ?? 0 });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) throw new Error("GitHub contribution calendar contained no days");
  const start = new Date(`${days[days.length - 1].date}T00:00:00Z`);
  const month = start.getUTCMonth();
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  if (start.getUTCMonth() !== month) start.setUTCDate(0);
  start.setUTCDate(start.getUTCDate() + 1);
  const from = start.toISOString().slice(0, 10);
  return { total, days: days.filter((day) => day.date >= from) };
}

type SearchResult<T> = { total_count: number; incomplete_results: boolean; items: T[] };
type CommitHit = { sha: string; repository: { full_name: string; fork: boolean; private: boolean } };

async function publicActivity(login: string, days: Day[]): Promise<ProfileData["activity"]> {
  const range = `${days[0].date}..${days[days.length - 1].date}`;
  const author = `author:${login} is:public`;
  const search = <T>(resource: string, query: string, perPage: number, page = 1) =>
    gh<SearchResult<T>>(`/search/${resource}?${new URLSearchParams({
      q: `${author} ${query}`, per_page: String(perPage), page: String(page),
    })}`);

  const [firstPage, merged] = await Promise.all([
    search<CommitHit>("commits", `author-date:${range}`, 100),
    search<unknown>("issues", `is:pr is:merged merged:${range}`, 1),
  ]);
  // shortcut: Search exposes at most 1,000 hits per query. Split by date if the account reaches that limit.
  if (firstPage.total_count > 1000) throw new Error("GitHub commit search exceeded 1,000 results");
  const pages = [firstPage];
  for (let page = 2; page <= Math.ceil(firstPage.total_count / 100); page++) {
    pages.push(await search<CommitHit>("commits", `author-date:${range}`, 100, page));
  }
  if (merged.incomplete_results || pages.some((page) => page.incomplete_results)) {
    throw new Error("GitHub returned incomplete activity search results");
  }

  const commits = new Set<string>();
  const repos = new Set<string>();
  for (const { sha, repository } of pages.flatMap((page) => page.items)) {
    if (repository.private || repository.fork) continue;
    commits.add(sha);
    repos.add(repository.full_name);
  }
  return { commits: commits.size, repos: repos.size, mergedPullRequests: merged.total_count };
}

async function fileToDataUri(path: string) {
  const { readFile } = await import("node:fs/promises");
  const type = path.endsWith(".svg") ? "image/svg+xml" : "image/png";
  return `data:${type};base64,${(await readFile(path)).toString("base64")}`;
}

async function featured(login: string, own: Repo[]): Promise<Repo[]> {
  return Promise.all(
    config.featured.map(async (f) => {
      const [owner, name] = f.repo?.includes("/") ? f.repo.split("/") : [login, f.repo ?? ""];
      let base: Partial<Repo> =
        owner === login ? (own.find((r) => r.name.toLowerCase() === name.toLowerCase()) ?? {}) : {};
      if (f.repo && !base.name) {
        // Other account (or not in the list): ask the API, tolerate private/missing repos.
        base = await gh<Repo>(`/repos/${owner}/${name}`).catch(() => ({}));
      }
      return {
        name: f.name ?? base.name ?? name,
        description: f.description ?? base.description ?? null,
        language: f.language ?? base.language ?? null,
        stargazers_count: base.stargazers_count ?? 0,
        forks_count: base.forks_count ?? 0,
        fork: false,
        html_url: base.html_url ?? `https://github.com/${owner}/${name}`,
        pushed_at: base.pushed_at ?? new Date().toISOString(),
        meta: f.meta,
        private: f.private,
        noRepo: !f.repo,
        short: f.short,
        icon: f.icon ? await fileToDataUri(f.icon) : undefined,
        logo: f.logo ? await sizedLogo(f.logo, f.logoHeight ?? 26) : undefined,
        background: f.screenshot ? await blurredCover(f.screenshot, 412, 200, f.crop, f.dim) : undefined,
      };
    }),
  );
}

export async function loadData(): Promise<ProfileData> {
  const { login } = config;
  const [user, allRepos, contrib] = await Promise.all([
    gh<any>(`/users/${login}`),
    gh<Repo[]>(`/users/${login}/repos?per_page=100&sort=pushed`),
    contributions(login),
  ]);
  const repos = allRepos.filter((r) => !r.fork);
  const activity = publicActivity(login, contrib.days);

  // Language share by bytes across original repos.
  const bytes = new Map<string, number>();
  const [stats] = await Promise.all([
    activity,
    ...repos.map(async (r) => {
      const langs = await gh<Record<string, number>>(`/repos/${login}/${r.name}/languages`);
      for (const [k, v] of Object.entries(langs)) bytes.set(k, (bytes.get(k) ?? 0) + v);
    }),
  ]);
  const sum = [...bytes.values()].reduce((a, b) => a + b, 0) || 1;
  let languages = [...bytes.entries()]
    .map(([name, b]) => ({ name, pct: (b / sum) * 100 }))
    .sort((a, b) => b.pct - a.pct);
  if (languages.length > 5) {
    const rest = languages.slice(5).reduce((a, l) => a + l.pct, 0);
    languages = [...languages.slice(0, 5), { name: "Other", pct: rest }];
  }

  return {
    name: user.name ?? login,
    login,
    bio: user.bio ?? "",
    blog: user.blog ?? "",
    avatar: await toDataUri(`${user.avatar_url}&s=280`),
    followers: user.followers,
    repos,
    featured: await featured(login, repos),
    stars: repos.reduce((a, r) => a + r.stargazers_count, 0),
    languages,
    activity: stats,
    contributions: contrib,
  };
}

// Dev helper: reuse one fetch across many renders (keeps clear of the 60 req/h limit).
export async function loadDataCached(file = ".cache/data.json"): Promise<ProfileData> {
  const fs = await import("node:fs/promises");
  try {
    const d: ProfileData = JSON.parse(await fs.readFile(file, "utf-8"));
    if (!d.activity) throw new Error("Cached profile predates activity stats");
    // Only GitHub data is cached; config + media are rebuilt so edits show up.
    return { ...d, featured: await featured(d.login, d.repos) };
  } catch {
    const d = await loadData();
    await fs.mkdir(".cache", { recursive: true });
    await fs.writeFile(file, JSON.stringify(d));
    return d;
  }
}

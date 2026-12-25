import type { CSSProperties, ReactNode } from "react";
import * as simpleIcons from "simple-icons";
import { config, langShades, stackIcons, theme as t } from "./config";
import type { Day, ProfileData, Repo } from "./data";

// "Command palette" design: every card is a piece of a Ctrl+K launcher.
// Satori notes: every element with more than one child needs display:flex, only glyphs in
// the loaded fonts render, and each rounded+clipped box costs a <mask>, so heavy repeated
// shapes (the heatmap) are drawn as one plain inline <svg>.

const display = "Space Grotesk";
const sans = "Inter";
const mono = "JetBrains Mono";

const site = (d: ProfileData) => d.blog.replace(/^https?:\/\//, "").replace(/\/$/, "").replace(/^www\./, "");

function Frame({ children, style, glow = false }: { children: ReactNode; style?: CSSProperties; glow?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        backgroundColor: t.bg,
        backgroundImage: glow
          ? "radial-gradient(circle at 100% 0%, rgba(124,58,237,0.22), rgba(124,58,237,0) 50%)"
          : undefined,
        border: `1px solid ${t.line}`,
        borderRadius: 18,
        overflow: "hidden",
        fontFamily: sans,
        color: t.text,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        padding: "2px 7px",
        borderRadius: 5,
        border: "1px solid #2e2c35",
        background: t.row,
        fontFamily: mono,
        fontSize: 10,
        color: t.muted,
      }}
    >
      {children}
    </div>
  );
}

function Dot({ color, size = 7 }: { color: string; size?: number }) {
  return <div style={{ width: size, height: size, borderRadius: size, background: color }} />;
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", fontFamily: mono, fontSize: 11, letterSpacing: 1, color: t.faint }}>
      {children}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="7" fill="none" stroke={t.muted} strokeWidth="2" />
      <path d="M16.5 16.5L21 21" stroke={t.muted} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Lock({ size = 11 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="none" stroke={t.accent} strokeWidth="2.2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke={t.accent} strokeWidth="2.2" />
    </svg>
  );
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24">
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        fill={filled ? t.accent : "none"}
        stroke={filled ? t.accent : t.muted}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The search row that tops each card: icon, query text, optional caret, key hints. */
function SearchBar({ query, keys, caret = false, big = false }: { query: string; keys: string[]; caret?: boolean; big?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 22px",
        height: big ? 56 : 48,
        borderBottom: `1px solid ${t.line}`,
      }}
    >
      <SearchIcon />
      <div style={{ display: "flex", alignItems: "center", flex: 1, fontSize: big ? 17 : 15 }}>
        <span style={{ color: t.text }}>{query}</span>
        {caret && <div style={{ width: 2, height: big ? 20 : 17, marginLeft: 2, background: t.blink }} />}
      </div>
      {keys.map((k) => (
        <Kbd key={k}>{k}</Kbd>
      ))}
    </div>
  );
}

function initials(name: string) {
  const caps = name.match(/[A-Z0-9]/g) ?? [];
  return (caps.length >= 2 ? caps.slice(0, 2).join("") : name.slice(0, 2)).toUpperCase();
}

function Badge({ children, size = 24, icon }: { children: ReactNode; size?: number; icon?: string }) {
  if (icon) {
    return <img src={icon} width={size} height={size} style={{ borderRadius: size / 4, border: "1px solid #2a2633" }} />;
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: size / 4,
        background: "#1a1820",
        border: "1px solid #2a2633",
        fontFamily: mono,
        fontSize: size * 0.38,
        color: t.accent,
      }}
    >
      {children}
    </div>
  );
}

/** Monochrome tech logo for a toolbox chip (Simple Icons, or a built-in glyph). */
function TechIcon({ name, size = 14 }: { name: string; size?: number }) {
  const key = stackIcons[name];
  if (!key) return null;
  if (key === "sparkle") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill={t.accent} />
        <path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z" fill={t.accent} />
      </svg>
    );
  }
  if (key === "braces") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path
          d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"
          fill="none"
          stroke={t.accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  const icon = (simpleIcons as unknown as Record<string, { path: string } | undefined>)[key];
  if (!icon) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d={icon.path} fill={t.accent} />
    </svg>
  );
}

/* ---------------------------------- header --------------------------------- */

export function Header({ d }: { d: ProfileData }) {
  const items = [
    { group: "PERSON", key: "me", title: d.name, sub: config.role, active: true },
    ...d.featured.slice(0, 3).map((r, i) => ({
      group: i === 0 ? "PROJECTS" : undefined,
      key: r.name,
      title: r.name,
      sub: r.short ?? r.meta ?? "",
      lock: r.private,
      icon: r.icon,
    })),
  ] as { group?: string; key: string; title: string; sub: string; active?: boolean; lock?: boolean; icon?: string }[];

  return (
    <Frame glow>
      <SearchBar query={config.query} keys={["CTRL", "K"]} caret big />
      <div style={{ display: "flex", flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 480, padding: "8px 10px", borderRight: `1px solid ${t.line}` }}>
          {items.map((it) => (
            <div key={it.key} style={{ display: "flex", flexDirection: "column" }}>
              {it.group && (
                <div style={{ display: "flex", padding: "8px 12px 4px" }}>
                  <GroupLabel>{it.group}</GroupLabel>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "0 12px",
                  height: 40,
                  borderRadius: 9,
                  background: it.active ? "rgba(167,139,250,0.12)" : "transparent",
                  border: it.active ? "1px solid rgba(167,139,250,0.28)" : "1px solid transparent",
                }}
              >
                {it.active ? (
                  <img src={d.avatar} width={24} height={24} style={{ borderRadius: 6 }} />
                ) : (
                  <Badge icon={it.icon}>{initials(it.title)}</Badge>
                )}
                <span style={{ fontSize: 14, color: t.text }}>{it.title}</span>
                {it.lock && <Lock />}
                <span style={{ fontSize: 13, color: t.faint, flex: 1 }}>{it.sub}</span>
                {it.active && <Kbd>ENTER</Kbd>}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1 }}>
          <div style={{ display: "flex", padding: 3, borderRadius: 999, backgroundImage: `linear-gradient(135deg, ${t.accent}, ${t.accent2})` }}>
            <img src={d.avatar} width={92} height={92} style={{ borderRadius: 999, border: `3px solid ${t.bg}` }} />
          </div>
          <div style={{ display: "flex", marginTop: 14, fontFamily: display, fontWeight: 700, fontSize: 26, letterSpacing: -0.8 }}>
            {d.name}
          </div>
          <div style={{ display: "flex", marginTop: 4, fontSize: 13, color: t.muted }}>{site(d)}</div>
          {config.available && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                marginTop: 14,
                padding: "4px 11px",
                borderRadius: 999,
                background: "rgba(167,139,250,0.1)",
                fontFamily: mono,
                fontSize: 11,
                color: t.accent,
              }}
            >
              <Dot color={t.accent} size={6} />
              open to work
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
}

/* --------------------------------- project --------------------------------- */

function clip(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "..." : s;
}

export function Project({ r, index }: { r: Repo; index: number }) {
  const pushed = new Date(r.pushed_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  const active = index === 0;
  return (
    <Frame
      glow={active && !r.background}
      style={{
        padding: "22px 24px",
        border: active ? "1px solid rgba(167,139,250,0.35)" : `1px solid ${t.line}`,
        ...(r.background
          ? {
              // Pre-blurred screenshot under a scrim that is darkest behind the text.
              backgroundImage: [
                "linear-gradient(90deg, rgba(12,12,14,0.92) 0%, rgba(12,12,14,0.74) 42%, rgba(12,12,14,0.30) 100%)",
                active ? "radial-gradient(circle at 100% 0%, rgba(124,58,237,0.30), rgba(124,58,237,0) 55%)" : "linear-gradient(transparent, transparent)",
                `url(${r.background})`,
              ].join(", "),
              backgroundSize: "100% 100%, 100% 100%, 100% 100%",
            }
          : {}),
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 44 }}>
        <Badge size={32} icon={r.icon}>{initials(r.name)}</Badge>
        <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
          {r.logo ? (
            <img src={r.logo.src} width={r.logo.width} height={r.logo.height} />
          ) : (
            <div style={{ display: "flex", fontFamily: display, fontWeight: 700, fontSize: 22, letterSpacing: -0.6 }}>{r.name}</div>
          )}
        </div>
        {r.private ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 9px 3px 7px",
              borderRadius: 999,
              border: "1px solid rgba(167,139,250,0.3)",
              fontFamily: mono,
              fontSize: 11,
              color: t.accent,
            }}
          >
            <Lock size={12} />
            private
          </div>
        ) : r.noRepo ? null : (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: 12, color: t.muted }}>
            <Star filled={r.stargazers_count > 0} />
            {String(r.stargazers_count)}
          </div>
        )}
      </div>

      <div style={{ display: "flex", marginTop: 10, fontSize: 14, lineHeight: 1.55, color: "#a9a9b2", height: 44 }}>
        {clip(r.description ?? "No description yet.", 92)}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: "auto", fontSize: 12 }}>
        {r.language && <Dot color={t.accent} />}
        {r.language && <span style={{ color: t.text, fontSize: 13 }}>{r.language}</span>}
        <span style={{ color: r.background ? t.muted : t.faint, fontFamily: mono, marginLeft: r.language ? 8 : 0, flex: 1 }}>
          {r.meta ?? `updated ${pushed}`}
        </span>
        <span style={{ color: t.muted, fontFamily: mono, fontSize: 10 }}>open</span>
        <Kbd>ENTER</Kbd>
      </div>
    </Frame>
  );
}

/* --------------------------------- activity -------------------------------- */

const levelColor = ["#17161b", "rgba(167,139,250,0.30)", "rgba(167,139,250,0.52)", "rgba(167,139,250,0.78)", t.accent];

function weeks(days: Day[]) {
  if (!days.length) return [] as (Day | null)[][];
  const out: (Day | null)[][] = [];
  const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  const cells: (Day | null)[] = [...Array(offset).fill(null), ...days];
  for (let i = 0; i < cells.length; i += 7) {
    const w = cells.slice(i, i + 7);
    while (w.length < 7) w.push(null);
    out.push(w);
  }
  return out.slice(-53);
}

function Stat({ value, label, primary = false }: { value: number; label: string; primary?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
      <div style={{ display: "flex", alignItems: "flex-end", height: 54, fontFamily: display, fontWeight: 700, fontSize: primary ? 52 : 36, color: primary ? t.accent : t.text, letterSpacing: -1 }}>
        {value.toLocaleString("en-US")}
      </div>
      <span style={{ color: t.muted, fontFamily: mono, fontSize: 12 }}>{label}</span>
    </div>
  );
}

export function Activity({ d }: { d: ProfileData }) {
  const cols = weeks(d.contributions.days);
  const cell = 11.5;
  const gap = 3;
  const step = cell + gap;
  const gridW = t.width - 48 - 2;
  const colStep = (gridW - cell) / Math.max(cols.length - 1, 1);
  return (
    <Frame>
      <SearchBar query="activity, last 12 months" keys={[]} />
      <div style={{ display: "flex", flexDirection: "column", padding: "20px 24px 24px" }}>
        <div style={{ display: "flex" }}>
          <Stat value={d.activity.commits} label="PUBLIC COMMITS" primary />
          <Stat value={d.activity.repos} label="PUBLIC REPOS WITH COMMITS" />
          <Stat value={d.activity.mergedPullRequests} label="PUBLIC PRS MERGED" />
        </div>

        <span style={{ color: t.muted, fontFamily: mono, fontSize: 12, marginTop: 20 }}>
          Contributions · {d.contributions.total.toLocaleString("en-US")}
        </span>
        {/* One plain SVG instead of 371 rounded divs: Satori would emit a <mask> per cell. */}
        <svg width={gridW} height={7 * step - gap} viewBox={`0 0 ${gridW} ${7 * step - gap}`} style={{ marginTop: 9 }}>
          {cols.flatMap((w, i) =>
            w.map((day, j) =>
              day ? (
                <rect key={`${i}-${j}`} x={i * colStep} y={j * step} width={cell} height={cell} rx={3} fill={levelColor[day.level]} />
              ) : null,
            ),
          )}
        </svg>

        <div style={{ display: "flex", marginTop: 24, height: 8, borderRadius: 8, overflow: "hidden", gap: 3 }}>
          {d.languages.map((l, i) => (
            <div key={l.name} style={{ width: `${l.pct}%`, height: 8, background: langShades[i % langShades.length] }} />
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 14 }}>
          {d.languages.map((l, i) => (
            <div key={l.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <Dot color={langShades[i % langShades.length]} />
              <span style={{ color: t.text }}>{l.name}</span>
              <span style={{ color: t.faint, fontFamily: mono, fontSize: 12 }}>{l.pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------------------------------- stack ---------------------------------- */

export function Stack() {
  return (
    <Frame>
      <SearchBar query="toolbox" keys={["ESC"]} />
      <div style={{ display: "flex", flexDirection: "column", padding: "8px 10px 12px" }}>
        {config.stack.map((g) => (
          <div key={g.group} style={{ display: "flex", alignItems: "center", padding: "11px 12px" }}>
            <div style={{ display: "flex", width: 146 }}>
              <GroupLabel>{g.group.toUpperCase()}</GroupLabel>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, flex: 1 }}>
              {g.items.map((it) => (
                <div
                  key={it}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 10px 5px 9px",
                    borderRadius: 8,
                    border: "1px solid #26232e",
                    background: t.row,
                    fontSize: 12.5,
                    color: t.text,
                  }}
                >
                  <TechIcon name={it} size={13} />
                  {it}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

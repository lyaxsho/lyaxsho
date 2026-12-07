import type { CSSProperties, ReactNode } from "react";
import { config, langColors, theme as t } from "./config";
import type { Day, ProfileData, Repo } from "./data";

// Satori notes: every element with more than one child needs display:flex,
// and only glyphs in the loaded fonts render, so the UI sticks to plain ASCII + shapes.

const display = "Space Grotesk";
const sans = "Inter";
const mono = "JetBrains Mono";

function Frame({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 18,
        position: "relative",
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

function Label({ children, color = t.faint }: { children: ReactNode; color?: string }) {
  return (
    <div style={{ display: "flex", fontFamily: mono, fontSize: 12, letterSpacing: 1.5, color, textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

function Dot({ color, size = 8, glow = false }: { color: string; size?: number; glow?: boolean }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: color,
        boxShadow: glow ? `0 0 10px ${color}` : undefined,
      }}
    />
  );
}

/* ---------------------------------- header --------------------------------- */

const headerBg =
  "data:image/svg+xml;base64," +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="300">
      <defs>
        <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#232327" stroke-opacity="0.45"/>
        </pattern>
        <radialGradient id="r" cx="0.85" cy="0.2" r="0.55">
          <stop offset="0" stop-color="#c6f432" stop-opacity="0.13"/>
          <stop offset="1" stop-color="#c6f432" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="840" height="300" fill="${t.bg}"/>
      <rect width="840" height="300" fill="url(#g)"/>
      <rect width="840" height="300" fill="url(#r)"/>
    </svg>`,
  ).toString("base64");

export function Header({ d }: { d: ProfileData }) {
  const site = d.blog.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <Frame
      style={{
        padding: "44px 48px",
        flexDirection: "row",
        alignItems: "center",
        // Grid + glow as one pre-built SVG image: cheaper than Satori's gradient patterns.
        backgroundImage: `url(${headerBg})`,
        backgroundSize: "100% 100%",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", fontFamily: mono, fontSize: 14, color: t.muted }}>~/{d.login}</div>
          {config.available && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 12px",
                borderRadius: 999,
                border: `1px solid rgba(198,244,50,0.35)`,
                background: "rgba(198,244,50,0.07)",
                fontFamily: mono,
                fontSize: 12,
                color: t.accent,
              }}
            >
              <Dot color={t.accent} size={7} />
              open to work
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontFamily: display,
            fontWeight: 700,
            fontSize: 64,
            letterSpacing: -2.5,
            lineHeight: 1,
          }}
        >
          {d.name}
          <span style={{ color: t.accent }}>.</span>
        </div>
        <div style={{ display: "flex", marginTop: 14, fontSize: 20, fontWeight: 500, color: t.text }}>
          {config.role}
        </div>
        <div style={{ display: "flex", marginTop: 8, fontSize: 15, color: t.muted, maxWidth: 520, lineHeight: 1.5 }}>
          {config.tagline}
        </div>

        {site && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 26 }}>
            <div style={{ width: 18, height: 2, background: t.accent }} />
            <div style={{ display: "flex", fontFamily: mono, fontSize: 14, color: t.text }}>{site}</div>
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          padding: 5,
          borderRadius: 999,
          border: `1px solid ${t.line}`,
          background: t.panel,
        }}
      >
        <img src={d.avatar} width={164} height={164} style={{ borderRadius: 999 }} />
      </div>
    </Frame>
  );
}

/* --------------------------------- activity -------------------------------- */

const levelColor = [
  "#17171a",
  "rgba(198,244,50,0.28)",
  "rgba(198,244,50,0.50)",
  "rgba(198,244,50,0.75)",
  "#c6f432",
];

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

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
      <div style={{ display: "flex", fontFamily: display, fontWeight: 700, fontSize: 36, letterSpacing: -1 }}>
        {String(value)}
      </div>
      <Label>{label}</Label>
    </div>
  );
}

export function Activity({ d }: { d: ProfileData }) {
  const cols = weeks(d.contributions.days);
  const cell = 11.5;
  const gap = 3;
  const step = cell + gap;
  const gridW = t.width - 64 - 2; // card width minus padding and border
  const colStep = (gridW - cell) / Math.max(cols.length - 1, 1);
  const activeDays = d.contributions.days.filter((x) => x.count > 0).length;
  return (
    <Frame style={{ padding: "32px 32px 30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Label color={t.muted}>Activity / last 12 months</Label>
        <Label>github.com/{d.login}</Label>
      </div>

      <div style={{ display: "flex", marginTop: 24, paddingBottom: 24, borderBottom: `1px solid ${t.line}` }}>
        <Stat value={d.contributions.total} label="contributions" />
        <Stat value={activeDays} label="active days" />
        <Stat value={d.repos.length} label="original repos" />
        <Stat value={d.stars} label="stars earned" />
      </div>

      {/* One plain SVG instead of 371 rounded divs: Satori would emit a <mask> per cell. */}
      <svg width={gridW} height={7 * step - gap} viewBox={`0 0 ${gridW} ${7 * step - gap}`} style={{ marginTop: 24 }}>
        {cols.flatMap((w, i) =>
          w.map((day, j) =>
            day ? (
              <rect
                key={`${i}-${j}`}
                x={i * colStep}
                y={j * step}
                width={cell}
                height={cell}
                rx={3}
                fill={levelColor[day.level]}
              />
            ) : null,
          ),
        )}
      </svg>

      <div style={{ display: "flex", marginTop: 28, height: 8, borderRadius: 8, overflow: "hidden", gap: 3 }}>
        {d.languages.map((l) => (
          <div key={l.name} style={{ width: `${l.pct}%`, height: 8, background: langColors[l.name] ?? t.faint }} />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 14 }}>
        {d.languages.map((l) => (
          <div key={l.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <Dot color={langColors[l.name] ?? t.faint} />
            <span style={{ color: t.text }}>{l.name}</span>
            <span style={{ color: t.faint, fontFamily: mono, fontSize: 12 }}>{l.pct.toFixed(1)}%</span>
          </div>
        ))}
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
  return (
    <Frame style={{ padding: "26px 28px", background: t.panel }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 24 }}>
        <Label>{`0${index + 1} / project`}</Label>
        {r.private ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px 4px 8px",
              borderRadius: 999,
              border: `1px solid ${t.line}`,
              fontFamily: mono,
              fontSize: 11,
              color: t.muted,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24">
              <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="none" stroke={t.accent} strokeWidth="1.9" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke={t.accent} strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="12" cy="15.6" r="1.4" fill={t.accent} />
            </svg>
            private
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: 12, color: t.muted }}>
            <svg width="13" height="13" viewBox="0 0 24 24">
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
                fill={r.stargazers_count ? t.accent : "none"}
                stroke={r.stargazers_count ? t.accent : t.muted}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            {String(r.stargazers_count)}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 16,
          fontFamily: display,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: -0.8,
        }}
      >
        {r.name}
      </div>
      <div style={{ display: "flex", marginTop: 8, fontSize: 14, lineHeight: 1.55, color: t.muted, height: 44 }}>
        {clip(r.description ?? "No description yet.", 92)}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18, fontSize: 13 }}>
        {r.language && <Dot color={langColors[r.language] ?? t.faint} />}
        {r.language && <span style={{ color: t.text }}>{r.language}</span>}
        <span style={{ color: t.faint, fontFamily: mono, fontSize: 12, marginLeft: r.language ? 10 : 0 }}>
          {r.meta ?? `updated ${pushed}`}
        </span>
      </div>
    </Frame>
  );
}

/* ---------------------------------- stack ---------------------------------- */

export function Stack() {
  return (
    <Frame style={{ padding: "30px 32px" }}>
      <Label color={t.muted}>Toolbox</Label>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 10 }}>
        {config.stack.map((g, i) => (
          <div
            key={g.group}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 0",
              borderTop: i ? `1px solid ${t.line}` : "none",
            }}
          >
            <div style={{ display: "flex", width: 150, fontFamily: mono, fontSize: 13, color: t.faint }}>
              {g.group.toLowerCase()}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {g.items.map((it) => (
                <div
                  key={it}
                  style={{
                    display: "flex",
                    padding: "6px 13px",
                    borderRadius: 999,
                    border: `1px solid ${t.line}`,
                    background: t.panel,
                    fontSize: 13,
                    color: t.text,
                  }}
                >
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

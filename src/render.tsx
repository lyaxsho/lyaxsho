import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import type { ReactNode } from "react";
import satori, { type Font } from "satori";
import { Activity, Header, Project, Stack } from "./cards";
import { theme } from "./config";
import { loadData, loadDataCached } from "./data";

const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFile(require.resolve(`@fontsource/${pkg}/files/${file}`));

async function fonts(): Promise<Font[]> {
  const f = (name: string, data: Buffer, weight: Font["weight"]) => ({ name, data, weight, style: "normal" as const });
  return [
    f("Inter", await font("inter", "inter-latin-400-normal.woff"), 400),
    f("Inter", await font("inter", "inter-latin-500-normal.woff"), 500),
    f("Inter", await font("inter", "inter-latin-600-normal.woff"), 600),
    f("Space Grotesk", await font("space-grotesk", "space-grotesk-latin-700-normal.woff"), 700),
    f("JetBrains Mono", await font("jetbrains-mono", "jetbrains-mono-latin-400-normal.woff"), 400),
  ];
}

async function main() {
  // DEV_CACHE=1 reuses one GitHub fetch across local renders (CI always fetches fresh).
  const [d, loaded] = await Promise.all([process.env.DEV_CACHE ? loadDataCached() : loadData(), fonts()]);
  await mkdir("assets", { recursive: true });

  const render = async (file: string, node: ReactNode, width: number, height?: number) => {
    const raw = await satori(node, { width, height, fonts: loaded });
    await writeFile(`assets/${file}`, animate(raw));
    console.log(`✓ assets/${file}`);
    if (process.env.PREVIEW) {
      const { Resvg } = await import("@resvg/resvg-js");
      const png = new Resvg(raw, { fitTo: { mode: "zoom", value: 1.5 } }).render().asPng();
      await writeFile(`${process.env.PREVIEW}/${file.replace(".svg", ".png")}`, png);
    }
  };

  const W = theme.width;
  await render("header.svg", <Header d={d} />, W, 300);
  await render("activity.svg", <Activity d={d} />, W);
  await render("stack.svg", <Stack />, W);

  for (const [i, r] of d.featured.entries()) {
    await render(`project-${i + 1}.svg`, <Project r={r} index={i} />, 412, 200);
  }
}

// Satori can't animate, but SVGs shown through <img> (as on GitHub) still run CSS animations.
// Any rect filled with the sentinel colour theme.blink becomes a blinking caret.
function animate(svg: string) {
  if (!svg.includes(theme.blink)) return svg;
  const style = "<style>@keyframes b{0%,49%{opacity:1}50%,100%{opacity:0}}.blink{animation:b 1.1s infinite}</style>";
  return svg
    .replaceAll(`fill="${theme.blink}"`, `fill="${theme.accent}" class="blink"`)
    .replace(/<svg([^>]*)>/, `<svg$1>${style}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import type { ReactNode } from "react";
import satori, { type Font } from "satori";
import { Activity, Header, Project, Stack } from "./cards";
import { theme } from "./config";
import { loadData } from "./data";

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
  const [d, loaded] = await Promise.all([loadData(), fonts()]);
  await mkdir("assets", { recursive: true });

  const render = async (file: string, node: ReactNode, width: number, height?: number) => {
    const svg = await satori(node, { width, height, fonts: loaded });
    await writeFile(`assets/${file}`, svg);
    console.log(`✓ assets/${file}`);
    if (process.env.PREVIEW) {
      const { Resvg } = await import("@resvg/resvg-js");
      const png = new Resvg(svg, { fitTo: { mode: "zoom", value: 1.5 } }).render().asPng();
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

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

// One-off: capture site screenshots + wordmark logos for the project cards.
// Uses your installed Microsoft Edge (playwright-core downloads no browser).
//   npm run capture                 every site
//   npm run capture -- flingering   just the named ones
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import { writeFile } from "node:fs/promises";

const sites = [
  { name: "flingering", url: "https://flingering.com", image: { url: "https://flingering.com/link.jpg", width: 1200, height: 630 }, logo: { clip: { x: 414, y: 30, width: 90, height: 28 } } },
  { name: "abzero", url: "https://abzero.app", logo: { selector: 'a[aria-label*="AB/0"], header a' } },
  { name: "voidbox", url: "https://voidbox.lyaxsh.com", logo: { src: "https://voidbox.lyaxsh.com/darkpro.png" } },
  { name: "rephraserai", url: "https://rephraserai.netlify.app", logo: { clip: { x: 470, y: 92, width: 495, height: 100 } } },
];

// Crop away fully transparent borders so every logo sizes predictably.
function trim(buf) {
  const png = PNG.sync.read(buf);
  let [x0, y0, x1, y1] = [png.width, png.height, -1, -1];
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++)
      if (png.data[(y * png.width + x) * 4 + 3] > 8) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
  if (x1 < 0) throw new Error("logo capture is empty");
  const out = new PNG({ width: x1 - x0 + 1, height: y1 - y0 + 1 });
  PNG.bitblt(png, out, x0, y0, out.width, out.height, 0, 0);
  return PNG.sync.write(out);
}

// Light-on-dark logo -> transparent PNG: alpha from brightness, colour un-premultiplied.
function keyOutDark(buf, floor = 0.14) {
  const png = PNG.sync.read(buf);
  const d = png.data;
  for (let i = 0; i < d.length; i += 4) {
    const m = Math.max(d[i], d[i + 1], d[i + 2]) / 255;
    const a = Math.max(0, Math.min(1, (m - floor) / (1 - floor)));
    if (a === 0) { d[i + 3] = 0; continue; }
    const s = 1 / Math.max(m, 1e-3);
    d[i] = Math.min(255, d[i] * s); d[i + 1] = Math.min(255, d[i + 1] * s); d[i + 2] = Math.min(255, d[i + 2] * s);
    d[i + 3] = Math.round(a * 255);
  }
  return PNG.sync.write(png);
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const only = process.argv.slice(2);
for (const s of sites.filter((s) => !only.length || only.includes(s.name))) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", deviceScaleFactor: 1 });
  await page.goto(s.url, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
  if (s.image) {
    // Card background is a published image rather than the page itself.
    await page.setViewportSize({ width: s.image.width, height: s.image.height });
    await page.goto(s.image.url);
  }
  await page.screenshot({ path: `media/${s.name}.png` });

  let logo;
  if (s.logo.src) {
    logo = Buffer.from(await (await fetch(s.logo.src)).arrayBuffer());
  } else {
    const hi = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", deviceScaleFactor: 4 });
    await hi.goto(s.url, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    await hi.waitForTimeout(2500);
    logo = s.logo.clip ? await hi.screenshot({ clip: s.logo.clip }) : await hi.locator(s.logo.selector).first().screenshot();
    await hi.close();
  }
  await writeFile(`media/${s.name}-logo.png`, trim(keyOutDark(logo)));
  console.log("captured", s.name);
  await page.close();
}
await browser.close();

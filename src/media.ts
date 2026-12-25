// Bakes images at build time so the final SVGs stay cheap for the browser:
// blur is applied here with resvg, never as a live SVG filter on GitHub.
import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";

const uri = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

export type Crop = [x: number, y: number, w: number, h: number]; // screenshot pixels

/**
 * Blurred copy of one region of a screenshot, scaled to cover w×h. The blur is baked
 * into the PNG here, so GitHub only ever draws a flat image.
 */
export async function blurredCover(path: string, w: number, h: number, crop?: Crop, dim = 0, blur = 3) {
  const buf = await readFile(path);
  const iw = buf.readUInt32BE(16);
  const ih = buf.readUInt32BE(20);
  const [cx, cy, cw, ch] = crop ?? [0, 0, iw, ih];
  const src = `data:image/png;base64,${buf.toString("base64")}`;
  const pad = blur * 3; // overscan so the blur doesn't pull dark edges in
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>
    <rect width="${w}" height="${h}" fill="#0c0c0e"/>
    <svg x="${-pad}" y="${-pad}" width="${w + pad * 2}" height="${h + pad * 2}" viewBox="${cx} ${cy} ${cw} ${ch}"
      preserveAspectRatio="xMidYMid slice" filter="url(#b)">
      <image href="${src}" width="${iw}" height="${ih}"/>
    </svg>
    <rect width="${w}" height="${h}" fill="#0c0c0e" opacity="${dim}"/>
  </svg>`;
  return uri(Buffer.from(new Resvg(svg).render().asPng()));
}

/** Logo downscaled to the size it is shown at (2x for retina screens). */
export async function sizedLogo(path: string, height: number) {
  const buf = await readFile(path);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const H = height * 2;
  const W = Math.round((w / h) * H);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <image href="data:image/png;base64,${buf.toString("base64")}" width="${W}" height="${H}"/>
  </svg>`;
  return { src: uri(Buffer.from(new Resvg(svg).render().asPng())), width: Math.round((w / h) * height), height };
}

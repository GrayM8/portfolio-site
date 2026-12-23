import { readFileSync } from "node:fs";
import path from "node:path";

export type MediaSize = { width: number; height: number };

/**
 * Pixel size of an image in `public/`, read from its header when the page is
 * rendered, so a figure of any shape reserves its space without the data having
 * to state its size. Server only. Null when the format is not PNG, WebP, JPEG
 * or SVG.
 *
 * A missing file throws on purpose: a wrong path fails the build, and a failed
 * daily regeneration keeps the last good page instead of a misshapen one.
 */
export function mediaSize(src: string): MediaSize | null {
  const file = readFileSync(path.join(process.cwd(), "public", src));
  if (src.endsWith(".svg")) return svgSize(file.toString("utf8"));
  return pngSize(file) ?? webpSize(file) ?? jpegSize(file);
}

function svgSize(svg: string): MediaSize | null {
  const root = svg.match(/<svg[^>]*>/)?.[0] ?? "";
  const box = root.match(/viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (box) return { width: Number(box[1]), height: Number(box[2]) };
  const width = root.match(/\swidth=["']([\d.]+)/)?.[1];
  const height = root.match(/\sheight=["']([\d.]+)/)?.[1];
  return width && height ? { width: Number(width), height: Number(height) } : null;
}

function pngSize(b: Buffer): MediaSize | null {
  if (b.toString("latin1", 1, 4) !== "PNG") return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

function webpSize(b: Buffer): MediaSize | null {
  if (b.toString("latin1", 8, 12) !== "WEBP") return null;
  switch (b.toString("latin1", 12, 16)) {
    case "VP8 ":
      return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    case "VP8L": {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    case "VP8X":
      return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
    default:
      return null;
  }
}

function jpegSize(b: Buffer): MediaSize | null {
  if (b.readUInt16BE(0) !== 0xffd8) return null;
  let at = 2;
  while (at + 9 < b.length && b[at] === 0xff) {
    const marker = b[at + 1];
    // SOF0 to SOF15 hold the frame size; C4, C8 and CC are other tables in the same range.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: b.readUInt16BE(at + 7), height: b.readUInt16BE(at + 5) };
    }
    at += 2 + b.readUInt16BE(at + 2);
  }
  return null;
}

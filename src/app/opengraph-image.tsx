import { readFile } from "node:fs/promises";
import path from "node:path";
import { getProfile } from "@/data/profile";
import { PORTFOLIO } from "@/data/portfolio";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage, type OgMedia } from "@/lib/og";

// The text follows the date, like the page it stands for.
export const revalidate = 86400;

export const alt = "Gray Marshall: Building things that don't break.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Not caught on purpose: a missing photo has to stop the build, and at run time
// an error keeps the last good card instead of replacing it with a worse one.
async function loadPortrait(): Promise<OgMedia> {
  const file = await readFile(
    path.join(process.cwd(), "public", "assets", "headshot-og.jpg"),
    "base64",
  );
  return { kind: "portrait", src: `data:image/jpeg;base64,${file}` };
}

export default async function Image() {
  return renderOgImage({
    kicker: PORTFOLIO.name,
    title: ["Building", "things that", "don’t break"],
    italicSecondLine: true,
    description: getProfile(new Date()).ogDescription,
    media: await loadPortrait(),
  });
}

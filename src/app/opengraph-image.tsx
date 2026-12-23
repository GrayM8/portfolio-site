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

async function loadPortrait(): Promise<OgMedia | undefined> {
  try {
    const file = await readFile(
      path.join(process.cwd(), "public", "assets", "headshot-og.jpg"),
      "base64",
    );
    return { kind: "portrait", src: `data:image/jpeg;base64,${file}` };
  } catch {
    console.warn("home social card: public/assets/headshot-og.jpg is missing, rendering without it");
    return undefined;
  }
}

export default async function Image() {
  return renderOgImage({
    kicker: PORTFOLIO.name,
    title: ["Building", "things that", "don't break"],
    italicSecondLine: true,
    description: getProfile(new Date()).ogDescription,
    media: await loadPortrait(),
  });
}

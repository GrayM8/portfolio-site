import { readFile } from "node:fs/promises";
import path from "node:path";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "graymarshall.dev — portfolio";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

async function loadHeadshotDataUrl(): Promise<string | undefined> {
  try {
    const buf = await readFile(
      path.join(process.cwd(), "public", "assets", "headshot.png"),
    );
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export default async function Image() {
  const headshot = await loadHeadshotDataUrl();
  return renderOgImage({
    kicker: "Feature · 01",
    title: ["Building", "things that", "don't break"],
    italicSecondLine: true,
    description:
      "Third-year CS at UT Austin. Software Engineer Intern at Neuralink, starting January 2027. Autonomous Systems Lead at Longhorn Racing and founder of PitLane Systems.",
    image: headshot,
    imageCaption: "Austin, TX",
    footerLeft: "graymarshall.dev",
  });
}

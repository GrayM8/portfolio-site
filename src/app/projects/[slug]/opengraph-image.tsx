import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import sharp from "sharp";
import { getAllProjectSlugs, getProjectBySlug, type AnyProject } from "@/data/portfolio";
import { OG_SIZE, renderOgImage, type OgMedia } from "@/lib/og";

// Only the known project slugs get a card, all rendered at build time. Any other
// slug is a 404, so no visitor-supplied text is ever rendered into an image.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export const alt = "Project title and summary beside a picture of the project";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

type Params = Promise<{ slug: string }>;

/** Projects with a 1200x630 photo to set the card on, instead of a screenshot beside the text. */
const BACKDROPS: Record<string, string> = {
  "lhr-autonomy": "/assets/og-autonomy.jpg",
};

async function loadMedia(project: AnyProject): Promise<OgMedia | undefined> {
  const backdrop = BACKDROPS[project.slug];
  const src = backdrop ?? project.image;
  if (!src) return undefined;
  try {
    const file = await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "public", src));
    // The card renderer cannot draw WebP, and a crop at final size keeps the card small.
    const jpeg = await sharp(file)
      .resize(
        backdrop
          ? OG_SIZE
          : { width: 553, height: 440, fit: "cover", position: "left top" },
      )
      .jpeg({ quality: 92 })
      .toBuffer();
    return {
      kind: backdrop ? "backdrop" : "screenshot",
      src: `data:image/jpeg;base64,${jpeg.toString("base64")}`,
    };
  } catch (error) {
    console.warn(`social card for ${project.slug}: cannot use ${src}, rendering without it`, error);
    return undefined;
  }
}

/** Splits a title into the fewest lines that fit `max` characters, as even as possible. */
function balance(title: string, max: number): string[] {
  const words = title.split(/\s+/);
  const pack = (limit: number) =>
    words.reduce<string[]>((lines, word) => {
      const last = lines.at(-1);
      if (last !== undefined && last.length + 1 + word.length <= limit) {
        lines[lines.length - 1] = `${last} ${word}`;
      } else {
        lines.push(word);
      }
      return lines;
    }, []);
  const fewest = pack(max).length;
  let limit = max;
  while (limit > 1 && pack(limit - 1).length === fewest) limit--;
  return pack(limit);
}

export default async function Image({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const media = await loadMedia(project);
  const title = balance(project.title, media?.kind === "screenshot" ? 17 : 22);
  const png = await renderOgImage({
    kicker: `${project.status} · ${project.year}`,
    title,
    italicSecondLine: title.length > 1,
    description: project.tagline,
    media,
  });
  // A photo-heavy PNG is too large for some link previews; JPEG is a fifth of the size.
  const jpeg = await sharp(await png.arrayBuffer()).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": contentType } });
}

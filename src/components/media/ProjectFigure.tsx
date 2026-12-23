import type { Figure } from "@/data/portfolio";
import { AssetImage } from "./AssetImage";
import { LoopVideo } from "./LoopVideo";
import { mediaSize } from "./mediaSize";

const MAX_WIDTH = 960;
/** Keeps a tall figure, such as a phone screenshot, within one screen. */
const MAX_HEIGHT = 680;

/** One numbered figure in the body of a project page: an image, an SVG diagram or a looping video. */
export function ProjectFigure({ figure, number }: { figure: Figure; number: number }) {
  const { src, poster, alt, caption } = figure;
  const isVideo = /\.(mp4|webm|mov)$/i.test(src);
  const isDiagram = src.endsWith(".svg");
  const measured = mediaSize(isVideo ? (poster ?? src) : src);
  const { width, height } = measured ?? { width: 16, height: 10 };
  const maxWidth = Math.round(
    Math.min(
      MAX_WIDTH,
      (MAX_HEIGHT * width) / height,
      // Never enlarge a screenshot past its own pixels.
      measured && !isVideo && !isDiagram ? width : Infinity,
    ),
  );
  const sizes = `(min-width: ${maxWidth + 96}px) ${maxWidth}px, 100vw`;

  return (
    <figure className="m-0 mx-auto w-full" style={{ maxWidth }}>
      <div className="overflow-x-auto border border-[color:var(--rule)] bg-[color:var(--card)]">
        <div
          // On a phone a diagram scrolls sideways: shrunk to fit, its labels could not be read.
          className={`relative ${isDiagram && width > height ? "min-w-[640px] sm:min-w-0" : ""}`}
          style={{ aspectRatio: `${width} / ${height}` }}
        >
          {isVideo ? (
            <LoopVideo src={src} poster={poster} alt={alt} sizes={sizes} fit="contain" controls />
          ) : (
            <AssetImage src={src} alt={alt} fill sizes={sizes} className="object-contain" />
          )}
        </div>
      </div>
      <figcaption className="mt-3 md:mt-4 flex gap-3 md:gap-4 items-baseline text-[color:var(--sub)]">
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-[color:var(--accent)]">
          Fig. {String(number).padStart(2, "0")}
        </span>
        {caption && (
          <span className="font-serif italic text-[15px] md:text-[16px] leading-[1.5] max-w-[62ch]">
            {caption}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

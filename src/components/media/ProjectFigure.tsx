import type { Figure } from "@/data/portfolio";
import { AssetImage } from "./AssetImage";
import { FigureCaption } from "./FigureCaption";
import { Lightbox, LightboxButton, LightboxSurface } from "./Lightbox";
import { LoopVideo, VideoPlayback, VideoToggle } from "./LoopVideo";
import { mediaSize } from "./mediaSize";

const MAX_WIDTH = 960;
/** Keeps a tall figure, such as a phone screenshot, within one screen. */
const MAX_HEIGHT = 680;

/** One numbered figure in the body of a project page: an image, an SVG diagram or a looping video. */
export function ProjectFigure({ figure, number }: { figure: Figure; number: number }) {
  const { src, poster, alt, caption } = figure;
  const isVideo = /\.(mp4|webm|mov)$/i.test(src);
  const isRaster = !isVideo && !src.endsWith(".svg");
  const measured = mediaSize(isVideo ? (poster ?? src) : src);
  const { width, height } = measured ?? { width: 16, height: 10 };
  const maxWidth = Math.round(
    Math.min(
      MAX_WIDTH,
      (MAX_HEIGHT * width) / height,
      // Never enlarge a screenshot past its own pixels.
      measured && isRaster ? width : Infinity,
    ),
  );
  const sizes = `(min-width: ${maxWidth + 96}px) ${maxWidth}px, 100vw`;
  const frame = {
    className: "relative mb-3 md:mb-4 overflow-hidden border border-rule bg-card",
    style: { aspectRatio: `${width} / ${height}` },
  };

  return (
    <figure className="m-0 mx-auto w-full" style={{ maxWidth }}>
      {isVideo ? (
        <VideoPlayback>
          <div {...frame}>
            <LoopVideo src={src} poster={poster} alt={alt} sizes={sizes} fit="contain" />
          </div>
          <FigureCaption number={number} text={caption}>
            <VideoToggle />
          </FigureCaption>
        </VideoPlayback>
      ) : (
        <Lightbox src={src} alt={alt} caption={caption}>
          <LightboxSurface>
            <div {...frame}>
              <AssetImage src={src} alt={alt} fill sizes={sizes} className="object-contain" />
            </div>
          </LightboxSurface>
          <FigureCaption number={number} text={caption}>
            <LightboxButton />
          </FigureCaption>
        </Lightbox>
      )}
    </figure>
  );
}

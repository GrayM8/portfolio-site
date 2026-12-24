"use client";

import { useRef } from "react";
import posthog from "posthog-js";
import type { Film } from "@/data/portfolio";

/**
 * A full video with sound, in the browser's own player. Nothing but the poster
 * downloads until someone presses play.
 */
export function FilmPlayer({ film, slug }: { film: Film; slug: string }) {
  const reported = useRef(false);
  const onPlay = () => {
    if (reported.current) return;
    reported.current = true;
    posthog.capture("project_video_played", { project_slug: slug, video: film.src });
  };
  return (
    <figure className="m-0">
      <video
        src={film.src}
        poster={film.poster}
        controls
        playsInline
        preload="none"
        onPlay={onPlay}
        aria-label={film.alt}
        className="block w-full aspect-video border border-rule bg-black"
      />
      <figcaption className="mt-3 md:mt-4 font-serif italic text-[15px] md:text-[16px] leading-[1.5] text-sub">
        {film.caption}
      </figcaption>
    </figure>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { AssetImage } from "./AssetImage";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type Props = {
  src: string;
  /** Shown until playback starts. Without one, the browser shows the first frame. */
  poster?: string;
  /** What the video shows, for screen readers. */
  alt: string;
  sizes?: string;
  fit?: "cover" | "contain";
  /** Show a play/pause button. Leave off inside a link, where a button is not allowed. */
  controls?: boolean;
  /** The poster is above the fold. */
  eager?: boolean;
};

/**
 * A silent looping clip that fills its positioned parent, which sets the size.
 * It downloads and plays only while on screen, and not at all for visitors who
 * prefer reduced motion unless they press play.
 */
export function LoopVideo({
  src,
  poster,
  alt,
  sizes,
  fit = "cover",
  controls = false,
  eager = false,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [started, setStarted] = useState(false);
  const wantsPlay = (choice ?? (reducedMotion ? "pause" : "play")) === "play";

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!wantsPlay || !onScreen) {
      video.pause();
      return;
    }
    // React does not write `muted` into server HTML, and browsers only autoplay muted video.
    video.muted = true;
    video.play().catch((error: DOMException) => {
      // Autoplay refused (iOS Low Power Mode, for one): offer the play button instead.
      if (error.name === "NotAllowedError") setChoice("pause");
    });
  }, [wantsPlay, onScreen]);

  const fitClass = fit === "contain" ? "object-contain" : "object-cover";

  return (
    <>
      {poster && (
        <AssetImage
          src={poster}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          className={`${fitClass} pointer-events-none`}
        />
      )}
      <video
        ref={ref}
        src={src}
        loop
        muted
        playsInline
        disableRemotePlayback
        preload={poster ? "none" : "metadata"}
        tabIndex={-1}
        onPlaying={() => setStarted(true)}
        aria-hidden={poster ? true : undefined}
        aria-label={poster ? undefined : alt}
        className={`absolute inset-0 w-full h-full ${fitClass} pointer-events-none transition-opacity duration-300 motion-reduce:transition-none ${
          poster && !started ? "opacity-0" : "opacity-100"
        }`}
      />
      {controls && (
        <button
          type="button"
          onClick={() => setChoice(wantsPlay ? "pause" : "play")}
          aria-label={wantsPlay ? "Pause video" : "Play video"}
          className={`absolute z-10 grid place-items-center cursor-pointer border border-[color:var(--rule)] bg-[color:var(--bg)] text-[color:var(--ink)] hover:text-[color:var(--accent)] hover:border-[color:var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] ${
            wantsPlay ? "right-3 bottom-3 w-9 h-9" : "inset-0 m-auto w-16 h-16"
          }`}
        >
          {wantsPlay ? (
            <Pause size={14} strokeWidth={1.75} aria-hidden />
          ) : (
            <Play size={24} strokeWidth={1.5} aria-hidden />
          )}
        </button>
      )}
    </>
  );
}

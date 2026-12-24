"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";
import { AssetImage } from "./AssetImage";
import { CAPTION_BUTTON } from "./FigureCaption";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePlayback() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [started, setStarted] = useState(false);
  const wantsPlay = (choice ?? (reducedMotion ? "pause" : "play")) === "play";
  return { wantsPlay, setChoice, started, setStarted };
}

const PlaybackContext = createContext<ReturnType<typeof usePlayback> | null>(null);

/** Lets a `VideoToggle` in the caption control the `LoopVideo` in the same figure. */
export function VideoPlayback({ children }: { children: ReactNode }) {
  return <PlaybackContext value={usePlayback()}>{children}</PlaybackContext>;
}

/** Play/pause button for the caption row, so it never covers the picture. */
export function VideoToggle() {
  const playback = useContext(PlaybackContext);
  if (!playback) return null;
  const { wantsPlay, setChoice } = playback;
  const Icon = wantsPlay ? Pause : Play;
  return (
    <button
      type="button"
      onClick={() => setChoice(wantsPlay ? "pause" : "play")}
      className={CAPTION_BUTTON}
    >
      <Icon size={11} strokeWidth={2} aria-hidden />
      {wantsPlay ? "Pause" : "Play"}
      <span className="sr-only">&nbsp;video</span>
    </button>
  );
}

type Props = {
  src: string;
  /** Shown until playback starts. Without one, the browser shows the first frame. */
  poster?: string;
  /** What the video shows, for screen readers. */
  alt: string;
  sizes?: string;
  fit?: "cover" | "contain";
  /** The poster is above the fold. */
  eager?: boolean;
  /** Turn off inside a link, where the large play button would open the link instead. */
  playOverlay?: boolean;
};

/**
 * A silent looping clip that fills its positioned parent, which sets the size.
 * It downloads and plays only while on screen, and not at all for visitors who
 * prefer reduced motion unless they press play. On its own it has no controls,
 * so it can sit inside a link; wrap the figure in `VideoPlayback` to add them.
 */
export function LoopVideo({
  src,
  poster,
  alt,
  sizes,
  fit = "cover",
  eager = false,
  playOverlay = true,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const shared = useContext(PlaybackContext);
  const own = usePlayback();
  const { wantsPlay, setChoice, started, setStarted } = shared ?? own;
  const [onScreen, setOnScreen] = useState(false);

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
  }, [wantsPlay, onScreen, setChoice]);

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
      {/* Only until the first playback. The caption button is the one for the keyboard and
          screen readers, so this larger target for the pointer stays out of their way. */}
      {shared && playOverlay && !wantsPlay && !started && (
        <button
          type="button"
          onClick={() => setChoice("play")}
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0 m-auto z-10 grid place-items-center w-16 h-16 cursor-pointer border border-rule bg-paper text-ink hover:text-accent hover:border-accent"
        >
          <Play size={24} strokeWidth={1.5} aria-hidden />
        </button>
      )}
    </>
  );
}

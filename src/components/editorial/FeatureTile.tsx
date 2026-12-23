"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { AssetImage } from "../media/AssetImage";
import { LoopVideo } from "../media/LoopVideo";
import type { Palette } from "./palette";

export type FeatureTileProject = {
  title: string;
  slug?: string;
  image?: string;
  /** What the image or video shows; defaults to the title. */
  imageAlt?: string;
  video?: string;
  /** Still for the video; defaults to `image`. */
  poster?: string;
};

type Props = {
  p: FeatureTileProject;
  /** Not needed: colors come from the palette CSS variables. */
  c?: Palette;
  /** Index — used for FIG label when `label` not supplied */
  idx?: number;
  /** When true, rests tilted right; otherwise tilted left. */
  isEven?: boolean;
  /** Override for the top-left corner label. */
  label?: string;
  /** Force aspect ratio (CSS value). Defaults to "5/3" when video, otherwise "16/10". */
  aspect?: string;
  /** Rendered widths, for `srcset`. The default fits a half-width column from 1024px up. */
  sizes?: string;
  /** Above the fold: load at once and at high priority. */
  eager?: boolean;
  /** Show the video's play/pause button. Leave off when the tile sits inside a link. */
  videoControls?: boolean;
};

const REST_X = -4;

export function FeatureTile({
  p,
  idx,
  isEven = true,
  label,
  aspect,
  sizes = "(min-width: 1440px) 640px, (min-width: 1024px) 48vw, 100vw",
  eager = false,
  videoControls = false,
}: Props) {
  const restY = isEven ? 8 : -8;
  const ref = useRef<HTMLDivElement | null>(null);

  // Written straight to the element: a render per pointer move would be wasted work.
  const tilt = (x: number, y: number, scale: number) => {
    const style = ref.current?.style;
    style?.setProperty("--tilt-x", `${x}deg`);
    style?.setProperty("--tilt-y", `${y}deg`);
    style?.setProperty("--tilt-s", String(scale));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - r.left) / r.width - 0.5;
    const yPct = (e.clientY - r.top) / r.height - 0.5;
    tilt(yPct * -22, xPct * 22, 1.03);
  };

  const computedAspect = aspect ?? (p.video ? "5 / 3" : "16 / 10");
  const computedLabel =
    label ?? (p.slug ? `FIG. 0${(idx ?? 0) + 2} · ${p.slug}` : undefined);
  const alt = p.imageAlt ?? p.title;

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={() => tilt(REST_X, restY, 1)}
      className="o3-feat-frame relative overflow-hidden border border-[color:var(--rule)] bg-[color:var(--soft)] [transform:rotateX(var(--tilt-x))_rotateY(var(--tilt-y))_scale(var(--tilt-s))] motion-reduce:[transform:none] [@media(hover:none)]:[transform:none]"
      style={
        {
          aspectRatio: computedAspect,
          "--tilt-x": `${REST_X}deg`,
          "--tilt-y": `${restY}deg`,
          "--tilt-s": 1,
          transition: "transform .45s cubic-bezier(.2,.8,.2,1), border-color .25s ease",
          boxShadow:
            "0 30px 60px -24px rgba(0,0,0,0.35), 0 18px 36px -18px rgba(0,0,0,0.25)",
        } as CSSProperties
      }
    >
      {p.video ? (
        <LoopVideo
          src={p.video}
          poster={p.poster ?? p.image}
          alt={alt}
          sizes={sizes}
          eager={eager}
          controls={videoControls}
        />
      ) : p.image ? (
        <AssetImage
          src={p.image}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          className="object-cover pointer-events-none"
        />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 grid place-items-center p-10 text-center font-serif italic font-light leading-[1.1] text-[color:var(--ink)]"
          style={{ fontSize: "clamp(24px, 3.4vw, 44px)" }}
        >
          {p.title}
        </div>
      )}
      {computedLabel && (
        <div className="absolute top-3 left-3 font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 border border-[color:var(--rule)] bg-[color:var(--bg)] text-[color:var(--ink)] pointer-events-none">
          {computedLabel}
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import type { Deck } from "@/data/portfolio";
import { TrackedLink } from "../editorial/TrackedLink";
import { AssetImage } from "./AssetImage";
import { CAPTION_BUTTON } from "./FigureCaption";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A presentation to page through: a row of slides that scrolls and snaps by itself,
 * so a swipe works on its own, with buttons, arrow keys and section links over it.
 */
export function SlideDeck({ deck, slug }: { deck: Deck; slug: string }) {
  const { title, dir, pdf, slides, sections } = deck;
  const track = useRef<HTMLDivElement>(null);
  // Where the row is headed. A second click during the scroll counts from here.
  const target = useRef(0);
  const [at, setAt] = useState(0);
  const last = slides.length - 1;
  const section = sections.findLastIndex((s) => s.slide - 1 <= at);

  const go = (to: number) => {
    const row = track.current;
    if (!row) return;
    const next = Math.min(last, Math.max(0, to));
    const near = Math.abs(next - at) <= 1;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = next;
    row.scrollTo({ left: next * row.clientWidth, behavior: near && !calm ? "smooth" : "instant" });
  };
  const onScroll = () => {
    const row = track.current;
    if (!row) return;
    const now = Math.round(row.scrollLeft / row.clientWidth);
    setAt(now);
    if (Math.abs(row.scrollLeft - now * row.clientWidth) < 2) target.current = now;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowLeft: target.current - 1, ArrowRight: target.current + 1, Home: 0, End: last }[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };

  const arrow = `${CAPTION_BUTTON} disabled:opacity-40 disabled:pointer-events-none`;

  return (
    <div role="group" aria-roledescription="slide deck" aria-label={title} onKeyDown={onKeyDown}>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mb-4">
        {sections.map((s, i) => (
          <button
            key={s.name}
            type="button"
            onClick={() => go(s.slide - 1)}
            aria-current={i === section || undefined}
            className="py-1.5 px-0 cursor-pointer border-0 border-b border-transparent bg-transparent font-mono text-[11px] leading-none uppercase tracking-widest text-sub transition-colors hover:text-accent aria-[current]:border-accent aria-[current]:text-accent"
          >
            {s.name}
          </button>
        ))}
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Slides. Use the arrow keys to move."
        className="flex overflow-x-auto overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-rule bg-card"
      >
        {slides.map((name, i) => (
          <div key={name + i} className="relative shrink-0 w-full aspect-video snap-start snap-always">
            {/* Slides are exported at the size they are shown, so there is nothing to optimize. */}
            <AssetImage
              src={`${dir}/${pad(i + 1)}.webp`}
              alt={`Slide ${i + 1}: ${name}`}
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        ))}
      </div>

      <div className="mt-3 md:mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-sub">
        <div className="flex gap-2">
          <button type="button" onClick={() => go(target.current - 1)} disabled={at === 0} className={arrow}>
            <ArrowLeft size={12} strokeWidth={2} aria-hidden />
            <span className="sr-only">Previous slide</span>
          </button>
          <button type="button" onClick={() => go(target.current + 1)} disabled={at === last} className={arrow}>
            <span>Next</span>
            <span className="sr-only">&nbsp;slide</span>
            <ArrowRight size={12} strokeWidth={2} aria-hidden />
          </button>
        </div>
        <span aria-live="polite" className="font-mono text-[11px] uppercase tracking-widest text-accent">
          <span className="sr-only">Slide </span>
          {pad(at + 1)} / {slides.length}
        </span>
        <span className="order-last md:order-none basis-full md:basis-auto font-serif italic text-[15px] md:text-[16px] leading-[1.5]">
          {slides[at]}
        </span>
        <TrackedLink
          href={pdf}
          target="_blank"
          event="project_link_clicked"
          data={{ project_slug: slug, link_type: "deck", link_label: "Open the PDF", link_url: pdf }}
          prefetch={false}
          className={`ml-auto no-underline ${CAPTION_BUTTON}`}
        >
          <FileText size={12} strokeWidth={2} aria-hidden />
          Open the PDF
        </TrackedLink>
      </div>
    </div>
  );
}

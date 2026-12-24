import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import { PORTFOLIO } from "@/data/portfolio";
import type { Profile } from "@/data/profile";
import { ActivityPanel } from "./ActivityPanel";
import { PAD, Separated, WRAP } from "./shared";

export function Cover({ profile }: { profile: Profile }) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="o3-cover border-b border-rule scroll-mt-12 max-md:-order-2"
    >
      <div className={`${WRAP} ${PAD} py-8 md:py-10`}>
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] lg:grid-cols-[1.5fr_1fr] gap-7 md:gap-8 lg:gap-12 items-center">
          <div className="min-w-0">
            <div className="o3-kicker mb-4 md:mb-5">Cover story</div>
            <Headline lines={PORTFOLIO.headline} />
            <p className="m-0 mt-7 md:mt-9 max-w-[640px] font-serif text-[16px] lg:text-[18px] leading-[1.55] text-ink text-pretty">
              {profile.summary.map((run, i) =>
                run.href ? (
                  <a
                    key={i}
                    href={run.href}
                    target="_blank"
                    rel="noreferrer"
                    className="soft-link"
                  >
                    {run.text}
                  </a>
                ) : (
                  <span key={i}>{keepTogether(run.text)}</span>
                ),
              )}
            </p>
            <Separated
              items={[
                <span key="by">
                  by <span className="text-ink">{PORTFOLIO.name}</span>
                </span>,
                PORTFOLIO.location,
                <a key="contact" href="#contact" className="o3-link text-accent">
                  Get in touch →
                </a>,
              ]}
              className="mt-5 md:mt-6 font-mono text-[11px] lg:text-[12px] text-sub"
            />
          </div>

          <Portrait />
        </div>
      </div>
    </section>
  );
}

/** Rough width of a line in the headline face, in ems; a little over the real one. */
function lineEms(line: string): number {
  return [...line].reduce(
    (sum, ch) => sum + (/[fijlrt .,’]/.test(ch) ? 0.32 : /[mw]/i.test(ch) ? 0.86 : 0.56),
    0,
  );
}

/**
 * The headline, one line per entry and never wrapped: its size follows from the
 * longest line and the width of its column, so any three short lines fit.
 */
function Headline({ lines }: { lines: string[] }) {
  const last = lines.length - 1;
  const ems = Math.max(...lines.map((line, i) => lineEms(i === last ? `${line}.` : line)));
  return (
    <div className="@container">
      <h1
        id="about-title"
        className="m-0 font-serif font-normal text-ink whitespace-nowrap leading-[0.9] tracking-[-2px] text-[length:min(clamp(48px,11vw,132px),calc(100cqw/var(--ems)))]"
        style={{ "--ems": ems.toFixed(2) } as CSSProperties}
      >
        {lines.map((line, i) => (
          <Fragment key={line}>
            <span className={`block ${lines.length === 3 && i === 1 ? "italic font-light" : ""}`}>
              {line}
              {i === last && <span className="text-accent">.</span>}
            </span>{" "}
          </Fragment>
        ))}
      </h1>
    </div>
  );
}

/** Keeps "co-founded" on one line. */
function keepTogether(text: string) {
  return text.split(/(\bco-\w+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Portrait with its caption, over the activity graph. */
function Portrait() {
  return (
    <div className="w-full max-w-[460px] max-md:mx-auto md:ml-auto">
      <div className="relative aspect-square overflow-hidden border border-rule">
        <Image
          src="/assets/headshot.webp"
          alt="Gray Marshall in a dark blazer, with the Austin skyline behind him"
          fill
          preload
          fetchPriority="high"
          // Sent as exported: a second round of compression smooths the face.
          unoptimized
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-8 font-mono text-[10px] uppercase tracking-widest bg-linear-to-t from-[color-mix(in_srgb,var(--cover)_94%,transparent)] to-transparent">
          <div className="text-accent">{PORTFOLIO.name}</div>
          <div className="text-sub">{PORTFOLIO.location}</div>
        </div>
      </div>
      <ActivityPanel username={PORTFOLIO.github.replace(/^github\.com\//, "")} />
    </div>
  );
}

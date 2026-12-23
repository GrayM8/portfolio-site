import type { CSSProperties } from "react";
import Image from "next/image";
import { PORTFOLIO } from "@/data/portfolio";
import type { Profile } from "@/data/profile";
import { formatStart } from "@/lib/tenure";
import { GithubStrip } from "./GithubStrip";
import type { RoleEntry } from "./roles";
import { Dot, PAD, Separated, WRAP } from "./shared";

type Props = { profile: Profile; roles: RoleEntry[] };

export function Cover({ profile, roles }: Props) {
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
            <p className="m-0 mt-5 md:mt-7 max-w-[640px] font-serif text-[16px] lg:text-[18px] leading-[1.55] text-ink text-pretty">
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

          <Contributor profile={profile} roles={roles} />
        </div>
      </div>
    </section>
  );
}

/** Indent of the second headline line, in ems. */
const INDENT = 0.6;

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
function Headline({ lines: [first, second, last] }: { lines: [string, string, string] }) {
  const ems = Math.max(lineEms(first), lineEms(second) * 0.9 + INDENT, lineEms(`${last}.`));
  return (
    <div className="@container">
      <h1
        id="about-title"
        className="m-0 font-serif font-normal text-ink whitespace-nowrap leading-[0.98] tracking-[-0.018em] text-[length:min(var(--cap),calc(100cqw/var(--ems)))] [--cap:66px] sm:[--cap:104px] lg:[--cap:132px]"
        style={{ "--ems": ems.toFixed(2) } as CSSProperties}
      >
        <span className="block">{first}</span>{" "}
        <span className="block italic font-light" style={{ marginLeft: `${INDENT}em` }}>
          {second}
        </span>{" "}
        <span className="block">
          {last}
          <span className="text-accent">.</span>
        </span>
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

/**
 * Portrait with the roles that have his attention, set like a contributor card:
 * side by side on a phone, stacked from there up. `profile.now` decides which
 * open roles those are, so the card and the Now section tell the same story.
 */
function Contributor({ profile, roles }: Props) {
  const open = roles.filter(
    ({ role, state }) =>
      state !== "former" && profile.now.some((n) => role.org.startsWith(n.where)),
  );
  const incoming = open.some((e) => e.state === "upcoming");
  return (
    <div className="w-full md:max-w-[460px] md:ml-auto border border-rule bg-card grid grid-cols-[minmax(96px,1fr)_minmax(0,216px)] sm:grid-cols-[240px_1fr] md:grid-cols-1">
      <div className="relative md:aspect-[5/4] border-rule border-r md:border-r-0 md:border-b">
        <Image
          src="/assets/headshot.webp"
          alt="Gray Marshall in a dark blazer, with the Austin skyline behind him"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1240px) 460px, (min-width: 768px) 38vw, 260px"
          className="object-cover object-top"
        />
      </div>
      <div className="flex flex-col">
        <div className="o3-kicker px-3 md:px-4 py-2.5 border-b border-rule">
          {incoming ? "Now and next" : "Currently"}
        </div>
        <ul className="list-none m-0 p-0 flex-1 grid content-stretch divide-y divide-rule">
          {open.map(({ role, state }) => (
            <li
              key={`${role.org}-${role.title}`}
              className="flex flex-col justify-center px-3 md:px-4 py-2.5"
            >
              <span className="font-serif text-[15px] md:text-[16px] leading-[1.25] text-ink">
                {role.title}
              </span>
              <span className="mt-1 flex items-baseline gap-2 font-mono text-[11px] leading-[1.4] text-sub">
                <span className="text-accent">
                  <Dot fill={state === "upcoming" ? "half" : "full"} />
                </span>
                <span>
                  {role.org.replace(/\s*\(.*\)$/, "")}
                  {state === "upcoming" && (
                    <span className="text-accent">, from {formatStart(role)}</span>
                  )}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="max-md:col-span-2 border-t border-rule">
        <GithubStrip username={PORTFOLIO.github.replace(/^github\.com\//, "")} />
      </div>
    </div>
  );
}

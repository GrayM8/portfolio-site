import Image from "next/image";
import { PORTFOLIO } from "@/data/portfolio";
import type { Profile } from "@/data/profile";
import { formatStart } from "@/lib/tenure";
import { GithubStrip } from "./GithubStrip";
import type { RoleEntry } from "./roles";
import { Dot, PAD, WRAP } from "./shared";

type Props = { profile: Profile; roles: RoleEntry[] };

export function Cover({ profile, roles }: Props) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="o3-cover border-b border-rule scroll-mt-12"
    >
      <div className={`${WRAP} ${PAD} py-10 md:py-14 lg:py-16`}>
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-12 items-center">
          <div>
            <div className="o3-kicker mb-5 md:mb-6">Cover story</div>
            <h1
              id="about-title"
              className="font-serif font-normal m-0 text-ink leading-[0.96] tracking-[-0.018em] text-[clamp(50px,15.2vw,116px)] lg:text-[clamp(88px,9.1vw,132px)]"
            >
              Building
              <br />
              {/* The indent keeps the "g" clear of the apostrophe under it. */}
              <span className="italic font-light ml-[0.62em]">things that</span>
              <br />
              <span className="whitespace-nowrap">
                don’t break<span className="text-accent">.</span>
              </span>
            </h1>
            <p className="m-0 mt-7 md:mt-9 max-w-[640px] font-serif text-[16px] md:text-[18px] leading-[1.55] text-ink text-pretty">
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
                  <span key={i}>{run.text}</span>
                ),
              )}
            </p>
            <div className="mt-6 md:mt-8 flex flex-wrap gap-x-4 gap-y-1 items-baseline font-mono text-[11px] md:text-[12px] text-sub">
              <span>
                by <span className="text-ink">{PORTFOLIO.name}</span>
              </span>
              <span aria-hidden>·</span>
              <span>{PORTFOLIO.location}</span>
              <span aria-hidden>·</span>
              <a href="#contact" className="o3-link text-accent">
                Get in touch →
              </a>
            </div>
          </div>

          <Contributor profile={profile} roles={roles} />
        </div>
      </div>
    </section>
  );
}

/**
 * Portrait with the roles that have his attention, set like a contributor card.
 * `profile.now` decides which open roles those are, so the card and the Now
 * section always tell the same story.
 */
function Contributor({ profile, roles }: Props) {
  const open = roles.filter(
    ({ role, state }) =>
      state !== "former" && profile.now.some((n) => role.org.startsWith(n.where)),
  );
  const incoming = open.some((e) => e.state === "upcoming");
  return (
    <div className="w-full max-w-[460px] md:max-lg:max-w-none mx-auto lg:mr-0 border border-rule bg-card grid grid-cols-1 md:max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="relative aspect-square border-b md:max-lg:border-b-0 md:max-lg:border-r border-rule">
        <Image
          src="/assets/headshot.webp"
          alt="Gray Marshall in a dark blazer, with the Austin skyline behind him"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 460px, (min-width: 768px) 46vw, (min-width: 500px) 460px, 92vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col">
        <div className="o3-kicker px-4 py-3 border-b border-rule">
          {incoming ? "Now and next" : "Currently"}
        </div>
        <ul className="list-none m-0 p-0 flex-1 grid content-stretch divide-y divide-rule">
          {open.map(({ role, state }) => (
            <li
              key={`${role.org}-${role.title}`}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 px-4 py-2.5"
            >
              <span className="text-accent flex">
                <Dot fill={state === "upcoming" ? "half" : "full"} />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-[15px] md:text-[16px] leading-[1.25] text-ink">
                  {role.title}
                </span>
                <span className="block font-mono text-[11px] mt-0.5 text-sub">
                  {role.org.replace(/\s*\(.*\)$/, "")}
                </span>
              </span>
              {state === "upcoming" && (
                <span className="font-mono text-[11px] text-accent whitespace-nowrap">
                  from {formatStart(role)}
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="border-t border-rule">
          <GithubStrip username={PORTFOLIO.github.replace(/^github\.com\//, "")} />
        </div>
      </div>
    </div>
  );
}

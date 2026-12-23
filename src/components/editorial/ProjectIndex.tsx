import type { CSSProperties } from "react";
import Image from "next/image";
import type { IndexProject } from "@/data/portfolio";
import { Dot, PAD, Separated, SpreadHead, StatusMark, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

export function ProjectIndex({ projects }: { projects: IndexProject[] }) {
  const active = projects.filter((p) => p.status !== "Archived");
  const archived = projects.filter((p) => p.status === "Archived");
  return (
    <section
      id="index"
      aria-labelledby="index-title"
      className="border-b border-rule scroll-mt-12"
    >
      <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
        <SpreadHead
          id="index"
          sub={`${active.length} more project${active.length === 1 ? "" : "s"}${
            archived.length ? `, and ${archived.length} from the archive` : ""
          }.`}
        />
        <div className="mt-8 md:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 lg:[&>:last-child:nth-child(odd)]:col-span-2">
          {active.map((p) => (
            <Tile key={p.title} p={p} />
          ))}
        </div>
        {archived.length > 0 && (
          <div className="mt-10 md:mt-12">
            <div className="o3-kicker flex items-center gap-2.5 pb-3 border-b border-rule">
              <Dot fill="none" />
              <span>Archived · {archived.length}</span>
            </div>
            <ul className="list-none m-0 p-0">
              {archived.map((p) => (
                <ArchiveRow key={p.title} p={p} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** The project title, linked over its whole card when it has a page. */
function Title({ p, cardType }: { p: IndexProject; cardType: string }) {
  if (!p.slug) return p.title;
  return (
    <TrackedLink
      href={`/projects/${p.slug}`}
      event="project_card_clicked"
      data={{
        project_slug: p.slug,
        project_title: p.title,
        project_status: p.status,
        card_type: cardType,
      }}
      className="o3-cardlink"
    >
      {p.title}
    </TrackedLink>
  );
}

/** Where the subject sits in each screenshot, as fractions of its width and height. */
const FOCUS: Record<string, [number, number]> = {
  dash: [0.32, 0.36],
  lsr: [0.28, 0.44],
  "lhr-recruiting": [0.4, 0.46],
  "invest-check": [0.5, 0.42],
  agentworkspaces: [0.5, 0.46],
  "personal-website-v3": [0.3, 0.48],
};

function Tile({ p }: { p: IndexProject }) {
  const image = p.cover?.src ?? p.image;
  const [fx, fy] = FOCUS[p.slug ?? ""] ?? [0.4, 0.45];
  return (
    <article
      className={`o3-tile relative grid grid-cols-1 border border-rule bg-card ${
        image ? "sm:grid-cols-[1fr_36%]" : ""
      }`}
    >
      <div className="min-w-0 flex flex-col p-4 sm:p-5 md:p-6">
        <Separated
          sep="/"
          items={[<StatusMark key="status" status={p.status} />, p.year]}
          className="font-mono text-[11px] uppercase tracking-[0.1em] text-sub"
        />
        <h3 className="o3-title m-0 mt-3 font-serif font-normal leading-[1.12] tracking-[-0.3px] text-[clamp(20px,2.4vw,26px)] text-ink text-balance [overflow-wrap:anywhere]">
          <Title p={p} cardType="index" />
        </h3>
        <p className="m-0 mt-2 font-serif italic text-[14px] md:text-[15px] leading-[1.45] text-sub text-pretty">
          {p.tagline}
        </p>
        <div className="mt-auto pt-4">
          <Separated items={p.tech} className="font-mono text-[11px] leading-[1.65] text-sub" />
        </div>
      </div>
      {image && (
        <div className="o3-plate relative overflow-hidden max-sm:-order-1 max-sm:h-[132px] max-sm:border-b sm:border-l border-rule">
          <div className="o3-plate-img" style={{ "--fx": fx, "--fy": fy } as CSSProperties}>
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 1440px) 410px, (min-width: 1024px) 30vw, (min-width: 750px) 460px, (min-width: 640px) 62vw, 140vw"
              className="object-cover"
            />
          </div>
        </div>
      )}
    </article>
  );
}

function ArchiveRow({ p }: { p: IndexProject }) {
  return (
    <li className="o3-tile relative grid grid-cols-[1fr_auto] md:grid-cols-[1.1fr_1.6fr_1.2fr_auto] gap-x-6 gap-y-1 items-baseline py-3.5 border-b border-rule">
      <h3 className="o3-title m-0 font-serif font-normal text-[17px] md:text-[18px] leading-[1.25] text-ink">
        <Title p={p} cardType="archive" />
        {p.slug && (
          <span aria-hidden className="ml-2 font-mono text-[11px] text-sub">
            →
          </span>
        )}
      </h3>
      <p className="m-0 max-md:row-start-2 max-md:col-span-2 font-serif italic text-[14px] leading-[1.45] text-sub">
        {p.tagline}
      </p>
      <Separated
        items={p.tech}
        className="max-md:row-start-3 max-md:col-span-2 font-mono text-[11px] leading-[1.6] text-sub"
      />
      <span className="max-md:row-start-1 max-md:col-start-2 font-mono text-[11px] text-sub">
        {p.year}
      </span>
    </li>
  );
}

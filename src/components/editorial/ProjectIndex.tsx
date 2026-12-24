import Image from "next/image";
import type { IndexProject } from "@/data/portfolio";
import { PAD, SpreadHead, StatusMark, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

/** Every project: a card for each one with a page, then a compact card for the rest. */
export function ProjectIndex({ projects }: { projects: IndexProject[] }) {
  const pages = projects.filter((p) => p.slug);
  const rest = projects.filter((p) => !p.slug);
  return (
    <section
      id="index"
      aria-labelledby="index-title"
      className="border-b border-rule scroll-mt-12"
    >
      <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
        <SpreadHead id="index" sub={`${projects.length} projects, active and archived.`} />
        <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {pages.map((p) => (
            <Tile key={p.title} p={p} />
          ))}
        </div>
        {rest.length > 0 && (
          <div className="mt-4 md:mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {rest.map((p) => (
              <Tile key={p.title} p={p} compact />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Tile({ p, compact }: { p: IndexProject; compact?: boolean }) {
  const image = compact ? undefined : (p.cover?.src ?? p.image);
  // Text keeps to the left of the picture.
  const measure = image ? "max-w-[60%]" : "";
  return (
    <article
      className={`o3-tile relative overflow-hidden border border-rule bg-card ${
        compact ? "" : "min-h-[196px]"
      }`}
    >
      {image && (
        <div aria-hidden className="o3-lens">
          <div className="o3-lens-img">
            <Image src={image} alt="" fill sizes="560px" quality={90} className="object-cover" />
          </div>
        </div>
      )}
      <div
        className={`relative flex items-center justify-between gap-4 border-b border-rule bg-card font-mono text-[11px] uppercase tracking-[0.1em] text-sub ${
          compact ? "px-4 py-2" : "px-4 md:px-5 py-2.5"
        }`}
      >
        <span>{p.year}</span>
        <StatusMark status={p.status} />
      </div>
      <div className={`relative ${compact ? "px-4 py-4" : "px-4 py-5 md:px-5"}`}>
        <h3
          className={`o3-title m-0 font-serif font-normal leading-[1.15] tracking-[-0.3px] text-ink text-balance [overflow-wrap:anywhere] ${measure} ${
            compact ? "text-[18px]" : "text-[clamp(20px,2.4vw,26px)]"
          }`}
        >
          {p.slug ? (
            <TrackedLink
              href={`/projects/${p.slug}`}
              event="project_card_clicked"
              data={{
                project_slug: p.slug,
                project_title: p.title,
                project_status: p.status,
                card_type: "index",
              }}
              className="o3-cardlink"
            >
              {p.title}
            </TrackedLink>
          ) : (
            p.title
          )}
        </h3>
        <p
          className={`m-0 mt-2 font-serif italic leading-[1.45] text-sub text-pretty ${measure} ${
            compact ? "text-[14px]" : "text-[14px] md:text-[15px]"
          }`}
        >
          {p.tagline}
        </p>
        <p className={`m-0 mt-3.5 font-mono text-[11px] leading-[1.65] text-sub ${measure}`}>
          {p.tech.map((t) => t.replaceAll(" ", "\u00a0")).join("\u00a0· ")}
        </p>
      </div>
    </article>
  );
}

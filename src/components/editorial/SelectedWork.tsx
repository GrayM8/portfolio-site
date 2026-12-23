import type { FeaturedProject } from "@/data/portfolio";
import { FeatureTile } from "./FeatureTile";
import { DotList, PAD, SpreadHead, StatusMark, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

export function SelectedWork({ projects }: { projects: FeaturedProject[] }) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="border-b border-rule scroll-mt-12 overflow-x-clip"
    >
      <div className={`${WRAP} ${PAD} py-14 md:py-20 lg:py-24`}>
        <SpreadHead id="work" sub="The projects I’d show you first." />
        <div className="mt-12 md:mt-16 lg:mt-20 grid gap-20 md:gap-24 lg:gap-28">
          {projects.map((p, i) => (
            <Case key={p.slug} p={p} idx={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Case({ p, idx }: { p: FeaturedProject; idx: number }) {
  const flip = idx % 2 === 1;
  const href = `/projects/${p.slug}`;
  const track = {
    event: "project_card_clicked",
    data: {
      project_slug: p.slug,
      project_title: p.title,
      project_status: p.status,
      card_type: "featured",
      position: idx,
    },
  };
  // The first case opens the section, so its picture gets the wider column.
  const columns =
    idx === 0
      ? "lg:grid-cols-[1.2fr_1fr]"
      : flip
        ? "lg:grid-cols-[1fr_1.05fr]"
        : "lg:grid-cols-[1.05fr_1fr]";

  return (
    <article
      className={`o3-feat grid grid-cols-1 ${columns} gap-9 md:gap-12 lg:gap-16 items-center`}
    >
      <figure className={`m-0 w-full min-w-0 ${flip ? "lg:order-2" : ""}`}>
        {/* For the pointer only; the title below is the link people tab to and hear. */}
        <TrackedLink
          href={href}
          {...track}
          tabIndex={-1}
          aria-hidden
          className="block"
          style={{ perspective: "1200px" }}
        >
          <FeatureTile
            p={p}
            isEven={!flip}
            label={`Fig. ${idx + 1}`}
            sizes={
              idx === 0 ? "(min-width: 1440px) 735px, (min-width: 1024px) 52vw, 100vw" : undefined
            }
          />
        </TrackedLink>
        {p.imageCredit && (
          <figcaption className="mt-6 font-mono text-[10px] text-sub text-right">
            {p.imageCredit}
          </figcaption>
        )}
      </figure>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.15em] mb-4 md:mb-5 text-sub">
          <span>Case {String(idx + 1).padStart(2, "0")}</span>
          <span aria-hidden>/</span>
          <StatusMark status={p.status} />
          <span aria-hidden>/</span>
          <span>{p.year}</span>
        </div>
        <h3 className="m-0 mb-4 font-serif font-normal leading-[1.02] tracking-[-0.02em] text-[clamp(29px,4.6vw,46px)] text-balance">
          <TrackedLink href={href} {...track} className="o3-title no-underline text-ink">
            {p.title}
          </TrackedLink>
        </h3>
        <p className="m-0 font-serif italic leading-[1.45] text-[16px] md:text-[18px] text-sub text-pretty">
          {p.tagline}
        </p>
        <ul className="list-none p-0 m-0 mt-7 md:mt-8 grid gap-3.5">
          {p.bullets.map((b, i) => (
            <li
              key={i}
              className="grid grid-cols-[20px_1fr] text-[14px] md:text-[15px] leading-[1.6] text-ink"
            >
              <span aria-hidden className="font-serif italic text-accent">
                ›
              </span>
              <span className="text-pretty">{b}</span>
            </li>
          ))}
        </ul>
        {p.metrics && p.metrics.length > 0 && (
          <dl
            className="m-0 mt-8 md:mt-9 grid border-t border-b border-ink divide-x divide-rule"
            style={{ gridTemplateColumns: `repeat(${p.metrics.length}, minmax(0, 1fr))` }}
          >
            {p.metrics.map((m) => (
              <div key={m.k} className="flex flex-col-reverse justify-end py-5 px-3 md:px-4 first:pl-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] mt-2 text-sub leading-[1.4]">
                  {m.k}
                </dt>
                <dd className="m-0 font-serif font-normal leading-none text-ink text-[clamp(23px,3.4vw,34px)] tracking-[-0.5px]">
                  {m.v}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-6 md:mt-7 flex flex-col sm:flex-row sm:items-baseline gap-x-8 gap-y-3 font-mono text-[11px] leading-[1.7]">
          <DotList items={p.tech} className="text-sub" />
          <TrackedLink
            href={href}
            {...track}
            aria-label={`Read the case study: ${p.title}`}
            className="o3-link shrink-0 self-start sm:ml-auto text-accent whitespace-nowrap"
          >
            Read the case study →
          </TrackedLink>
        </div>
      </div>
    </article>
  );
}

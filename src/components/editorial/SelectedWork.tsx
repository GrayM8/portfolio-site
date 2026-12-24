import type { FeaturedProject } from "@/data/portfolio";
import { VideoPlayback, VideoToggle } from "../media/LoopVideo";
import { FeatureTile } from "./FeatureTile";
import { PAD, Separated, SpreadHead, StatusMark, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

export function SelectedWork({ projects }: { projects: FeaturedProject[] }) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="border-b border-rule scroll-mt-12 overflow-x-clip max-md:-order-1"
    >
      <div className={`${WRAP} ${PAD} pt-9 pb-16 md:pt-11 md:pb-20 lg:pt-12 lg:pb-24`}>
        <SpreadHead id="work" />
        <div className="mt-8 md:mt-10 lg:mt-12 grid gap-16 md:gap-20 xl:gap-24">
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
  // `imageCaption` is written for `image`; a cover is a different picture with its own caption.
  const note = p.cover
    ? p.cover.caption
    : [p.imageCaption, p.imageCredit].filter(Boolean).join(" ");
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
  const pictureCol = flip ? "lg:col-start-2" : "lg:col-start-1";
  const textCol = flip ? "lg:col-start-1" : "lg:col-start-2";

  // Two columns, two rows: the figures sit under the picture, the stack and the
  // link under the text, so neither column leaves a hole beside the other.
  return (
    <article
      className={`o3-feat grid grid-cols-1 ${columns} gap-x-12 xl:gap-x-16 gap-y-7 md:gap-y-8 lg:gap-y-6 items-start`}
    >
      <figure className={`m-0 w-full min-w-0 lg:row-start-1 ${pictureCol}`}>
        <VideoPlayback>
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
              p={
                p.cover
                  ? {
                      title: p.title,
                      image: p.cover.src,
                      imageAlt: p.cover.alt,
                      video: p.cover.video?.src,
                      poster: p.cover.video?.poster,
                    }
                  : p
              }
              aspect={p.cover?.aspect ?? "16 / 10"}
              linked
              isEven={!flip}
              sizes={
                idx === 0 ? "(min-width: 1440px) 735px, (min-width: 1024px) 52vw, 100vw" : undefined
              }
            />
          </TrackedLink>
          <figcaption className="mt-5 md:mt-6 flex gap-x-3 text-sub">
            <span className="shrink-0 font-mono text-[11px] leading-[20px] uppercase tracking-[0.1em]">
              Fig. {idx + 1}
            </span>
            {note && (
              <span className="font-serif italic text-[14px] leading-[20px] text-pretty">{note}</span>
            )}
            {p.cover?.video && (
              <span className="ml-auto shrink-0">
                <VideoToggle />
              </span>
            )}
          </figcaption>
        </VideoPlayback>
      </figure>

      <div className={`min-w-0 lg:row-start-1 ${textCol}`}>
        <Separated
          sep="/"
          items={[
            `Case ${String(idx + 1).padStart(2, "0")}`,
            <StatusMark key="status" status={p.status} />,
            p.year,
          ]}
          className="font-mono text-[11px] uppercase tracking-[0.12em] mb-3.5 md:mb-4 text-sub"
        />
        <h3 className="m-0 mb-4 font-serif font-normal leading-[1.02] tracking-[-0.02em] text-[clamp(29px,4.6vw,46px)] text-balance">
          <TrackedLink href={href} {...track} className="o3-title no-underline text-ink">
            {p.title}
          </TrackedLink>
        </h3>
        <p className="m-0 font-serif italic leading-[1.45] text-[16px] md:text-[18px] text-sub text-pretty">
          {p.tagline}
        </p>
        <ul className="list-none p-0 m-0 mt-6 md:mt-7 grid gap-3">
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
      </div>

      {p.metrics && p.metrics.length > 0 && (
        <dl
          className={`m-0 grid border-t border-b border-ink divide-x divide-rule lg:row-start-2 ${pictureCol}`}
          style={{ gridTemplateColumns: `repeat(${p.metrics.length}, minmax(0, 1fr))` }}
        >
          {p.metrics.map((m) => (
            <div key={m.k} className="flex flex-col-reverse justify-end py-4 px-3 md:px-4 first:pl-0">
              <dt className="mt-2 font-mono text-[11px] leading-[1.4] text-sub">{m.k}</dt>
              <dd className="m-0 font-serif font-normal leading-none text-ink text-[clamp(23px,3.4vw,34px)] tracking-[-0.5px]">
                {m.v}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div
        className={`flex flex-col sm:max-lg:flex-row sm:max-lg:items-baseline gap-x-8 gap-y-3 font-mono text-[11px] leading-[1.7] lg:row-start-2 ${textCol}`}
      >
        <Separated items={p.tech} className="text-sub" />
        <TrackedLink
          href={href}
          {...track}
          aria-label={`Read the case study: ${p.title}`}
          className="o3-link shrink-0 self-start sm:max-lg:ml-auto text-accent text-[12px] whitespace-nowrap"
        >
          Read the case study →
        </TrackedLink>
      </div>
    </article>
  );
}

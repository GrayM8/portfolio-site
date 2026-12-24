import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink, Github, Play } from "lucide-react";
import {
  PORTFOLIO,
  type AnyProject,
  type Metric,
  type RepoRef,
} from "@/data/portfolio";
import { EditorialFooter } from "@/components/editorial/EditorialFooter";
import { EditorialHeader } from "@/components/editorial/EditorialHeader";
import { FeatureTile } from "@/components/editorial/FeatureTile";
import { PAD, StatusMark, WRAP } from "@/components/editorial/shared";
import { TrackedLink } from "@/components/editorial/TrackedLink";
import { FigureCaption } from "@/components/media/FigureCaption";
import { FilmPlayer } from "@/components/media/FilmPlayer";
import { Lightbox, LightboxButton, LightboxSurface } from "@/components/media/Lightbox";
import { VideoPlayback, VideoToggle } from "@/components/media/LoopVideo";
import { ProjectFigure } from "@/components/media/ProjectFigure";
import { ProjectViewed } from "@/components/media/ProjectViewed";
import { SlideDeck } from "@/components/media/SlideDeck";

/** Section heads, notes and prose share this grid, so text lines up beside the numerals. */
const MARGIN_GRID = "grid grid-cols-[36px_1fr] md:grid-cols-[80px_1fr] gap-x-4 md:gap-x-6";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
function toRoman(n: number): string {
  return ROMAN[n - 1] ?? String(n);
}

const pad = (n: number) => String(n).padStart(2, "0");

function normalizeUrl(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

type ProjectLink = { type: "live" | "film" | "deck" | "repo" | "page"; label: string; url: string };

/** The public site or demo first, if there is one, then all of `repos`, which may include a page that is not on GitHub. */
function linksOf(p: AnyProject): ProjectLink[] {
  const live = p.linkLabel ?? (p.status === "Archived" ? "View archived demo" : "Visit live");
  const repos: RepoRef[] = p.repos?.length
    ? p.repos
    : p.repo
      ? [{ label: "Source", url: p.repo }]
      : [];
  return [
    ...(p.link ? [{ type: "live" as const, label: live, url: normalizeUrl(p.link) }] : []),
    ...(p.film ? [{ type: "film" as const, label: "Watch the video", url: "#video" }] : []),
    ...(p.deck ? [{ type: "deck" as const, label: "See the slides", url: "#slides" }] : []),
    ...repos.map(({ label, url }) => ({
      type: /^(https?:\/\/)?github\.com\//.test(url) ? ("repo" as const) : ("page" as const),
      label,
      url: normalizeUrl(url),
    })),
  ];
}

/**
 * Sized to the title's own column: about 15 letters to a line, and never so
 * large that the longest word, say "pitlanesystems.com", does not fit.
 */
function titleSize(title: string): string {
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length)) + 1;
  // 0.56em is the average width of a letter in the title face, rounded up.
  const word = (100 / (longest * 0.56)).toFixed(2);
  return `min(clamp(40px, 7vw, 84px), max(40px, 11.5cqi), max(24px, ${word}cqi))`;
}

/** A drop cap needs lines to sit beside, so a short overview goes without. */
function dropCap(overview: string): string {
  if (overview.length < 300) return "";
  return /^[TUVWY]/.test(overview) ? "pd-dropcap pd-dropcap-wide" : "pd-dropcap";
}

const lineup: AnyProject[] = [
  ...PORTFOLIO.featured,
  ...PORTFOLIO.projects.filter((p): p is typeof p & { slug: string } => Boolean(p.slug)),
];

/** Organizations and fields that tie projects together, found in their own text. */
const THREADS = [/longhorn racing/i, /pitlane/i, /sim racing/i];

function threadsOf(p: AnyProject): RegExp[] {
  const text = [p.title, p.tagline, p.overview].join(" ");
  return THREADS.filter((thread) => thread.test(text));
}

/** "Next.js 16" and "Next.js" are the same technology. */
const techOf = (p: AnyProject) => p.tech.map((t) => t.replace(/\s+v?\d+$/, ""));

function relatedTo(project: AnyProject): AnyProject[] {
  const threads = threadsOf(project);
  const tech = techOf(project);
  const score = (p: AnyProject) => {
    const shared = threadsOf(p).filter((t) => threads.includes(t)).length;
    // A technology counts for less the more projects use it: TypeScript links everything.
    const overlap = techOf(p)
      .filter((t) => tech.includes(t))
      .reduce((sum, t) => sum + 2 / lineup.filter((q) => techOf(q).includes(t)).length, 0);
    // Featured work wins over a weak link, the lead project most of all.
    const rank = PORTFOLIO.featured.findIndex((f) => f.slug === p.slug);
    const featured = rank < 0 ? 0 : 3 - rank * 0.5;
    return shared * 3 + overlap + featured - (p.status === "Archived" || p.status === "Paused" ? 2 : 0);
  };
  return lineup
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({ p, score: score(p) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ p }) => p)
    .sort((a, b) => lineup.indexOf(a) - lineup.indexOf(b));
}

export function ProjectDetail({ project }: { project: AnyProject }) {
  const { slug, title } = project;
  const hasHero = Boolean(project.image || project.video);
  const heroCaption = [project.imageCaption, project.imageCredit].filter(Boolean).join(" ");
  const links = linksOf(project);
  const notes = project.detailBullets ?? [];
  const metrics = project.metrics ?? [];
  const related = relatedTo(project);

  // The first figure follows the overview, and the rest are spread evenly through the notes.
  const [overviewFigure, ...noteFigures] = (project.figures ?? []).map((figure, i) => (
    <ProjectFigure key={figure.src} figure={figure} number={i + (heroCaption ? 2 : 1)} />
  ));
  const groupSize = Math.max(1, Math.ceil(notes.length / (noteFigures.length + 1)));

  const sections = [
    project.overview ? "overview" : null,
    notes.length > 0 ? "notes" : null,
    project.film ? "film" : null,
    project.deck ? "deck" : null,
  ].filter(Boolean);
  const numeral = (name: string) => `${toRoman(sections.indexOf(name) + 1)}.`;

  const hero = (
    <div className="mb-5 md:mb-6" style={{ perspective: "1200px" }}>
      <FeatureTile
        p={{
          title,
          image: project.image,
          imageAlt: project.imageAlt,
          video: project.video,
          poster: project.poster,
        }}
        isEven={false}
        eager
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-paper text-ink font-sans text-[14px] leading-[1.55]">
      <style>{`
        @layer components {
          .pd-soft { color: color-mix(in srgb, var(--ink) 82%, var(--bg)); }
          .pd-code { font-family: var(--font-mono); font-size: .86em; font-style: normal; padding: .12em .32em; background: color-mix(in srgb, var(--ink) 9%, transparent); overflow-wrap: anywhere; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
          .pd-btn { transition: background-color .2s ease, border-color .2s ease, color .2s ease; }
          .pd-btn-primary { background: var(--ink); color: var(--bg); border-color: var(--ink); }
          .pd-btn-primary:hover { background: var(--accent); border-color: var(--accent); }
          .pd-btn-secondary { color: var(--ink); border-color: var(--rule); }
          .pd-btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
          .pd-crumb { color: var(--sub); transition: color .2s ease; }
          .pd-crumb:hover { color: var(--accent); }
          .pd-crumb:hover svg { transform: translateX(-2px); }
          .pd-crumb svg { transition: transform .2s ease; }
        }
        .pd-dropcap::first-letter {
          float: left;
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 300;
          font-size: 5em;
          line-height: 0.82;
          padding-top: 6px;
          padding-right: .15em;
          color: var(--accent);
        }
        /* These lean past their own width on the right and start late on the left. */
        .pd-dropcap-wide::first-letter { margin-left: -.1em; padding-right: .25em; }
      `}</style>

      <ProjectViewed slug={slug} title={title} status={project.status} year={project.year} />
      <EditorialHeader />

      <main id="main" tabIndex={-1}>
        <header className={`${WRAP} ${PAD} pt-10 pb-12 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20`}>
          <Link
            href="/#index"
            className="pd-crumb inline-flex items-center gap-2 py-2 -mt-2 mb-6 md:mb-8 font-mono text-[11px] uppercase tracking-widest"
          >
            <ArrowLeft size={12} strokeWidth={1.75} aria-hidden />
            <span>Back to index</span>
          </Link>

          <div
            className={`grid gap-10 lg:gap-14 items-start ${
              hasHero ? "grid-cols-1 lg:grid-cols-[1.3fr_1fr]" : "grid-cols-1"
            }`}
          >
            <div className="min-w-0 [container-type:inline-size]">
              <p className="m-0 mb-4 md:mb-5 flex flex-wrap items-center gap-x-3 font-mono text-[11px] uppercase tracking-[0.15em] text-sub">
                <StatusMark status={project.status} />
                <span aria-hidden>/</span>
                <span>{project.year}</span>
              </p>
              <h1
                className="font-serif font-normal m-0 text-balance [overflow-wrap:anywhere]"
                style={{
                  fontSize: titleSize(title),
                  lineHeight: 0.98,
                  letterSpacing: "-0.02em",
                }}
              >
                {title}
                <span aria-hidden className="text-accent">
                  .
                </span>
              </h1>
              <p className="font-serif italic m-0 mt-5 md:mt-6 max-w-[56ch] text-pretty text-[18px] md:text-[20px] leading-[1.4] text-sub">
                {project.tagline}
              </p>

              {links.length > 0 && (
                <div className="flex flex-wrap gap-2.5 md:gap-3 mt-7 md:mt-8 font-mono text-[11px] uppercase tracking-widest">
                  {links.map(({ type, label, url }) => (
                    <TrackedLink
                      key={url}
                      href={url}
                      event="project_link_clicked"
                      data={{
                        project_slug: slug,
                        project_title: title,
                        link_type: type,
                        link_label: label,
                        link_url: url,
                      }}
                      className={`pd-btn ${
                        type === "live" || (/film|deck/.test(type) && !project.link)
                          ? "pd-btn-primary"
                          : "pd-btn-secondary"
                      } inline-flex items-center gap-2 px-4 py-2.5 border no-underline`}
                    >
                      {type === "repo" ? (
                        <Github size={13} strokeWidth={1.75} aria-hidden />
                      ) : type === "film" ? (
                        <Play size={13} strokeWidth={1.75} aria-hidden />
                      ) : type === "deck" ? (
                        <ArrowDown size={13} strokeWidth={1.75} aria-hidden />
                      ) : (
                        <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
                      )}
                      <span>{label}</span>
                      {type === "repo" && <span className="sr-only">&nbsp;on GitHub</span>}
                    </TrackedLink>
                  ))}
                </div>
              )}
              {project.linkNote && (
                <p className="m-0 mt-3 font-mono text-[11px] text-sub">
                  {project.linkNote}
                </p>
              )}
            </div>

            {hasHero && (
              <figure className="m-0 w-full">
                {project.video ? (
                  <VideoPlayback>
                    {hero}
                    <FigureCaption number={heroCaption ? 1 : undefined} text={heroCaption}>
                      <VideoToggle />
                    </FigureCaption>
                  </VideoPlayback>
                ) : (
                  <Lightbox
                    src={project.image!}
                    alt={project.imageAlt ?? title}
                    caption={heroCaption}
                  >
                    <LightboxSurface>{hero}</LightboxSurface>
                    <FigureCaption number={heroCaption ? 1 : undefined} text={heroCaption}>
                      <LightboxButton />
                    </FigureCaption>
                  </Lightbox>
                )}
              </figure>
            )}
          </div>
        </header>

        <Metrics metrics={metrics} />

        <div className="border-t border-b border-rule bg-card">
          <div
            className={`${WRAP} ${PAD} py-4 md:py-5 flex flex-col sm:flex-row gap-x-6 gap-y-3 sm:items-baseline`}
          >
            <h2 className="o3-kicker m-0 font-normal shrink-0">Stack</h2>
            <ul className="list-none p-0 m-0 flex flex-wrap gap-2 font-mono text-[11px]">
              {project.tech.map((t) => (
                <li key={t} className="px-2 py-0.5 border border-rule">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`${WRAP} ${PAD} py-14 md:py-20`}>
          <div className="mx-auto max-w-[960px] grid grid-cols-1 gap-16 md:gap-24">
            {project.overview && (
              <section>
                <SectionHead roman={numeral("overview")} kicker="Summary" title="Overview" />
                <p className={`${dropCap(project.overview)} font-serif text-[18px] md:text-[20px] leading-[1.6] m-0 mt-7 md:mt-9 md:ml-[104px] text-pretty`}>
                  <Rich text={project.overview} />
                </p>
              </section>
            )}

            {overviewFigure}

            {notes.length > 0 && (
              <section>
                <SectionHead roman={numeral("notes")} kicker="In detail" title="Engineering notes" />
                {Array.from({ length: noteFigures.length + 1 }, (_, g) => (
                  <Fragment key={g}>
                    <Notes
                      notes={notes.slice(g * groupSize, (g + 1) * groupSize)}
                      first={g * groupSize + 1}
                    />
                    {noteFigures[g] && <div className="my-8 md:my-12">{noteFigures[g]}</div>}
                  </Fragment>
                ))}
              </section>
            )}

            {notes.length === 0 && noteFigures}

            {project.film && (
              <section id="video" className="min-w-0 scroll-mt-20">
                <SectionHead roman={numeral("film")} kicker="Watch" title={project.film.title} />
                <div className="mt-6 md:mt-8">
                  <FilmPlayer film={project.film} slug={slug} />
                </div>
              </section>
            )}

            {project.deck && (
              <section id="slides" className="min-w-0 scroll-mt-20">
                <SectionHead roman={numeral("deck")} kicker="Presentation" title={project.deck.title} />
                <div className="mt-6 md:mt-8">
                  <SlideDeck deck={project.deck} slug={slug} />
                </div>
              </section>
            )}

            {sections.length === 0 && (
              <p className="font-serif italic text-center text-[17px] py-8 m-0 text-sub">
                Write-up forthcoming.
              </p>
            )}
          </div>
        </div>

        <section className="border-t border-rule">
          <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
            <div className="mb-5 md:mb-6 flex items-center gap-3">
              <h2 className="o3-kicker m-0 font-normal">Other work</h2>
              <span aria-hidden className="flex-1 h-px bg-rule" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((r, i) => (
                <RelatedCard key={r.slug} p={r} from={slug} position={i} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter />
    </div>
  );
}

const METRIC_COLUMNS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

/** A row per figure on a phone, where long values would not fit side by side; columns above that. */
function Metrics({ metrics }: { metrics: Metric[] }) {
  if (metrics.length === 0) return null;
  return (
    <section className="border-t border-ink bg-card">
      <div className={`${WRAP} ${PAD} pt-7 pb-3 md:pt-9 md:pb-9`}>
        <h2 className="o3-kicker m-0 mb-2 md:mb-6 font-normal">By the numbers</h2>
        <dl
          className={`m-0 grid grid-cols-1 md:gap-x-8 md:gap-y-8 ${
            METRIC_COLUMNS[metrics.length] ?? "md:grid-cols-4"
          }`}
        >
          {metrics.map((m) => (
            <div
              key={m.k}
              className="flex justify-between items-baseline gap-6 py-3 border-t border-rule first:border-t-0 md:flex-col-reverse md:justify-end md:items-start md:gap-3 md:py-1 md:pl-6 md:border-t-0 md:border-l md:first:border-l md:first:border-rule"
            >
              <dt className="font-mono text-[11px] leading-[1.5] uppercase tracking-widest text-sub">
                {m.k}
              </dt>
              <dd
                className="m-0 shrink-0 md:shrink font-serif leading-none"
                style={{ fontSize: "clamp(30px, 4.4vw, 60px)", letterSpacing: "-0.02em" }}
              >
                {m.v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function SectionHead({
  roman,
  kicker,
  title,
}: {
  roman: string;
  kicker: string;
  title: string;
}) {
  return (
    <div className={`${MARGIN_GRID} items-baseline border-b border-ink pb-4 md:pb-5`}>
      <div
        aria-hidden
        className="font-serif italic font-light leading-[0.9] text-accent"
        style={{ fontSize: "clamp(28px, 5vw, 48px)" }}
      >
        {roman}
      </div>
      <div>
        <div className="o3-kicker">{kicker}</div>
        <h2
          className="font-serif font-normal m-0 mt-1"
          style={{ fontSize: "clamp(28px, 5vw, 44px)", lineHeight: 1, letterSpacing: "-0.02em" }}
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

/** Notes are written "Short title: body". */
const NOTE = /^([^:]{1,60}): (.+)$/;

function Notes({ notes, first }: { notes: string[]; first: number }) {
  if (notes.length === 0) return null;
  return (
    <ol className="list-none p-0 m-0" start={first}>
      {notes.map((note, i) => {
        const [, heading, body] = note.match(NOTE) ?? [null, null, note];
        return (
          <li
            key={i}
            className={`${MARGIN_GRID} items-baseline py-5 md:py-6 border-b border-rule`}
          >
            <span aria-hidden className="font-mono text-[12px] text-accent">
              {pad(first + i)}
            </span>
            <div className="min-w-0 max-w-[70ch] text-[15px] md:text-[16px] leading-[1.65]">
              {heading && (
                <p className="m-0 mb-1.5 font-serif font-medium text-[18px] md:text-[20px] leading-[1.35] text-pretty">
                  <Rich text={heading} />
                </p>
              )}
              <p
                className={`pd-soft m-0 text-pretty ${
                  heading && !body.startsWith("`") ? "first-letter:uppercase" : ""
                }`}
              >
                <Rich text={body} />
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RelatedCard({ p, from, position }: { p: AnyProject; from: string; position: number }) {
  return (
    <article className="o3-tile relative flex flex-col border border-rule bg-card p-5">
      <div className="mb-2.5 flex flex-wrap items-center gap-x-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-sub">
        <StatusMark status={p.status} />
        <span aria-hidden>/</span>
        <span>{p.year}</span>
      </div>
      <h3 className="m-0 font-serif font-normal text-[21px] leading-[1.15]">
        <TrackedLink
          href={`/projects/${p.slug}`}
          event="project_card_clicked"
          data={{
            project_slug: p.slug,
            project_title: p.title,
            project_status: p.status,
            card_type: "related",
            from_project: from,
            position,
          }}
          className="o3-cardlink o3-title"
        >
          {p.title}
        </TrackedLink>
      </h3>
      <p className="m-0 mt-1.5 mb-4 font-serif italic text-[14px] leading-[1.45] text-sub">
        {p.tagline}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 font-mono text-[11px] text-sub">
        <span>{p.tech.slice(0, 3).join(" · ")}</span>
        <ArrowRight size={13} strokeWidth={1.75} aria-hidden className="shrink-0" />
      </div>
    </article>
  );
}

/** Portfolio text with its two inline marks: `code` and *emphasis*. */
function Rich({ text }: { text: string }): ReactNode {
  return text.split(/(`[^`]+`|\*[^*\s][^*]*\*)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const inner = part.slice(1, -1);
    return part[0] === "`" ? (
      <code
        key={i}
        // Break long paths, but keep a short token such as `#[serde(rename)]` whole.
        className={`pd-code ${inner.length <= 24 ? "whitespace-nowrap" : ""}`}
      >
        {inner}
      </code>
    ) : (
      <em key={i}>{inner}</em>
    );
  });
}

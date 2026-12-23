import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import {
  PORTFOLIO,
  type AnyProject,
  type Metric,
  type ProjectStatus,
  type RepoRef,
} from "@/data/portfolio";
import { EditorialFooter } from "@/components/editorial/EditorialFooter";
import { EditorialHeader } from "@/components/editorial/EditorialHeader";
import { FeatureTile } from "@/components/editorial/FeatureTile";
import { ProjectLink, ProjectViewed } from "@/components/media/ProjectAnalytics";
import { ProjectFigure } from "@/components/media/ProjectFigure";

const WRAP = "mx-auto w-full max-w-[1440px]";
const PAD = "px-5 sm:px-8 md:px-10 lg:px-12";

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

function reposOf(p: AnyProject): RepoRef[] {
  if (p.repos?.length) return p.repos;
  return p.repo ? [{ label: "Source", url: p.repo }] : [];
}

/** Longest title word sets the type size, so "pitlanesystems.com" fits its column at any width. */
function titleSize(title: string): string {
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length)) + 1;
  // 0.56em is the average width of a letter in the title face, rounded up.
  return `min(clamp(40px, 7vw, 84px), max(24px, ${(100 / (longest * 0.56)).toFixed(2)}cqi))`;
}

/**
 * Splits a long point into its claim and the evidence after it, at the first
 * colon or dash outside brackets and code, or else after a short first
 * sentence. A short point is all claim; a long one with no such break is all
 * evidence.
 */
function splitPoint(text: string): { claim?: string; rest?: string } {
  let depth = 0;
  let inCode = false;
  for (let i = 0; i < Math.min(text.length, 150); i++) {
    const ch = text[i];
    if (ch === "`") inCode = !inCode;
    if (inCode) continue;
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth > 0) continue;
    const mark = text.slice(i).match(/^(: | — |\. (?=[A-Z`]))/)?.[0];
    if (mark) {
      return {
        claim: text.slice(0, i) + (mark === ". " ? "." : ""),
        rest: text.slice(i + mark.length),
      };
    }
  }
  return text.length <= 200 ? { claim: text } : { rest: text };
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
    return (
      shared * 3 +
      overlap +
      (PORTFOLIO.featured.some((f) => f.slug === p.slug) ? 2 : 0) -
      (p.status === "Archived" || p.status === "Paused" ? 2 : 0)
    );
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
  const repos = reposOf(project);
  const highlights = project.bullets ?? [];
  const notes = project.detailBullets ?? [];
  const metrics = project.metrics ?? [];
  const related = relatedTo(project);

  // The first figure follows the overview, the second the highlights, and the
  // rest are spread evenly through the notes.
  const figures = (project.figures ?? []).map((figure, i) => (
    <ProjectFigure key={figure.src} figure={figure} number={i + (hasHero ? 2 : 1)} />
  ));
  const [overviewFigure] = figures;
  const highlightsFigure = highlights.length > 0 ? figures[1] : undefined;
  const noteFigures = figures.slice(highlightsFigure ? 2 : 1);
  const groupSize = Math.max(1, Math.ceil(notes.length / (noteFigures.length + 1)));

  const sections = [
    project.overview ? "overview" : null,
    highlights.length > 0 ? "highlights" : null,
    notes.length > 0 ? "notes" : null,
  ].filter(Boolean);
  const numeral = (name: string) => `${toRoman(sections.indexOf(name) + 1)}.`;

  return (
    <div className="pd-page min-h-screen bg-[color:var(--bg)] text-[color:var(--ink)] font-sans text-[14px] leading-[1.55]">
      <style>{`
        @layer components {
          .pd-kicker { font-family: var(--font-mono); font-size: 11px; line-height: 1.5; letter-spacing: 2px; text-transform: uppercase; color: var(--sub); }
          .pd-soft { color: color-mix(in srgb, var(--ink) 82%, var(--bg)); }
          .pd-code { font-family: var(--font-mono); font-size: .86em; font-style: normal; padding: .12em .32em; background: color-mix(in srgb, var(--ink) 9%, transparent); overflow-wrap: anywhere; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
          .pd-card { transition: border-color .2s ease; }
          .pd-card:hover { border-color: var(--accent); }
          .pd-card:hover .pd-card-title { color: var(--accent); }
          .pd-card:hover .pd-card-arrow { transform: translateX(4px); color: var(--accent); }
          .pd-card-title { transition: color .2s ease; }
          .pd-card-arrow { transition: transform .25s ease, color .2s ease; }
          .pd-btn { transition: background-color .2s ease, border-color .2s ease, color .2s ease; }
          .pd-btn-primary { background: var(--ink); color: var(--bg); border-color: var(--ink); }
          .pd-btn-primary:hover { background: var(--accent); border-color: var(--accent); }
          .pd-btn-secondary { color: var(--ink); border-color: var(--rule); }
          .pd-btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
          .pd-crumb { color: var(--sub); transition: color .2s ease; }
          .pd-crumb:hover { color: var(--accent); }
          .pd-crumb:hover svg { transform: translateX(-2px); }
          .pd-crumb svg { transition: transform .2s ease; }
          .pd-page main a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
          @media (prefers-reduced-motion: reduce) {
            .pd-page main a, .pd-page main a * { transition: none; transform: none !important; }
          }
        }
        .pd-dropcap::first-letter {
          float: left;
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 300;
          font-size: 5em;
          line-height: 0.82;
          padding-right: 14px;
          padding-top: 6px;
          color: var(--accent);
        }
      `}</style>

      <ProjectViewed slug={slug} title={title} status={project.status} year={project.year} />
      <EditorialHeader />

      <main id="main">
        <header className={`${WRAP} ${PAD} pt-10 pb-12 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20`}>
          <Link
            href="/#index"
            className="pd-crumb inline-flex items-center gap-2 mb-8 md:mb-10 font-mono text-[11px] uppercase tracking-widest"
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
              <p className="pd-kicker m-0 mb-4 md:mb-5">
                <Status status={project.status} />
                <span aria-hidden className="mx-3 text-[color:var(--rule)]">
                  /
                </span>
                {project.year}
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
                <span aria-hidden className="text-[color:var(--accent)]">
                  .
                </span>
              </h1>
              <p className="font-serif italic m-0 mt-5 md:mt-6 max-w-[56ch] text-pretty text-[18px] md:text-[20px] leading-[1.4] text-[color:var(--sub)]">
                {project.tagline}
              </p>

              {(project.link || repos.length > 0) && (
                <div className="flex flex-wrap gap-2.5 md:gap-3 mt-7 md:mt-8 font-mono text-[11px] uppercase tracking-widest">
                  {project.link && (
                    <PrimaryLink project={project} href={normalizeUrl(project.link)} />
                  )}
                  {repos.map((repo) => (
                    <ProjectLink
                      key={repo.url}
                      slug={slug}
                      title={title}
                      type="repo"
                      label={repo.label}
                      href={normalizeUrl(repo.url)}
                      className="pd-btn pd-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 border no-underline"
                    >
                      <Github size={13} strokeWidth={1.75} aria-hidden />
                      <span>{repo.label}</span>
                      <span className="sr-only">on GitHub</span>
                    </ProjectLink>
                  ))}
                </div>
              )}
              {project.linkNote && (
                <p className="m-0 mt-3 font-mono text-[11px] text-[color:var(--sub)]">
                  {project.linkNote}
                </p>
              )}
            </div>

            {hasHero && (
              <figure className="m-0 w-full" style={{ perspective: "1200px" }}>
                <FeatureTile
                  p={project}
                  isEven={false}
                  label={`FIG. 01 · ${slug}`}
                  eager
                  videoControls
                />
                {project.imageCredit && (
                  <figcaption className="mt-6 font-mono text-[11px] text-[color:var(--sub)]">
                    {project.imageCredit}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </header>

        <Metrics metrics={metrics} />

        <div className="border-t border-b border-[color:var(--rule)] bg-[color:var(--card)]">
          <div
            className={`${WRAP} ${PAD} py-4 md:py-5 flex flex-col sm:flex-row gap-x-6 gap-y-3 sm:items-baseline`}
          >
            <h2 className="pd-kicker m-0 font-normal shrink-0">Stack</h2>
            <ul className="list-none p-0 m-0 flex flex-wrap gap-2 font-mono text-[11px]">
              {project.tech.map((t) => (
                <li key={t} className="px-2 py-0.5 border border-[color:var(--rule)]">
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
                <p className="pd-dropcap font-serif text-[18px] md:text-[20px] leading-[1.6] m-0 mt-7 md:mt-9 md:ml-[104px] text-pretty">
                  <Rich text={project.overview} />
                </p>
              </section>
            )}

            {overviewFigure}

            {highlights.length > 0 && (
              <section>
                <SectionHead
                  roman={numeral("highlights")}
                  kicker="Breakdown"
                  title="Highlights"
                />
                <ul
                  className={`list-none p-0 m-0 mt-7 md:mt-9 grid grid-cols-1 gap-7 md:gap-8 ${
                    highlights.length % 3 === 0 ? "md:grid-cols-3" : "md:grid-cols-2"
                  }`}
                >
                  {highlights.map((b, i) => (
                    <li
                      key={i}
                      className="border-t-2 border-[color:var(--accent)] pt-4 font-serif text-[17px] leading-[1.5] text-pretty"
                    >
                      <Rich text={b} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {highlightsFigure}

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

            {sections.length === 0 && (
              <p className="font-serif italic text-center text-[17px] py-8 m-0 text-[color:var(--sub)]">
                Write-up forthcoming.
              </p>
            )}
          </div>
        </div>

        <section className="border-t border-[color:var(--rule)]">
          <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
            <div className="mb-5 md:mb-6 flex items-center gap-3">
              <h2 className="pd-kicker m-0 font-normal">Other work</h2>
              <span aria-hidden className="flex-1 h-px bg-[color:var(--rule)]" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((r) => (
                <RelatedCard key={r.slug} p={r} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter />
    </div>
  );
}

/** Filled and in the accent color when people can use it today; hollow and quiet otherwise. */
function Status({ status }: { status: ProjectStatus }) {
  const running = status === "Live" || status === "In Service";
  return (
    <span className={running ? "text-[color:var(--accent)]" : undefined}>
      <span aria-hidden>{running ? "●" : "○"}</span> {status}
    </span>
  );
}

function PrimaryLink({ project, href }: { project: AnyProject; href: string }) {
  const label =
    project.linkLabel ?? (project.status === "Archived" ? "View archived demo" : "Visit live");
  return (
    <ProjectLink
      slug={project.slug}
      title={project.title}
      type="live"
      label={label}
      href={href}
      className="pd-btn pd-btn-primary inline-flex items-center gap-2 px-4 py-2.5 border no-underline"
    >
      <ExternalLink size={13} strokeWidth={1.75} aria-hidden />
      <span>{label}</span>
    </ProjectLink>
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
    <section className="border-t border-[color:var(--ink)] bg-[color:var(--card)]">
      <div className={`${WRAP} ${PAD} pt-7 pb-3 md:pt-9 md:pb-9`}>
        <h2 className="pd-kicker m-0 mb-2 md:mb-6 font-normal">By the numbers</h2>
        <dl
          className={`m-0 grid grid-cols-1 md:gap-x-8 md:gap-y-8 ${
            METRIC_COLUMNS[metrics.length] ?? "md:grid-cols-4"
          }`}
        >
          {metrics.map((m) => (
            <div
              key={m.k}
              className="flex justify-between items-baseline gap-6 py-3 border-t border-[color:var(--rule)] first:border-t-0 md:flex-col-reverse md:justify-end md:items-start md:gap-3 md:py-1 md:pl-6 md:border-t-0 md:border-l md:first:border-l md:first:border-[color:var(--rule)]"
            >
              <dt className="font-mono text-[11px] leading-[1.5] uppercase tracking-widest text-[color:var(--sub)]">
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
    <div className={`${MARGIN_GRID} items-baseline border-b border-[color:var(--ink)] pb-4 md:pb-5`}>
      <div
        aria-hidden
        className="font-serif italic font-light leading-[0.9] text-[color:var(--accent)]"
        style={{ fontSize: "clamp(28px, 5vw, 48px)" }}
      >
        {roman}
      </div>
      <div>
        <div className="pd-kicker">{kicker}</div>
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

function Notes({ notes, first }: { notes: string[]; first: number }) {
  if (notes.length === 0) return null;
  return (
    <ol className="list-none p-0 m-0" start={first}>
      {notes.map((note, i) => {
        const { claim, rest } = splitPoint(note);
        return (
          <li
            key={i}
            className={`${MARGIN_GRID} items-baseline py-5 md:py-7 border-b border-[color:var(--rule)]`}
          >
            <span aria-hidden className="font-mono text-[12px] text-[color:var(--accent)]">
              {pad(first + i)}
            </span>
            <div className="min-w-0 max-w-[70ch] text-[15px] md:text-[16px] leading-[1.65]">
              {claim && (
                <p className="m-0 font-serif font-medium text-[18px] md:text-[21px] leading-[1.35] text-pretty">
                  <Rich text={claim} />
                </p>
              )}
              {rest && (
                <p
                  className={`pd-soft m-0 text-pretty ${
                    claim ? `mt-2 ${rest.startsWith("`") ? "" : "first-letter:uppercase"}` : ""
                  }`}
                >
                  <Rich text={rest} />
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RelatedCard({ p }: { p: AnyProject }) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      className="pd-card flex flex-col border border-[color:var(--rule)] bg-[color:var(--card)] text-[color:var(--ink)] p-5 no-underline"
    >
      <div className="pd-kicker mb-2.5">
        <Status status={p.status} /> · {p.year}
      </div>
      <h3 className="pd-card-title m-0 font-serif font-normal text-[21px] leading-[1.15]">
        {p.title}
      </h3>
      <p className="m-0 mt-1.5 mb-4 font-serif italic text-[14px] leading-[1.45] text-[color:var(--sub)]">
        {p.tagline}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 font-mono text-[11px] text-[color:var(--sub)]">
        <span>{p.tech.slice(0, 3).join(" · ")}</span>
        <ArrowRight
          size={13}
          strokeWidth={1.75}
          aria-hidden
          className="pd-card-arrow shrink-0"
        />
      </div>
    </Link>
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

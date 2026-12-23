import type { Note } from "@/data/portfolio";
import { PAD, SpreadHead, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

const MAX_NOTES = 4;

export function NotesSection({ notes }: { notes: Note[] }) {
  const lead = notes.find((n) => n.lead) ?? notes[0];
  if (!lead) return null;
  const rest = notes.filter((n) => n !== lead).slice(0, MAX_NOTES - 1);
  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="border-b border-rule scroll-mt-12 bg-(--cover)"
    >
      <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
        <SpreadHead id="notes" sub="Announcements, releases, and open source." />
        <div
          className={`mt-8 md:mt-10 grid grid-cols-1 gap-x-14 gap-y-8 ${
            rest.length ? "lg:grid-cols-[1.35fr_1fr]" : ""
          }`}
        >
          <article className="o3-tile relative">
            <Kicker n={lead} />
            <h3 className="o3-title m-0 mt-3 font-serif font-normal leading-[1.06] tracking-[-0.02em] text-[clamp(28px,4.2vw,42px)] text-ink text-balance">
              <Title n={lead} lead />
            </h3>
            {lead.description && (
              <p className="m-0 mt-4 max-w-[620px] font-serif italic text-[16px] md:text-[17px] leading-[1.5] text-sub text-pretty">
                {lead.description}
              </p>
            )}
            <Meta n={lead} />
          </article>
          {rest.length > 0 && (
            <ul className="list-none m-0 p-0 divide-y divide-rule border-t border-rule lg:border-t-0">
              {rest.map((n) => (
                <li key={n.url ?? n.title} className="o3-tile relative py-5 lg:first:pt-0 last:pb-0">
                  <Kicker n={n} />
                  <h3 className="o3-title m-0 mt-2 font-serif font-normal text-[19px] md:text-[21px] leading-[1.22] text-ink text-pretty">
                    <Title n={n} />
                  </h3>
                  <Meta n={n} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function Kicker({ n }: { n: Note }) {
  return (
    <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-accent">
      {n.tag} · {n.date}
    </div>
  );
}

function Title({ n, lead = false }: { n: Note; lead?: boolean }) {
  if (!n.url) return n.title;
  return (
    <TrackedLink
      href={n.url}
      event="note_clicked"
      data={{
        note_title: n.title,
        note_tag: n.tag,
        note_date: n.date,
        is_lead: lead,
        is_external: true,
      }}
      className="o3-cardlink"
    >
      {n.title}
    </TrackedLink>
  );
}

function Meta({ n }: { n: Note }) {
  return (
    <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-sub">
      {n.read}
      {n.url && " · Read ↗"}
    </div>
  );
}

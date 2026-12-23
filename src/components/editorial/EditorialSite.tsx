import { Fragment } from "react";
import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { getProfile, type Profile } from "@/data/profile";
import { Cover } from "./Cover";
import { EditorialFooter } from "./EditorialFooter";
import { EditorialHeader } from "./EditorialHeader";
import { ExperienceList } from "./ExperienceList";
import { NotesSection } from "./NotesSection";
import { ProjectIndex } from "./ProjectIndex";
import { rolesAt } from "./roles";
import { SelectedWork } from "./SelectedWork";
import { OrgMark, PAD, Separated, SpreadHead, WRAP } from "./shared";
import { TrackedLink } from "./TrackedLink";

/** The home page. Rendered on the server; only the header, tiles and tracked links hydrate. */
export function EditorialSite({ nowIso }: { nowIso: string }) {
  const now = new Date(nowIso);
  const profile = getProfile(now);
  const roles = rolesAt(now);

  return (
    <div className="min-h-full bg-paper text-ink font-sans text-[14px] leading-[1.55]">
      <EditorialHeader homeRoute nowIso={nowIso} />
      <main id="main" tabIndex={-1} className="flex flex-col">
        <Cover profile={profile} roles={roles} />
        <Glance items={profile.glance} />
        <SelectedWork projects={PORTFOLIO.featured} />
        <Now items={profile.now} />
        <ProjectIndex projects={PORTFOLIO.projects} />
        <ExperienceList roles={roles} />
        <Schooling standing={profile.standing} />
        <NotesSection notes={PORTFOLIO.notes} />
        <Contact />
      </main>
      <EditorialFooter />
    </div>
  );
}

/** One line of figures under the cover. On a phone it follows the work instead. */
function Glance({ items }: { items: Profile["glance"] }) {
  return (
    <section aria-label="At a glance" className="border-b border-rule">
      <dl
        className={`${WRAP} ${PAD} m-0 py-7 md:py-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-5 lg:gap-x-6 gap-y-5`}
      >
        {items.map(({ v, k }) => (
          <div key={k} className="@container flex flex-col-reverse justify-end border-t border-ink pt-2.5">
            <dt className="mt-1.5 font-mono text-[11px] leading-[1.45] text-sub">{k}</dt>
            <dd className="m-0 font-serif font-normal text-ink leading-none tracking-[-0.02em] whitespace-nowrap text-[length:min(26px,12.8cqw)]">
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const NOW_COLUMNS: Record<number, string> = {
  1: "",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

function Now({ items }: { items: Profile["now"] }) {
  return (
    <section
      id="now"
      aria-labelledby="now-title"
      className="border-b border-rule scroll-mt-12 bg-soft"
    >
      <div className={`${WRAP} ${PAD} py-10 md:py-12`}>
        <SpreadHead id="now" sub={`Updated ${PORTFOLIO.updated}`} />
        <div
          className={`mt-7 md:mt-8 grid grid-cols-1 gap-x-10 gap-y-7 ${
            NOW_COLUMNS[items.length] ?? "sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {items.map((n, i) => (
            <div key={n.where}>
              <div className="font-mono text-[11px] uppercase tracking-[0.1em] mb-2.5 text-accent">
                {String(i + 1).padStart(2, "0")} · {n.where}
              </div>
              <p className="m-0 font-serif font-normal leading-[1.3] text-[18px] lg:text-[21px] text-ink text-pretty">
                {n.what}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Schooling({ standing }: { standing: string }) {
  const { education, skills } = PORTFOLIO;
  const year = standing.replace("-", " ");
  return (
    <section className="border-b border-rule" aria-label="Education and systems">
      <div
        className={`${WRAP} ${PAD} py-12 md:py-16 grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-14 lg:gap-12`}
      >
        <div id="education" className="scroll-mt-20 flex flex-col">
          <SpreadHead
            id="education"
            sub={`${year.charAt(0).toUpperCase()}${year.slice(1)} at UT Austin.`}
            compact
          />
          <div className="mt-6 pt-5 border-t border-ink">
            <div className="flex items-start gap-4">
              <OrgMark name={education.school} logo={education.logo} />
              <div className="flex-1 min-w-0">
                <h3 className="m-0 font-serif font-normal text-[22px] md:text-[25px] leading-[1.15] text-ink text-balance">
                  {education.school}
                </h3>
                <div className="mt-1 font-serif italic text-[15px] text-ink">
                  {education.degree}
                </div>
                <Separated
                  items={[education.period, education.location]}
                  className="mt-1.5 font-mono text-[11px] text-sub"
                />
              </div>
            </div>
            <div className="mt-7">
              <div className="o3-kicker mb-3">Coursework</div>
              <ul className="list-none p-0 m-0 grid sm:max-lg:grid-cols-2 gap-x-8 gap-y-1.5">
                {education.coursework.map((course, i) => (
                  <li
                    key={course}
                    className="grid grid-cols-[30px_1fr] items-baseline font-serif text-[15px] text-ink"
                  >
                    <span aria-hidden className="font-mono text-[11px] text-sub">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{course}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* Ends level with the taller stack list beside it. */}
          <figure className="m-0 mt-10 lg:mt-auto p-5 md:p-6 border-l-[3px] border-accent bg-soft">
            <blockquote className="m-0 font-serif italic text-[16px] md:text-[18px] leading-[1.5] text-ink text-pretty">
              “I optimize for tight feedback loops, clear abstractions, and durable
              software that ships fast and performs under pressure.”
            </blockquote>
            <figcaption className="o3-kicker mt-3">Gray, on how he works</figcaption>
          </figure>
        </div>
        <div id="systems" className="scroll-mt-20">
          <SpreadHead id="systems" sub="What I reach for when shipping." compact />
          <div className="mt-6">
            {Object.entries(skills).map(([cat, items]) => (
              <div
                key={cat}
                className="grid grid-cols-1 sm:grid-cols-[150px_1fr] md:grid-cols-[180px_1fr] gap-x-6 gap-y-1.5 py-4 border-t border-rule first:border-ink items-baseline"
              >
                <h3 className="m-0 font-serif italic font-normal text-[20px] md:text-[22px] text-ink">
                  {cat}
                </h3>
                <Separated items={items} className="[--gap:1.5em] font-serif text-[15px] leading-[1.6] text-ink" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const { email, github, linkedin, location } = PORTFOLIO;
const CONTACT = [
  { k: "email", v: email, href: `mailto:${email}`, Icon: Mail },
  { k: "github", v: github, href: `https://${github}`, Icon: Github },
  { k: "linkedin", v: linkedin, href: `https://${linkedin}`, Icon: Linkedin },
  {
    k: "location",
    v: location,
    href: `https://maps.google.com/?q=${encodeURIComponent(location)}`,
    Icon: MapPin,
  },
];

function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-12">
      <div className={`${WRAP} ${PAD} py-14 md:py-20`}>
        <div className="o3-kicker mb-5">Colophon · Contact</div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-10 lg:gap-16 items-end">
          <h2
            id="contact-title"
            className="font-serif font-normal m-0 text-ink leading-[0.95] tracking-[-0.025em] text-[clamp(44px,12.4vw,96px)] lg:text-[clamp(64px,6.7vw,96px)]"
          >
            <span className="italic font-light">Write,</span> and
            <br />
            <span className="whitespace-nowrap">
              I’ll write back<span className="text-accent">.</span>
            </span>
          </h2>
          <dl className="m-0 font-serif border-t border-rule">
            {CONTACT.map(({ k, v, href, Icon }) => (
              <div
                key={k}
                className="grid grid-cols-[76px_1fr] sm:grid-cols-[110px_1fr] py-3 border-b border-rule items-baseline gap-4"
              >
                <dt className="o3-kicker">{k}</dt>
                <dd className="m-0 min-w-0">
                  <TrackedLink
                    href={href}
                    event="contact_link_clicked"
                    data={{ platform: k }}
                    className="inline-flex max-w-full items-center gap-2.5 no-underline text-[14px] min-[420px]:text-[16px] md:text-[17px] text-ink transition-colors hover:text-accent"
                  >
                    <Icon size={14} strokeWidth={1.75} aria-hidden className="shrink-0 max-[379px]:hidden" />
                    <span className="o3-link min-w-0 [overflow-wrap:anywhere]">
                      {/* Where the narrowest phones may break it: before "@" or the last "/". */}
                      {v.split(/(?=@|\/[^/]*$)/).map((part, i) => (
                        <Fragment key={part}>
                          {i > 0 && <wbr />}
                          {part}
                        </Fragment>
                      ))}
                    </span>
                  </TrackedLink>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

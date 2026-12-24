/**
 * Everything the terminal prints about Gray, built once from the shared data
 * and an explicit `now`. The commands, the files behind `cat` and the boot
 * screen all read from here, so they cannot disagree.
 */
import { PORTFOLIO, type Experience, type IndexProject } from "@/data/portfolio";
import { getProfile } from "@/data/profile";
import { displayPeriod, formatStart, formatTenure, periodState, type RoleState } from "@/lib/tenure";
import {
  BLANK,
  item,
  pairs,
  prose,
  run,
  spaced,
  table,
  text,
  trim,
  type Line,
  type Span,
  type Text,
} from "./lines";

export type Group = "featured" | "active" | "archived";

export type ProjectEntry = {
  /** The slug, or one made from the title for projects without a page. */
  id: string;
  /** Path of the project page, when there is one. */
  page?: string;
  group: Group;
  project: IndexProject;
};

export type Unit = {
  /** Service name without the ".service" suffix. */
  name: string;
  role: Experience;
  state: RoleState;
  active: "enabled" | "active" | "inactive";
  when: string;
};

/** Slugs that moved. Old habits keep working. */
const RETIRED: Record<string, string> = { "pitlane-site": "pitlane" };

/** The stack he leads with. Each is shown only while the data backs it up. */
const CORE = ["C++", "Rust", "ROS 2", "TypeScript"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A URL without the parts nobody reads. */
export const bare = (url: string) =>
  url
    .replace(/^(https?:\/\/|mailto:)/, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");

export const absolute = (url: string) => (/^[a-z]+:/i.test(url) ? url : `https://${url}`);

export const link = (url: string, label = url.startsWith("/") ? url : bare(url)): Span => ({
  text: label,
  href: url.startsWith("/") ? url : absolute(url),
  tone: "blue",
});

/** An indented line without a list marker. */
const under = (value: Text, tone?: "muted") => item(value, { marker: "", tone });

function buildProjects(): ProjectEntry[] {
  const entry = (project: IndexProject, group: Group): ProjectEntry => ({
    id: project.slug ?? slugify(project.title),
    page: project.slug ? `/projects/${project.slug}` : undefined,
    group,
    project,
  });
  const indexed = PORTFOLIO.projects.map((p) =>
    entry(p, p.status === "Archived" ? "archived" : "active"),
  );
  return [
    ...PORTFOLIO.featured.map((p) => entry(p, "featured")),
    ...indexed.filter((e) => e.group === "active"),
    ...indexed.filter((e) => e.group === "archived"),
  ];
}

/** One service per role. Two roles at one organization become instances of it. */
function buildUnits(now: Date): Unit[] {
  const roles = PORTFOLIO.experience;
  const firstWord = (r: Experience) => slugify(r.title).split("-")[0];
  return roles.map((role) => {
    const org = slugify(role.org);
    const siblings = roles.filter((r) => slugify(r.org) === org);
    const clash = siblings.filter((r) => firstWord(r) === firstWord(role)).length > 1;
    const instance = clash ? slugify(role.title) : firstWord(role);
    const state = periodState(role, now);
    return {
      name: siblings.length > 1 ? `${org}@${instance}` : org,
      role,
      state,
      active: ({ upcoming: "enabled", current: "active", former: "inactive" } as const)[state],
      when: {
        upcoming: `starts ${formatStart(role)}`,
        current: formatTenure(role, now),
        former: role.period,
      }[state],
    };
  });
}

/** How many featured projects and roles use each listed technology. */
function countTech(): Map<string, number> {
  const listed = Object.entries(PORTFOLIO.skills)
    .filter(([category]) => category !== "Practices")
    .flatMap(([, names]) => names);
  // Longest first, so "ROS 2 Jazzy" counts as "ROS 2" and "Next.js 16" as "Next.js".
  const known = [...new Set([...CORE, ...listed])].sort((a, b) => b.length - a.length);
  const counts = new Map<string, number>(listed.map((name) => [name, 0]));
  const sources = [
    ...PORTFOLIO.featured.map((p) => p.tech),
    ...PORTFOLIO.experience.map((e) => e.skills),
  ];
  for (const names of sources) {
    const used = new Set<string>();
    for (const raw of names) {
      const name = known.find((k) => raw === k || raw.startsWith(`${k} `));
      if (name) used.add(name);
    }
    for (const name of used) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

export type Site = ReturnType<typeof buildSite>;

/** A command shown on the boot screen, with its output. */
export type BootStep = { command?: string; lines: Line[] };

export function buildSite(nowIso: string) {
  const now = new Date(nowIso);
  const P = { ...PORTFOLIO, ...getProfile(now) };
  const projects = buildProjects();
  const units = buildUnits(now);
  const tech = countTech();
  const core = CORE.filter((name) => tech.has(name));
  const education = P.education;

  const inGroup = (group: Group) => projects.filter((e) => e.group === group);

  /** Finds a project by slug, retired slug or file name; if asked, by an unambiguous part of one. */
  const findProject = (arg: string, opts: { partial?: boolean } = {}): ProjectEntry | undefined => {
    const id = arg
      .trim()
      .toLowerCase()
      .replace(/^(~\/|\.\/|\/)?projects\//, "")
      .replace(/\.md$/, "");
    const exact =
      projects.find((e) => e.id === id) ?? projects.find((e) => e.id === RETIRED[id]);
    const part = slugify(id);
    if (exact || !opts.partial || !part) return exact;
    const near = projects.filter((e) => e.id.includes(part) || slugify(e.project.title).includes(part));
    return near.length === 1 ? near[0] : undefined;
  };

  /** The slug. A click opens the case in place; as a plain link it goes to the page. */
  const projectRef = (e: ProjectEntry): Span => ({
    text: e.id,
    run: `case ${e.id}`,
    href: e.page,
    tone: e.group === "archived" ? "muted" : "accent",
  });

  // Widths come from every project, so columns line up across the groups.
  const width = (pick: (e: ProjectEntry) => string) =>
    Math.max(0, ...projects.map((e) => pick(e).length));
  const projectCols = [
    width((e) => e.id),
    width((e) => e.project.status),
    width((e) => e.project.year),
  ];
  const projectRows = (entries: ProjectEntry[]): Line[] =>
    entries.map((e) => ({
      t: "row",
      cols: projectCols,
      stack: true,
      tone: e.group === "archived" ? "muted" : undefined,
      cells: [
        projectRef(e),
        { text: e.project.status, tone: "muted" },
        { text: e.project.year, tone: "muted" },
        e.project.title,
      ],
    }));

  const projectIndex = (): Line[] =>
    trim(
      (["featured", "active", "archived"] as const).flatMap((group) => {
        const entries = inGroup(group);
        if (!entries.length) return [];
        const label = group[0].toUpperCase() + group.slice(1);
        return [
          text([{ text: label, tone: "strong" }, { text: ` · ${entries.length}`, tone: "muted" }]),
          ...projectRows(entries),
          BLANK,
        ];
      }),
    );

  const projectLinks = ({ page, project: p }: ProjectEntry): Array<[string, Text]> => {
    const repos = p.repos ?? (p.repo ? [{ label: "source", url: p.repo }] : []);
    const links: Array<[string, Text]> = [];
    if (page) links.push(["page", link(page)]);
    if (p.link) {
      const note = p.linkNote ? [{ text: `  ${p.linkNote}`, tone: "muted" as const }] : [];
      links.push([(p.linkLabel ?? "live").toLowerCase(), [link(p.link), ...note]]);
    }
    if (p.film) links.push(["video", link(p.film.src)]);
    if (p.deck) links.push(["slides", link(p.deck.pdf)]);
    for (const r of repos) links.push([r.label.toLowerCase(), link(r.url)]);
    return links;
  };

  const projectCase = (e: ProjectEntry): Line[] => {
    const p = e.project;
    const section = (label: string, lines: Line[]): Line[] =>
      lines.length ? [BLANK, text(label, "strong"), ...lines] : [];
    const media = [
      ...(p.video ? [link(p.video, `Video: ${p.imageAlt ?? p.title}`)] : []),
      ...(p.figures ?? []).map((f) => link(f.src, f.caption ?? f.alt)),
    ];
    return [
      text(p.title, "accent"),
      text(prose(p.tagline)),
      text(`${p.status} · ${p.year}`, "muted"),
      text(p.tech.join(" · "), "muted"),
      ...(p.overview ? [BLANK, text(prose(p.overview))] : []),
      ...section("Highlights", (p.bullets ?? []).map((b) => item(prose(b)))),
      ...section("Metrics", pairs((p.metrics ?? []).map((m) => [m.k, m.v]))),
      ...section("Details", (p.detailBullets ?? []).map((b) => item(prose(b)))),
      ...section("Figures", media.map((m) => item(m))),
      ...section("Links", pairs(projectLinks(e))),
    ];
  };

  const roleTiming = (role: Experience): string =>
    periodState(role, now) === "upcoming"
      ? `incoming, starts ${formatStart(role)}`
      : [displayPeriod(role, now), formatTenure(role, now)].filter(Boolean).join(" · ");

  const roleLines = (role: Experience, opts: { skills?: boolean } = {}): Line[] => [
    text([{ text: role.title, tone: "accent" }, `, ${role.org}`]),
    under(`${roleTiming(role)} · ${role.location}`, "muted"),
    ...role.bullets.map((b) => item(prose(b))),
    ...(opts.skills && role.skills.length ? [under(`[${role.skills.join(" · ")}]`, "muted")] : []),
    BLANK,
  ];

  /** The files behind `ls` and `cat`, by path from home. */
  const files: Record<string, () => Line[]> = {
    "README.md": () => [
      text(`${P.name}, ${P.role}`, "strong"),
      text(P.status),
      text(P.tagline, "muted"),
      BLANK,
      text([
        "This is the whole portfolio as a shell. Start with ",
        run("projects"),
        " or ",
        run("help"),
        ".",
      ]),
    ],
    "about.md": () => trim(P.about.flatMap((paragraph) => [text(prose(paragraph)), BLANK])),
    "contact.txt": () =>
      pairs([
        ["email", link(`mailto:${P.email}`)],
        ["github", link(P.github)],
        ["linkedin", link(P.linkedin)],
        ["location", P.location],
      ]),
    "education.md": () => [
      text(education.school, "accent"),
      text(education.degree),
      text(`${education.period} · ${education.location}`, "muted"),
      BLANK,
      text("Coursework", "strong"),
      ...education.coursework.map((course) => item(course)),
    ],
    "experience.md": () => trim(P.experience.flatMap((role) => roleLines(role, { skills: true }))),
    "notes.md": () =>
      trim(
        P.notes.flatMap((n) => [
          text(n.title, "accent"),
          under(`${n.date} · ${n.tag} · ${n.read}`, "muted"),
          ...(n.description ? [under(prose(n.description))] : []),
          ...(n.url ? [under(link(n.url))] : []),
          BLANK,
        ]),
      ),
    "now.txt": () => [
      ...table(
        P.now.map((n) => ({ cells: [{ text: n.where, tone: "accent" as const }, prose(n.what)] })),
        { stack: true },
      ),
      text(`updated ${P.updated}`, "muted"),
    ],
    "skills.txt": () =>
      pairs(
        Object.entries(P.skills).map(([category, names]) => [category, names.join(" · ")]),
        "accent",
      ),
  };
  for (const e of projects) files[`projects/${e.id}.md`] = () => projectCase(e);

  const unitRows = (states?: string[]): Line[] =>
    table(
      units
        .filter((u) => !states || states.includes(u.active))
        .map((u) => ({
          dot: ({ upcoming: "soon", current: "on", former: "off" } as const)[u.state],
          cells: [
            [
              { text: u.name, run: `systemctl status ${u.name}` },
              { text: ".service", tone: "muted" as const, wide: true },
            ],
            {
              text: u.active,
              tone: ({ upcoming: "blue", current: "green", former: "muted" } as const)[u.state],
            },
            { text: u.when, tone: "muted" as const },
            {
              text: `${u.role.title}, ${u.role.org.replace(/\s*\(.*?\)/g, "")}`,
              tone: u.state === "former" ? ("muted" as const) : undefined,
            },
          ],
        })),
      { stack: true },
    );

  // No-break spaces keep "Austin, TX" together on narrow phones.
  const place = P.location.replace(/ /g, "\u00a0");
  const nameLine = text([{ text: P.name, tone: "strong" }, ` · ${P.role} · ${place}`]);

  const whoami = (): Line[] => [nameLine, text(P.status, "accent"), text(P.tagline, "muted")];

  const cv = (): Line[] => [
    nameLine,
    text(P.status, "muted"),
    BLANK,
    text("Experience", "strong"),
    ...P.experience.flatMap((role) => roleLines(role)),
    text("Education", "strong"),
    text([{ text: education.degree, tone: "accent" }, `, ${education.school}`]),
    under(`${education.period} · ${education.location}`, "muted"),
  ];

  /** The core stack first, then whatever else is used most. */
  const stack = (): Line[] => {
    const uses = (name: string) => tech.get(name) ?? 0;
    const rest = [...tech.keys()]
      .filter((name) => uses(name) > 1 && !core.includes(name))
      .sort((a, b) => uses(b) - uses(a) || a.localeCompare(b))
      .slice(0, 8);
    const shown = [...core, ...rest];
    const max = Math.max(1, ...shown.map(uses));
    const labelWidth = Math.max(...shown.map((name) => name.length));
    return [
      ...shown.map(
        (label): Line => ({
          t: "bar",
          label,
          labelWidth,
          value: uses(label),
          max,
          tone: core.includes(label) ? "accent" : "muted",
        }),
      ),
      BLANK,
      text(
        [
          "Each bar counts the featured projects and roles that use it. ",
          run("skills"),
          " has the full list.",
        ],
        "muted",
      ),
    ];
  };

  /** The first screen: who he is, what he is doing, where to go next. */
  const boot = (): BootStep[] => {
    const login = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      weekday: "short",
      month: "short",
      day: "numeric",
    }).formatToParts(now);
    const part = (type: string) => login.find((p) => p.type === type)?.value ?? "";
    const first = projects[0] ? [run(`case ${projects[0].id}`)] : [];
    return [
      {
        lines: [
          text(`Last login: ${part("weekday")} ${part("month")} ${part("day")} on ttys001`, "muted"),
        ],
      },
      { command: "whoami", lines: whoami() },
      // `now` is worded for each stage of the year, so it is what the first screen shows.
      { command: `head -n ${P.now.length} now.txt`, lines: files["now.txt"]().slice(0, P.now.length) },
      { command: "ls projects", lines: [text(spaced(projects.map(projectRef)))] },
      {
        lines: [
          text("Type a command, or pick one:"),
          text(
            spaced([
              run("help"),
              run("projects"),
              ...first,
              run("experience"),
              run("neofetch"),
              run("contact"),
            ]),
          ),
        ],
      },
    ];
  };

  return {
    P,
    projects,
    units,
    core,
    files,
    inGroup,
    findProject,
    projectRef,
    projectRows,
    projectIndex,
    projectCase,
    unitRows,
    whoami,
    cv,
    stack,
    boot,
  };
}

/**
 * The command registry. `help`, `man`, `which` and Tab completion are all
 * generated from it, so a command added here is documented everywhere.
 */
import {
  findFile,
  isDir,
  listDir,
  resolvePath,
  type Place,
} from "./files";
import {
  BLANK,
  error,
  hasError,
  item,
  lineText,
  pairs,
  prose,
  rule,
  run,
  spaced,
  table,
  text,
  type Line,
  type Span,
  type Text,
} from "./lines";
import { absolute, bare, link, type ProjectEntry, type Site } from "./site";

export const HOME = "/home/gray";

export type Theme = "light" | "dark";

/** What a command may do to the page around it. */
export type Ports = {
  navigate: (path: string) => void;
  external: (url: string, target: string) => void;
  setTheme: (theme: Theme) => void;
  /** Facts only the browser knows. */
  browser: () => { host: string; size: string; next?: string; react: string };
};

export type Context = Place & {
  ports: Ports;
  theme: Theme;
  /** Oldest first, including the command being run. */
  history: string[];
  /** Output of the previous pipe stage. */
  stdin?: Line[];
  /** Set when the output goes into another command. */
  piped: boolean;
  clear: () => void;
  reboot: () => void;
};

export type Command = {
  name: string;
  group: "read" | "go" | "shell" | "fun";
  args?: string;
  summary: string;
  /** Extra lines for the manual page. */
  details?: string[];
  aliases?: string[];
  /** "brief": `help` only names it. "hidden": found by accident. */
  listed?: "brief" | "hidden";
  /** Candidates for the argument being typed. */
  complete?: (place: Place) => string[];
  run: (args: string[], ctx: Context) => Line[];
};

export const usage = (c: Command) => (c.args ? `${c.name} ${c.args}` : c.name);

// ---- helpers

const slugs = ({ site }: Place) => site.projects.map((e) => e.id);
const pages = ({ site }: Place) => site.projects.filter((e) => e.page).map((e) => e.id);
const names = () => COMMANDS.filter((c) => c.listed !== "hidden").map((c) => c.name);

/** What is in the working directory, then what is inside its folders. */
const fileNames = ({ site, cwd }: Place) => [
  ...listDir(site, cwd),
  ...(cwd ? [] : Object.keys(site.files).filter((f) => f.includes("/"))),
];

const split = (args: string[]) => ({
  flags: args.filter((a) => /^--?[a-z]/i.test(a)),
  rest: args.filter((a) => !/^--?[a-z]/i.test(a)),
});

/** Whether a short flag is present, alone or combined, as in `-la`. */
const has = (flags: string[], letter: string) =>
  flags.some((f) => new RegExp(`^-[a-z]*${letter}`, "i").test(f));

/** Reads a line count from `-n 3`, `-n3` or `-3`. */
function lineCount(args: string[]): { n: number; paths: string[] } {
  let n = 10;
  const paths: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const inline = /^-n?(\d+)$/.exec(args[i]);
    if (inline) n = Number(inline[1]);
    else if (args[i] === "-n") n = Math.max(0, parseInt(args[++i] ?? "", 10) || 0);
    else paths.push(args[i]);
  }
  return { n, paths };
}

function readFile(name: string, path: string, { site, cwd }: Place): Line[] {
  const file = findFile({ site, cwd }, path);
  if (file) return site.files[file]();
  const dir = resolvePath(cwd, path);
  if (dir !== null && isDir(site, dir)) return [error(`${name}: ${path}: Is a directory`)];
  const project = site.findProject(path);
  return project
    ? site.projectCase(project)
    : [error(`${name}: ${path}: No such file or directory`)];
}

/** Named files, or whatever the previous command printed. */
function input(name: string, paths: string[], ctx: Context): Line[] {
  if (paths.length) return paths.flatMap((p) => readFile(name, p, ctx));
  if (ctx.stdin) return ctx.stdin;
  return [
    error(`${name}: missing file operand`),
    text(["Try ", run("ls"), " to see the files."], "muted"),
  ];
}

/** A link to a file or folder. Paths are from home; folders end in "/". */
function fileRef(path: string, label: string): Span {
  return path.endsWith("/")
    ? { text: label, run: `ls ~/${path.slice(0, -1)}`, tone: "blue" }
    : { text: label, run: `cat ~/${path}` };
}

function noProject(name: string, arg: string, site: Site): Line[] {
  return [error(`${name}: no project called "${arg}"`), text(spaced(site.projects.map(site.projectRef)))];
}

function openProject(e: ProjectEntry, ctx: Context): Line[] {
  if (!e.page) {
    return [
      text(`${e.project.title} has no page of its own.`),
      text(["Try ", run(`case ${e.id}`), "."], "muted"),
    ];
  }
  ctx.ports.navigate(e.page);
  return [text(["opening ", link(e.page)])];
}

let lastPick = -1;
/** A random entry, never the same position twice in a row. */
function pick<T>(from: T[]): T {
  let i = Math.floor(Math.random() * from.length);
  if (i === lastPick) i = (i + 1) % from.length;
  lastPick = i;
  return from[i];
}

/** Breaks text into lines of at most `width` characters, splitting only words that are longer. */
function wrapWords(s: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of s.split(/\s+/).filter(Boolean)) {
    for (let rest = word; rest; rest = rest.slice(width)) {
      const part = rest.slice(0, width);
      if (line && line.length + 1 + part.length > width) {
        out.push(line);
        line = part;
      } else {
        line = line ? `${line} ${part}` : part;
      }
    }
  }
  return line ? [...out, line] : out;
}

/** Time since the first day of classes at UT Austin, in calendar units. */
function uptime(): string {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
  const [y, m, d] = day.split("-").map(Number);
  let months = (y - 2024) * 12 + (m - 8);
  let days = d - 26;
  if (days < 0) {
    months--;
    days += new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
  }
  const unit = (n: number, name: string) => (n ? [`${n} ${name}${n === 1 ? "" : "s"}`] : []);
  return [
    ...unit(Math.floor(months / 12), "year"),
    ...unit(months % 12, "month"),
    ...unit(days, "day"),
  ].join(", ");
}

/** Lets a typed apostrophe match the typographic one the copy uses. */
const anyApostrophe = (needle: string) => needle.replace(/['’]/g, "['’]");

function pattern(needle: string): RegExp {
  try {
    return new RegExp(anyApostrophe(needle), "i");
  } catch {
    // "c++" is a search, not a broken expression.
    const literal = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(anyApostrophe(literal), "i");
  }
}

/** Marks the first match in each plain part of a text line. */
function highlight(line: Line, re: RegExp): Line {
  if (line.t !== "text") return line;
  const spans = (Array.isArray(line.text) ? line.text : [line.text]).flatMap(
    (s): Array<string | Span> => {
      const hit = typeof s === "string" ? re.exec(s) : null;
      if (typeof s !== "string" || !hit?.[0]) return [s];
      const end = hit.index + hit[0].length;
      return [s.slice(0, hit.index), { text: hit[0], tone: "red" }, s.slice(end)];
    },
  );
  return { ...line, text: spans };
}

function listing(dir: string, entries: string[], long: boolean, { site, piped }: Context): Line[] {
  const path = (name: string) => (dir ? `${dir}/${name}` : name);
  if (long) {
    return table(
      entries.map((name) => {
        const folder = name.endsWith("/");
        const size = folder
          ? listDir(site, path(name).slice(0, -1)).length
          : site.files[path(name)]().map(lineText).join("\n").length;
        return {
          cells: [
            { text: folder ? "drwxr-xr-x" : "-rw-r--r--", tone: "muted" as const },
            { text: String(size).padStart(5), tone: "muted" as const },
            fileRef(path(name), name),
          ],
        };
      }),
    );
  }
  if (piped) return entries.map((name) => text(fileRef(path(name), name)));
  // Project files go by slug and in site order: the slug is what other commands take.
  const projects =
    dir === "projects" ? site.projects.filter((e) => entries.includes(`${e.id}.md`)) : [];
  return [
    text(
      spaced(
        projects.length
          ? projects.map(site.projectRef)
          : entries.map((name) => fileRef(path(name), name)),
      ),
    ),
  ];
}

function systemctl(args: string[], { site }: Context): Line[] {
  const { flags, rest } = split(args);
  const [verb = "list-units", name] = rest.map((a) => a.toLowerCase());
  const states = flags
    .map((f) => /^--state=(.+)$/.exec(f)?.[1])
    .find(Boolean)
    ?.toLowerCase()
    .split(",");

  if (verb === "list-units") {
    const rows = site.unitRows(states);
    return rows.length ? rows : [text("0 units listed.", "muted")];
  }

  const wanted = name?.replace(/\.service$/, "");
  const unit = wanted
    ? (site.units.find((u) => u.name === wanted) ??
      site.units.find((u) => u.name.includes(wanted)))
    : undefined;
  if (wanted && wanted !== "gray" && !unit) {
    return [
      error(`Unit ${wanted}.service could not be found.`),
      text([run("systemctl"), " lists them."], "muted"),
    ];
  }

  if (verb === "status") {
    if (unit) {
      const { role, state, when } = unit;
      const active: Text = {
        upcoming: { text: `enabled, ${when}`, tone: "blue" as const },
        current: { text: `active (running) for ${when}`, tone: "green" as const },
        former: `inactive, ran ${when}`,
      }[state];
      return [
        text([{ text: `${unit.name}.service`, tone: "strong" }, `: ${role.title}, ${role.org}`]),
        ...pairs([
          ["Loaded", `loaded (${role.location})`],
          ["Active", active],
        ]),
        ...role.bullets.map((b) => item(prose(b))),
      ];
    }
    const { P } = site;
    return [
      text([{ text: "gray.service", tone: "strong" }, `: ${P.name}, ${P.role}`]),
      ...pairs([
        ["Loaded", `loaded (${P.location})`],
        ["Active", { text: "active (running)", tone: "green" }],
        ["Status", P.status],
      ]),
      BLANK,
      ...site.files["now.txt"](),
    ];
  }

  if (/^(re)?(start|load)$|^(stop|kill|enable|disable|mask)$/.test(verb)) {
    return [
      error(`Failed to ${verb} ${unit?.name ?? "gray"}.service: Interactive authentication required.`),
      ...(!unit && /^(stop|kill|disable|mask)$/.test(verb)
        ? [text("It has Restart=always anyway.", "muted")]
        : []),
    ];
  }

  return [
    error(`Unknown command verb ${verb}.`),
    text(["Try ", run("systemctl"), " or ", run("systemctl status"), "."], "muted"),
  ];
}

const FORTUNES = [
  "It works in simulation.",
  "Ship small, ship often.",
  "Code is cheap; correctness is expensive.",
  "The best error message is the one that never shows up.",
  "There are only two hard things: cache invalidation, naming things, and off-by-one errors.",
  "Make it work, make it right, make it fast. In that order.",
  "Real-time does not mean fast. It means never late.",
  "The cone was there the whole time.",
  "Weeks of coding can save you hours of planning.",
];

const EXCUSES = [
  "not today. Finish the last one first.",
  "starting new projects is how you avoid finishing old ones.",
  "the filesystem is a carefully curated illusion.",
  "permission denied. Nice name, though.",
  "yes chef. Just kidding, no.",
];

const TRAIN = [
  "      ====        ________                ___________",
  "  _D _|  |_______/        \\__I_I_____===__|_________|",
  "   |(_)---  |   H\\________/ |   |        =|___ ___|",
  "   /     |  |   H  |  |     |   |         ||_| |_||",
  "  |      |  |   H  |__--------------------| [___] |",
  "  | ________|___H__/__|_____/[][]~\\_______|       |",
  "  |/ |   |-----------I_____I [][] []  D   |=======|__",
  "__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__",
  " |/-=|___|=    ||    ||    ||    |_____/~\\___/",
  "  \\_/      \\O=====O=====O=====O_/      \\_/",
].join("\n");

const COW = [
  "        \\   ^__^",
  "         \\  (oo)\\_______",
  "            (__)\\       )\\/\\",
  "                ||----w |",
  "                ||     ||",
];

// ---- commands

export const COMMANDS: Command[] = [
  {
    name: "whoami",
    group: "read",
    summary: "the short version",
    run: (_, { site }) => site.whoami(),
  },
  {
    name: "about",
    group: "read",
    aliases: ["bio"],
    summary: "the longer version",
    run: (_, { site }) => [rule("about"), ...site.files["about.md"]()],
  },
  {
    name: "work",
    group: "read",
    args: "[slug]",
    summary: "featured projects, then the rest",
    details: ["With a slug, the same as case."],
    complete: slugs,
    run: (args, ctx) => {
      if (args.length) return lookup("case").run(args, ctx);
      const { site } = ctx;
      const others = [...site.inGroup("active"), ...site.inGroup("archived")];
      return [
        rule("work"),
        ...site.inGroup("featured").flatMap(({ project: p, ...e }) => [
          text([site.projectRef({ ...e, project: p }), `  ${p.title}`]),
          item(prose(p.tagline), { marker: "" }),
          item(`${p.status} · ${p.year}`, { marker: "", tone: "muted" }),
          item(p.tech.join(" · "), { marker: "", tone: "muted" }),
          ...(p.link ? [item(link(p.link), { marker: "" })] : []),
          BLANK,
        ]),
        ...(others.length ? [text("Also", "strong"), ...site.projectRows(others), BLANK] : []),
        text("Pick a slug, or type case <slug>, for the details.", "muted"),
      ];
    },
  },
  {
    name: "projects",
    group: "read",
    summary: "every project: featured, active, archived",
    run: (_, { site }) => [rule("projects"), ...site.projectIndex()],
  },
  {
    name: "case",
    group: "read",
    args: "<slug>",
    summary: "one project in depth",
    details: ["Part of a slug is enough when only one project matches it: case autonomy."],
    complete: slugs,
    run: (args, { site }) => {
      if (!args.length) {
        return [error("usage: case <slug>"), text(spaced(site.projects.map(site.projectRef)))];
      }
      const e = site.findProject(args.join("-"), { partial: true });
      return e ? [rule(e.id), ...site.projectCase(e)] : noProject("case", args.join(" "), site);
    },
  },
  {
    name: "experience",
    group: "read",
    aliases: ["roles", "jobs"],
    summary: "roles and tenures",
    run: (_, { site }) => [rule("experience"), ...site.files["experience.md"]()],
  },
  {
    name: "education",
    group: "read",
    aliases: ["school"],
    summary: "school and coursework",
    run: (_, { site }) => [rule("education"), ...site.files["education.md"]()],
  },
  {
    name: "skills",
    group: "read",
    summary: "tools by category",
    run: (_, { site }) => [rule("skills"), ...site.files["skills.txt"]()],
  },
  {
    name: "stack",
    group: "read",
    summary: "tools by how much they get used",
    run: (_, { site }) => [rule("stack"), ...site.stack()],
  },
  {
    name: "now",
    group: "read",
    summary: "what I am up to",
    run: (_, { site }) => [rule("now"), ...site.files["now.txt"]()],
  },
  {
    name: "notes",
    group: "read",
    aliases: ["blog", "writing"],
    summary: "writing",
    run: (_, { site }) => [rule("notes"), ...site.files["notes.md"]()],
  },
  {
    name: "cv",
    group: "read",
    aliases: ["resume"],
    summary: "experience and education together",
    run: (_, { site }) => [rule("cv"), ...site.cv()],
  },
  {
    name: "contact",
    group: "read",
    aliases: ["email", "socials"],
    summary: "email, GitHub, LinkedIn",
    run: (_, { site }) => [rule("contact"), ...site.files["contact.txt"]()],
  },

  {
    name: "open",
    group: "go",
    aliases: ["xdg-open"],
    args: "<target>",
    summary: "github, linkedin, email, site, or a slug",
    details: ["Projects open their own page. GitHub and LinkedIn open in a new tab."],
    complete: (place) => ["github", "linkedin", "email", "site", ...pages(place)],
    run: ([arg], ctx) => {
      const { site, ports } = ctx;
      const { P } = site;
      if (!arg) {
        const targets = ["github", "linkedin", "email", "site"];
        return [
          error("usage: open <target>"),
          text(spaced([...targets.map((t) => run(`open ${t}`, t)), { text: "or a project slug" }]), "muted"),
        ];
      }
      const target = arg.toLowerCase();
      if (target === "tui" || target === "terminal") return [text("You are already here.")];
      if (["site", "home", "editorial", "/"].includes(target)) {
        ports.navigate("/");
        return [text(["opening ", link("/", "the editorial site")])];
      }
      const urls = new Map([
        ["github", absolute(P.github)],
        ["gh", absolute(P.github)],
        ["linkedin", absolute(P.linkedin)],
        ["li", absolute(P.linkedin)],
        ["email", `mailto:${P.email}`],
        ["mail", `mailto:${P.email}`],
      ]);
      const url = urls.get(target);
      if (url) {
        ports.external(url, target);
        return [text(["opening ", link(url, bare(url))])];
      }
      const project = site.findProject(arg, { partial: true });
      if (project) return openProject(project, ctx);
      return [error(`open: ${arg}: unknown target`), text([run("open"), " lists them."], "muted")];
    },
  },
  {
    name: "goto",
    group: "go",
    args: "<slug>",
    summary: "a project's own page",
    complete: pages,
    run: (args, ctx) => {
      const { site } = ctx;
      if (!args.length) {
        return [
          error("usage: goto <slug>"),
          text(spaced(site.projects.filter((e) => e.page).map((e) => run(`goto ${e.id}`, e.id)))),
        ];
      }
      const e = site.findProject(args.join("-"), { partial: true });
      return e ? openProject(e, ctx) : noProject("goto", args.join(" "), site);
    },
  },
  {
    name: "exit",
    group: "go",
    aliases: ["logout", "quit", "q", ":q", ":q!", ":wq", ":x"],
    summary: "back to the editorial site",
    run: (_, { ports }) => {
      ports.navigate("/");
      return [text("logout", "muted")];
    },
  },

  {
    name: "help",
    group: "shell",
    aliases: ["?", "commands"],
    args: "[command]",
    summary: "this list",
    complete: names,
    run: (args, ctx) => {
      if (args.length) return lookup("man").run(args, ctx);
      const full = COMMANDS.filter((c) => !c.listed);
      const brief = COMMANDS.filter((c) => c.listed === "brief").map((c) => c.name);
      const width = Math.max(...full.map((c) => usage(c).length));
      const row = (cells: Text[]): Line => ({ t: "row", cols: [width], cells });
      const groups = { read: "Read", go: "Go", shell: "Shell", fun: "Fun" };
      return [
        rule("help"),
        ...(Object.keys(groups) as Array<keyof typeof groups>).flatMap((group) => [
          text(groups[group], "strong"),
          ...full
            .filter((c) => c.group === group)
            .map((c) =>
              row([[run(c.name), { text: c.args ? ` ${c.args}` : "", tone: "muted" }], c.summary]),
            ),
          ...(group === "shell" ? [row([{ text: "and", tone: "muted" }, brief.join(", ")])] : []),
          BLANK,
        ]),
        text("Tab completes, up and down recall history, Ctrl+L clears.", "muted"),
        text(["Pipes work: ", run("fortune | cowsay"), ", ", run("projects | grep live")], "muted"),
        text("To leave the prompt with the keyboard, press Escape, then Tab.", "muted"),
      ];
    },
  },
  {
    name: "ls",
    group: "shell",
    aliases: ["ll", "dir"],
    args: "[-l] [path]",
    summary: "list files",
    complete: fileNames,
    run: (args, ctx) => {
      const { site, cwd } = ctx;
      const { flags, rest } = split(args);
      const long = has(flags, "l");
      const paths = rest.length ? rest : ["."];
      return paths.flatMap((path) => {
        const dir = resolvePath(cwd, path);
        if (dir === null) return [error(`ls: ${path}: Permission denied`)];
        if (isDir(site, dir)) {
          return [
            ...(paths.length > 1 ? [text(`${path}:`)] : []),
            ...listing(dir, listDir(site, dir), long, ctx),
          ];
        }
        const file = findFile(ctx, path);
        if (!file) return [error(`ls: ${path}: No such file or directory`)];
        const at = file.lastIndexOf("/");
        return listing(file.slice(0, Math.max(0, at)), [file.slice(at + 1)], long, ctx);
      });
    },
  },
  {
    name: "cat",
    group: "shell",
    aliases: ["less", "more", "bat"],
    args: "<file>",
    summary: "print a file",
    complete: fileNames,
    run: (args, ctx) => input("cat", split(args).rest, ctx),
  },
  {
    name: "grep",
    group: "shell",
    aliases: ["rg", "ag"],
    args: "<text> [file]",
    summary: "search the whole site, or a pipe",
    details: ["Ignores case. Without a file or a pipe, it searches every file."],
    run: (args, ctx) => {
      const { site } = ctx;
      const { flags, rest } = split(args);
      const [needle, ...paths] = rest;
      if (!needle) return [error("usage: grep <text> [file]")];
      const re = pattern(needle);
      const invert = has(flags, "v");
      const search = (lines: Line[]) =>
        lines.filter((l) => l !== BLANK && re.test(lineText(l)) !== invert);
      const report = (hits: Line[]) => {
        if (has(flags, "c")) return [text(String(hits.length))];
        if (!hits.length && !ctx.piped) return [text("no matches", "muted")];
        return hits.map((l) => highlight(l, re));
      };

      if (ctx.stdin && !paths.length) return report(search(ctx.stdin));

      const targets: string[] = [];
      for (const path of paths.length ? paths : ["."]) {
        const file = findFile(ctx, path);
        const dir = resolvePath(ctx.cwd, path);
        if (file) targets.push(file);
        else if (dir !== null && isDir(site, dir)) {
          targets.push(...Object.keys(site.files).filter((f) => !dir || f.startsWith(`${dir}/`)));
        } else return [error(`grep: ${path}: No such file or directory`)];
      }
      if (targets.length === 1) return report(search(site.files[targets[0]]()));
      return report(
        targets.flatMap((f) =>
          search(site.files[f]()).map((l) =>
            text([
              { ...fileRef(f, f), tone: "blue" },
              `: ${lineText(l).trim().replace(/\s{2,}/g, "  ")}`,
            ]),
          ),
        ),
      );
    },
  },
  {
    name: "tree",
    group: "shell",
    summary: "everything there is to read",
    run: (_, { site }) => {
      const draw = (dir: string, prefix: string): Line[] => {
        const entries = listDir(site, dir);
        return entries.flatMap((name, i) => {
          const last = i === entries.length - 1;
          const path = dir ? `${dir}/${name}` : name;
          return [
            text([{ text: `${prefix}${last ? "`-- " : "|-- "}`, tone: "muted" }, fileRef(path, name)]),
            ...(name.endsWith("/")
              ? draw(path.slice(0, -1), `${prefix}${last ? "    " : "|   "}`)
              : []),
          ];
        });
      };
      return [text("~", "blue"), ...draw("", "")];
    },
  },
  {
    name: "systemctl",
    group: "shell",
    args: "[status]",
    summary: "roles, as services",
    details: [
      "systemctl list-units (the default) shows every role: active, enabled or inactive.",
      "systemctl --state=active,enabled filters them.",
      "systemctl status [unit] describes one, or gray.service.",
    ],
    complete: ({ site }) => ["list-units", "status", ...site.units.map((u) => u.name)],
    run: systemctl,
  },
  {
    name: "neofetch",
    group: "shell",
    aliases: ["fastfetch", "screenfetch"],
    summary: "system info, with a logo",
    run: (_, { site, theme, ports }) => {
      const { host, size, next, react } = ports.browser();
      return [
        {
          t: "neofetch",
          user: "gray@austin",
          info: [
            ["OS", `Next.js${next ? ` ${next}` : ""}`],
            ["Host", host],
            ["Kernel", `React ${react}`],
            ["Uptime", uptime()],
            ["Shell", "zsh, more or less"],
            ["Display", size],
            ["Theme", theme],
            ["Stack", site.core.join(", ")],
            ["Status", site.P.status],
          ],
        },
      ];
    },
  },
  {
    name: "theme",
    group: "shell",
    args: "[light|dark]",
    summary: "switch colors",
    complete: () => ["light", "dark"],
    run: ([arg], ctx) => {
      const next = arg ? arg.toLowerCase() : ctx.theme === "dark" ? "light" : "dark";
      if (next !== "light" && next !== "dark") return [error(`theme: ${arg}: use light or dark`)];
      if (next === ctx.theme) return [text(`already ${next}`, "muted")];
      ctx.ports.setTheme(next);
      ctx.theme = next;
      return [text(["theme set to ", { text: next, tone: "accent" }])];
    },
  },
  {
    name: "history",
    group: "shell",
    summary: "what you have typed",
    details: ["!! repeats the last command."],
    run: (_, { history }) =>
      table(
        history.map((h, i) => ({ cells: [{ text: String(i + 1).padStart(4), tone: "muted" }, h] })),
      ),
  },
  {
    name: "uptime",
    group: "shell",
    summary: "time since my first day at UT",
    run: () => [text(`up ${uptime()} (since Aug 26, 2024, UT Austin)`)],
  },
  {
    name: "man",
    group: "shell",
    args: "<command>",
    summary: "manual page",
    complete: names,
    run: (args) => {
      const name = args[args.length - 1];
      if (!name) {
        return [text("What manual page do you want?"), text(["Try ", run("man case"), "."], "muted")];
      }
      const c = COMMAND_MAP.get(name.toLowerCase());
      if (!c) return [error(`No manual entry for ${name}`)];
      const section = (label: string, lines: string[] = []): Line[] =>
        lines.length
          ? [BLANK, text(label, "strong"), ...lines.map((l) => item(l, { marker: "", indent: 4 }))]
          : [];
      return [
        text(`${c.name.toUpperCase()}(1)`, "accent"),
        ...section("NAME", [`${c.name}: ${c.summary}`]),
        ...section("SYNOPSIS", [usage(c)]),
        ...section("DESCRIPTION", c.details),
        ...section("ALIASES", c.aliases && [c.aliases.join(", ")]),
      ];
    },
  },
  {
    name: "clear",
    group: "shell",
    aliases: ["cls"],
    summary: "wipe the screen",
    run: (_, { clear }) => {
      clear();
      return [];
    },
  },
  {
    name: "cd",
    group: "shell",
    args: "[dir]",
    summary: "change directory",
    listed: "brief",
    complete: (place) => fileNames(place).filter((f) => f.endsWith("/")),
    run: ([path = "~"], ctx) => {
      const target = resolvePath(ctx.cwd, path);
      if (target === null) {
        return [
          error(`cd: permission denied: ${path}`),
          text("Everything worth reading is in ~.", "muted"),
        ];
      }
      if (!isDir(ctx.site, target)) {
        const reason = findFile(ctx, path) ? "not a directory" : "no such file or directory";
        return [error(`cd: ${reason}: ${path}`)];
      }
      ctx.cwd = target;
      return [];
    },
  },
  {
    name: "pwd",
    group: "shell",
    summary: "where you are",
    listed: "brief",
    run: (_, { cwd }) => [text(cwd ? `${HOME}/${cwd}` : HOME)],
  },
  {
    name: "echo",
    group: "shell",
    args: "[text]",
    summary: "print the arguments",
    listed: "brief",
    run: (args) => [text((args[0] === "-n" ? args.slice(1) : args).join(" "))],
  },
  {
    name: "head",
    group: "shell",
    args: "[-n N] [file]",
    summary: "the first lines of a file or a pipe",
    listed: "brief",
    complete: fileNames,
    run: (args, ctx) => {
      const { n, paths } = lineCount(args);
      const lines = input("head", paths, ctx);
      return hasError(lines) ? lines : lines.slice(0, n);
    },
  },
  {
    name: "tail",
    group: "shell",
    args: "[-n N] [file]",
    summary: "the last lines of a file or a pipe",
    listed: "brief",
    complete: fileNames,
    run: (args, ctx) => {
      const { n, paths } = lineCount(args.filter((a) => a !== "-f"));
      const lines = input("tail", paths, ctx);
      return hasError(lines) ? lines : lines.slice(Math.max(0, lines.length - n));
    },
  },
  {
    name: "wc",
    group: "shell",
    args: "[-l|-w] [file]",
    summary: "count lines and words",
    listed: "brief",
    complete: fileNames,
    run: (args, ctx) => {
      const { flags, rest } = split(args);
      const lines = input("wc", rest, ctx);
      if (hasError(lines)) return lines;
      const words = lines.map(lineText).join(" ").split(/\s+/).filter(Boolean).length;
      if (has(flags, "l")) return [text(String(lines.length))];
      if (has(flags, "w")) return [text(String(words))];
      return [text(`${lines.length} lines, ${words} words`)];
    },
  },
  {
    name: "sort",
    group: "shell",
    args: "[-r] [file]",
    summary: "sort a file or a pipe",
    listed: "brief",
    complete: fileNames,
    run: (args, ctx) => {
      const { flags, rest } = split(args);
      const lines = input("sort", rest, ctx);
      if (hasError(lines)) return lines;
      const sorted = lines
        .filter((l) => l !== BLANK)
        .sort((a, b) => lineText(a).localeCompare(lineText(b)));
      return has(flags, "r") ? sorted.reverse() : sorted;
    },
  },
  {
    name: "date",
    group: "shell",
    summary: "the time in Austin",
    listed: "brief",
    run: () => [
      text(
        new Date().toLocaleString("en-US", {
          timeZone: "America/Chicago",
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        }),
      ),
    ],
  },
  {
    name: "uname",
    group: "shell",
    args: "[-a]",
    summary: "system banner",
    listed: "brief",
    run: (args, { ports }) => {
      if (!split(args).flags.length) return [text("portfolio")];
      const { react, next, host } = ports.browser();
      return [text(`portfolio ${host} Next.js${next ? ` ${next}` : ""} React ${react} x86_64 GNU/Browser`)];
    },
  },
  {
    name: "which",
    group: "shell",
    aliases: ["type", "where", "whereis"],
    args: "<command>",
    summary: "where a command lives",
    listed: "brief",
    complete: names,
    run: (args) => {
      if (!args.length) return [error("usage: which <command>")];
      return args.map((arg) => {
        const c = COMMAND_MAP.get(arg.toLowerCase());
        if (!c) return error(`${arg} not found`);
        return text(
          c.name === arg.toLowerCase()
            ? `/usr/local/bin/${c.name}`
            : `${arg}: aliased to ${c.name}`,
        );
      });
    },
  },
  {
    name: "reboot",
    group: "shell",
    aliases: ["reset"],
    summary: "back to the first screen",
    listed: "brief",
    run: (_, { reboot }) => {
      reboot();
      return [];
    },
  },

  {
    name: "fortune",
    group: "fun",
    summary: "a thought",
    run: () => [text(pick(FORTUNES), "accent")],
  },
  {
    name: "cowsay",
    group: "fun",
    args: "[text]",
    summary: "a cow with a thought",
    run: (args, { stdin = [] }) => {
      const said = args.join(" ").trim() || stdin.map(lineText).join(" ").trim() || "Moo.";
      const all = wrapWords(said, 36);
      const lines = all.length > 12 ? [...all.slice(0, 11), "..."] : all;
      const width = Math.max(...lines.map((l) => l.length));
      const edges = (i: number) => {
        if (lines.length === 1) return "<>";
        if (i === 0) return "/\\";
        return i === lines.length - 1 ? "\\/" : "||";
      };
      return [
        {
          t: "art",
          text: [
            ` ${"_".repeat(width + 2)}`,
            ...lines.map((l, i) => `${edges(i)[0]} ${l.padEnd(width)} ${edges(i)[1]}`),
            ` ${"-".repeat(width + 2)}`,
            ...COW,
          ].join("\n"),
        },
      ];
    },
  },
  {
    name: "sl",
    group: "fun",
    summary: "for when you meant ls",
    run: () => [{ t: "art", text: TRAIN, tone: "accent", train: true }],
  },
  {
    name: "sudo",
    group: "fun",
    args: "<command>",
    summary: "denied, always",
    run: (args) => {
      if (/^make me a sandwich/i.test(args.join(" "))) return [text("Okay.", "accent")];
      return [
        error("gray is not in the sudoers file. This incident will be reported."),
        ...(args.length ? [text(`(attempted: ${args.join(" ")})`, "muted")] : []),
      ];
    },
  },
  {
    name: "rm",
    group: "fun",
    args: "<path>",
    summary: "go ahead, try it",
    run: (args) => {
      const { flags, rest } = split(args);
      if (!rest.length) return [error("rm: missing operand")];
      if (has(flags, "r") && rest.some((p) => p.startsWith("/") || /^(~\/?|\.|\*)$/.test(p))) {
        return [
          text("nice try.", "accent"),
          text("This shell is write-protected by laziness.", "muted"),
        ];
      }
      return rest.map((p) => error(`rm: cannot remove '${p}': Read-only file system`));
    },
  },
  {
    name: "mkdir",
    group: "fun",
    args: "<name>",
    summary: "a polite refusal",
    run: (args) => {
      const name = split(args).rest[0];
      if (!name) return [error("mkdir: missing operand")];
      return [
        error(`mkdir: ${name}: ${pick(EXCUSES)}`),
        text([run("ls"), " shows what already exists."], "muted"),
      ];
    },
  },

  {
    name: "touch",
    group: "fun",
    aliases: ["mv", "cp", "chmod", "chown", "ln", "tee"],
    summary: "nothing here can be written to",
    listed: "hidden",
    run: () => [error("Read-only file system. Everything here is generated from one data file.")],
  },
  {
    name: "vim",
    group: "fun",
    aliases: ["vi", "nvim", "nano", "emacs", "code"],
    summary: "an editor, in spirit",
    listed: "hidden",
    run: ([file]) => [
      text(file ? `"${file}" [readonly]` : "[No Name] [readonly]"),
      text(["Nothing to save, and ", run(":q"), " works here too."], "muted"),
    ],
  },
  {
    name: "git",
    group: "fun",
    summary: "the real history is on GitHub",
    listed: "hidden",
    run: (_, { site }) => {
      const repo = site.findProject("personal-website", { partial: true })?.project.repo;
      return [text(["The real history is at ", link(repo ?? site.P.github)])];
    },
  },
  {
    name: "ros2",
    group: "fun",
    aliases: ["colcon"],
    summary: "not sourced",
    listed: "hidden",
    run: (_, { site }) => {
      const e = site.findProject("lhr-autonomy");
      return [
        error("zsh: command not found: ros2 (did you source your setup.bash?)"),
        ...(e ? [text(["The nodes are in ", run(`case ${e.id}`), "."], "muted")] : []),
      ];
    },
  },
  {
    name: "make",
    group: "fun",
    summary: "nothing to be done",
    listed: "hidden",
    run: (args) => [
      text(
        /^me a sandwich/i.test(args.join(" "))
          ? "What? Make it yourself."
          : `make: Nothing to be done for '${args[0] ?? "all"}'.`,
      ),
    ],
  },
  {
    name: "hello",
    group: "fun",
    aliases: ["hi", "hey", "howdy"],
    summary: "manners",
    listed: "hidden",
    run: () => [
      text(["Hi. ", run("whoami"), " is a good place to start, and ", run("help"), " has the rest."]),
    ],
  },
];

/** By name and alias. A Map, so that typing "constructor" finds nothing. */
export const COMMAND_MAP = new Map<string, Command>(
  COMMANDS.flatMap((c) => [c.name, ...(c.aliases ?? [])].map((name) => [name, c] as const)),
);

/** A command that is known to exist. */
export function lookup(name: string): Command {
  const command = COMMAND_MAP.get(name);
  if (!command) throw new Error(`No command named ${name}`);
  return command;
}

export const commandNames = names;

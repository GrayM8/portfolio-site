/** Runs command lines and completes them. No React and no DOM in here. */
import { COMMAND_MAP, HOME, commandNames, lookup, type Context, type Ports, type Theme } from "./commands";
import { findFile, isDir, listDir, resolvePath, type Place } from "./files";
import { BLANK, error, hasError, run, text, type Line } from "./lines";
import { parse } from "./parse";


export type Session = Place & {
  ports: Ports;
  theme: Theme;
  /** Oldest first, including the command being run. */
  history: string[];
  /** Called for each known command that runs. */
  onRun: (command: string, hasArg: boolean) => void;
};

export type Outcome = {
  lines: Line[];
  cwd: string;
  /** Wipe what was on screen before this output. */
  cleared: boolean;
  /** Show the boot screen again. */
  reboot: boolean;
};

/** Replaces `!!` with the previous command. */
export function expandHistory(input: string, history: string[]): string {
  const last = history[history.length - 1];
  return last ? input.replace(/!!/g, () => last) : input;
}

export function execute(input: string, session: Session): Outcome {
  const { site, ports, history } = session;
  const out: Outcome = { lines: [], cwd: session.cwd, cleared: false, reboot: false };
  let theme = session.theme;

  // A fork bomb is nothing but operators, so it has to be caught before parsing.
  if (/^:\s*\(\)\s*\{/.test(input.trim())) {
    out.lines = [text("nice try.", "accent"), text("There is only the one process.", "muted")];
    return out;
  }

  const vars = {
    HOME,
    USER: "gray",
    HOSTNAME: "austin",
    SHELL: "/bin/zsh",
    TERM: "xterm-256color",
    EDITOR: "vim",
    PATH: "/usr/local/bin:/usr/bin:/bin",
    PWD: session.cwd ? `${HOME}/${session.cwd}` : HOME,
    "?": "0",
  };
  const pipelines = parse(input, vars, (glob) => matchGlob(session, glob));
  if ("error" in pipelines) {
    out.lines = [error(pipelines.error)];
    return out;
  }

  let ok = true;
  for (const { stages, joiner, redirect } of pipelines) {
    if ((joiner === "&&" && !ok) || (joiner === "||" && ok)) continue;
    let output: Line[] | undefined;
    if (redirect && redirect !== "/dev/null") {
      output = [error(`zsh: read-only file system: ${redirect}`)];
    } else {
      for (const [i, [head, ...args]] of stages.entries()) {
        const wipe = () => {
          out.lines = [];
          out.cleared = true;
        };
        const ctx: Context = {
          site,
          ports,
          theme,
          cwd: out.cwd,
          history,
          stdin: output,
          piped: i < stages.length - 1,
          clear: wipe,
          reboot: () => {
            wipe();
            out.reboot = true;
          },
        };
        output = runOne(head, args, ctx, session.onRun);
        out.cwd = ctx.cwd;
        theme = ctx.theme;
        if (hasError(output)) break;
      }
      if (redirect) output = [];
    }
    ok = !hasError(output ?? []);
    if (output?.length) {
      if (out.lines.length) out.lines.push(BLANK);
      out.lines.push(...output);
    }
  }
  return out;
}

function runOne(head: string, args: string[], ctx: Context, onRun: Session["onRun"]): Line[] {
  // The header shows "/about", so typing "/about" has to work.
  const name = head.toLowerCase().replace(/^\/(?=[a-z]+$)/, "");
  const command = COMMAND_MAP.get(name);
  if (!command) return notFound(head, ctx);
  onRun(command.name, args.length > 0);
  if (args.length === 1 && (args[0] === "--help" || args[0] === "-h")) {
    return lookup("man").run([command.name], ctx);
  }
  return command.run(name === "ll" ? ["-l", ...args] : args, ctx);
}

function notFound(head: string, ctx: Context): Line[] {
  if (/[./]/.test(head) && findFile(ctx, head)) {
    return [
      error(`zsh: permission denied: ${head}`),
      text(["That is a file. Try ", run(`cat ${head}`), "."], "muted"),
    ];
  }
  const dir = resolvePath(ctx.cwd, head);
  if (dir && isDir(ctx.site, dir)) {
    return [error(`zsh: is a directory: ${head}`), text(["Try ", run(`ls ${head}`), "."], "muted")];
  }
  const project = ctx.site.findProject(head, { partial: /^[\w-]{4,}$/.test(head) });
  const guess = nearest(head.toLowerCase()) ?? (project && `case ${project.id}`);
  return [
    error(`zsh: command not found: ${head}`),
    text(guess ? ["Did you mean ", run(guess), "?"] : [run("help"), " lists what works here."], "muted"),
  ];
}

function nearest(word: string): string | undefined {
  if (word.length < 3) return undefined;
  const limit = word.length < 6 ? 1 : 2;
  return commandNames()
    .map((name) => ({ name, d: distance(word, name) }))
    .filter(({ d }) => d <= limit)
    .sort((a, b) => a.d - b.d)[0]?.name;
}

/** Edit distance, counting a swap of two neighbors once. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function matchGlob({ site, cwd }: Place, glob: string): string[] {
  const prefix = glob.slice(0, glob.lastIndexOf("/") + 1);
  const dir = resolvePath(cwd, prefix || ".");
  if (dir === null || !isDir(site, dir)) return [];
  const body = glob
    .slice(prefix.length)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*+/g, ".*");
  const re = new RegExp(`^${body}$`, "i");
  return listDir(site, dir)
    .filter((name) => !name.endsWith("/") && re.test(name))
    .map((name) => prefix + name);
}

export type Completion = {
  /** The input up to the word being completed. */
  base: string;
  /** Replacements for that word, none equal to what is already typed. */
  options: string[];
  /** The word is a command name, not an argument. */
  isCommand: boolean;
};

/** What Tab can do with this input. Without options, Tab moves focus as usual. */
export function complete(input: string, place: Place): Completion {
  const segment = input.split(/\|\||&&|[|;&]/).pop() ?? "";
  const words = segment.trimStart().split(/\s+/);
  const word = words[words.length - 1];
  const base = input.slice(0, input.length - word.length);
  const typed = word.toLowerCase();

  if (words.length === 1) {
    const slash = word.startsWith("/") ? "/" : "";
    const names = word ? commandNames().map((name) => slash + name) : [];
    const options = names.filter((name) => name.startsWith(typed) && name !== word);
    return { base, options, isCommand: true };
  }

  const command = COMMAND_MAP.get(words[0].toLowerCase().replace(/^\//, ""));
  const options = (command?.complete?.(place) ?? []).filter((option) => {
    // Offer what is inside a folder only once the folder has been typed.
    const nested = /\/./.test(option);
    return (
      option.toLowerCase().startsWith(typed) &&
      option !== word &&
      (!nested || typed.includes("/"))
    );
  });
  return { base, options, isCommand: false };
}

/** The longest text every option starts with. */
export function commonPrefix(options: string[]): string {
  return options.reduce((prefix, option) => {
    let i = 0;
    while (i < prefix.length && prefix[i].toLowerCase() === option[i]?.toLowerCase()) i++;
    return prefix.slice(0, i);
  });
}

/** Whether a completed word is a command that takes arguments, so a space should follow. */
export function takesArgument(word: string): boolean {
  return Boolean(COMMAND_MAP.get(word.replace(/^\//, ""))?.args);
}


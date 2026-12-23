/** A small, forgiving subset of shell syntax: words, quotes, variables, globs, pipes and lists. */

export type Joiner = ";" | "&&" | "||";

export type Pipeline = {
  /** Commands joined by pipes, each as its words. */
  stages: string[][];
  /** What connects this pipeline to the one before it. */
  joiner: Joiner;
  redirect?: string;
};

type Token = { op: string } | { word: string; glob: boolean };

const OPERATORS = ["&&", "||", ">>", "|", ";", "&", ">", "<"];

const VARIABLE = /\$(?:\{(\w+)\}|(\w+|\?))/;

function expand(s: string, vars: Record<string, string>): string {
  return s.replace(new RegExp(VARIABLE, "g"), (_, braced, name) => {
    const key = braced ?? name;
    return Object.hasOwn(vars, key) ? vars[key] : "";
  });
}

function tokenize(input: string, vars: Record<string, string>): Token[] {
  const tokens: Token[] = [];
  let word = "";
  let open = false;
  let glob = false;
  const flush = () => {
    if (open) tokens.push({ word, glob });
    word = "";
    open = false;
    glob = false;
  };

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const close = ch === "'" || ch === '"' ? input.indexOf(ch, i + 1) : -1;
    const op = OPERATORS.find((o) => input.startsWith(o, i));
    if (/\s/.test(ch)) {
      flush();
    } else if (ch === "#" && !open) {
      break;
    } else if (ch === "\\" && i + 1 < input.length) {
      word += input[++i];
      open = true;
    } else if (close !== -1) {
      const body = input.slice(i + 1, close);
      word += ch === '"' ? expand(body, vars) : body;
      open = true;
      i = close;
    } else if (op) {
      flush();
      tokens.push({ op });
      i += op.length - 1;
    } else {
      const variable = ch === "$" ? VARIABLE.exec(input.slice(i)) : null;
      if (variable?.index === 0) {
        word += expand(variable[0], vars);
        i += variable[0].length - 1;
      } else {
        glob ||= ch === "*";
        word += ch;
      }
      open = true;
    }
  }
  flush();
  return tokens;
}

/**
 * Splits a command line into pipelines. `matchGlob` lists the files a pattern
 * matches; no match is an error, as in zsh.
 */
export function parse(
  input: string,
  vars: Record<string, string>,
  matchGlob: (pattern: string) => string[],
): Pipeline[] | { error: string } {
  const near = (token: string) => ({ error: `zsh: parse error near \`${token}'` });
  const pipelines: Pipeline[] = [];
  let current: Pipeline = { stages: [[]], joiner: ";" };
  let awaitingFile = false;
  const words = () => current.stages[current.stages.length - 1];

  for (const token of tokenize(input, vars)) {
    if ("op" in token) {
      if (awaitingFile) return near(token.op);
      if (token.op === ">" || token.op === ">>" || token.op === "<") {
        awaitingFile = true;
        continue;
      }
      if (!words().length) return near(token.op);
      if (token.op === "|") {
        current.stages.push([]);
      } else {
        pipelines.push(current);
        current = { stages: [[]], joiner: token.op === "&" ? ";" : (token.op as Joiner) };
      }
    } else if (awaitingFile) {
      current.redirect = token.word;
      awaitingFile = false;
    } else if (token.glob) {
      const files = matchGlob(token.word);
      if (!files.length) return { error: `zsh: no matches found: ${token.word}` };
      words().push(...files);
    } else {
      words().push(token.word);
    }
  }

  const unfinished =
    awaitingFile || (!words().length && (current.stages.length > 1 || current.joiner !== ";"));
  if (unfinished) return near("\\n");
  if (words().length) pipelines.push(current);
  return pipelines;
}

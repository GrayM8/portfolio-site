/**
 * What a command prints. Lines are data, not markup, so the same output can be
 * rendered, piped through `grep`, or counted by `wc`. Columns are laid out by
 * `Output.tsx` with CSS, never with padding spaces, so they line up at any
 * width.
 */

export type Tone = "accent" | "green" | "red" | "blue" | "muted" | "strong";

export type Span = {
  text: string;
  tone?: Tone;
  /** Opens a page: internal when it starts with "/", otherwise a new tab. */
  href?: string;
  /** Command to run on click. With `href`, the link still works without JavaScript. */
  run?: string;
  /** Left out on phones, where the column has no room for it. */
  wide?: boolean;
};

export type Text = string | Span | Array<string | Span>;

export type Dot = "on" | "off" | "soon";

export type Line =
  | {
      t: "text";
      text: Text;
      tone?: Tone;
      /** Columns to indent by. */
      indent?: number;
      /** List marker; wrapped text hangs to the right of it. */
      marker?: string;
      error?: boolean;
    }
  | {
      t: "row";
      cells: Text[];
      /** Width in characters of every column but the last, which takes the rest. */
      cols: number[];
      tone?: Tone;
      dot?: Dot;
      /** On phones, put the last cell on its own line under the others. */
      stack?: boolean;
    }
  | { t: "rule"; label: string }
  | { t: "art"; text: string; tone?: Tone; train?: boolean }
  | { t: "bar"; label: string; labelWidth: number; value: number; max: number; tone?: Tone }
  | { t: "neofetch"; user: string; info: Array<[string, Text]> };

export const BLANK: Line = { t: "text", text: "" };

export function text(value: Text, tone?: Tone): Line {
  return { t: "text", text: value, tone };
}

/** A list item, or an indented line when the marker is "". */
export function item(
  value: Text,
  opts: { tone?: Tone; indent?: number; marker?: string } = {},
): Line {
  return { t: "text", text: value, indent: 2, marker: "-", ...opts };
}

export function error(value: Text): Line {
  return { t: "text", text: value, tone: "red", error: true };
}

export function rule(label: string): Line {
  return { t: "rule", label };
}

/** A clickable command, for hints. */
export function run(command: string, label = command): Span {
  return { text: label, run: command, tone: "accent" };
}

/** Prose with `backticked` code picked out. */
export function prose(value: string): Text {
  if (!value.includes("`")) return value;
  return value
    .split(/`([^`]+)`/)
    .map((part, i) => (i % 2 ? { text: part, tone: "blue" as const } : part))
    .filter((part) => part !== "");
}

/** Joins spans with two spaces, the way `ls` does. */
export function spaced(spans: Span[]): Text {
  return spans.flatMap((s, i) => (i ? ["  ", s] : [s]));
}

export function plain(value: Text): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(plain).join("");
  return value.text;
}

/** Rows that share column widths, measured from their longest cells. */
export function table(
  rows: Array<{ cells: Text[]; dot?: Dot; tone?: Tone }>,
  opts: { stack?: boolean } = {},
): Line[] {
  const count = Math.max(0, ...rows.map((r) => r.cells.length - 1));
  const cols = Array.from({ length: count }, (_, i) =>
    Math.max(...rows.map((r) => plain(r.cells[i] ?? "").length)),
  );
  return rows.map((r) => ({ t: "row", cols, stack: opts.stack, ...r }));
}

/** Key and value pairs. */
export function pairs(entries: Array<[string, Text]>, tone: Tone = "muted"): Line[] {
  return table(entries.map(([k, v]) => ({ cells: [{ text: k, tone }, v] })));
}

/** Drops blank lines at the end. */
export function trim(lines: Line[]): Line[] {
  let end = lines.length;
  while (end > 0 && lines[end - 1] === BLANK) end--;
  return lines.slice(0, end);
}

export const hasError = (lines: Line[]) => lines.some((l) => l.t === "text" && l.error);

/** The line as the next command in a pipe sees it. */
export function lineText(line: Line): string {
  switch (line.t) {
    case "text":
      return `${" ".repeat(line.indent ?? 0)}${line.marker ? `${line.marker} ` : ""}${plain(line.text)}`;
    case "row":
      return line.cells
        .map((cell, i) => plain(cell).padEnd(line.cols[i] ?? 0))
        .join("  ")
        .trimEnd();
    case "rule":
      return line.label;
    case "art":
      return line.text;
    case "bar":
      return `${line.label.padEnd(line.labelWidth)}  ${line.value}`;
    case "neofetch":
      return line.info.map(([k, v]) => `${k}: ${plain(v)}`).join("\n");
  }
}

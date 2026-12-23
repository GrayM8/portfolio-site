/**
 * Role timing, derived from data and an explicit `now` so the site stays
 * right without edits: a role reads "Incoming" before it starts, "Currently"
 * while it runs, and "Former" after it ends.
 *
 * Every function takes `now`. Pages are regenerated daily and pass the render
 * time down (`nowIso`), so server and client markup always agree.
 */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export type RoleState = "upcoming" | "current" | "former";

export type RoleTiming = {
  /** Display string: "Mar 2025 – Dec 2026" or "Jul 2026 – Present". */
  period: string;
  /** Exact first day (YYYY-MM-DD) when the month alone is not precise enough. */
  start?: string;
  /** Exact last day (YYYY-MM-DD). */
  end?: string;
};

type YearMonth = { y: number; m: number };

/** Calendar day in Austin as YYYY-MM-DD, whatever the server's time zone is. */
export function austinDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function parseMonthYear(token: string): YearMonth | null {
  const [mon = "", yr = ""] = token.trim().split(/\s+/);
  const m = MONTHS.indexOf(mon.slice(0, 3));
  const y = Number(yr);
  return m >= 0 && Number.isInteger(y) && y > 0 ? { y, m } : null;
}

function parsePeriod(period: string): { start: YearMonth | null; end: YearMonth | null } {
  // Any of an em dash, en dash, hyphen or "to" separates the two sides.
  const [left = "", right = ""] = period.split(/\s*[—–-]\s*|\s+to\s+/i);
  return { start: parseMonthYear(left), end: parseMonthYear(right) };
}

function fromDay(day: string): YearMonth {
  const [y, m] = day.split("-").map(Number);
  return { y, m: m - 1 };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function periodState(role: RoleTiming, now: Date): RoleState {
  const today = austinDay(now);
  const { start, end } = parsePeriod(role.period);
  const first = role.start ?? (start ? `${start.y}-${pad(start.m + 1)}-01` : null);
  // Day 31 is an inclusive upper bound for any month when comparing strings.
  const last = role.end ?? (end ? `${end.y}-${pad(end.m + 1)}-31` : null);
  if (first && today < first) return "upcoming";
  if (last && today > last) return "former";
  return "current";
}

/** "1 yr 5 mos", counting both endpoint months the way LinkedIn does. Empty before the start. */
export function formatTenure(role: RoleTiming, now: Date): string {
  const state = periodState(role, now);
  const parsed = parsePeriod(role.period);
  const start = role.start ? fromDay(role.start) : parsed.start;
  if (!start || state === "upcoming") return "";
  const to = state === "former" && parsed.end ? parsed.end : fromDay(austinDay(now));
  const total = Math.max(1, (to.y - start.y) * 12 + (to.m - start.m) + 1);
  const yrs = Math.floor(total / 12);
  const mos = total % 12;
  const parts: string[] = [];
  if (yrs) parts.push(`${yrs} yr${yrs > 1 ? "s" : ""}`);
  if (mos) parts.push(`${mos} mo${mos > 1 ? "s" : ""}`);
  return parts.join(" ");
}

/**
 * The dates to show. A fixed end date stays out of sight until it has passed:
 * "Jan 2027", then "Jan 2027 – Present", then the full period.
 */
export function displayPeriod(role: RoleTiming, now: Date): string {
  const state = periodState(role, now);
  if (state === "former" || !role.end) return role.period;
  return state === "upcoming" ? formatStart(role) : `${formatStart(role)} – Present`;
}

/** "Jan 2027", for "starts Jan 2027". */
export function formatStart(role: RoleTiming): string {
  const start = role.start ? fromDay(role.start) : parsePeriod(role.period).start;
  return start ? `${MONTHS[start.m]} ${start.y}` : "";
}

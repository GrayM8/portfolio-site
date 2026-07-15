/**
 * Derives role tenure ("1 yr 5 mos") from a period string like
 * "Aug 2024 — Jul 2026" or "Mar 2026 — Present", so it stays current
 * without hand-editing. Active ("Present") roles measure through the
 * current month, so any prerendered rendering of an active tenure must
 * sit inside a `suppressHydrationWarning` boundary (build vs. view month
 * can differ). Terminal usages are command-generated client-side, so
 * they're already safe.
 */

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseMonthYear(token: string): Date | null {
  const [mon, yr] = token.trim().split(/\s+/);
  const m = MONTHS[mon];
  if (m === undefined || !yr) return null;
  return new Date(Number(yr), m, 1);
}

function parsePeriod(period: string): {
  start: Date | null;
  end: Date | null;
  active: boolean;
} {
  const [left, right = ""] = period.split("—").map((s) => s.trim());
  const start = left ? parseMonthYear(left) : null;
  const active = right === "" || right.toLowerCase() === "present";
  const end = active ? null : parseMonthYear(right);
  return { start, end, active };
}

export function isActivePeriod(period: string): boolean {
  return parsePeriod(period).active;
}

export function formatTenure(period: string): string {
  const { start, end } = parsePeriod(period);
  if (!start) return "";
  const to = end ?? new Date();
  // Inclusive of both endpoint months, matching how LinkedIn counts.
  const months =
    (to.getFullYear() - start.getFullYear()) * 12 +
    (to.getMonth() - start.getMonth()) +
    1;
  const total = Math.max(1, months);
  const yrs = Math.floor(total / 12);
  const mos = total % 12;
  const parts: string[] = [];
  if (yrs) parts.push(`${yrs} yr${yrs > 1 ? "s" : ""}`);
  if (mos) parts.push(`${mos} mo${mos > 1 ? "s" : ""}`);
  return parts.join(" ");
}

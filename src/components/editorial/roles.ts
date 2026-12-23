import { PORTFOLIO, type Experience } from "@/data/portfolio";
import { displayPeriod, formatStart, formatTenure, periodState, type RoleState } from "@/lib/tenure";

export type RoleEntry = {
  role: Experience;
  state: RoleState;
  /** "starts Jan 2027" before the first day, the tenure after it. */
  timing: string;
  /** Dates to show under the title. Empty before the first day, when `timing` says it all. */
  period: string;
};

/** Every role with its state on `now`. Ended roles follow the rest; data order holds otherwise. */
export function rolesAt(now: Date): RoleEntry[] {
  const entries = PORTFOLIO.experience.map((role) => {
    const state = periodState(role, now);
    const timing =
      state === "upcoming" ? `starts ${formatStart(role)}` : formatTenure(role, now);
    const period = state === "upcoming" ? "" : displayPeriod(role, now);
    return { role, state, timing, period };
  });
  return [
    ...entries.filter((e) => e.state !== "former"),
    ...entries.filter((e) => e.state === "former"),
  ];
}

/** "5 roles, 2 current, 1 incoming." Leaves out what there is none of. */
export function countRoles(entries: RoleEntry[]): string {
  const n = (state: RoleState) => entries.filter((e) => e.state === state).length;
  const parts = [`${entries.length} role${entries.length === 1 ? "" : "s"}`];
  if (n("current")) parts.push(`${n("current")} current`);
  if (n("upcoming")) parts.push(`${n("upcoming")} incoming`);
  return `${parts.join(", ")}.`;
}

/**
 * The home page sections, in reading order. The nav, the scroll spy, the
 * section heads and their numerals all come from this list, so they cannot get
 * out of step.
 */

export type SectionId =
  | "about"
  | "work"
  | "now"
  | "index"
  | "experience"
  | "education"
  | "systems"
  | "notes"
  | "contact";

type SectionEntry = {
  id: SectionId;
  /** Nav label. Without one the section is reached through its neighbor. */
  nav?: string;
  /** Section head, numbered in order. The cover and contact set their own type. */
  head?: { kicker: string; title: string };
};

const ENTRIES: readonly SectionEntry[] = [
  { id: "about", nav: "About" },
  {
    id: "work",
    nav: "Selected work",
    head: { kicker: "Feature", title: "Selected work" },
  },
  {
    id: "now",
    nav: "Now",
    head: { kicker: "Dispatch", title: "Now" },
  },
  {
    id: "index",
    nav: "Index",
    head: { kicker: "Index", title: "Everything else, listed" },
  },
  {
    id: "experience",
    nav: "Experience",
    head: { kicker: "Engagements", title: "Experience" },
  },
  {
    id: "education",
    nav: "Education",
    head: { kicker: "Schooling", title: "Education" },
  },
  {
    id: "systems",
    head: { kicker: "Toolkit", title: "Systems & stack" },
  },
  {
    id: "notes",
    nav: "Notes",
    head: { kicker: "Writing", title: "Notes from the margin" },
  },
  { id: "contact", nav: "Contact" },
];

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export type Section = SectionEntry & {
  /** "IV." for numbered sections, empty for the cover and contact. */
  roman: string;
};

let numbered = 0;
export const SECTIONS: readonly Section[] = ENTRIES.map((s) => ({
  ...s,
  roman: s.head ? `${ROMAN[numbered++]}.` : "",
}));

export const NAV_SECTIONS = SECTIONS.filter(
  (s): s is Section & { nav: string } => Boolean(s.nav),
);

export function section(id: SectionId): Section {
  const found = SECTIONS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown section: ${id}`);
  return found;
}

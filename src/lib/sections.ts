/**
 * The home page sections, in reading order. The nav, the "In This Issue"
 * contents, the section heads and their numerals all come from this list, so
 * adding, moving or removing a section here is the whole change.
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
  /** Contents entry. Listed sections are numbered in order. */
  toc?: { title: string; sub: string };
  /** Section head. The cover and contact set their own type. */
  head?: { kicker: string; title: string };
};

const ENTRIES: readonly SectionEntry[] = [
  { id: "about", nav: "About" },
  {
    id: "work",
    nav: "Selected work",
    toc: { title: "Selected work", sub: "case studies, up close" },
    head: { kicker: "Feature", title: "Selected work" },
  },
  {
    id: "now",
    nav: "Now",
    toc: { title: "Now", sub: "where things stand" },
    head: { kicker: "Dispatch", title: "Now" },
  },
  {
    id: "index",
    nav: "Index",
    toc: { title: "Index", sub: "everything else, listed" },
    head: { kicker: "Index", title: "Everything else, listed" },
  },
  {
    id: "experience",
    nav: "Experience",
    toc: { title: "Experience", sub: "roles, past and present" },
    head: { kicker: "Engagements", title: "Experience" },
  },
  {
    id: "education",
    nav: "Education",
    toc: { title: "Education", sub: "ut austin, cs" },
    head: { kicker: "Schooling", title: "Education" },
  },
  {
    id: "systems",
    toc: { title: "Systems", sub: "what I reach for" },
    head: { kicker: "Toolkit", title: "Systems & stack" },
  },
  {
    id: "notes",
    nav: "Notes",
    toc: { title: "Notes", sub: "releases and open source" },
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
  roman: s.toc ? `${ROMAN[numbered++]}.` : "",
}));

export const NAV_SECTIONS = SECTIONS.filter(
  (s): s is Section & { nav: string } => Boolean(s.nav),
);

export const TOC_SECTIONS = SECTIONS.filter(
  (s): s is Section & { toc: { title: string; sub: string } } => Boolean(s.toc),
);

export function section(id: SectionId): Section {
  const found = SECTIONS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown section: ${id}`);
  return found;
}

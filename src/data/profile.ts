/**
 * Everything the site says about Gray that depends on today's date.
 * Static content lives in `portfolio.ts`; this resolves the rest from `now`,
 * so "incoming" becomes "current" and then "former" with nobody editing.
 */
import { austinDay, periodState, type RoleState } from "@/lib/tenure";
import { PORTFOLIO, type Metric, type NowItem } from "./portfolio";

/** Hero summary as text runs; a run with `href` renders as a link. */
export type SummaryRun = { text: string; href?: string };

export type Profile = {
  /** One-line headline (terminal status line, neofetch). Never about job-seeking. */
  status: string;
  /** "third-year" until August 2027, then "fourth-year". */
  standing: string;
  summary: SummaryRun[];
  about: string[];
  now: NowItem[];
  /** At a Glance tiles: `v` is the big figure, `k` the caption. */
  glance: Metric[];
  /** Meta description, manifest and WebSite JSON-LD. At most 160 characters. */
  description: string;
  /** Text on the home social card. */
  ogDescription: string;
};

export function neuralinkState(now: Date): RoleState {
  const role = PORTFOLIO.experience.find((e) => e.org === "Neuralink");
  return role ? periodState(role, now) : "former";
}

export function getProfile(now: Date): Profile {
  const nl = neuralinkState(now);
  const day = austinDay(now);
  const senior = day >= "2027-08-01";
  const standing = senior ? "fourth-year" : "third-year";

  const status = {
    upcoming: "Incoming Software Engineer Intern at Neuralink, starting January 2027",
    current: "Software Engineer Intern at Neuralink",
    former: "Autonomous Systems Lead at Longhorn Racing, founder of PitLane Systems",
  }[nl];

  const intro = {
    upcoming: `I'm a ${standing} CS major at UT Austin and an incoming Software Engineer Intern on the Implant team at Neuralink, starting in January.`,
    current: `I'm a ${standing} CS major at UT Austin and a Software Engineer Intern on the Implant team at Neuralink.`,
    former: `I'm a ${standing} CS major at UT Austin. In spring 2027 I was a Software Engineer Intern on the Implant team at Neuralink.`,
  }[nl];

  const lead = {
    upcoming: `Gray Marshall is a ${standing} CS student at UT Austin and an incoming Software Engineer Intern at Neuralink, starting January 2027. `,
    current: `Gray Marshall is a ${standing} CS student at UT Austin and a Software Engineer Intern at Neuralink. `,
    former: `Gray Marshall is a ${standing} CS student at UT Austin. `,
  }[nl];

  const neuralinkNow: NowItem = {
    what:
      nl === "upcoming"
        ? "Joining the Implant team as a Software Engineer Intern in January 2027."
        : "Software Engineer Intern on the Implant team.",
    where: "Neuralink",
  };
  const others: NowItem[] = [
    {
      what: "Leading the autonomous program as the driverless stack moves from simulation onto Orion.",
      where: "Longhorn Racing",
    },
    { what: "PitLane Director AC, one-operator race broadcasts, in closed beta.", where: "PitLane Systems" },
  ];

  return {
    status,
    standing,
    summary: [
      { text: `${lead}He leads the autonomous driving program he founded at ` },
      { text: "Longhorn Racing", href: "https://www.longhornracing.org" },
      { text: ", founded " },
      { text: "PitLane Systems", href: "https://www.pitlanesystems.com" },
      { text: " to build broadcast software for sim racing leagues, and co-founded " },
      { text: "Longhorn Sim Racing", href: "https://www.longhornsimracing.org" },
      { text: ". This is where the work lives." },
    ],
    about: [intro, ...PORTFOLIO.about],
    now: nl === "upcoming" ? [...others, neuralinkNow] : nl === "current" ? [neuralinkNow, ...others] : others,
    glance: [
      { v: senior ? "4th" : "3rd", k: "year, CS at UT Austin" },
      { v: "22", k: "ROS 2 packages in the driverless stack" },
      { v: "195", k: "CAN signals in the telemetry I co-built" },
      { v: "McCombs Fellow", k: "2026 cohort" },
      { v: "17", k: "overlays in PitLane Director AC" },
      { v: "170+", k: "members on the LSR platform" },
    ],
    description:
      "Portfolio of Gray Marshall: autonomous driving software, real-time systems, and production web platforms.",
    ogDescription: {
      upcoming:
        "Incoming Software Engineer Intern at Neuralink. Autonomous Systems Lead at Longhorn Racing and founder of PitLane Systems. CS at UT Austin.",
      current:
        "Software Engineer Intern at Neuralink. Autonomous Systems Lead at Longhorn Racing and founder of PitLane Systems. CS at UT Austin.",
      former:
        "Autonomous Systems Lead at Longhorn Racing and founder of PitLane Systems. CS at UT Austin.",
    }[nl],
  };
}

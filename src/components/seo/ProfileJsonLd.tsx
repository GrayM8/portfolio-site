import { PORTFOLIO } from "@/data/portfolio";
import { getProfile } from "@/data/profile";
import { homeUpdated, SITE_NAME, SITE_URL } from "@/lib/site";
import { periodState } from "@/lib/tenure";
import { JsonLd } from "./JsonLd";
import { PERSON_ID, PROFILE_PAGE_ID, WEBSITE_ID } from "./ids";

/**
 * Home-page JSON-LD: Person, WebSite, and ProfilePage as a linked graph, so
 * search engines treat them as one entity. ProfilePage marks this as the
 * profile of a named individual.
 */
export function ProfileJsonLd({ now }: { now: Date }) {
  const P = PORTFOLIO;
  const profile = getProfile(now);
  const roles = P.experience.filter((role) => periodState(role, now) === "current");
  const enrolled = periodState(P.education, now) !== "former";

  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: P.name,
    givenName: "Gray",
    familyName: "Marshall",
    alternateName: "Matthew Gray Marshall",
    url: SITE_URL,
    mainEntityOfPage: { "@id": PROFILE_PAGE_ID },
    image: `${SITE_URL}/assets/headshot-og.jpg`,
    jobTitle: P.role,
    description: profile.ogDescription,
    email: `mailto:${P.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Austin",
      addressRegion: "TX",
      addressCountry: "US",
    },
    [enrolled ? "affiliation" : "alumniOf"]: {
      "@type": "CollegeOrUniversity",
      name: P.education.school,
      url: "https://www.utexas.edu",
    },
    worksFor: roles.map((role) => ({
      "@type": "Organization",
      // "Longhorn Racing (FSAE EV)" is the team; the bracket is a note for readers.
      name: role.org.replace(/\s*\(.*\)$/, ""),
      ...(role.url ? { url: role.url } : {}),
    })),
    knowsAbout: Array.from(new Set(roles.flatMap((role) => role.skills))),
    sameAs: [
      `https://${P.github}`,
      // LinkedIn's canonical host has the www.
      `https://www.${P.linkedin.replace(/^www\./, "")}`,
    ],
  };

  const website = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: P.name,
    description: profile.description,
    inLanguage: "en-US",
    publisher: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
  };

  const profilePage = {
    "@type": "ProfilePage",
    "@id": PROFILE_PAGE_ID,
    url: SITE_URL,
    name: `${P.name} | ${P.role}`,
    description: profile.description,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    dateModified: homeUpdated(now),
    mainEntity: { "@id": PERSON_ID },
  };

  return <JsonLd graph={[person, website, profilePage]} />;
}

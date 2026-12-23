import type { AnyProject } from "@/data/portfolio";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/site";
import { JsonLd } from "./JsonLd";
import { PERSON_ID, WEBSITE_ID } from "./ids";

/** Shipped products, named by hand. Everything else is described by what it links to. */
const PRODUCTS: Record<string, object> = {
  pitlane: {
    "@type": "SoftwareApplication",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Windows",
  },
  lsr: { "@type": "WebSite" },
  trophysim: { "@type": "WebSite" },
  "invest-check": { "@type": "WebSite" },
};

function describe(project: AnyProject): object {
  const product = PRODUCTS[project.slug];
  if (product) return { ...product, ...(project.link ? { url: project.link } : {}) };
  const repo = project.repo ?? project.repos?.[0]?.url;
  return repo
    ? { "@type": "SoftwareSourceCode", codeRepository: repo }
    : { "@type": "CreativeWork" };
}

/**
 * Project-page JSON-LD. The page is an ItemPage about the work, so a linked
 * product site can keep its own schema without conflict.
 */
export function ProjectJsonLd({ project }: { project: AnyProject }) {
  const pageUrl = `${SITE_URL}/projects/${project.slug}`;
  const description = project.seoDescription ?? project.tagline;

  const page = {
    "@type": "ItemPage",
    "@id": pageUrl,
    url: pageUrl,
    name: `${project.title} | Gray Marshall`,
    description,
    inLanguage: "en-US",
    dateModified: CONTENT_UPDATED,
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Gray Marshall",
      url: SITE_URL,
    },
    mainEntity: { "@id": `${pageUrl}#project` },
  };

  const work = {
    ...describe(project),
    "@id": `${pageUrl}#project`,
    name: project.title,
    description,
    ...(project.image ? { image: `${SITE_URL}${project.image}` } : {}),
    keywords: project.tech.join(", "),
    // Not `author`: several of these are team projects.
    contributor: { "@id": PERSON_ID },
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Portfolio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE_URL}/#index` },
      { "@type": "ListItem", position: 3, name: project.title, item: pageUrl },
    ],
  };

  return <JsonLd graph={[page, work, breadcrumb]} />;
}

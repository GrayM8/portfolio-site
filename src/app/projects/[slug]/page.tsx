import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProjectSlugs, getProjectBySlug } from "@/data/portfolio";
import { ProjectJsonLd } from "@/components/seo/ProjectJsonLd";
import { pageMetadata } from "@/lib/metadata";
import { ProjectDetail } from "./ProjectDetail";

type Params = Promise<{ slug: string }>;

// Only the slugs returned below exist; anything else is a 404 rather than a page rendered on request.
export const dynamicParams = false;

// Regenerated daily, like the home page.
export const revalidate = 86400;

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return pageMetadata({
    title: `${project.title} | Gray Marshall`,
    description: project.seoDescription ?? project.tagline,
    path: `/projects/${slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  return (
    <>
      <ProjectJsonLd project={project} />
      <ProjectDetail project={project} />
    </>
  );
}

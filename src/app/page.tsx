import type { Metadata } from "next";
import { EditorialSite } from "@/components/editorial/EditorialSite";
import { ProfileJsonLd } from "@/components/seo/ProfileJsonLd";
import { PORTFOLIO } from "@/data/portfolio";
import { getProfile } from "@/data/profile";
import { pageMetadata } from "@/lib/metadata";

// Regenerated daily so tenures and "incoming" roles stay right without a deploy.
export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: `${PORTFOLIO.name} | ${PORTFOLIO.role}`,
    description: getProfile(new Date()).description,
    path: "/",
  });
}

export default function Home() {
  const now = new Date();
  return (
    <>
      <ProfileJsonLd now={now} />
      <EditorialSite nowIso={now.toISOString()} />
    </>
  );
}

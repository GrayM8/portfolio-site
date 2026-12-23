import { EditorialSite } from "@/components/editorial/EditorialSite";
import { ProfileJsonLd } from "@/components/seo/ProfileJsonLd";

// Regenerated daily so tenures and "incoming" roles stay right without a deploy.
export const revalidate = 86400;

export default function Home() {
  return (
    <>
      <ProfileJsonLd />
      <EditorialSite nowIso={new Date().toISOString()} />
    </>
  );
}

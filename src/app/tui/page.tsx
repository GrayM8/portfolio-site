import type { Metadata } from "next";
import { TerminalSite } from "@/components/terminal/TerminalSite";

const title = "gray@austin:~$ | Gray Marshall";
const description =
  "Gray Marshall's portfolio as a working terminal: projects, roles, and writing, one command at a time. Type help to start.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tui" },
  openGraph: {
    title,
    description,
    url: "/tui",
    siteName: "graymarshall.dev",
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

// Regenerated daily so date-aware content stays right without a deploy.
export const revalidate = 86400;

export default function TuiPage() {
  return <TerminalSite nowIso={new Date().toISOString()} />;
}

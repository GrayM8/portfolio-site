import type { Metadata } from "next";
import { TerminalSite } from "@/components/terminal/TerminalSite";

export const metadata: Metadata = {
  title: "gray@austin:~$ | Gray Marshall",
  description:
    "Interactive terminal-style portfolio. Type `help` for commands.",
};

// Regenerated daily so date-aware content stays right without a deploy.
export const revalidate = 86400;

export default function TuiPage() {
  return <TerminalSite nowIso={new Date().toISOString()} />;
}

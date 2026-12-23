"use client";

import { useEffect, type ReactNode } from "react";
import posthog from "posthog-js";

/** Records one view of a project page. */
export function ProjectViewed({
  slug,
  title,
  status,
  year,
}: {
  slug: string;
  title: string;
  status: string;
  year: string;
}) {
  useEffect(() => {
    posthog.capture("project_viewed", {
      project_slug: slug,
      project_title: title,
      project_status: status,
      project_year: year,
    });
  }, [slug, title, status, year]);
  return null;
}

/** An outbound project link that records its click. */
export function ProjectLink({
  slug,
  title,
  type,
  label,
  href,
  className,
  children,
}: {
  slug: string;
  title: string;
  type: "live" | "repo";
  label: string;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      onClick={() =>
        posthog.capture("project_link_clicked", {
          project_slug: slug,
          project_title: title,
          link_type: type,
          link_label: label,
          link_url: href,
        })
      }
    >
      {children}
    </a>
  );
}

"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

type Props = { slug: string; title: string; status: string; year: string };

/** Records one view of a project page. */
export function ProjectViewed({ slug, title, status, year }: Props) {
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

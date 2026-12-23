"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import posthog from "posthog-js";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
  href: string;
  /** PostHog event sent on click, with its properties. */
  event: string;
  data?: Record<string, string | number | boolean | undefined>;
};

/** A link that reports its click. Other sites open in a new tab. */
export function TrackedLink({ href, event, data, ...rest }: Props) {
  const external = /^https?:\/\//.test(href);
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={() => posthog.capture(event, data)}
      {...rest}
    />
  );
}

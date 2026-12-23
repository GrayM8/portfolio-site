"use client";

import { ArrowUpRight } from "lucide-react";
import { isWorthShowing, useGithubActivity } from "@/lib/github";
import { ActivitySpark } from "./ActivitySpark";

/**
 * The GitHub row under the portrait. On its own it is a plain profile link; the
 * chart fades into space the row already holds once there is activity worth
 * showing. Loading, a failed request and a quiet month all look like the link,
 * and nothing moves.
 */
export function GithubStrip({ username }: { username: string }) {
  const activity = useGithubActivity();
  const shown = activity && isWorthShowing(activity) ? activity : null;

  return (
    <a
      href={`https://github.com/${username}`}
      target="_blank"
      rel="noreferrer"
      className="group @container block font-mono no-underline"
    >
      <span className="grid grid-cols-[auto_1fr_auto] items-center gap-4 h-[72px] px-3 md:px-4">
        <span>
          <span className="o3-kicker block">GitHub</span>
          <span className="mt-1 block text-[12px] text-ink transition-colors group-hover:text-accent">
            {username}
          </span>
        </span>
        {shown ? (
          <span className="o3-fade-in block min-w-0">
            <span className="block h-7">
              <ActivitySpark daily={shown.daily} />
            </span>
            <span className="mt-1.5 block text-[11px] leading-none text-sub text-right whitespace-nowrap">
              {shown.eventsTotal.toLocaleString("en-US")} contributions
              <span className="hidden @min-[340px]:inline"> in 30 days</span>
            </span>
          </span>
        ) : (
          <span />
        )}
        <ArrowUpRight
          size={14}
          strokeWidth={1.75}
          aria-hidden
          className="text-sub transition-colors group-hover:text-accent @max-[300px]:hidden"
        />
      </span>
    </a>
  );
}

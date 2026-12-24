"use client";

import { Github } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGithubActivity } from "@/lib/github";

const DAYS = 30;

/** "Dec 23" from "2026-12-23", without a trip through the visitor's time zone. */
function dayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}

/** Thirty days of GitHub contributions. A flat line and dashes until the data arrives. */
export function ActivityPanel({ username }: { username: string }) {
  const activity = useGithubActivity();
  const points = activity
    ? activity.daily.map((count, i) => ({ label: dayLabel(activity.dates[i]), count }))
    : Array.from({ length: DAYS }, () => ({ label: "", count: 0 }));
  const metrics = [
    { label: "reviews", value: activity?.reviewsGiven, unit: "given" },
    { label: "repos", value: activity?.reposTouched, unit: "touched" },
    { label: "commits", value: activity?.commitsMade, unit: "made" },
  ];

  return (
    <div className="mt-4 border border-rule bg-card font-mono">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-rule text-[10px] uppercase tracking-widest text-sub">
        <span>Activity · last 30 days</span>
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 no-underline text-accent"
        >
          <span>{username}</span>
          <Github size={13} strokeWidth={1.75} aria-hidden />
        </a>
      </div>

      <div className="h-[84px] px-2 pt-3 pb-2">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 440, height: 64 }}
        >
          <AreaChart
            data={points}
            margin={{ top: 4, right: 6, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <defs>
              <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="var(--rule)"
              strokeDasharray="2 3"
              opacity={0.7}
            />
            <XAxis dataKey="label" hide />
            <YAxis
              domain={[0, (max: number) => Math.max(1, max)]}
              width={34}
              tickCount={3}
              axisLine={false}
              tickLine={false}
              tickMargin={4}
              tick={{ fill: "var(--sub)", fontSize: 10, fontFamily: "var(--font-mono)" }}
              tickFormatter={(v: number) => (Number.isInteger(v) ? `${v}` : "")}
            />
            {activity && (
              <Tooltip
                cursor={{ stroke: "var(--accent)", strokeWidth: 0.6, strokeDasharray: "2 3" }}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--rule)",
                  borderRadius: 0,
                  padding: "6px 8px",
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  boxShadow: "none",
                }}
                labelStyle={{
                  color: "var(--sub)",
                  fontSize: 10,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  marginBottom: 2,
                }}
                itemStyle={{ color: "var(--ink)", padding: 0 }}
                formatter={(v) => [`${v}`, "contributions"]}
              />
            )}
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--accent)"
              strokeWidth={1.4}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="url(#activity-fill)"
              isAnimationActive="auto"
              animationDuration={600}
              dot={false}
              activeDot={{ r: 3, fill: "var(--accent)", stroke: "var(--card)", strokeWidth: 1.5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <dl className="m-0 grid grid-cols-3 border-t border-rule divide-x divide-rule">
        {metrics.map(({ label, value, unit }) => (
          <div key={label} className="px-4 py-3 min-w-0">
            <dt className="text-[10px] uppercase tracking-widest text-sub">{label}</dt>
            <dd className="m-0 mt-1 flex flex-wrap items-baseline gap-x-1">
              <span className="text-[18px] leading-none font-medium tabular-nums text-ink">
                {value?.toLocaleString("en-US") ?? "–"}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-sub">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

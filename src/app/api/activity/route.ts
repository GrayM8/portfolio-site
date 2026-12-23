import { NextResponse } from "next/server";

/** The only account this endpoint ever queries; request parameters are ignored. */
const LOGIN = "GrayM8";
const DAYS = 30;
// GitHub's contribution calendar buckets days in the user's profile timezone.
// Hardcoded to Gray's TZ so the last slot is always "today in Austin," not a
// phantom tomorrow-in-UTC partial that GitHub pads in when the query window
// crosses UTC midnight.
const CALENDAR_TZ = "America/Chicago";
const FRESH_SECONDS = 600;
const UPSTREAM_TIMEOUT_MS = 5000;

export const maxDuration = 10;

export type GithubActivity = {
  daily: number[];
  dates: string[];
  eventsTotal: number;
  reviewsGiven: number;
  reposTouched: number;
  commitsMade: number;
  streak: number;
  lastSynced: number;
};

/** Sent with status 503. */
export type ActivityUnavailable = {
  error: "unavailable";
  reason: "not_configured" | "timeout" | "upstream";
};

type ContributionDay = { date: string; contributionCount: number };
type GraphQLResponse = {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: { contributionDays: ContributionDay[] }[];
        };
        totalCommitContributions: number;
        totalPullRequestReviewContributions: number;
        totalRepositoriesWithContributedCommits: number;
      };
    } | null;
  };
  errors?: { message: string }[];
};

const QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          weeks {
            contributionDays { date contributionCount }
          }
        }
        totalCommitContributions
        totalPullRequestReviewContributions
        totalRepositoriesWithContributedCommits
      }
    }
  }
`;

function todayInTz(tz: string): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: tz });
}

function shiftDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function unavailable(reason: ActivityUnavailable["reason"]) {
  return NextResponse.json<ActivityUnavailable>(
    { error: "unavailable", reason },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

async function fetchContributions(
  token: string,
  from: string,
  to: string,
): Promise<GraphQLResponse> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "portfolio-site",
    },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, from, to } }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    // The CDN keys on the full URL, so any query string misses it. This cache keys
    // on the request to GitHub, which keeps strangers from spending the token.
    next: { revalidate: FRESH_SECONDS },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return (await res.json()) as GraphQLResponse;
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return unavailable("not_configured");

  const today = todayInTz(CALENDAR_TZ);
  const earliest = shiftDate(today, -(DAYS - 1));

  let payload: GraphQLResponse;
  try {
    // Austin midnight to midnight, so the request stays identical (and cacheable) all day.
    payload = await fetchContributions(
      token,
      `${earliest}T06:00:00Z`,
      `${shiftDate(today, 1)}T05:59:59Z`,
    );
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return unavailable(timedOut ? "timeout" : "upstream");
  }
  if (payload.errors?.length || !payload.data?.user) return unavailable("upstream");

  const cc = payload.data.user.contributionsCollection;
  const byDate = new Map(
    cc.contributionCalendar.weeks
      .flatMap((w) => w.contributionDays)
      .map((d) => [d.date, d.contributionCount]),
  );

  const dates = Array.from({ length: DAYS }, (_, i) => shiftDate(earliest, i));
  const daily = dates.map((date) => byDate.get(date) ?? 0);

  let streak = 0;
  while (streak < DAYS && daily[DAYS - 1 - streak] > 0) streak++;

  return NextResponse.json<GithubActivity>(
    {
      daily,
      dates,
      eventsTotal: daily.reduce((a, b) => a + b, 0),
      reviewsGiven: cc.totalPullRequestReviewContributions,
      reposTouched: cc.totalRepositoriesWithContributedCommits,
      commitsMade: cc.totalCommitContributions,
      streak,
      lastSynced: Date.now(),
    },
    {
      headers: {
        "Cache-Control": `public, max-age=60, s-maxage=${FRESH_SECONDS}, stale-while-revalidate=86400`,
      },
    },
  );
}

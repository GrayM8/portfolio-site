"use client";

import { useSyncExternalStore } from "react";
import type { GithubActivity } from "@/app/api/activity/route";

/** A response saved longer ago than this no longer describes the last 30 days. */
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000;

/* Under either of these a 30-day chart reads as a flat line. */
const MIN_CONTRIBUTIONS = 40;
const MIN_ACTIVE_DAYS = 10;

/** Whether there is enough recent activity to be worth a chart. */
export function isWorthShowing(a: GithubActivity): boolean {
  return (
    a.eventsTotal >= MIN_CONTRIBUTIONS &&
    a.daily.filter((n) => n > 0).length >= MIN_ACTIVE_DAYS
  );
}

const STORAGE_KEY = "gm_activity";

function isActivity(v: unknown): v is GithubActivity {
  const a = v as GithubActivity | null;
  return (
    typeof a === "object" &&
    a !== null &&
    Array.isArray(a.daily) &&
    Array.isArray(a.dates) &&
    a.dates.length === a.daily.length &&
    typeof a.eventsTotal === "number" &&
    typeof a.lastSynced === "number"
  );
}

function readCache(): GithubActivity | null {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    return isActivity(parsed) && Date.now() - parsed.lastSynced < MAX_CACHE_AGE_MS
      ? parsed
      : null;
  } catch {
    return null;
  }
}

/*
 * A store shared by the page: it starts from the last saved response, asks the
 * API once per page load, and keeps what it had if that fails.
 */
let data: GithubActivity | null | undefined;
let requested = false;
const listeners = new Set<() => void>();

async function refresh() {
  try {
    const res = await fetch("/api/activity");
    const fresh: unknown = res.ok ? await res.json() : null;
    if (!isActivity(fresh)) return;
    data = fresh;
    listeners.forEach((notify) => notify());
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Offline, blocked, or no storage: what is on screen stays.
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (!requested) {
    requested = true;
    void refresh();
  }
  return () => {
    listeners.delete(notify);
  };
}

function getSnapshot(): GithubActivity | null {
  if (data === undefined) data = readCache();
  return data;
}

const getServerSnapshot = () => null;

/** Null on the server, while loading, and when the API fails with nothing saved. */
export function useGithubActivity(): GithubActivity | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

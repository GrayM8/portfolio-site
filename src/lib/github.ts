"use client";

import { useSyncExternalStore } from "react";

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

function storageKey(user: string) {
  return `gm_activity_${user}`;
}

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

function readCache(user: string): GithubActivity | null {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey(user)) ?? "null");
    return isActivity(parsed) && Date.now() - parsed.lastSynced < MAX_CACHE_AGE_MS
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function writeCache(user: string, data: GithubActivity) {
  try {
    window.localStorage.setItem(storageKey(user), JSON.stringify(data));
  } catch {
    // Quota or privacy mode: the next visit just waits for the network.
  }
}

/**
 * One store per user: it starts from the last saved response, asks the API once
 * per page load, and keeps what it had if that fails.
 */
function createStore(user: string) {
  let data: GithubActivity | null | undefined;
  let requested = false;
  const listeners = new Set<() => void>();

  async function refresh() {
    try {
      const res = await fetch(`/api/activity?user=${encodeURIComponent(user)}`);
      const fresh: unknown = res.ok ? await res.json() : null;
      if (!isActivity(fresh)) return;
      data = fresh;
      writeCache(user, fresh);
      listeners.forEach((notify) => notify());
    } catch {
      // Offline or blocked: keep the saved response, or nothing.
    }
  }

  return {
    subscribe(notify: () => void) {
      listeners.add(notify);
      if (!requested) {
        requested = true;
        void refresh();
      }
      return () => {
        listeners.delete(notify);
      };
    },
    getSnapshot(): GithubActivity | null {
      if (data === undefined) data = readCache(user);
      return data;
    },
  };
}

const stores = new Map<string, ReturnType<typeof createStore>>();

function storeFor(user: string) {
  let store = stores.get(user);
  if (!store) stores.set(user, (store = createStore(user)));
  return store;
}

const getServerSnapshot = () => null;

/** Null on the server, while loading, and when the API fails with nothing saved. */
export function useGithubActivity(user: string): GithubActivity | null {
  const { subscribe, getSnapshot } = storeFor(user);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

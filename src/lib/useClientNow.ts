"use client";

import { useSyncExternalStore } from "react";

let loadedAt: Date | null = null;

const subscribe = () => () => {};
// The same object every time: a new Date per call would re-render forever.
const getSnapshot = () => (loadedAt ??= new Date());
const getServerSnapshot = () => null;

/** The visitor's clock at page load; null in server HTML and while hydrating. */
export function useClientNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

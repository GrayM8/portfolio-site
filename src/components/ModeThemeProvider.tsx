"use client";

import posthog from "posthog-js";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { THEME_COLOR, THEME_KEY, type Theme } from "@/lib/theme";

/*
 * The theme lives in `data-theme` on <html>. The script in layout.tsx sets it
 * before first paint, globals.css styles from it, and React reads it here.
 */
const listeners = new Set<() => void>();

function applyTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[next]);
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  // Another tab changed the theme.
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY && (e.newValue === "light" || e.newValue === "dark")) {
      applyTheme(e.newValue);
    }
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

const getTheme = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
const getServerTheme = (): Theme => "dark";

function toggleTheme() {
  const from = getTheme();
  const to: Theme = from === "dark" ? "light" : "dark";
  applyTheme(to);
  try {
    localStorage.setItem(THEME_KEY, to);
  } catch {
    // Storage is unavailable in some private windows; the toggle still works.
  }
  posthog.capture("theme_toggled", { from_theme: from, to_theme: to });
}

/** Mounts the "t" shortcut that switches between light and dark. */
export function ModeThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === "t" || e.key === "T") toggleTheme();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return children;
}

/** `theme` is "dark" in server HTML; prefer CSS variables for anything painted first. */
export function useModeTheme(): { theme: Theme; toggleTheme: () => void } {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  return { theme, toggleTheme };
}

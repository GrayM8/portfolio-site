"use client";

import { useSyncExternalStore } from "react";
import { NAV_SECTIONS, type SectionId } from "./sections";

/** Distance from the top at which a section counts as reached; clears the sticky nav. */
const THRESHOLD = 96;

function subscribe(onChange: () => void) {
  let raf = 0;
  const schedule = () => {
    raf ||= window.requestAnimationFrame(() => {
      raf = 0;
      onChange();
    });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    window.cancelAnimationFrame(raf);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}

function getSnapshot(): SectionId {
  let current: SectionId = NAV_SECTIONS[0].id;
  for (const { id } of NAV_SECTIONS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= THRESHOLD) current = id;
  }
  // The last section can be too short to reach the threshold.
  const { scrollHeight } = document.documentElement;
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2) {
    return NAV_SECTIONS[NAV_SECTIONS.length - 1].id;
  }
  return current;
}

const getServerSnapshot = (): SectionId => NAV_SECTIONS[0].id;

/** The home page section under the sticky nav. */
export function useActiveSection(): SectionId {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

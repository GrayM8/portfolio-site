import type { CSSProperties } from "react";

export type Palette = {
  bg: string;
  cover: string;
  ink: string;
  sub: string;
  rule: string;
  accent: string;
  soft: string;
  card: string;
};

/** Mirrored in src/app/globals.css; change both together. */
export const o3Styles: { light: Palette; dark: Palette } = {
  light: {
    bg: "#f5ecd8",
    cover: "#e8dcbe",
    ink: "#18140a",
    sub: "#5f5743",
    rule: "#cfc09c",
    accent: "#a43b0a",
    soft: "#e4d7b6",
    card: "#fbf5e6",
  },
  dark: {
    bg: "#0b0a07",
    cover: "#18160f",
    ink: "#f4ecd6",
    sub: "#948b78",
    rule: "#2b2820",
    accent: "#ff7a1a",
    soft: "#1f1c13",
    card: "#16140d",
  },
};

/**
 * The palette as references to the variables in globals.css, for components
 * that take a `Palette`. Server markup built from it is right in both themes,
 * so a light-theme visitor never sees a dark first paint.
 */
export const themeVars: Palette = {
  bg: "var(--bg)",
  cover: "var(--cover)",
  ink: "var(--ink)",
  sub: "var(--sub)",
  rule: "var(--rule)",
  accent: "var(--accent)",
  soft: "var(--soft)",
  card: "var(--card)",
};

export function paletteFor(theme: "light" | "dark"): Palette {
  return theme === "dark" ? o3Styles.dark : o3Styles.light;
}

export function paletteToVars(c: Palette): CSSProperties {
  return {
    "--bg": c.bg,
    "--cover": c.cover,
    "--ink": c.ink,
    "--sub": c.sub,
    "--rule": c.rule,
    "--accent": c.accent,
    "--soft": c.soft,
    "--card": c.card,
  } as CSSProperties;
}

/** Shared by the pre-hydration script in layout.tsx and the theme toggle. */

export type Theme = "light" | "dark";

export const THEME_KEY = "gm_theme";

/** Browser chrome color per theme: `--bg` from globals.css, which the masthead sits on. */
export const THEME_COLOR: Record<Theme, string> = {
  dark: "#0b0a07",
  light: "#f5ecd8",
};

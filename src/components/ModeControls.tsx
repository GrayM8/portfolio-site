"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useModeTheme } from "./ModeThemeProvider";

type Props = {
  palette: "editorial" | "terminal";
};

export function ModeControls({ palette }: Props) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useModeTheme();
  const isDark = theme === "dark";
  const isTerminal = pathname?.startsWith("/tui");

  const col =
    palette === "editorial"
      ? {
          active: "var(--ink)",
          activeText: "var(--bg)",
          inactive: "var(--sub)",
          rule: "var(--rule)",
          track: "color-mix(in srgb, var(--ink) 4%, transparent)",
          iconColor: "var(--ink)",
        }
      : {
          active: isDark ? "#e8e4d8" : "#14130f",
          activeText: isDark ? "#0a0a09" : "#eeeae4",
          inactive: isDark ? "#8a857a" : "#5a554a",
          rule: isDark ? "#24231f" : "#c7bfad",
          track: isDark ? "#16140d" : "#e3d9c4",
          iconColor: isDark ? "#e8e4d8" : "#14130f",
        };

  return (
    <div className="flex items-stretch gap-2">
      <div
        className="flex items-stretch"
        style={{
          border: `1px solid ${col.rule}`,
          background: col.track,
        }}
      >
        <Link
          href="/"
          aria-current={!isTerminal ? "true" : undefined}
          className="px-2.5 py-1 italic font-[family-name:var(--font-serif-alt)] text-[15px] leading-[1] tracking-normal normal-case transition-colors no-underline flex items-center"
          style={{
            background: !isTerminal ? col.active : "transparent",
            color: !isTerminal ? col.activeText : col.inactive,
          }}
        >
          Editorial
        </Link>
        <Link
          href="/tui"
          aria-current={isTerminal ? "true" : undefined}
          className="px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors no-underline flex items-center"
          style={{
            background: isTerminal ? col.active : "transparent",
            color: isTerminal ? col.activeText : col.inactive,
          }}
        >
          :terminal
        </Link>
      </div>
      {/* The label names the action, not the state, so server HTML is right in both themes. */}
      <button
        type="button"
        onClick={toggleTheme}
        title="Switch between light and dark (T)"
        aria-label="Switch between light and dark"
        className="inline-flex items-center justify-center w-7 min-h-7 cursor-pointer transition-colors"
        style={{
          background: "transparent",
          color: col.iconColor,
          border: `1px solid ${col.rule}`,
        }}
      >
        <Moon size={13} strokeWidth={1.75} aria-hidden className="gm-if-dark" />
        <Sun size={13} strokeWidth={1.75} aria-hidden className="gm-if-light" />
      </button>
    </div>
  );
}

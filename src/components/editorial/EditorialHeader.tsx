"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { NAV_SECTIONS } from "@/lib/sections";
import { useActiveSection } from "@/lib/useActiveSection";
import { useClientNow } from "@/lib/useClientNow";
import { useAustinTemp } from "@/lib/weather";
import { ModeControls } from "../ModeControls";
import { PAD, WRAP } from "./shared";

type Props = {
  /** When true, nav links are fragment-only (#id) and follow the scroll; otherwise they route to the home page (/#id). */
  homeRoute?: boolean;
  /** Render time, so the masthead date is already in the server HTML. */
  nowIso?: string;
};

function monthYear(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "America/Chicago",
  });
}

export function EditorialHeader({ homeRoute = false, nowIso }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const temp = useAustinTemp();
  const clientNow = useClientNow();
  const now = clientNow ?? (nowIso ? new Date(nowIso) : null);
  const spied = useActiveSection();
  const active = homeRoute ? spied : null;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    // A tap, or a Tab, that lands outside the bar.
    const onOutside = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [menuOpen]);

  const navLink = (id: string, label: string, className: string) => {
    const props = {
      className: `o3-link ${className}`,
      "data-active": active === id,
      "aria-current": active === id ? ("true" as const) : undefined,
      onClick: () => setMenuOpen(false),
      children: label,
    };
    return homeRoute ? (
      <a key={id} href={`#${id}`} {...props} />
    ) : (
      <Link key={id} href={`/#${id}`} {...props} />
    );
  };

  return (
    <>
      <a href="#main" className="o3-skip">
        Skip to content
      </a>
      <header className="border-b border-ink bg-paper">
        <div
          className={`${WRAP} ${PAD} py-3 md:py-3.5 grid grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-6`}
        >
          <div className="hidden md:block col-start-1 font-mono text-[11px] tracking-[0.08em] uppercase whitespace-nowrap text-sub">
            Vol. 03<span className="max-lg:hidden"> · Issue 01</span>
            {now && ` · ${monthYear(now)}`}
          </div>
          <Link
            href="/"
            className="col-start-2 font-serif text-[17px] sm:text-[20px] md:text-[22px] font-medium tracking-tight whitespace-nowrap text-center no-underline text-ink"
          >
            graymarshall<span className="text-accent">.dev</span>{" "}
            <span className="text-sub font-normal">—</span>{" "}
            <span className="italic font-normal">portfolio</span>
          </Link>
          <div className="col-start-3 flex items-center justify-end gap-3 font-mono text-[11px] text-sub">
            <span className="hidden sm:inline whitespace-nowrap">
              Austin, TX{temp !== null ? ` · ${temp}°F` : ""}
            </span>
          </div>
        </div>
      </header>

      <nav
        ref={nav}
        aria-label="Main"
        className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85"
      >
        <div
          className={`${WRAP} ${PAD} py-2.5 lg:py-3 flex justify-between items-center gap-4 font-mono text-[11px] tracking-widest uppercase text-sub`}
        >
          <div className="hidden lg:flex gap-6 xl:gap-7">
            {NAV_SECTIONS.map((s) => navLink(s.id, s.nav, "shrink-0"))}
          </div>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="lg:hidden inline-flex items-center gap-2 -ml-2 px-2 py-1.5 uppercase tracking-widest cursor-pointer transition-colors hover:text-accent"
          >
            {menuOpen ? (
              <X size={16} strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu size={16} strokeWidth={1.75} aria-hidden />
            )}
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
          {/* Right after its button, so Tab goes from the button into the links. */}
          <div
            id="mobile-nav"
            hidden={!menuOpen}
            className="lg:hidden absolute inset-x-0 top-full border-y border-rule bg-paper shadow-[0_24px_40px_-24px_rgba(0,0,0,0.45)]"
          >
            <div
              className={`${WRAP} ${PAD} py-3 grid grid-cols-2 sm:grid-cols-4 gap-x-6 font-mono text-[12px] tracking-widest uppercase text-sub`}
            >
              {NAV_SECTIONS.map((s) => navLink(s.id, s.nav, "py-2.5 after:bottom-[7px] w-fit"))}
            </div>
          </div>

          <ModeControls palette="editorial" />
        </div>
      </nav>
    </>
  );
}

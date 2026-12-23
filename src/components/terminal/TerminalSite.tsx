"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  version as reactVersion,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useAustinTemp } from "@/lib/weather";
import { ModeControls } from "../ModeControls";
import { useModeTheme } from "../ModeThemeProvider";
import type { Ports } from "./commands";
import type { Line } from "./lines";
import { Output } from "./Output";
import { Prompt } from "./Prompt";
import { execute, expandHistory } from "./shell";
import { buildSite, type Site } from "./site";
import s from "./terminal.module.css";

const NAV = ["about", "work", "projects", "now", "experience", "education", "notes", "contact"];

/** Old output is dropped past this many commands. */
const SCROLLBACK = 100;

/** One command and what it printed. */
type Entry = {
  id: number;
  command?: string;
  cwd: string;
  lines: Line[];
  /** Position on the boot screen, for the staggered reveal. */
  boot?: number;
};

const nextId = (entries: Entry[]) => (entries[entries.length - 1]?.id ?? -1) + 1;

const bootEntries = (site: Site, firstId = 0): Entry[] =>
  site.boot().map((step, i) => ({ id: firstId + i, cwd: "", boot: i, ...step }));

const finePointer = () => window.matchMedia("(pointer: fine)").matches;

function Ps1({ cwd }: { cwd: string }) {
  return (
    <>
      <span className={s.wide}>
        <span className={s.user}>gray@austin</span>
        <span className={s.sub}>:</span>
      </span>
      <span className={s.path}>{cwd ? `~/${cwd}` : "~"}</span>
      <span className={s.mark}>$</span>{" "}
    </>
  );
}

export function TerminalSite({ nowIso }: { nowIso: string }) {
  const { theme, toggleTheme } = useModeTheme();
  const site = useMemo(() => buildSite(nowIso), [nowIso]);
  const temp = useAustinTemp();
  const router = useRouter();

  const [entries, setEntries] = useState<Entry[]>(() => bootEntries(site));
  const [history, setHistory] = useState<string[]>([]);
  const [cwd, setCwd] = useState("");
  const screenRef = useRef<HTMLElement | null>(null);
  const lastRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const runCommand = useCallback(
    (raw: string) => {
      const input = expandHistory(raw, history).trim();
      const typed = input ? [...history, input] : history;
      const ports: Ports = {
        navigate: (path) => router.push(path),
        external: (url, target) => {
          posthog.capture("terminal_external_link_opened", { target, url });
          if (url.startsWith("mailto:")) window.location.href = url;
          else window.open(url, "_blank", "noopener,noreferrer");
        },
        setTheme: (next) => {
          // Read live: one command line can switch the theme more than once.
          if (next !== document.documentElement.dataset.theme) toggleTheme();
        },
        browser: () => ({
          host: window.location.host,
          size: `${window.innerWidth}x${window.innerHeight}`,
          next: (window as { next?: { version?: string } }).next?.version,
          react: reactVersion.split("-")[0],
        }),
      };
      const out = execute(input, {
        site,
        cwd,
        ports,
        theme,
        history: typed,
        onRun: (command, hasArg) =>
          posthog.capture("terminal_command_run", { command, has_arg: hasArg }),
      });

      setHistory(typed);
      setCwd(out.cwd);
      setEntries((prev) => {
        const id = nextId(prev);
        if (out.reboot) return bootEntries(site, id);
        if (out.cleared) return [{ id, cwd, lines: out.lines }];
        return [...prev, { id, cwd, command: input, lines: out.lines }].slice(-SCROLLBACK);
      });
    },
    [cwd, history, router, site, theme, toggleTheme],
  );

  const runFromClick = useCallback(
    (command: string, e: MouseEvent) => {
      runCommand(command);
      // A mouse user can type next. Keyboard users keep their place, and phones their screen.
      if (e.detail > 0 && finePointer()) inputRef.current?.focus({ preventScroll: true });
    },
    [runCommand],
  );

  // New output scrolls into view. When it is taller than the screen, its first line does.
  useLayoutEffect(() => {
    const screen = screenRef.current;
    const last = lastRef.current;
    if (!screen || !last) return;
    const isBoot = entries[entries.length - 1].boot !== undefined;
    screen.scrollTop = isBoot
      ? 0
      : Math.min(last.offsetTop - 12, screen.scrollHeight - screen.clientHeight);
  }, [entries]);

  useEffect(() => {
    if (finePointer()) inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Typing anywhere goes to the prompt, as in a terminal window. Capturing keeps the
  // site-wide single-key shortcuts from firing on the first letter of a command.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idle = !document.activeElement || document.activeElement === document.body;
      if (!idle || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === " ") return;
      inputRef.current?.focus();
      e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <div className={s.tui}>
      <header className={s.header}>
        <div className={s.host}>
          <span className={s.mark}>$</span> gray@austin:<span className={s.path}>~</span>
        </div>
        <nav className={s.nav} aria-label="Sections">
          {NAV.map((name) => (
            <button
              key={name}
              type="button"
              className={s.navItem}
              onClick={(e) => runFromClick(name, e)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className={s.meta}>
          {temp !== null && <span className={s.wide}>Austin {temp}°F</span>}
          <ModeControls palette="terminal" />
        </div>
      </header>

      <main
        ref={screenRef}
        className={s.screen}
        onClick={(e) => {
          const onControl = (e.target as Element).closest("a, button, input");
          const selecting = window.getSelection()?.toString();
          if (!onControl && !selecting) inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <h1 className="sr-only">
          {site.P.name}, {site.P.role}: terminal
        </h1>
        <div role="log" aria-live="polite">
          {entries.map((entry, i) => (
            <div
              key={entry.id}
              ref={i === entries.length - 1 ? lastRef : undefined}
              className={entry.boot === undefined ? s.entry : `${s.entry} ${s.boot}`}
              style={
                entry.boot === undefined ? undefined : ({ "--i": entry.boot } as CSSProperties)
              }
            >
              {entry.command !== undefined && (
                <div className={s.command}>
                  <span aria-hidden>
                    <Ps1 cwd={entry.cwd} />
                  </span>
                  {entry.command}
                </div>
              )}
              <Output lines={entry.lines} onRun={runFromClick} />
            </div>
          ))}
        </div>
        <noscript>
          <p className={s.noscript}>
            Commands need JavaScript. The <Link href="/">editorial site</Link> has everything
            without it.
          </p>
        </noscript>
        <Prompt
          inputRef={inputRef}
          ps1={<Ps1 cwd={cwd} />}
          place={{ site, cwd }}
          history={history}
          onSubmit={runCommand}
          onClear={() => setEntries((prev) => [{ id: nextId(prev), cwd, lines: [] }])}
          onCancel={(input) =>
            setEntries((prev) => [
              ...prev,
              { id: nextId(prev), cwd, command: `${input}^C`, lines: [] },
            ])
          }
          onEdit={() => {
            const screen = screenRef.current;
            if (screen) screen.scrollTop = screen.scrollHeight;
          }}
          onPage={(direction) => {
            const screen = screenRef.current;
            screen?.scrollBy({ top: direction * screen.clientHeight * 0.9 });
          }}
        />
      </main>
    </div>
  );
}

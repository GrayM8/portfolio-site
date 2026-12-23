"use client";

import { Fragment, memo, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import type { Line, Span, Text, Tone } from "./lines";
import s from "./terminal.module.css";

type RunHandler = (command: string, e: MouseEvent) => void;

const cx = (...names: Array<string | false | undefined>) =>
  names.filter(Boolean).join(" ") || undefined;

const tone = (t?: Tone) => t && s[t];

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

function SpanView({ span, onRun }: { span: Span; onRun: RunHandler }) {
  const { text, href, run } = span;
  const className = cx(
    tone(span.tone),
    span.wide && s.wide,
    (href || run) && s.link,
    run && s.run,
  );

  if (href?.startsWith("/") && !href.startsWith("/assets/")) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={className}
        onClick={(e) => {
          if (!run || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          onRun(run, e);
        }}
      >
        {text}
      </Link>
    );
  }
  if (href) {
    const newTab = !href.startsWith("mailto:");
    return (
      <a
        href={href}
        className={className}
        {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
        onClick={() => {
          if (href.startsWith("/")) return;
          posthog.capture("terminal_external_link_opened", { target: text, url: href });
        }}
      >
        {text}
      </a>
    );
  }
  if (run) {
    return (
      <button type="button" className={className} onClick={(e) => onRun(run, e)}>
        {text}
      </button>
    );
  }
  return className ? <span className={className}>{text}</span> : text;
}

function TextView({ text, onRun }: { text: Text; onRun: RunHandler }) {
  const spans = Array.isArray(text) ? text : [text];
  return spans.map((span, i) => (
    <Fragment key={i}>
      {typeof span === "string" ? span : <SpanView span={span} onRun={onRun} />}
    </Fragment>
  ));
}

const columns = (cols: number[], last = "minmax(0, 1fr)") =>
  [...cols.map((n) => `${n}ch`), last].join(" ");

function LineView({ line, onRun }: { line: Line; onRun: RunHandler }) {
  switch (line.t) {
    case "text": {
      const marker = line.marker ? `${line.marker} ` : "";
      const indent = (line.indent ?? 0) + marker.length;
      return (
        <div
          className={cx(s.text, tone(line.tone))}
          style={indent ? vars({ "--indent": indent, "--hang": marker.length }) : undefined}
        >
          {marker && <span className={s.sub}>{marker}</span>}
          <TextView text={line.text} onRun={onRun} />
        </div>
      );
    }
    case "row": {
      const [first = 0, ...rest] = line.cols;
      const dot = line.dot && (
        <span
          aria-hidden
          className={cx(s.dot, line.dot === "on" && s.dotOn, line.dot === "soon" && s.dotSoon)}
        />
      );
      return (
        <div
          className={cx(s.row, line.stack && s.stack, tone(line.tone))}
          style={vars({ "--cols": columns([first + (dot ? 2 : 0), ...rest]) })}
        >
          {line.cells.map((cell, i) => (
            <div key={i}>
              {i === 0 && dot}
              <TextView text={cell} onRun={onRun} />
            </div>
          ))}
        </div>
      );
    }
    case "rule":
      return <h2 className={s.rule}>{line.label}</h2>;
    case "bar":
      return (
        <div
          className={s.bar}
          style={vars({
            "--cols": columns([line.labelWidth], "minmax(0, 44ch) 3ch"),
            "--fill": `${(line.value / line.max) * 100}%`,
          })}
        >
          <span>{line.label}</span>
          <span aria-hidden className={cx(s.track, tone(line.tone))} />
          <span className={s.sub}>{line.value}</span>
        </div>
      );
    case "art": {
      const width = Math.max(...line.text.split("\n").map((l) => l.length));
      return (
        <div className={cx(s.art, tone(line.tone))} style={vars({ "--width": width })}>
          <pre className={line.train ? s.train : undefined}>{line.text}</pre>
        </div>
      );
    }
    case "neofetch":
      return (
        <div className={s.fetch}>
          <Logo />
          <div>
            <div className={cx(s.strong, s.accent)}>{line.user}</div>
            <div className={s.fetchRule} />
            {line.info.map(([key, value]) => (
              <div key={key} className={s.row} style={vars({ "--cols": columns([8]) })}>
                <span className={s.accent}>{key}</span>
                <span>
                  <TextView text={value} onRun={onRun} />
                </span>
              </div>
            ))}
            <div aria-hidden className={s.swatches}>
              {["ink", "sub", "red", "accent", "green", "blue", "rule", "panel"].map((name) => (
                <span key={name} style={{ background: `var(--${name})` }} />
              ))}
            </div>
          </div>
        </div>
      );
  }
}

const LETTERS = [
  " ####  ##   ##",
  "##  ## ### ###",
  "##     #######",
  "## ### ## # ##",
  "##  ## ##   ##",
  "##  ## ##   ##",
  " ##### ##   ##",
];

/** The initials as pixels. Drawn, because the web font has no block characters. */
function Logo() {
  const path = LETTERS.flatMap((row, y) =>
    [...row].map((ch, x) => (ch === "#" ? `M${x} ${y}h1v1h-1z` : "")),
  ).join("");
  return (
    <svg className={s.logo} viewBox="0 0 14.5 7.5" role="img" aria-label="GM">
      <path d={path} fill="currentColor" opacity="0.3" transform="translate(0.5 0.5)" />
      <path d={path} fill="currentColor" />
    </svg>
  );
}

export const Output = memo(function Output({ lines, onRun }: { lines: Line[]; onRun: RunHandler }) {
  return lines.map((line, i) => <LineView key={i} line={line} onRun={onRun} />);
});

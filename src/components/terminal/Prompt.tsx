"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { Place } from "./files";
import { commonPrefix, complete, takesArgument } from "./shell";
import s from "./terminal.module.css";

/** Tab completion in progress: what is on offer, and which option is filled in. */
type Menu = { base: string; options: string[]; picked: number };

type Props = {
  inputRef: RefObject<HTMLInputElement | null>;
  ps1: ReactNode;
  place: Place;
  /** Oldest first. */
  history: string[];
  onSubmit: (input: string) => void;
  onClear: () => void;
  /** Ctrl+C: the abandoned input stays on screen. */
  onCancel: (input: string) => void;
  onEdit: () => void;
  onPage: (direction: 1 | -1) => void;
};

export function Prompt({
  inputRef,
  ps1,
  place,
  history,
  onSubmit,
  onClear,
  onCancel,
  onEdit,
  onPage,
}: Props) {
  const [value, setValue] = useState("");
  const [caret, setCaret] = useState(0);
  const [menu, setMenu] = useState<Menu | null>(null);
  /** How far back in history the prompt is, and what was typed before going there. */
  const [recall, setRecall] = useState({ back: 0, draft: "" });
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const hintId = useId();

  // The block cursor sits at the caret, wherever the field has scrolled to.
  useLayoutEffect(() => {
    const x = (measureRef.current?.offsetWidth ?? 0) - (inputRef.current?.scrollLeft ?? 0);
    if (cursorRef.current) cursorRef.current.style.transform = `translateX(${x}px)`;
  });

  const fill = (next: string) => {
    setValue(next);
    setCaret(next.length);
    onEdit();
  };

  const reset = () => {
    setValue("");
    setCaret(0);
    setMenu(null);
    setRecall({ back: 0, draft: "" });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value);
    reset();
  };

  const recallStep = (step: 1 | -1) => {
    const back = Math.min(Math.max(recall.back + step, 0), history.length);
    if (back === recall.back) return;
    const draft = recall.back === 0 ? value : recall.draft;
    setRecall({ back, draft });
    fill(back === 0 ? draft : history[history.length - back]);
  };

  /** Returns false when there is nothing to complete, so that Tab can move focus. */
  const tab = (): boolean => {
    if (menu) {
      const picked = menu.picked + 1;
      if (picked === menu.options.length) {
        setMenu(null);
        return false;
      }
      fill(menu.base + menu.options[picked]);
      setMenu({ ...menu, picked });
      return true;
    }
    const { base, options, isCommand } = complete(value, place);
    if (!options.length) {
      if (!takesArgument(value)) return false;
      fill(`${value} `);
      return true;
    }
    if (options.length === 1) {
      fill(base + options[0] + (isCommand && takesArgument(options[0]) ? " " : ""));
      return true;
    }
    const shared = base + commonPrefix(options);
    if (shared.length > value.length) fill(shared);
    setMenu({ base, options, picked: -1 });
    return true;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const input = e.currentTarget;
    const plainKey = !e.ctrlKey && !e.metaKey && !e.altKey;
    const ctrl = e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey ? e.key.toLowerCase() : "";
    if (e.key === "Tab") {
      if (plainKey && !e.shiftKey && tab()) e.preventDefault();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setMenu(null);
      recallStep(e.key === "ArrowUp" ? 1 : -1);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      onPage(e.key === "PageDown" ? 1 : -1);
    } else if (e.key === "Escape") {
      if (menu) setMenu(null);
      input.blur();
    } else if (ctrl === "l") {
      e.preventDefault();
      onClear();
    } else if (ctrl === "u") {
      e.preventDefault();
      setMenu(null);
      fill("");
    } else if (ctrl === "c" && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      onCancel(value);
      reset();
    }
  };

  return (
    <form onSubmit={submit}>
      <div className={s.prompt}>
        <span aria-hidden className={s.ps1}>
          {ps1}
        </span>
        <span className={s.field}>
          <input
            ref={inputRef}
            className={s.input}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setCaret(e.target.selectionStart ?? e.target.value.length);
              setMenu(null);
              onEdit();
            }}
            onSelect={(e) => setCaret(e.currentTarget.selectionEnd ?? 0)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            aria-describedby={hintId}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="go"
            spellCheck={false}
          />
          <span aria-hidden ref={measureRef} className={s.measure}>
            {value.slice(0, caret)}
          </span>
          <span aria-hidden ref={cursorRef} className={s.cursor}>
            {value[caret] ?? " "}
          </span>
        </span>
      </div>
      <div role="status" className={menu ? s.hints : "sr-only"}>
        {menu?.options.map((option, i) => (
          <span key={option} className={i === menu.picked ? s.hintOn : undefined}>
            {option}{" "}
          </span>
        ))}
      </div>
      <p id={hintId} className="sr-only">
        Type help for the commands. Tab completes a command. Press Escape, then Tab, to leave the
        prompt.
      </p>
    </form>
  );
}

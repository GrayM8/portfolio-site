import type { ReactNode } from "react";

/** Shared by the buttons in a caption row. */
export const CAPTION_BUTTON =
  "inline-flex items-center gap-1.5 px-2.5 py-1.5 cursor-pointer border border-rule bg-transparent font-mono text-[11px] leading-none uppercase tracking-widest text-sub transition-colors hover:border-accent hover:text-accent";

/** The row under a figure: its number, its caption, and a button for the picture. */
export function FigureCaption({
  number,
  text,
  children,
}: {
  number?: number;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <figcaption className="flex flex-wrap md:flex-nowrap items-baseline gap-x-4 gap-y-2.5 text-sub">
      {number !== undefined && (
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-accent">
          Fig. {String(number).padStart(2, "0")}
        </span>
      )}
      {text && (
        // On a phone the caption takes its own line, under the number and the button.
        <span className="order-last md:order-none basis-full md:basis-auto font-serif italic text-[15px] md:text-[16px] leading-[1.5] max-w-[66ch] text-pretty">
          {text}
        </span>
      )}
      {children && <span className="ml-auto shrink-0">{children}</span>}
    </figcaption>
  );
}

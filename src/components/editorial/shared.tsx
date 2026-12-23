import Image from "next/image";
import type { ReactNode } from "react";
import type { ProjectStatus } from "@/data/portfolio";
import { section, type SectionId } from "@/lib/sections";

export const WRAP = "mx-auto w-full max-w-[1440px]";
export const PAD = "px-5 sm:px-8 md:px-10 lg:px-12";

export type DotFill = "full" | "half" | "none";

export function Dot({ fill }: { fill: DotFill }) {
  return <span aria-hidden className="o3-dot" data-fill={fill} />;
}

/** Running, on its way, or stopped. Unknown statuses read as stopped rather than oversell. */
const STATUS_FILL: Record<ProjectStatus, DotFill> = {
  Live: "full",
  "In Service": "full",
  "In Development": "half",
  "Closed Beta": "half",
  Paused: "none",
  Archived: "none",
};

/** A project status with its dot. Font size and case come from the surrounding text. */
export function StatusMark({ status }: { status: ProjectStatus }) {
  const fill = STATUS_FILL[status] ?? "none";
  return (
    <span
      className={`inline-flex items-center gap-[0.6em] whitespace-nowrap ${
        fill === "none" ? "text-sub" : "text-accent"
      }`}
    >
      <Dot fill={fill} />
      {status}
    </span>
  );
}

/** Numeral, kicker, title and optional line under it, taken from the sections list. */
export function SpreadHead({
  id,
  sub,
  compact,
}: {
  id: SectionId;
  sub?: ReactNode;
  compact?: boolean;
}) {
  const { roman, head } = section(id);
  return (
    <div
      className={`grid grid-cols-[52px_1fr] md:grid-cols-[80px_1fr] gap-4 md:gap-6 items-baseline ${
        compact ? "" : "border-b-2 border-ink pb-4 md:pb-5"
      }`}
    >
      <div
        aria-hidden
        className="font-serif italic font-light leading-[0.9] whitespace-nowrap text-accent text-[clamp(28px,5vw,48px)]"
      >
        {roman}
      </div>
      <div>
        <div className="o3-kicker">{head?.kicker}</div>
        <h2
          id={`${id}-title`}
          className="font-serif font-normal m-0 mt-1 text-ink text-[clamp(30px,5vw,48px)] leading-none tracking-[-1px] text-balance"
        >
          {head?.title}
        </h2>
        {sub && (
          <div className="font-serif italic text-[14px] md:text-[15px] mt-2 text-sub">
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Items on wrapping lines with a separator between them, and none at either end
 * of a line: each separator sits in the gap before its item, and at the start of
 * a line that gap hangs outside the box, where it is clipped.
 */
export function Separated({
  items,
  sep = "·",
  className = "",
}: {
  items: ReactNode[];
  sep?: string;
  className?: string;
}) {
  return (
    <div className={`o3-sep ${className}`}>
      <ul>
        {items.map((item, i) => (
          <li key={typeof item === "string" ? item : i}>
            {i > 0 && <span aria-hidden>{sep}</span>}
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Logo tile, or the first letter in the headline face for an organization
 * without one. The tile is near-black in both themes, the ground most of the
 * logos are drawn on, so all of them read as one set of stamps.
 */
export function OrgMark({ name, logo }: { name: string; logo?: string }) {
  return (
    <div className="w-14 h-14 shrink-0 flex items-center justify-center overflow-hidden border border-rule bg-[#191919]">
      {logo ? (
        <Image
          src={logo}
          alt=""
          width={56}
          height={56}
          unoptimized={logo.endsWith(".svg")}
          className="w-full h-full object-contain p-1"
        />
      ) : (
        <span
          aria-hidden
          className="font-serif font-normal text-[30px] leading-none text-[#f4ecd6]"
        >
          {name.charAt(0)}
        </span>
      )}
    </div>
  );
}

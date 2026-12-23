import type { RoleState } from "@/lib/tenure";
import { countRoles, type RoleEntry } from "./roles";
import { Dot, OrgMark, PAD, SpreadHead, WRAP, type DotFill } from "./shared";

const STATE: Record<RoleState, { label: string; fill: DotFill; className: string }> = {
  upcoming: {
    label: "Incoming",
    fill: "half",
    className: "text-accent border border-accent px-2 py-1 -mt-1",
  },
  current: { label: "Currently", fill: "full", className: "text-accent" },
  former: { label: "Former", fill: "none", className: "text-sub" },
};

export function ExperienceList({ roles }: { roles: RoleEntry[] }) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="border-b border-rule scroll-mt-12"
    >
      <div className={`${WRAP} ${PAD} py-12 md:py-16`}>
        <SpreadHead id="experience" sub={countRoles(roles)} />
        <div className="divide-y divide-rule">
          {roles.map((entry) => (
            <Role key={`${entry.role.org}-${entry.role.title}`} {...entry} />
          ))}
        </div>
      </div>
    </section>
  );
}

/*
 * One full-width row per role: who and when on the left, what on the right,
 * skills in the margin. A role with one line of text is as finished as one with
 * five, and any number of roles fits.
 */
function Role({ role, state, timing, period }: RoleEntry) {
  const { label, fill, className } = STATE[state];
  return (
    <article className="grid grid-cols-1 lg:grid-cols-[320px_1fr] xl:grid-cols-[410px_1fr_176px] gap-x-10 gap-y-5 py-8 md:py-10 last:pb-0">
      <div className="flex gap-4 items-start">
        <OrgMark name={role.org} logo={role.logo} />
        <div className="min-w-0">
          <div
            className={`inline-flex items-center gap-2 mb-2 font-mono text-[10px] uppercase tracking-[0.12em] ${className}`}
          >
            <Dot fill={fill} />
            <span>
              {label}
              {timing && ` · ${timing}`}
            </span>
          </div>
          <h3 className="m-0 font-serif font-normal text-[23px] md:text-[25px] leading-[1.12] tracking-[-0.3px] text-ink text-balance">
            {role.title}
          </h3>
          <div className="mt-1.5 font-serif italic text-[15px] leading-[1.4] text-ink">
            {role.org}
          </div>
          <div className="mt-1 font-mono text-[11px] leading-[1.6] text-sub">
            {period && (
              <>
                <span className="whitespace-nowrap">{period}</span> ·{" "}
              </>
            )}
            <span className="whitespace-nowrap">{role.location}</span>
          </div>
        </div>
      </div>

      {role.bullets.length === 1 && (
        <p className="m-0 font-serif text-[18px] md:text-[20px] leading-[1.45] text-ink text-pretty max-lg:pl-[72px] lg:pt-[18px]">
          {role.bullets[0]}
        </p>
      )}
      {role.bullets.length > 1 && (
        <ul className="list-none p-0 m-0 grid content-start gap-3 md:max-lg:pl-[72px]">
          {role.bullets.map((b, i) => (
            <li
              key={i}
              className="grid grid-cols-[20px_1fr] text-[14px] leading-[1.6] text-ink"
            >
              <span aria-hidden className="font-serif italic text-accent">
                §
              </span>
              <span className="text-pretty">{b}</span>
            </li>
          ))}
        </ul>
      )}

      {role.skills.length > 0 && (
        <ul
          aria-label="Skills"
          className="list-none p-0 m-0 lg:max-xl:col-start-2 self-start flex flex-wrap xl:flex-col gap-x-4 gap-y-1 xl:gap-y-1.5 pl-5 md:max-lg:pl-[92px] xl:border-l border-rule font-mono text-[11px] leading-[1.5] text-sub"
        >
          {role.skills.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

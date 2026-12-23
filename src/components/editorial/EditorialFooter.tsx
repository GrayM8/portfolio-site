import { PORTFOLIO } from "@/data/portfolio";
import { PAD, WRAP } from "./shared";

export function EditorialFooter() {
  return (
    <footer className="bg-(--cover) border-t-2 border-ink">
      <div
        className={`${WRAP} ${PAD} py-8 grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr] gap-8 font-mono text-[11px]`}
      >
        <div className="col-span-2 md:col-span-1">
          <div className="font-serif font-medium text-[18px] md:text-[20px] tracking-tight mb-2 text-ink">
            graymarshall<span className="text-accent">.dev</span>{" "}
            <span className="text-sub font-normal">—</span>{" "}
            <span className="italic font-normal">portfolio</span>
          </div>
          <div className="leading-[1.6] text-sub">
            Set in Fraunces &amp; Inter. Built in React. Hosted on the open web.
            <br />
            Updated when the mood strikes.
          </div>
        </div>
        <div>
          <div className="o3-kicker mb-2">Masthead</div>
          <div className="leading-[1.7] text-ink">
            Editor, engineer &amp; designer
            <br />
            <a
              href={`https://${PORTFOLIO.linkedin}`}
              target="_blank"
              rel="noreferrer"
              className="o3-link"
            >
              Gray Marshall
            </a>
          </div>
        </div>
        <div>
          <div className="o3-kicker mb-2">Publication</div>
          <div className="leading-[1.7] text-ink">
            Vol. 03 · Issue 01
            <br />
            Last updated {PORTFOLIO.updated}
            <br />© Gray Marshall
          </div>
        </div>
      </div>
    </footer>
  );
}

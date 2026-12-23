import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png" as const;

/* Editorial-dark palette, matching the site's dark theme. */
const BG = "#0b0a07";
const COVER = "#18160f";
const INK = "#f4ecd6";
/* Lighter than the site's `sub`: feeds show a card at about a third of its size. */
const TEXT = "#cdc3ac";
const SUB = "#a59b86";
const RULE = "#3a362b";
const ACCENT = "#ff7a1a";

const PADDING = 56;

type FontEntry = {
  name: string;
  data: Buffer;
  weight: 300 | 400 | 600;
  style: "normal" | "italic";
};

const FONT_FILES = {
  regular: "Fraunces-Regular.ttf",
  lightItalic: "Fraunces-LightItalic.ttf",
  semiBold: "Fraunces-SemiBold.ttf",
};

/**
 * Reads a bundled font: Fraunces from Google Fonts, with rotated components such
 * as the bar of "+" flattened, because the renderer misplaces them. Cards also regenerate at run time, where a failed
 * download would leave a card in the wrong typeface until the next day.
 */
export function readFont(face: keyof typeof FONT_FILES): Promise<Buffer> {
  return readFile(path.join(process.cwd(), "src", "lib", "fonts", FONT_FILES[face]));
}

export type OgMedia = {
  /**
   * `portrait`: framed photo on the right.
   * `screenshot`: enlarged and running off the right edge.
   * `backdrop`: a 1200x630 photo behind the text.
   */
  kind: "portrait" | "screenshot" | "backdrop";
  /** PNG or JPEG data URL. The renderer draws nothing at all for WebP. */
  src: string;
};

export type OgTemplateOptions = {
  /** Set large in the masthead, in place of the site address, which moves to the right. */
  name?: string;
  /** Small uppercase line above the headline. */
  kicker?: string;
  /** Headline, one entry per line. */
  title: string[];
  /** Sets the second line in light italic, like the hero. */
  italicSecondLine?: boolean;
  description?: string;
  media?: OgMedia;
  footerLeft?: string;
  footerRight?: string;
};

const TEXT_WIDTH = { none: 1088, portrait: 700, screenshot: 548, backdrop: 600 };
const TITLE_MAX = { none: 120, portrait: 77, screenshot: 76, backdrop: 80 };

/** Largest headline size at which the longest line still fits its column. */
function titleSize(lines: string[], width: number, max: number): number {
  const longest = Math.max(...lines.map((l) => l.length));
  // A wide word such as "AgentWorkspaces" averages 0.54 em per character at this tracking.
  return Math.floor(Math.min(max, width / (longest * 0.55)));
}

export async function renderOgImage(opts: OgTemplateOptions): Promise<ImageResponse> {
  const [regular, lightItalic] = await Promise.all([readFont("regular"), readFont("lightItalic")]);
  const fonts: FontEntry[] = [
    { name: "Fraunces", data: regular, weight: 400, style: "normal" },
    { name: "Fraunces", data: lightItalic, weight: 300, style: "italic" },
  ];

  const layout = opts.media?.kind ?? "none";
  const width = TEXT_WIDTH[layout];
  const size = titleSize(opts.title, width, TITLE_MAX[layout]);
  const hasFooter = Boolean(opts.footerLeft || opts.footerRight);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          padding: `40px ${PADDING}px ${hasFooter ? 34 : 48}px`,
          background: `linear-gradient(to bottom, ${COVER}, ${BG})`,
          color: INK,
          fontFamily: "Fraunces",
        }}
      >
        {opts.media?.kind === "backdrop" && <Backdrop src={opts.media.src} />}
        {opts.media?.kind === "screenshot" && <Screenshot src={opts.media.src} />}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            paddingBottom: 14,
            borderBottom: `1px solid ${INK}`,
          }}
        >
          {opts.name ? (
            <div style={{ display: "flex", fontSize: 58, lineHeight: 1, letterSpacing: -1.5 }}>
              {opts.name}
            </div>
          ) : (
            <SiteAddress size={32} />
          )}
          {opts.name ? (
            <SiteAddress size={30} />
          ) : (
            <div style={{ display: "flex", fontSize: 24, color: layout === "none" ? SUB : TEXT }}>
              Austin, TX
            </div>
          )}
        </div>

        <div style={{ display: "flex", flex: 1, justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              width,
            }}
          >
            {opts.kicker && (
              <div
                style={{
                  display: "flex",
                  marginBottom: 14,
                  fontSize: 23,
                  color: ACCENT,
                  letterSpacing: 2.5,
                  textTransform: "uppercase",
                }}
              >
                {opts.kicker}
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: size,
                lineHeight: 1.03,
                letterSpacing: size * -0.03,
              }}
            >
              {opts.title.map((line, i) => {
                const italic = opts.italicSecondLine && i === 1;
                return (
                  <div
                    key={line}
                    style={{
                      display: "flex",
                      whiteSpace: "nowrap",
                      fontStyle: italic ? "italic" : "normal",
                      fontWeight: italic ? 300 : 400,
                    }}
                  >
                    {line}
                    {i === opts.title.length - 1 && <span style={{ color: ACCENT }}>.</span>}
                  </div>
                );
              })}
            </div>

            {opts.description && (
              <div
                style={{
                  display: "flex",
                  marginTop: 24,
                  maxWidth: layout === "backdrop" ? 530 : 940,
                  fontSize: 29,
                  lineHeight: 1.32,
                  textWrap: "balance",
                  color: TEXT,
                }}
              >
                {opts.description}
              </div>
            )}
          </div>

          {opts.media?.kind === "portrait" && <Portrait src={opts.media.src} />}
        </div>

        {hasFooter && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              paddingTop: 16,
              borderTop: `1px solid ${RULE}`,
              fontSize: 24,
            }}
          >
            <div style={{ display: "flex", color: INK }}>{opts.footerLeft}</div>
            <div style={{ display: "flex", color: SUB }}>{opts.footerRight}</div>
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

function SiteAddress({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", fontSize: size, letterSpacing: -0.5 }}>
      graymarshall<span style={{ color: ACCENT }}>.dev</span>
    </div>
  );
}

function Portrait({ src }: { src: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={336}
        height={430}
        style={{ objectFit: "cover", border: `1px solid ${INK}` }}
      />
    </div>
  );
}

function Screenshot({ src }: { src: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 646,
        top: 137,
        width: 554,
        height: 442,
        display: "flex",
        border: `1px solid ${SUB}`,
        borderRightWidth: 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={553} height={440} />
    </div>
  );
}

function Backdrop({ src }: { src: string }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={1200} height={630} />
      {/* The photo comes out of the dark to the right of the text, under a shaded masthead. */}
      {[
        "linear-gradient(to right, rgba(11,10,7,0.98) 0%, rgba(11,10,7,0.95) 42%, rgba(11,10,7,0.4) 66%, rgba(11,10,7,0.05) 100%)",
        "linear-gradient(to bottom, rgba(11,10,7,0.96) 0%, rgba(11,10,7,0.9) 14%, rgba(11,10,7,0) 34%)",
      ].map((background) => (
        <div
          key={background}
          style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, background }}
        />
      ))}
    </div>
  );
}

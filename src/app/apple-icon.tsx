import { ImageResponse } from "next/og";
import { readFont } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** "g." as in the wordmark: ink letter, accent stop. */
export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#18160f",
          color: "#f4ecd6",
          fontFamily: "Fraunces",
          fontSize: 148,
          lineHeight: 1,
          letterSpacing: -6,
        }}
      >
        <div style={{ display: "flex", transform: "translateY(-17px)" }}>
          g<span style={{ color: "#ff7a1a" }}>.</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Fraunces", data: await readFont("semiBold"), weight: 600, style: "normal" }],
    },
  );
}

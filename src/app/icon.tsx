import { ImageResponse } from "next/og";
import { readFont } from "@/lib/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

/** The wordmark's "g" in the accent colour, on the dark cover. */
export default async function Icon() {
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
          color: "#ff7a1a",
          fontFamily: "Fraunces",
          fontSize: 176,
          lineHeight: 1,
        }}
      >
        <span style={{ transform: "translateY(-22px)" }}>g</span>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Fraunces", data: await readFont("semiBold"), weight: 600, style: "normal" }],
    },
  );
}

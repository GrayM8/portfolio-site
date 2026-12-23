import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "gray@austin:~$ help, the terminal version of Gray Marshall's portfolio";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOgImage({
    kicker: "Terminal · Mode",
    title: ["gray@austin", "~$ help"],
    italicSecondLine: true,
    description:
      "Gray Marshall's portfolio as a working terminal: projects, roles, and writing, one command at a time.",
    footerLeft: "graymarshall.dev/tui",
    footerRight: "zsh, more or less",
  });
}

import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Fraunces, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ModeThemeProvider } from "@/components/ModeThemeProvider";
import { PORTFOLIO } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif-alt",
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  display: "swap",
  // One small label in the header uses it, so it does not compete with the page's own type.
  preload: false,
});

// Shared by every page. Titles, descriptions, canonicals and social tags are per
// page (`pageMetadata`), so an unknown URL never inherits the home page's canonical.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PORTFOLIO.name,
  authors: [{ name: PORTFOLIO.name, url: SITE_URL }],
  // Stops iOS from turning numbers and places into links, which breaks hydration.
  formatDetection: { telephone: false, address: false, email: false },
};

// The dark cover colour; dark is the default theme whatever the system prefers.
export const viewport: Viewport = {
  themeColor: "#18160f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable} ${fraunces.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Pre-hydration theme script: runs synchronously before first paint
            so pages without an EditorialSite/TerminalSite wrapper (like the
            404 page) don't flash white before React hydrates. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('gm_theme');var v=(t==='light'||t==='dark')?t:'dark';document.documentElement.setAttribute('data-theme',v);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`,
          }}
        />
      </head>
      <body>
        <ModeThemeProvider>{children}</ModeThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

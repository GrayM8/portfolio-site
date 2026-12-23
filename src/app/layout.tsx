import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Fraunces, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ModeThemeProvider } from "@/components/ModeThemeProvider";
import { PORTFOLIO } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site";
import { THEME_COLOR, THEME_KEY } from "@/lib/theme";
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

/*
 * Runs before first paint, so nothing flashes dark for a light-theme visitor.
 * Dark is the default whatever the system prefers. The script also creates the
 * theme-color tag: React would add a second one beside a tag whose value it did
 * not write, and `viewport.themeColor` would put the default back on navigation.
 */
const THEME_SCRIPT = `(function(d){var t;try{t=localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)})}catch(e){}t=t==='light'?t:'dark';d.documentElement.setAttribute('data-theme',t);var m=d.createElement('meta');m.name='theme-color';m.content=${JSON.stringify(
  THEME_COLOR,
)}[t];d.head.appendChild(m)})(document);`;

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
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ModeThemeProvider>{children}</ModeThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

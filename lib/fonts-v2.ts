import { Geist, Geist_Mono, Reem_Kufi } from "next/font/google";
import localFont from "next/font/local";

// Fonts for the v2 design system (public home page). Loaded here, not in the root layout,
// so the admin and student portals don't pay for them.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Self-hosted (latin, italic, variable weight): fetching it from Google at build time
// failed a production deployment.
const newsreader = localFont({
  src: "./fonts/newsreader-italic-latin.woff2",
  variable: "--font-newsreader",
  style: "italic",
  weight: "400 500",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const reemKufi = Reem_Kufi({
  variable: "--font-reem-kufi",
  subsets: ["arabic", "latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const dsFontVariables = [
  geist.variable,
  geistMono.variable,
  newsreader.variable,
  reemKufi.variable,
].join(" ");

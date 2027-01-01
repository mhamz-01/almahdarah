import localFont from "next/font/local";

// Naskh type for Arabic written in notes. Fetched only when a page uses it.
export const naskh = localFont({ src: "./fonts/amiri.ttf", variable: "--font-naskh", display: "swap", preload: false });

/** The same letters inside ordinary text: only Arabic characters use it, a little larger so they match the English around them. */
export const naskhInText = localFont({
  src: "./fonts/amiri.ttf",
  variable: "--font-naskh-text",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF" },
    { prop: "size-adjust", value: "128%" },
  ],
});

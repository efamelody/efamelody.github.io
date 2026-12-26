import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./blog.css";

const pixelify = localFont({
  src: "../fonts/pixelify-sans-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-pixelify",
  adjustFontFallback: false,
});

const silkscreen = localFont({
  src: [
    { path: "../fonts/silkscreen-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../fonts/silkscreen-700-latin.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-silkscreen",
  adjustFontFallback: false,
});

const quicksand = localFont({
  src: "../fonts/quicksand-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-quicksand",
  adjustFontFallback: "Arial",
});

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${pixelify.variable} ${silkscreen.variable} ${quicksand.variable}`}
    >
      {children}
    </div>
  );
}

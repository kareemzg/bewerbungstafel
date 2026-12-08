import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cn } from "@/shared/lib/utils";
import { ONBOARDING_SCRIPT } from "@/features/onboarding";
import { THEME_COLOR, THEME_COLOR_SCRIPT } from "@/shared/theme/theme";
import { Providers } from "./providers";
import "./globals.css";

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: "Arial",
});

const publicSans = localFont({
  src: [
    { path: "./fonts/public-sans-latin-wght-normal.woff2", style: "normal" },
    { path: "./fonts/public-sans-latin-wght-italic.woff2", style: "italic" },
  ],
  variable: "--font-public-sans",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});

const ANSICHT_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("bt-ui")||"{}");if(s&&s.state&&s.state.ansicht==="kanban")document.documentElement.dataset.ansicht="kanban"}catch(e){}`;

export const metadata: Metadata = {
  title: "Bewerbungstafel",
  description:
    "Kostenloser Bewerbungs-Tracker. Alle Daten bleiben in deinem Browser – ohne Konto, ohne Server.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Follows the OS until a scheme is picked; THEME_COLOR_SCRIPT and ThemeColorSync take over from there.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning className={cn(bricolage.variable, publicSans.variable)}>
      <head>
        {/* Apply the saved board view before first paint so the layout doesn't shift. */}
        <script dangerouslySetInnerHTML={{ __html: ANSICHT_SCRIPT }} />
        {/* A first visit to the board goes to onboarding before anything is drawn. */}
        <script dangerouslySetInnerHTML={{ __html: ONBOARDING_SCRIPT }} />
        {/* Browser bar in the saved scheme before first paint (the theme-color metas come before this). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_COLOR_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

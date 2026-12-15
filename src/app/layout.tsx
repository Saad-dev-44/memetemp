import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ToastProvider } from "@/components/Toast";
import { TOKEN_CONFIG, themeToCssVars } from "@/config/token.config";
import { emblemSvgMarkup } from "@/lib/emblem";
import "@/styles/globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-grotesk",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const { meta, theme } = TOKEN_CONFIG;

const favicon = `data:image/svg+xml,${encodeURIComponent(
  emblemSvgMarkup({
    bg: theme.bgVoid,
    main: theme.textMain,
    accent: theme.accentPrimary,
    slash: theme.accentSecondary,
  }),
)}`;

export const metadata: Metadata = {
  metadataBase: new URL(meta.siteUrl),
  title: meta.siteTitle,
  description: meta.description,
  keywords: meta.keywords,
  icons: { icon: [{ url: favicon, type: "image/svg+xml" }] },
  openGraph: {
    title: meta.siteTitle,
    description: meta.description,
    type: "website",
    url: meta.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: meta.siteTitle,
    description: meta.description,
  },
};

export const viewport: Viewport = {
  themeColor: theme.bgVoid,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${grotesk.variable} ${jetbrains.variable}`}
      style={themeToCssVars(theme) as CSSProperties}
    >
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}[data-preloader]{display:none!important}`}</style>
        </noscript>
        <ToastProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </ToastProvider>
      </body>
    </html>
  );
}

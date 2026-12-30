import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";

import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/data/site";

import "./globals.css";

const sans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const serif = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  // Only the regular weight is used; a fixed weight without the optical-size axis is about a fifth of the size.
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Christian Bianchi — Adaptive & Multimodal AI Research",
  description:
    "Christian Bianchi is an AI researcher studying how deployed models keep adapting after training by writing fast, cumulative and reversible edits into their own weights, from robot policies to vision-language agents.",
  applicationName: "Christian Bianchi Research Portfolio",
  keywords: [
    "Christian Bianchi",
    "Adaptive AI",
    "Multimodal AI",
    "Weight-space adaptation",
    "Meta-learning",
    "Vision-language-action",
    "Embodied AI",
    "Model merging",
    "Model editing",
    "Continual learning",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Christian Bianchi — Adaptive & Multimodal AI Research",
    description:
      "Research on models that keep adapting after deployment: turning surprises into weight edits for robot policies, humanoid controllers and vision-language agents.",
    url: siteConfig.url,
    siteName: "Christian Bianchi",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Christian Bianchi — Adaptive & Multimodal AI Research",
    description:
      "Research on models that keep adapting after deployment: turning surprises into weight edits for robot policies, humanoid controllers and vision-language agents.",
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "research",
};

// Runs before first paint: apply the saved theme, or the system one, so the page never flashes the wrong colours.
// Without a saved choice it keeps following system changes; the query is kept on window so it isn't garbage-collected.
const themeScript = `(function () {
  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var theme;
    try { theme = localStorage.getItem("theme"); } catch (e) {}
    if (theme !== "light" && theme !== "dark") {
      theme = media.matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = theme;
  }
  apply();
  media.addEventListener("change", apply);
  window.__themeMedia = media;
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} scroll-smooth antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#top" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}

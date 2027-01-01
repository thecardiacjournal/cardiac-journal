import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter, Libre_Baskerville } from "next/font/google";
import { BackToTop } from "@/components/BackToTop";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SessionTracker } from "@/components/SessionTracker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StudyChatbot } from "@/components/StudyChatbot";
import { buildOrganizationSchema, serializeJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import "./globals.css";

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin"],
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#A30F2D" },
    { media: "(prefers-color-scheme: dark)", color: "#14070A" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: {
    default: SITE.name,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "cardiology notes",
    "cardiac care technology",
    "ECG library",
    "echocardiography library",
    "cardiology exam preparation",
    "cardiology mock tests",
  ],
  appleWebApp: {
    capable: true,
    title: "Cardiac Journal",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("tcj-theme");if(t==="light"||t==="dark"||t==="crimson"){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}}catch(e){}})();`;

const WEBSITE_JSON_LD = serializeJsonLd({
  "@context": "https://schema.org",
  "@graph": [
    buildOrganizationSchema(),
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#organization` },
    },
  ],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${libreBaskerville.variable} ${inter.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-background text-text-primary antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ScrollProgressBar />
        <ServiceWorkerRegister />
        <SessionTracker />
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <BackToTop />
        <StudyChatbot />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

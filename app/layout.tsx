import type { Metadata, Viewport } from "next";
import { Mandali, Merriweather, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AUTHOR, SITE_NAME, SITE_NAME_EN, SITE_NAME_TE, SUBTITLE } from "@/lib/dates";
import { SITE_URL, siteJsonLd } from "@/lib/seo";
import Tracker from "@/components/Tracker";
import TopProgress from "@/components/TopProgress";

const DESCRIPTION = `By ${AUTHOR} · ${SUBTITLE} — learn one new English word every day with Telugu meaning and pronunciation.`;
const LOGO = `${SITE_URL}/logo.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME_EN}` },
  authors: [{ name: AUTHOR }],
  appleWebApp: { capable: true, title: "Neti Bala Siksha", statusBarStyle: "default" },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME_EN,
    locale: "en_IN",
    title: SITE_NAME,
    description: DESCRIPTION,
    images: [{ url: LOGO, width: 893, height: 714, alt: `${SITE_NAME_TE} | ${SITE_NAME_EN} logo` }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DESCRIPTION,
    images: [LOGO],
  },
};
// Telugu script font (chalkboard-friendly). Self-hosted, so it also loads in the Android app.
const telugu = Mandali({ subsets: ["telugu"], weight: "400", variable: "--font-telugu", display: "swap" });
// Newspaper faces for the magazine: Playfair for headlines, Merriweather for body text.
const headline = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], variable: "--font-serif", display: "swap" });
const body = Merriweather({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-body", display: "swap" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#13235b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${telugu.variable} ${headline.variable} ${body.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&family=Patrick+Hand&display=swap" />
        <script
          type="application/ld+json"
          // Escaping "<" keeps the constant config from closing the script tag early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(DESCRIPTION, SITE_NAME_EN, SITE_NAME_TE, AUTHOR)).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <Tracker />
        <TopProgress />
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AUTHOR, SITE_NAME, SITE_NAME_EN, TAGLINE } from "@/lib/dates";
import Tracker from "@/components/Tracker";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME_EN}` },
  authors: [{ name: AUTHOR }],
  appleWebApp: { capable: true, title: "Neti Bala Siksha", statusBarStyle: "default" },
  description: `By ${AUTHOR} · ${TAGLINE} — learn one new English word every day with Telugu meaning and pronunciation.`,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#13235b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&family=Patrick+Hand&family=Noto+Sans+Telugu:wght@400;600&display=swap" />
      </head>
      <body>
        <Tracker />
        {children}
      </body>
    </html>
  );
}

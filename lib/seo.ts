// Search-engine helpers shared by the layout, pages, robots.txt and sitemap.xml.
import { CONTACT } from "./dates";

export const SITE_URL = "https://netibalasiksha.vercel.app";

/** Who built the website and is named as its author (footer credit, llms.txt, JSON-LD). */
export const MAKER = { name: "Madhavi Varigonda", url: undefined as string | undefined };

/** Canonical link and hreflang for one page. The site is in English only, so x-default is the same page. */
export function pageAlternates(path: string) {
  const url = `${SITE_URL}${path}`;
  return { canonical: url, languages: { en: url, "x-default": url } };
}

/** Link preview (WhatsApp, Facebook, X) that shows a day's words: the picture has the logo and all three words. */
export function wordPreview(path: string, date: string, words: { word: string }[]) {
  const list = words.map((w) => w.word.charAt(0).toUpperCase() + w.word.slice(1)).join(" · ");
  const title = `📘 Words of the Day: ${list}`;
  const description = "Learn today’s English words with Telugu meaning, pronunciation and a quiz. By Madhavi Varigonda.";
  const image = { url: `${SITE_URL}/share/${date}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: `Words of the Day: ${list}` };
  return {
    openGraph: { type: "website" as const, siteName: "Neti Bala Siksha", locale: "en_IN", url: `${SITE_URL}${path}`, title, description, images: [image] },
    twitter: { card: "summary_large_image" as const, title, description, images: [image.url] },
  };
}

/** Schema.org data for the site: a WebApplication and a WebSite by MAKER, plus the teacher as a Person. */
export function siteJsonLd(description: string, siteName: string, siteNameTe: string, teacher: string) {
  const personId = `${SITE_URL}/#person`;
  const sameAs = [CONTACT.facebook, CONTACT.instagram, CONTACT.youtube].filter(Boolean);
  const author = { "@type": "Person", name: MAKER.name, url: MAKER.url };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        url: SITE_URL,
        name: siteName,
        alternateName: siteNameTe,
        description,
        inLanguage: "en",
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        author,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: siteName,
        alternateName: siteNameTe,
        description,
        inLanguage: "en",
        author,
        about: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: teacher,
        url: SITE_URL,
        jobTitle: "Teacher, Mentor and State Awardee",
        description: "Teacher and mentor behind Neti Bala Siksha, a daily English word and children's activities site.",
        sameAs,
      },
    ],
  };
}

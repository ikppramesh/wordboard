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

/** Schema.org data for the site: a WebApplication and a WebSite by MAKER, plus the teacher as a Person. */
export function siteJsonLd(description: string, siteName: string, siteNameTe: string, teacher: string) {
  const personId = `${SITE_URL}/#person`;
  const sameAs = [CONTACT.facebook, CONTACT.instagram, CONTACT.youtube].filter(Boolean);
  const author = { "@type": "Person", name: MAKER.name, url: MAKER.url ?? SITE_URL };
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

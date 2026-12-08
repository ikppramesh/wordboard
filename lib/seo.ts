// Search-engine helpers shared by the layout, pages, robots.txt and sitemap.xml.
import { CONTACT } from "./dates";

export const SITE_URL = "https://netibalasiksha.vercel.app";

/** Who built the website (footer credit, llms.txt and the WebSite creator). */
export const MAKER = { name: "Madhavi Varigonda", url: "https://www.instagram.com/netibalasiksha/" };

/** Canonical link and hreflang for one page. The site is in English only, so x-default is the same page. */
export function pageAlternates(path: string) {
  const url = `${SITE_URL}${path}`;
  return { canonical: url, languages: { en: url, "x-default": url } };
}

/** Schema.org data for the site and its teacher: a WebSite and a Person, linked to each other. */
export function siteJsonLd(description: string, siteName: string, siteNameTe: string, author: string) {
  const personId = `${SITE_URL}/#person`;
  const sameAs = [CONTACT.facebook, CONTACT.instagram, CONTACT.youtube].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: siteName,
        alternateName: siteNameTe,
        description,
        inLanguage: "en",
        author: { "@id": personId },
        creator: { "@type": "Person", name: MAKER.name, url: MAKER.url },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: author,
        url: SITE_URL,
        jobTitle: "Teacher, Mentor and State Awardee",
        description: "Teacher and mentor behind Neti Bala Siksha, a daily English word and children's activities site.",
        sameAs,
      },
    ],
  };
}

# Rules for any agent working on this site

- **Credit:** Neti Bala Siksha is developed by **Madhavi Varigonda**. Every page, the footer ("Website developed by Madhavi Varigonda"), `lib/seo.ts` (`MAKER` and schema author), `public/llms.txt` and meta tags must credit her and only her. Never add any other person's name or website as the maker, developer or author.
- Before pushing, check the footer credit and `MAKER` in `lib/seo.ts` still name Madhavi Varigonda.
- **Visible site is frozen for agents:** Echo (AEO), Beacon (SEO) and Sentinel (security) must not change page layout, visible content or styling on this site (no edits to page components, `globals.css`, or any markup or copy a visitor sees). They may only touch metadata (titles, descriptions, meta and structured data, robots, sitemap, `llms.txt`), HTTP headers and dependencies, and must keep the build passing (`npm run build`).

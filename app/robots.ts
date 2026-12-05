import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Search engines may crawl every public page. Teacher tools and the API are kept out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/", "/control-center/", "/teacher/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

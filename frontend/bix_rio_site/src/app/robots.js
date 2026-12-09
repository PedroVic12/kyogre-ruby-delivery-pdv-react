import { getSiteUrl } from "../config/seo.js";

export default function robots() {
  const siteUrl = getSiteUrl();
  const isProduction = Boolean(siteUrl) &&
    (process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true);

  return {
    rules: {
      userAgent: "*",
      allow: isProduction ? "/" : undefined,
      disallow: isProduction ? "/api/" : "/",
    },
    sitemap: isProduction && siteUrl ? `${siteUrl}/sitemap.xml` : undefined,
  };
}

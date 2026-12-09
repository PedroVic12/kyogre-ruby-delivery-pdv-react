import { getSiteUrl } from "../config/seo.js";
import { LOCALES, pathForRoute, ROUTE_SEGMENTS } from "../config/routes.js";

export default function sitemap() {
  const siteUrl = getSiteUrl();
  if (!siteUrl || process.env.VERCEL_ENV === "preview") return [];

  return LOCALES.flatMap((locale) =>
    Object.keys(ROUTE_SEGMENTS[locale]).map((route) => ({
      url: `${siteUrl}${pathForRoute(locale, route)}`,
      changeFrequency: route === "inicio" ? "daily" : "weekly",
      priority: route === "inicio" ? 1 : route === "cardapio" ? 0.9 : 0.7,
    })),
  );
}

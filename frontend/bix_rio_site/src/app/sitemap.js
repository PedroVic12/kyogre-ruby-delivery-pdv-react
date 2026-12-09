import { getSiteUrl } from "../config/seo.js";

export default function sitemap() {
  const siteUrl = getSiteUrl();
  if (!siteUrl || process.env.VERCEL_ENV === "preview") return [];

  return ["/", "/cardapio", "/delivery", "/contato"].map((path, index) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: index === 0 ? "daily" : "weekly",
    priority: index === 0 ? 1 : 0.7,
  }));
}

import { CONFIG } from "./site.js";

export const SITE_TITLE = `${CONFIG.marca} | Hamburgueria 24h em Copacabana`;
export const SITE_DESCRIPTION =
  "Hambúrgueres artesanais, lanches, porções, sucos e açaí em Copacabana. Peça delivery, retire na loja ou fale com a Bix Rio.";

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    (process.env.VERCEL_ENV === "production" ? process.env.VERCEL_URL?.trim() : "");
  const candidate = configuredUrl || (vercelHost ? `https://${vercelHost}` : "");

  if (!candidate) return null;

  const url = new URL(candidate);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }
  return url.origin;
}

export function createPageMetadata({ title, description, path }) {
  const siteUrl = getSiteUrl();
  const canonical = siteUrl ? `${siteUrl}${path}` : undefined;
  const fullTitle = `${title} | ${CONFIG.marca}`;
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${CONFIG.marca} — hamburgueria em Copacabana`,
  };

  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      siteName: CONFIG.marca,
      locale: "pt_BR",
      type: "website",
      url: canonical,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

import { notFound } from "next/navigation";
import App from "../../App.jsx";
import { CONFIG } from "../../config/site.js";
import { getSiteUrl, SITE_DESCRIPTION, SITE_TITLE } from "../../config/seo.js";
import { isLocale, LOCALES, pathForRoute } from "../../config/routes.js";
import ServiceWorkerRegistration from "../../components/ServiceWorkerRegistration.jsx";
import "../../index.css";

const siteUrl = getSiteUrl();
const isPreview = process.env.VERCEL_ENV === "preview";
const shouldIndex = Boolean(siteUrl) && !isPreview;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const restaurantSchema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": siteUrl ? `${siteUrl}/#restaurant` : undefined,
  name: CONFIG.marca,
  description: "Hamburgueria e lanchonete artesanal aberta 24 horas em Copacabana.",
  url: siteUrl || undefined,
  image: siteUrl ? `${siteUrl}/opengraph-image` : undefined,
  logo: siteUrl ? `${siteUrl}/bix_rio_icon.jpeg` : undefined,
  telephone: `+${CONFIG.telefoneLink.replace(/\D/g, "")}`,
  priceRange: "$$",
  servesCuisine: ["Hambúrgueres", "Lanches", "Porções", "Sucos", "Açaí"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Santa Clara, 118",
    addressLocality: "Rio de Janeiro",
    addressRegion: "RJ",
    postalCode: "22041-050",
    addressCountry: "BR",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  sameAs: [CONFIG.instagram],
  hasMenu: siteUrl ? `${siteUrl}${pathForRoute("pt", "cardapio")}` : undefined,
};

export const metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: SITE_TITLE,
    template: "%s | Bix Rio",
  },
  description: SITE_DESCRIPTION,
  applicationName: CONFIG.marca,
  keywords: [
    "hamburgueria em Copacabana",
    "hambúrguer artesanal",
    "delivery em Copacabana",
    "lanchonete 24 horas",
    "Bix Rio",
  ],
  robots: {
    index: shouldIndex,
    follow: shouldIndex,
    googleBot: {
      index: shouldIndex,
      follow: shouldIndex,
      "max-image-preview": "large",
    },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: CONFIG.marca,
    locale: "pt_BR",
    type: "website",
    url: siteUrl || undefined,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${CONFIG.marca} — hamburgueria em Copacabana`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/bix_rio_icon.jpeg", type: "image/jpeg", sizes: "225x225" },
      { url: "/pwa-icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/pwa-192.png",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FF2E88",
};

export default async function LocaleRootLayout({ children, params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale === "en" ? "en" : "pt-BR"}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-brand-cream text-brand-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
        />
        <App />
        {children}
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}

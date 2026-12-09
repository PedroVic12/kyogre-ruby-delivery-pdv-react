import { notFound } from "next/navigation";
import { isLocale } from "../../config/routes.js";
import { createPageMetadata } from "../../config/seo.js";

const pageCopy = {
  pt: {
    title: "Hamburgueria 24h em Copacabana",
    description:
      "Hambúrgueres artesanais, lanches, porções, sucos e açaí em Copacabana. Peça delivery, retire na loja ou fale com a Bix Rio.",
  },
  en: {
    title: "24-hour burgers in Copacabana",
    description:
      "Artisan burgers, snacks, sides, juices, and açaí in Copacabana. Order delivery, pick up at the store, or contact Bix Rio.",
  },
};

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return createPageMetadata({ locale, route: "inicio", ...pageCopy[locale] });
}

export default function LocalizedHomeRoute() {
  return null;
}

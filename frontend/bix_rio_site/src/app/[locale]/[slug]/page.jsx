import { notFound } from "next/navigation";
import { isLocale, ROUTE_SEGMENTS } from "../../../config/routes.js";
import { createPageMetadata } from "../../../config/seo.js";

const pageCopy = {
  pt: {
    cardapio: {
      title: "Cardápio digital",
      description:
        "Explore o cardápio da Bix Rio em Copacabana: hambúrgueres, lanches, porções, bebidas, sucos e açaí.",
    },
    delivery: {
      title: "Delivery e retirada em Copacabana",
      description:
        "Peça delivery pelo iFood ou WhatsApp, ou retire seu pedido na Bix Rio, hamburgueria 24 horas em Copacabana.",
    },
    contato: {
      title: "Contato e endereço em Copacabana",
      description:
        "Encontre a Bix Rio na Rua Santa Clara, 118, Copacabana. Veja telefone, WhatsApp, localização e avaliações.",
    },
  },
  en: {
    cardapio: {
      title: "Digital menu",
      description:
        "Explore the Bix Rio menu in Copacabana: burgers, sandwiches, sides, drinks, juices, and açaí.",
    },
    delivery: {
      title: "Delivery and pickup in Copacabana",
      description:
        "Order delivery through iFood or WhatsApp, or pick up your order at Bix Rio, open 24 hours in Copacabana.",
    },
    contato: {
      title: "Contact and address in Copacabana",
      description:
        "Find Bix Rio at Rua Santa Clara, 118, Copacabana. Get our phone number, WhatsApp, directions, and reviews.",
    },
  },
};

export function generateStaticParams({ params }) {
  const { locale } = params;
  if (!isLocale(locale)) return [];

  return Object.entries(ROUTE_SEGMENTS[locale])
    .filter(([route]) => route !== "inicio")
    .map(([, slug]) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const route = Object.keys(ROUTE_SEGMENTS[locale]).find(
    (routeKey) => routeKey !== "inicio" && ROUTE_SEGMENTS[locale][routeKey] === slug,
  );
  if (!route) notFound();

  return createPageMetadata({ locale, route, ...pageCopy[locale][route] });
}

export default function LocalizedPage() {
  return null;
}

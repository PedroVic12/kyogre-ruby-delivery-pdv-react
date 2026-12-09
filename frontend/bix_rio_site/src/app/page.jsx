import { createPageMetadata, SITE_DESCRIPTION } from "../config/seo.js";

export const metadata = createPageMetadata({
  title: "Hamburgueria 24h em Copacabana",
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomeRoute() {
  return null;
}

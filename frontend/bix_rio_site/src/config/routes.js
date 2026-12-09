export const LOCALES = ["pt", "en"];
export const DEFAULT_LOCALE = "pt";

export const ROUTE_SEGMENTS = {
  pt: {
    inicio: "",
    cardapio: "cardapio",
    delivery: "delivery",
    contato: "contato",
  },
  en: {
    inicio: "",
    cardapio: "menu",
    delivery: "delivery",
    contato: "contact",
  },
};

export function isLocale(value) {
  return LOCALES.includes(value);
}

export function localeFromPath(pathname) {
  const locale = pathname.split("/").filter(Boolean)[0];
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

export function routeFromPath(pathname) {
  const [locale, ...segments] = pathname.split("/").filter(Boolean);
  if (!isLocale(locale)) return pathname === "/" ? "inicio" : "notFound";

  const currentSegment = segments.join("/");
  return (
    Object.entries(ROUTE_SEGMENTS[locale]).find(([, segment]) => segment === currentSegment)?.[0] ||
    "notFound"
  );
}

export function pathForRoute(locale, route) {
  const selectedLocale = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const segment = ROUTE_SEGMENTS[selectedLocale][route];
  if (segment === undefined) return pathForRoute(selectedLocale, "inicio");
  return `/${selectedLocale}${segment ? `/${segment}` : ""}`;
}

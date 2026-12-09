import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { localeFromPath, pathForRoute, routeFromPath } from "../config/routes.js";

export function useLanguageController() {
  const pathname = usePathname() || "/pt";
  const router = useRouter();
  const locale = localeFromPath(pathname);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "pt-BR";
  }, [locale]);

  const toggleLanguage = () => {
    const nextLocale = locale === "pt" ? "en" : "pt";
    const currentRoute = routeFromPath(pathname);
    router.push(pathForRoute(nextLocale, currentRoute === "notFound" ? "inicio" : currentRoute));
  };

  return { locale, toggleLanguage };
}

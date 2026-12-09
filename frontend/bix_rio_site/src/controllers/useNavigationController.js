import { usePathname, useRouter } from "next/navigation";
import { pathForRoute, routeFromPath } from "../config/routes.js";
import { linkWhats } from "../utils/formatters.js";

export function useNavigationController(locale) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const rota = routeFromPath(pathname);

  const navegar = (destino) => {
    if (destino === "whatsapp") {
      window.open(
        linkWhats(locale === "en" ? "Hi! I found you through the Bix Rio website 👋" : undefined),
        "_blank",
      );
      return;
    }

    router.push(pathForRoute(locale, destino));
  };

  return { rota, navegar };
}

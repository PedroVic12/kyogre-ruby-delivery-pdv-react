import { useState } from "react";
import { linkWhats } from "../utils/formatters.js";

export function useNavigationController(locale) {
  const [rota, setRota] = useState("inicio");

  const navegar = (destino) => {
    if (destino === "whatsapp") {
      window.open(
        linkWhats(locale === "en" ? "Hi! I found you through the Bix Rio website 👋" : undefined),
        "_blank",
      );
      return;
    }

    const rotasValidas = ["cardapio", "delivery", "contato"];
    setRota(rotasValidas.includes(destino) ? destino : "inicio");
  };

  return { rota, setRota, navegar };
}

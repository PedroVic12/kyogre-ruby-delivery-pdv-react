import { useEffect, useState } from "react";
import menuExemplo from "../data/menu-exemplo.json";
import { MenuRepository } from "../models/Menu.js";

const API_BASE = (import.meta.env.VITE_MENU_API_BASE_URL || "/api").replace(/\/$/, "");

export function useMenuController() {
  const [repo, setRepo] = useState(() => new MenuRepository(menuExemplo.itens));
  const [origemDados, setOrigemDados] = useState("exemplo");
  const [carregandoMenu, setCarregandoMenu] = useState(true);
  const [erroMenu, setErroMenu] = useState("");

  useEffect(() => {
    let cancelado = false;

    fetch(`${API_BASE}/menu`)
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error("Não foi possível carregar o cardápio.")),
      )
      .then((dados) => {
        const itens = Array.isArray(dados) ? dados : dados.itens || [];
        const formatoValido =
          itens.length > 0 &&
          itens.every(
            (item) =>
              item &&
              typeof item.id === "string" &&
              item.id.trim() &&
              typeof item.nome === "string" &&
              item.nome.trim(),
          );
        if (!formatoValido) {
          throw new Error("menu.json não contém itens com id e nome válidos.");
        }
        if (!cancelado) {
          setRepo(new MenuRepository(itens));
          setOrigemDados("scraped");
        }
      })
      .catch((error) => {
        console.error("Cardápio remoto inválido ou indisponível; usando dados de demonstração:", error);
        if (!cancelado) setErroMenu(error.message);
      })
      .finally(() => {
        if (!cancelado) setCarregandoMenu(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  return { repo, origemDados, carregandoMenu, erroMenu };
}

import { useEffect, useState } from "react";
import menuExemplo from "../data/menu-exemplo.json";
import { MenuRepository } from "../models/Menu.js";

export function useMenuController() {
  const [repo, setRepo] = useState(() => new MenuRepository(menuExemplo.itens));
  const [origemDados, setOrigemDados] = useState("exemplo");
  const [carregandoMenu, setCarregandoMenu] = useState(true);
  const [erroMenu, setErroMenu] = useState("");

  useEffect(() => {
    let cancelado = false;

    fetch("/menu.json")
      .then(async (response) => {
        const body = await response.text();
        let dados = null;
        try {
          dados = body ? JSON.parse(body) : null;
        } catch {
          if (!response.ok) {
            throw new Error(
              body || `Não foi possível carregar o cardápio (HTTP ${response.status}).`,
            );
          }
          throw new Error("A API do cardápio retornou uma resposta inválida.");
        }
        if (!response.ok) {
          throw new Error(
            dados?.detail ||
              dados?.error ||
              `Não foi possível carregar o cardápio (HTTP ${response.status}).`,
          );
        }
        return dados;
      })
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
          setOrigemDados("planilha");
        }
      })
      .catch((error) => {
        console.error("Planilha do cardápio inválida ou indisponível; usando dados de demonstração:", error);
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

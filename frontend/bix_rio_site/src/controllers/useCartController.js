import { useCallback, useMemo, useState } from "react";
import { localizedProduct } from "../i18n/I18n.jsx";
import { brl, linkWhats } from "../utils/formatters.js";

export function useCartController(repo, locale) {
  const [cart, setCart] = useState({});

  const adicionarItem = useCallback((id) => {
    setCart((itens) => ({ ...itens, [id]: Math.min((itens[id] || 0) + 1, 99) }));
  }, []);

  const removerItem = useCallback((id) => {
    setCart((itens) => {
      const quantidade = (itens[id] || 0) - 1;
      const novosItens = { ...itens };
      if (quantidade <= 0) delete novosItens[id];
      else novosItens[id] = quantidade;
      return novosItens;
    });
  }, []);

  const count = Object.values(cart).reduce((total, quantidade) => total + quantidade, 0);
  const total = useMemo(
    () =>
      Object.entries(cart).reduce((soma, [id, quantidade]) => {
        const item = repo.buscarPorId(id);
        return soma + (item?.temPreco ? item.preco * quantidade : 0);
      }, 0),
    [cart, repo],
  );

  const finalizarNoWhatsapp = () => {
    const linhas = Object.entries(cart)
      .map(([id, quantidade]) => {
        const item = repo.buscarPorId(id);
        if (!item) return "";
        const preco = item.temPreco ? ` (${brl(item.preco * quantidade)})` : "";
        return `• ${localizedProduct(item, locale, "nome")} x${quantidade}${preco}`;
      })
      .filter(Boolean)
      .join("\n");
    const mensagem =
      locale === "en"
        ? `Hi! I'd like to place this order 🍔\n\n${linhas}\n\n*Total:* ${brl(total)}\n(Please confirm items without a listed price.)`
        : `Olá! Quero fechar este pedido 🍔\n\n${linhas}\n\n*Total:* ${brl(total)}\n(Itens sem preço exibido: confirmar na loja)`;
    window.open(linkWhats(mensagem), "_blank");
  };

  return {
    cart,
    count,
    total,
    adicionarItem,
    removerItem,
    finalizarNoWhatsapp,
  };
}

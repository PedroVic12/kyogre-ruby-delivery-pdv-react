import { CONFIG } from "../config/site.js";

export function brl(valor) {
  if (valor == null || Number.isNaN(Number(valor))) return "—";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function linkWhats(mensagem = "Olá! Vim pelo site da Bix Rio 👋") {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

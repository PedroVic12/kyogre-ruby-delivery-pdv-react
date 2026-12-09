import { useEffect, useRef, useState } from "react";
import { CONFIG } from "../config/site.js";
import { normalizar } from "../models/Menu.js";
import { brl } from "../utils/formatters.js";

function responder(pergunta, repo, locale) {
  const texto = normalizar(pergunta);
  const ingles = locale === "en";
  if (!texto) {
    return ingles
      ? "Ask me about prices, opening hours, or delivery 🙂"
      : "Pode perguntar sobre preços, horário ou entrega 🙂";
  }
  const itensAchados = repo.pesquisar(texto).filter((item) => item.temPreco);

  if ((ingles && /^(hi|hello|hey)\b/.test(texto)) || /^(oi|ola|e ai|bom dia|boa tarde|boa noite)/.test(texto)) {
    return ingles
      ? `Hello! 👋 I'm with ${CONFIG.marca}. I can help with prices, hours, location, delivery, or payment methods.`
      : `Olá! 👋 Sou da ${CONFIG.marca}. Posso te ajudar com: preços, horários, endereço, delivery ou formas de pagamento.`;
  }
  if (/(preco|valor|quanto custa|custo|price|cost|how much)/.test(texto) && itensAchados.length) {
    const linhas = itensAchados
      .slice(0, 4)
      .map((item) => `• ${item.nome}: ${brl(item.preco)}`)
      .join("\n");
    return ingles
      ? `Here are some options:\n${linhas}\n\nAdd an item from the menu or message us on WhatsApp to order 🍔`
      : `Encontrei aqui:\n${linhas}\n\nToque em “Adicionar” no cardápio ou chame no WhatsApp pra fechar o pedido 🍔`;
  }
  if (/(preco|valor|quanto custa|price|cost|how much)/.test(texto)) {
    return ingles
      ? "Check the Menu tab for our current prices 😉."
      : "Nossos preços estão na aba Cardápio 😉.";
  }
  if (/(entrega|delivery|ifood|receber|deliver)/.test(texto)) {
    return ingles
      ? "Order through iFood or WhatsApp, or pick it up at our store 😋"
      : "Entregamos via iFood e também por pedido direto no WhatsApp. Ou você pode retirar aqui na loja 😋";
  }
  if (/(horario|funciona|aberto|fecha|24h|hours|open|close)/.test(texto)) {
    return ingles ? "We're open 24 hours, every day! 🌙" : "Funcionamos 24 horas, todos os dias! 🌙";
  }
  if (/(onde|endereco|local|fica|situado|where|address|location)/.test(texto)) {
    return ingles
      ? `We're at ${CONFIG.endereco} (${CONFIG.telefoneDisplay}).`
      : `Estamos na ${CONFIG.endereco} (${CONFIG.telefoneDisplay}). Quer que eu mande a localização?`;
  }
  if (/(pagamento|pix|cartao|credito|debito|dinheiro|payment|card|cash)/.test(texto)) {
    return ingles
      ? "We accept cash, Pix, and cards. iFood also supports in-app payment 💳"
      : "Aceitamos dinheiro, PIX e cartões. No iFood também dá pra pagar pelo app 💳";
  }
  if (/(ligar|telefone|chamar|falar|call|phone)/.test(texto)) {
    return ingles
      ? "Sure! Tap the call button below to reach our team 📞"
      : "Claro! É só tocar no botão abaixo para ligar agora mesmo — atendimento rapidinho 📞";
  }
  if (/(cardapio|menu|sabores|comida|food)/.test(texto)) {
    return ingles
      ? "Browse our menu for burgers, sandwiches, sides, juices, smoothies, açaí, and coffee 🍔🥤"
      : "Temos hambúrgueres artesanais, sandubas, porções, sucos, vitaminas, açaí e cafeteria completa 🍔🥤";
  }

  if (itensAchados.length) {
    const nomes = itensAchados.slice(0, 3).map((item) => item.nome).join(", ");
    return ingles
      ? `I found these related items: ${nomes}. Would you like their prices?`
      : `Achei alguns relacionados: ${nomes}. Quer saber o preço de algum deles?`;
  }
  return ingles
    ? "I can help with prices, hours, location, payment methods, and delivery. What would you like to know?"
    : "Posso falar de preços, horários, endereço, formas de pagamento e delivery. Sobre o que você quer saber?";
}

export function useChatController(repo, locale) {
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState([
    {
      de: "bot",
      texto: locale === "en"
        ? `Hi! I'm ${CONFIG.marca}'s virtual assistant 👋 Ask about prices, hours, location, or delivery.`
        : `Oi! Sou a assistente virtual da ${CONFIG.marca} 👋 Pergunte sobre preços, horário, endereço ou delivery.`,
    },
  ]);
  const [texto, setTexto] = useState("");
  const fimRef = useRef(null);

  useEffect(() => {
    setMensagens((atuais) => {
      if (atuais.length !== 1 || atuais[0].de !== "bot") return atuais;
      const welcome = locale === "en"
        ? `Hi! I'm ${CONFIG.marca}'s virtual assistant 👋 Ask about prices, hours, location, or delivery.`
        : `Oi! Sou a assistente virtual da ${CONFIG.marca} 👋 Pergunte sobre preços, horário, endereço ou delivery.`;
      return [{ de: "bot", texto: welcome }];
    });
  }, [locale]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  const enviar = (mensagem = texto) => {
    const pergunta = mensagem.trim();
    if (!pergunta) return;
    setMensagens((atuais) => [
      ...atuais,
      { de: "eu", texto: pergunta },
      { de: "bot", texto: responder(pergunta, repo, locale) },
    ]);
    setTexto("");
  };

  return { aberto, setAberto, mensagens, texto, setTexto, fimRef, enviar };
}

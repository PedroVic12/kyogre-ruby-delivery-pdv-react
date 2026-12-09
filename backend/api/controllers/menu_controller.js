const crypto = require("crypto");
const express = require("express");
const MenuModel = require("../models/menu_model");

class MenuController {
  constructor(model = new MenuModel()) {
    this.model = model;
    this.router = express.Router();
    this.router.get("/", this.list.bind(this));
    this.router.post("/import", this.import.bind(this));
  }

  async list(_request, response) {
    try {
      const menu = await this.model.list();
      return response.json({ fonte: "Node.js · SQLite", ...menu });
    } catch (error) {
      console.error("Could not read the menu database:", error);
      return response.status(500).json({ error: "Could not read the menu." });
    }
  }

  async import(request, response) {
    if (!this.isAuthorized(request.get("authorization"))) {
      return response.status(process.env.MENU_IMPORT_TOKEN ? 401 : 503).json({
        error: process.env.MENU_IMPORT_TOKEN
          ? "Unauthorized menu import."
          : "Menu import authentication is not configured.",
      });
    }

    const sourceItems = request.body?.items;
    if (!Array.isArray(sourceItems) || sourceItems.length === 0 || sourceItems.length > 2000) {
      return response.status(400).json({ error: "Expected 1 to 2000 menu items." });
    }

    const items = [];
    const ids = new Set();
    for (const source of sourceItems) {
      const item = this.validateItem(source);
      if (!item) return response.status(400).json({ error: "Invalid menu item." });
      if (ids.has(item.id)) {
        return response.status(400).json({ error: `Duplicate menu item id: ${item.id}.` });
      }
      ids.add(item.id);
      items.push(item);
    }

    try {
      await this.model.replaceAll(items);
      return response.json({ imported: items.length });
    } catch (error) {
      console.error("Could not import menu items into SQLite:", error);
      return response.status(500).json({ error: "Could not save the menu." });
    }
  }

  validateItem(source) {
    if (
      !source ||
      typeof source.id !== "string" ||
      !/^[a-z0-9][a-z0-9-]{0,119}$/.test(source.id) ||
      typeof source.nome !== "string" ||
      !source.nome.trim() ||
      typeof source.categoria !== "string" ||
      !source.categoria.trim()
    ) {
      return null;
    }

    const price =
      source.preco === "" || source.preco == null ? null : Number(source.preco);
    if (price !== null && (!Number.isFinite(price) || price < 0 || price > 10000)) {
      return null;
    }
    if (
      (source.tags != null &&
        (!Array.isArray(source.tags) || source.tags.some((tag) => typeof tag !== "string"))) ||
      ["descricao", "unidade", "imagem", "nome_en", "descricao_en"].some(
        (field) => source[field] != null && typeof source[field] !== "string",
      ) ||
      (source.destaque != null && typeof source.destaque !== "boolean") ||
      (source.disponivel != null && typeof source.disponivel !== "boolean")
    ) {
      return null;
    }

    return {
      id: source.id,
      nome: source.nome.trim(),
      descricao: this.stringValue(source.descricao),
      preco: price,
      categoria: source.categoria.trim(),
      unidade: this.stringValue(source.unidade),
      tags: source.tags || [],
      destaque: source.destaque === true,
      disponivel: source.disponivel !== false,
      imagem: this.stringValue(source.imagem),
      nome_en: this.stringValue(source.nome_en),
      descricao_en: this.stringValue(source.descricao_en),
    };
  }

  stringValue(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  isAuthorized(header) {
    const expectedToken = process.env.MENU_IMPORT_TOKEN;
    if (!expectedToken || !header?.startsWith("Bearer ")) return false;
    const supplied = Buffer.from(header.slice(7));
    const expected = Buffer.from(expectedToken);
    return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
  }
}

module.exports = MenuController;

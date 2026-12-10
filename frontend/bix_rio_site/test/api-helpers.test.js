import assert from "node:assert/strict";
import test from "node:test";
import { hasValidBearerToken } from "../src/lib/api-auth.js";
import { validateMenuItems } from "../src/lib/menu-validation.js";

test("valid menu rows are normalized for SQLite storage", () => {
  const result = validateMenuItems([
    {
      id: "classic-burger",
      nome: "  Classic  ",
      categoria: "  Burgers ",
      preco: "32.5",
      tags: ["artesanal"],
    },
  ]);

  assert.deepEqual(result, {
    items: [
      {
        id: "classic-burger",
        nome: "Classic",
        descricao: "",
        preco: 32.5,
        categoria: "Burgers",
        unidade: "",
        tags: ["artesanal"],
        destaque: false,
        disponivel: true,
        imagem: "",
        nome_en: "",
        descricao_en: "",
      },
    ],
  });
});

test("menu import rejects duplicate identifiers and invalid prices", () => {
  const duplicate = validateMenuItems([
    { id: "combo", nome: "Combo", categoria: "Combos" },
    { id: "combo", nome: "Outro", categoria: "Combos" },
  ]);
  const invalidPrice = validateMenuItems([
    { id: "combo", nome: "Combo", categoria: "Combos", preco: 10001 },
  ]);

  assert.equal(duplicate.error, "Duplicate menu item id: combo.");
  assert.equal(invalidPrice.error, "Invalid menu item.");
});

test("bearer token validation rejects missing and unequal-length tokens", () => {
  assert.equal(hasValidBearerToken("Bearer secret", "secret"), true);
  assert.equal(hasValidBearerToken("Bearer wrong", "secret"), false);
  assert.equal(hasValidBearerToken("Bearer x", "secret"), false);
  assert.equal(hasValidBearerToken(undefined, "secret"), false);
});

const MENU_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,119}$/;
const STRING_FIELDS = [
  "descricao",
  "unidade",
  "imagem",
  "nome_en",
  "descricao_en",
];

export function validateMenuItems(sourceItems) {
  if (
    !Array.isArray(sourceItems) ||
    sourceItems.length === 0 ||
    sourceItems.length > 2000
  ) {
    return { error: "Expected 1 to 2000 menu items." };
  }

  const items = [];
  const ids = new Set();
  for (const source of sourceItems) {
    if (
      !source ||
      typeof source.id !== "string" ||
      !MENU_ID_PATTERN.test(source.id) ||
      typeof source.nome !== "string" ||
      !source.nome.trim() ||
      typeof source.categoria !== "string" ||
      !source.categoria.trim()
    ) {
      return { error: "Invalid menu item." };
    }

    if (ids.has(source.id)) {
      return { error: `Duplicate menu item id: ${source.id}.` };
    }
    ids.add(source.id);

    const price = source.preco == null || source.preco === "" ? null : Number(source.preco);
    if (price !== null && (!Number.isFinite(price) || price < 0 || price > 10000)) {
      return { error: "Invalid menu item." };
    }
    if (
      (source.tags != null &&
        (!Array.isArray(source.tags) ||
          source.tags.some((tag) => typeof tag !== "string"))) ||
      STRING_FIELDS.some(
        (field) => source[field] != null && typeof source[field] !== "string",
      ) ||
      (source.destaque != null && typeof source.destaque !== "boolean") ||
      (source.disponivel != null && typeof source.disponivel !== "boolean")
    ) {
      return { error: "Invalid menu item." };
    }

    items.push({
      id: source.id,
      nome: source.nome.trim(),
      descricao: source.descricao?.trim() || "",
      preco: price,
      categoria: source.categoria.trim(),
      unidade: source.unidade?.trim() || "",
      tags: source.tags || [],
      destaque: source.destaque === true,
      disponivel: source.disponivel !== false,
      imagem: source.imagem?.trim() || "",
      nome_en: source.nome_en?.trim() || "",
      descricao_en: source.descricao_en?.trim() || "",
    });
  }

  return { items };
}

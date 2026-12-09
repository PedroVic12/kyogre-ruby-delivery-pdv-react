export class MenuItem {
  constructor({
    id,
    nome,
    descricao = "",
    preco = null,
    categoria = "Outros",
    unidade = "",
    tags = [],
    destaque = false,
    imagem = "",
    nome_en = "",
    descricao_en = "",
  }) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.categoria = categoria;
    this.unidade = unidade;
    this.tags = tags;
    this.destaque = destaque;
    this.imagem = imagem;
    this.nome_en = nome_en;
    this.descricao_en = descricao_en;
  }

  get temPreco() {
    return typeof this.preco === "number" && this.preco > 0;
  }

  toString() {
    return `${this.nome} (${this.categoria})`;
  }
}

export class MenuRepository {
  constructor(itens = []) {
    this.lista = [];
    this.mapa = new Map();
    this.adicionarMany(itens);
  }

  adicionarMany(itens) {
    itens.forEach((itemData) => {
      const item = itemData instanceof MenuItem ? itemData : new MenuItem(itemData);
      this.lista.push(item);
      this.mapa.set(item.id, item);
    });
  }

  buscarPorId(id) {
    return this.mapa.get(id) || null;
  }

  todos() {
    return [...this.lista];
  }

  porCategoria(categoria) {
    return categoria ? this.lista.filter((item) => item.categoria === categoria) : this.todos();
  }

  pesquisar(termo) {
    const busca = normalizar(termo || "");
    if (!busca) return this.todos();
    return this.lista.filter((item) =>
      normalizar(`${item.nome} ${item.descricao} ${item.categoria}`).includes(busca),
    );
  }

  destaques(limite = 6) {
    return this.lista
      .filter((item) => item.destaque || item.tags?.includes("mais pedido"))
      .slice(0, limite);
  }

  categorias() {
    const categoriasVistas = new Set();
    const categorias = [];
    for (const item of this.lista) {
      if (!categoriasVistas.has(item.categoria)) {
        categoriasVistas.add(item.categoria);
        categorias.push(item.categoria);
      }
    }
    return categorias;
  }

  contandoComPrecos() {
    return this.lista.filter((item) => item.temPreco).length;
  }
}

export function normalizar(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .trim();
}

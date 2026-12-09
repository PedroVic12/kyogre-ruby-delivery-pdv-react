// =====================================================================
// 🍔 BIX RIO — SITE MODERNO ESTILO BIGBI
// Arquitetura MVC num único arquivo:
//   • MODELO ..... classes MenuItem / MenuRepository (array + hash map)
//   • CONTROLADOR  hooks React (useMenu, usePedido, uso do Repositório)
//   • VISÃO ...... componentes de UI no estilo Flutter (Row, Column,
//                  Scaffold, AppBar, FAB...) renderizados com Tailwind
// =====================================================================

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import menuExemplo from "./data/menu-exemplo.json";

// ─────────────── CONFIGURAÇÃO GERAL (edite aqui!) ───────────────
const CONFIG = {
  marca: "Bix Rio",
  slogan: "Fruta fresca e lanches artesanais, todo dia!",
  endereco: "Rua Santa Clara, 118 — Copacabana, Rio de Janeiro/RJ",
  telefoneDisplay: "(21) 3738-9103",
  telefoneLink: "+552137389103",                 // usado no tel:
  whatsapp: "5521999999999",                    // <-- troque pelo número real
  instagram: "https://www.instagram.com/bixrio/",
  googleReviews: "https://www.google.com/search?q=Bix+Rio+Copacabana",
  ifood: "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/bix-rio---santa-clara-copacabana/6b962527-6e4d-49d0-8f69-0519aec47ae5",
  abertos: "Aberto 24 horas · delivery ou retirada",
};

// ═══════════════════ MODEL (Camada de Dados) ══════════════════════════

/** Entidade Item de Cardápio. */
class MenuItem {
  constructor({ id, nome, descricao = "", preco = null, categoria = "Outros",
                unidade = "", tags = [], destaque = false }) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;              // numero ou null ("sob consulta")
    this.categoria = categoria;
    this.unidade = unidade;
    this.tags = tags;
    this.destaque = destaque;
  }
  get temPreco() { return typeof this.preco === "number" && this.preco > 0; }
  toString() { return `${this.nome} (${this.categoria})`; }
}

/** Repositório de cardápio: guarda os itens em ARRAY e HASH MAP,
 *  oferecendo consultas por categoria, busca textual, destaques etc. */
class MenuRepository {
  /** @param {MenuItem[]} itens */
  constructor(itens = []) {
    /** @type {MenuItem[]} array ordenado pela ordem natural */
    this.lista = [];
    /** @type {Map<string,MenuItem>} hash map por id → lookup O(1) */
    this.mapa = new Map();
    this.adicionarMany(itens);
  }
  adicionarMany(itens) {
    itens.forEach((it) => {
      const item = it instanceof MenuItem ? it : new MenuItem(it);
      this.lista.push(item);
      this.mapa.set(item.id, item);
    });
  }
  /** Lookup direto no hash map (O(1)). */
  buscarPorId(id) { return this.mapa.get(id) || null; }
  /** Lista completa como array. */
  todos() { return [...this.lista]; }
  /** Filtra por categoria preservando a ordem do array. */
  porCategoria(cat) {
    return cat ? this.lista.filter((i) => i.categoria === cat) : this.todos();
  }
  /** Busca textual simples (nome/descrição/categoria), case-insensitive. */
  pesquisar(termo) {
    const t = normalizar(termo || "");
    if (!t) return this.todos();
    return this.lista.filter((i) =>
      normalizar(i.nome + " " + i.descricao + " " + i.categoria).includes(t));
  }
  /** Itens marcados como destaque para a vitrine da home. */
  destaques(limite = 6) {
    return this.lista.filter((i) => i.destaque || i.tags?.includes("mais pedido"))
      .slice(0, limite);
  }
  /** Categorias na ordem de aparição (para as abas/tabs). */
  categorias() {
    const vista = new Set();
    const out = [];
    for (const i of this.lista) {
      if (!vista.has(i.categoria)) { vista.add(i.categoria); out.push(i.categoria); }
    }
    return out;
  }
  /** Quantos itens têm preço definido (sanity check do scraper). */
  contandoComPrecos() { return this.lista.filter((i) => i.temPreco).length; }
}

/** Normaliza texto p/ busca: minúsculo, sem acento básico. */
function normalizar(s) {
  return String(s || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ").trim();
}

/** Formata moeda BR: R$ 34,90 / R$ 1.234,56 */
function brl(v) {
  if (v == null || isNaN(v)) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Link wa.me com mensagem pré-preenchida (pedido/pré-venda). */
function linkWhats(msg = "Olá! Vim pelo site da Bix Rio 👋") {
  const texto = encodeURIComponent(msg);
  return `https://wa.me/${CONFIG.whatsapp}?text=${texto}`;
}


// ═══════════════════ VIEW (Camada Visual) ═════════════════════════════
// Primitivas inspiradas no Flutter, implementadas com divs + Tailwind.
// Mobile-first: as classes já são responsivas por padrão.

/** Row — flex horizontal. Props: gap, align, justify, wrap, className, children */
function Row({ gap = 8, align = "center", justify = "start", wrap = false,
               padding = 0, className = "", children }) {
  const mapAlign = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" };
  const mapJust = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" };
  return (
    <div style={{ gap }}
         className={`flex ${wrap ? "flex-wrap" : ""} ${mapAlign[align]} ${mapJust[justify]} ${padding ? `p-${padding}` : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Column — flex vertical. */
function Column({ gap = 8, align = "stretch", justify = "start", className = "", padding = 0, children }) {
  const mapAlign = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" };
  const mapJust = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" };
  return (
    <div style={{ gap }}
         className={`flex flex-col ${mapAlign[align]} ${mapJust[justify]} ${padding ? `p-${padding}` : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Center — centraliza um único filho na tela/área. */
function Center({ className = "", children }) {
  return <div className={`flex items-center justify-center ${className}`}>{children}</div>;
}

/** Padding — espaçamento interno contextual. */
function Padding({ all = 16, x, y, children, className = "" }) {
  return (
    <div className={`${x != null ? `px-${x}` : ""} ${y != null ? `py-${y}` : ""} p-${all} ${className}`}
         style={{ "--tw": 1 } /* noop */ }>
      {children}
    </div>
  );
}

/** Botão moderno com variantes (primary, soft, ghost, whatsapp, danger). */
function Button({ variant = "primary", size = "md", icon, full = false, href, onClick, disabled, className = "", children }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.97] select-none cursor-pointer";
  const sizes = { sm: "text-sm px-3 py-2", md: "px-4 py-2.5", lg: "text-lg px-6 py-3.5" };
  const variants = {
    primary:   "bg-brand-pink text-white shadow-soft hover:bg-brand-pinkDark",
    soft:      "bg-white text-brand-pink border border-brand-pink/30 hover:bg-brand-pink/10",
    ghost:     "bg-transparent text-brand-ink/70 hover:bg-brand-ink/5",
    whatsapp:  "bg-[#25D366] text-white shadow-soft hover:bg-[#1faa52]",
    danger:    "bg-brand-ink text-white hover:bg-black",
  };
  const Comp = href ? "a" : "button";
  return (
    <Comp href={href} onClick={onClick} disabled={disabled}
          className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </Comp>
  );
}

/** Chip / tag pequena. */
function Chip({ tone = "default", children }) {
  const tones = {
    default:   "bg-brand-violet/10 text-brand-violet",
    success:   "bg-brand-mint/15 text-emerald-700",
    highlight: "bg-brand-pink/10 text-brand-pinkDark",
    warning:   "bg-amber-100 text-amber-700",
  };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${tones[tone]}`}>{children}</span>;
}

/** Cartão genérico arredondado. */
function Card({ className = "", onClick, children }) {
  return (
    <div onClick={onClick}
         className={`bg-white rounded-blob shadow-soft p-4 ${onClick ? "cursor-pointer hover:-translate-y-0.5 transition" : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Título de seção com "acento" colorido à esquerda. */
function SectionTitle({ title, subtitle, action }) {
  return (
    <Row justify="between" className="mb-3">
      <Column gap={2}>
        <h2 className="text-xl font-extrabold text-brand-ink flex items-center gap-2">
          <span className="inline-block w-2 h-6 rounded-full bg-brand-pink" />{title}
        </h2>
        {subtitle && <p className="text-sm text-brand-ink/60 pl-4">{subtitle}</p>}
      </Column>
      {action}
    </Row>
  );
}

/** Estrelas de avaliação (decorativo). */
function Stars({ value = 5, size = "text-base" }) {
  return (
    <div className={`${size} leading-none`} aria-label={`${value} de 5 estrelas`}>
      {"★".repeat(Math.round(value))}<span className="text-brand-ink/25">{"★".repeat(5 - Math.round(value))}</span>
    </div>
  );
}


/** Card destacado da vitrine (hero) — clicável para navegar entre seções. */
function HeroCard({ titulo, subtitulo, emoji, gradiente = "from-brand-pink to-brand-violet", onClick }) {
  return (
    <button onClick={onClick}
            className={`shrink-0 w-[82vw] max-w-md rounded-blob p-6 bg-gradient-to-br ${gradiente} text-white shadow-soft animate-pop text-left transition hover:-translate-y-1`}>
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="text-lg font-extrabold leading-tight">{titulo}</h3>
      <p className="text-sm text-white/85 mt-1">{subtitulo}</p>
      <span className="inline-block mt-3 text-xs font-bold uppercase tracking-wider underline">Explorar →</span>
    </button>
  );
}

/** Carrossel horizontal de destaques no topo (scroll-snap nativo). */
function HeroCarousel({ onNavigate }) {
  const cards = [
    { t: "Explore o cardápio", s: "Hambúrgueres, porções, sucos e açaí.", e: "🍔", g: "from-brand-pink to-brand-pinkDark", go: "cardapio" },
    { t: "Peça sem sair de casa", s: "Delivery rápido ou retirada no balcão.", e: "🛵", g: "from-indigo-500 to-brand-violet", go: "delivery" },
    { t: "Estamos abertos 24h", s: "Rua Santa Clara, 118 — Copacabana.", e: "🌙", g: "from-slate-700 to-brand-violet", go: "contato" },
    { t: "Chame no WhatsApp", s: "Atendimento humano e pedido na hora.", e: "💬", g: "from-[#25D366] to-emerald-700", go: "whatsapp" },
  ];
  return (
    <div className="overflow-x-auto scroll-x snap-x snap-mandatory scrollbar-hide"
         style={{ WebkitOverflowScrolling: "touch" }}>
      <Row gap={12} className="snap-x pb-2">
        {cards.map((c, i) => (
          <div key={i} className="snap-center shrink-0">
            <HeroCard titulo={c.t} subtitulo={c.s} emoji={c.e} gradiente={c.g}
                      onClick={() => onNavigate(c.go)} />
          </div>
        ))}
      </Row>
    </div>
  );
}

/** Ficha de produto com botão de adicionar ao pedido. */
function ProdutoCard({ item, onAdd, added = false }) {
  return (
    <Card className="flex flex-col gap-2 animate-pop">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-bold leading-snug">{item.nome}</h4>
        {item.temPreco ? <span className="text-brand-pink font-extrabold whitespace-nowrap">{brl(item.preco)}</span>
                        : <span className="text-xs text-brand-ink/50">consulte</span>}
      </div>
      {item.descricao && <p className="text-sm text-brand-ink/65 leading-snug line-clamp-2">{item.descricao}</p>}
      <Row gap={6} wrap>
        {item.unidade && <Chip tone="default">{item.unidade}</Chip>}
        {item.tags?.map((t) => <Chip key={t} tone="highlight">{t}</Chip>)}
      </Row>
      <Button variant={added ? "danger" : "primary"} size="sm" full
              onClick={() => onAdd(item.id)} disabled={!item.temPreco}>
        {added ? "Adicionei ✓" : "＋ Adicionar"}
      </Button>
    </Card>
  );
}

/** Barra de carrinho fixa na base (aparece quando há itens). */
function CartBar({ count, total, onOpenCart }) {
  if (count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-20 z-40 px-4">
      <Card className="flex items-center justify-between gap-3 shadow-glow cursor-pointer" onClick={onOpenCart}>
        <Row gap={10}>
          <span className="text-xl">🛒</span>
          <Column gap={0}>
            <b className="leading-none">{count} item(ns)</b>
            <small className="text-brand-ink/60">toque para revisar</small>
          </Column>
        </Row>
        <span className="text-lg font-extrabold text-brand-pink">{brl(total)}</span>
      </Card>
    </div>
  );
}

/** Botões flutuantes (FAB) — telefone, WhatsApp e ação extra. */
function FabStack({ onCall, onWhats, extraSlot }) {
  return (
    <Column align="end" gap={12} className="fixed right-4 bottom-24 z-40 items-end">
      <button onClick={onWhats} aria-label="Falar no WhatsApp"
              className="w-14 h-14 rounded-full bg-[#25D366] text-white text-2xl shadow-soft flex items-center justify-center hover:scale-110 transition">
        💬
      </button>
      <button onClick={onCall} aria-label="Ligar para a loja"
              className="w-14 h-14 rounded-full bg-brand-pink text-white text-2xl shadow-soft flex items-center justify-center hover:scale-110 transition">
        📞
      </button>
      {extraSlot}
    </Column>
  );
}

/** Scaffold — casca do aplicativo (estilo Flutter): header + corpo rolável + barra inferior. */
function Scaffold({ header, children, footer, overlay }) {
  return (
    <div className="min-h-dvh bg-brand-cream flex flex-col">
      {header}
      <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 max-w-3xl mx-auto w-full">
        {children}
      </main>
      {overlay}
      {footer}
    </div>
  );
}

/** Topo do app com identidade da marca + acessos rápidos. */
function AppBar({ active, onChange }) {
  return (
    <header className="sticky top-0 z-30 bg-brand-cream/90 backdrop-blur border-b border-brand-ink/10 px-4 py-3 safe-top">
      <Row justify="between">
        <Row gap={8}>
          <span className="text-2xl">🍔</span>
          <Column gap={0}>
            <b className="leading-none text-lg font-extrabold tracking-tight">{CONFIG.marca}</b>
            <small className="text-[10px] text-brand-ink/60 uppercase tracking-widest">Copacabana · 24h</small>
          </Column>
        </Row>
        <Row gap={8}>
          <a href={CONFIG.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
             className="w-9 h-9 rounded-full bg-white shadow-soft flex items-center justify-center text-sm">IG</a>
          <a href={CONFIG.googleReviews} target="_blank" rel="noopener noreferrer" aria-label="Avaliações Google"
             className="w-9 h-9 rounded-full bg-white shadow-soft flex items-center justify-center text-sm">★</a>
        </Row>
      </Row>
    </header>
  );
}

/** Navegação inferior fixa (móvel-first). */
function BottomNav({ active, onChange }) {
  const tabs = [
    { k: "inicio", label: "Início", icon: "🏠" },
    { k: "cardapio", label: "Cardápio", icon: "🍽️" },
    { k: "delivery", label: "Delivery", icon: "🛵" },
    { k: "contato", label: "Contato", icon: "📍" },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-brand-ink/10 px-2 py-1.5 safe-bottom">
      <Row justify="between" align="stretch" className="max-w-3xl mx-auto">
        {tabs.map((t) => (
          <button key={t.k} onClick={() => onChange(t.k)}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${active === t.k ? "text-brand-pink bg-brand-pink/10" : "text-brand-ink/60 hover:text-brand-ink"}`}>
            <span className="text-lg leading-none">{t.icon}</span>
            <span className="text-[11px] font-semibold">{t.label}</span>
          </button>
        ))}
      </Row>
    </nav>
  );
}


// ══════════ PÁGINAS (composição dos componentes com dados do Repositório) ═══════

/** Página inicial: vitrine, destaques, combo e contato rápido. */
function HomePage({ repo, onAdd, go }) {
  const destaques = repo.destaques(6).length ? repo.destaques(6) : repo.porCategoria("Hambúrgueres").slice(0, 3);
  const combo = repo.buscarPorId("combo-familia");
  return (
    <Column gap={28}>
      <HeroCarousel onNavigate={go} />
      <section>
        <SectionTitle title="Os mais pedidos da casa" subtitle="Chegou a hora do lanche — escolha direto daqui." />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {destaques.map((item) => (
            <ProdutoCard key={item.id} item={item} onAdd={onAdd} added={false} />
          ))}
        </div>
      </section>
      {combo && (
        <section>
          <SectionTitle title="Oferta do dia" subtitle="Combinado sai mais barato — serve a família toda." />
          <Card className="bg-gradient-to-br from-brand-violet to-brand-pink text-white p-5">
            <Row justify="between" align="center">
              <Column gap={4}>
                <h3 className="font-extrabold text-lg">{combo.nome}</h3>
                <p className="text-sm text-white/85">{combo.descricao}</p>
                <span className="font-extrabold text-2xl mt-1">{brl(combo.preco)}</span>
              </Column>
              <Button variant="soft" onClick={() => onAdd(combo.id)}>＋ Adicionar</Button>
            </Row>
          </Card>
        </section>
      )}
      <section>
        <SectionTitle title="Passa aqui ou chama a gente" />
        <Card>
          <Row gap={14} align="start">
            <div className="text-3xl">📍</div>
            <Column gap={4} className="flex-1">
              <b>{CONFIG.endereco}</b>
              <small className="text-brand-ink/60">{CONFIG.abertos}</small>
              <small className="text-brand-ink/60">{CONFIG.telefoneDisplay}</small>
            </Column>
          </Row>
          <Row gap={8} className="mt-4" wrap>
            <Button variant="primary" size="sm" href={"tel:" + CONFIG.telefoneLink}>📞 Ligar agora</Button>
            <Button variant="whatsapp" size="sm" href={linkWhats()}>💬 WhatsApp</Button>
            <Button variant="soft" size="sm" href={`${CONFIG.googleReviews}`}>★ Ver avaliações</Button>
          </Row>
        </Card>
      </section>
      <section>
        <SectionTitle title="Junte-se a nós" subtitle="Fotos, novidades e promoções antes de todo mundo." />
        <Card onClick={() => window.open(CONFIG.instagram, "_blank")} className="text-center cursor-pointer">
          <span className="text-4xl">📸</span>
          <p className="font-bold mt-2">Seguir a @bixrio no Instagram</p>
        </Card>
      </section>
    </Column>
  );
}

/** Página do cardápio: busca + abas de categoria + grade de itens. */
function MenuPage({ repo, onAdd, cart }) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState(null); // null = Todos
  const lista = useMemo(() => {
    let l = repo.pesquisar(busca);
    if (categoria) l = l.filter((i) => i.categoria === categoria);
    return l;
  }, [repo, busca, categoria]);
  const cats = repo.categorias();
  return (
    <Column gap={20}>
      <SectionTitle title="Cardápio completo"
                    subtitle="Toque em um item para adicionar ao seu pedido." />
      <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
             placeholder="Buscar item... (ex.: x-tudão, batata)"
             className="w-full rounded-xl border border-brand-ink/15 bg-white px-4 py-3 outline-none focus:ring-4 focus:ring-brand-pink/25" />
      <div className="overflow-x-auto scroll-x snap-x scrollbar-hide pb-1">
        <Row gap={8} className="snap-x">
          <button onClick={() => setCategoria(null)}
                  className={`snap-center shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${categoria === null ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/70 border border-brand-ink/10"}`}>
            Todos
          </button>
          {cats.map((c) => (
            <button key={c} onClick={() => setCategoria(c)}
                    className={`snap-center shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${categoria === c ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/70 border border-brand-ink/10"}`}>
              {c}
            </button>
          ))}
        </Row>
      </div>
      <p className="text-xs text-brand-ink/50">{lista.length} item(ns)</p>
      {lista.length === 0 && (
        <Center className="py-10 text-brand-ink/50 flex-col gap-2">
          <span className="text-4xl">🔎</span>
          <p>Nenhum item encontrado. Tente outro termo.</p>
        </Center>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {lista.map((item) => (
          <ProdutoCard key={item.id} item={item} onAdd={onAdd} added={(cart[item.id] || 0) > 0} />
        ))}
      </div>
    </Column>
  );
}

/** Página de delivery: canais de entrega e retirada. */
function DeliveryPage({ repo }) {
  return (
    <Column gap={20}>
      <SectionTitle title="Como quer receber?" subtitle="Delivery parceiro, retirada na loja ou pedido por telefone." />
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🛵</span>
          <Column gap={4} className="flex-1">
            <b>iFood — entrega rápida</b>
            <small className="text-brand-ink/60">Faça o pedido pelo app parceiro e acompanhe em tempo real.</small>
          </Column>
        </Row>
        <Button variant="primary" full href={CONFIG.ifood} className="mt-4">Abrir no iFood ↗</Button>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">💬</span>
          <Column gap={4} className="flex-1">
            <b>Pedido direto no WhatsApp</b>
            <small className="text-brand-ink/60">Manda sua ordem que a equipe confirma rapidinho.</small>
          </Column>
        </Row>
        <Button variant="whatsapp" full href={linkWhats("Olá! Quero fazer um pedido 🍔")} className="mt-4">Chamar no WhatsApp</Button>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🥡</span>
          <Column gap={4} className="flex-1">
            <b>Retirada no balcão</b>
            <small className="text-brand-ink/60">{CONFIG.endereco} · peça pelo telefone e retire quentinho.</small>
          </Column>
        </Row>
        <Button variant="soft" full href={"tel:" + CONFIG.telefoneLink} className="mt-4">📞 Ligar ({CONFIG.telefoneDisplay})</Button>
      </Card>
    </Column>
  );
}

/** Página de contato/endereço com ações de ligação. */
function ContatoPage() {
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.endereco)}`;
  return (
    <Column gap={20}>
      <SectionTitle title="Onde estamos" subtitle="Porta aberta o dia inteiro, sempre pertinho." />
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🏪</span>
          <Column gap={4} className="flex-1">
            <b className="text-lg">{CONFIG.marca}</b>
            <span className="text-brand-ink/70">{CONFIG.endereco}</span>
            <small className="text-brand-ink/60">{CONFIG.abertos}</small>
          </Column>
        </Row>
        <Row gap={8} className="mt-5" wrap>
          <Button variant="primary" size="sm" href={"tel:" + CONFIG.telefoneLink}>📞 Ligar agora</Button>
          <Button variant="whatsapp" size="sm" href={linkWhats()}>💬 WhatsApp</Button>
          <Button variant="soft" size="sm" href={mapa}>🧭 Abrir no Maps</Button>
        </Row>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">⭐</span>
          <Column gap={4} className="flex-1">
            <b>Avaliou bem por aí?</b>
            <small className="text-brand-ink/60">Sua opinião ajuda outros clientes a nos encontrarem.</small>
          </Column>
        </Row>
        <Button variant="soft" full className="mt-4" href={CONFIG.googleReviews}>Deixar avaliação no Google ↗</Button>
      </Card>
      <Card onClick={() => window.open(CONFIG.instagram, "_blank")} className="text-center cursor-pointer">
        <span className="text-4xl">📸</span>
        <p className="font-bold mt-2">@bixrio no Instagram</p>
      </Card>
    </Column>
  );
}


// ═══════════ CHATBOT (regras alimentadas pelo Repositório) ════════════
/** Responder de exemplo baseado em regras simples + consultas ao repositório. */
function responder(q, repo) {
  const s = normalizar(q);
  if (!s) return "Pode perguntar sobre preços, horário ou entrega 🙂";
  const itensAchados = repo.pesquisar(s).filter((i) => i.temPreco);

  if (/^(oi|ola|e ai|bom dia|boa tarde|boa noite)/.test(s))
    return `Olá! 👋 Sou da ${CONFIG.marca}. Posso te ajudar com: preços, horários, endereço, delivery ou formas de pagamento.`;

  if (/(preço|valor|quanto custa|custo)/.test(s) && itensAchados.length) {
    const linhas = itensAchados.slice(0, 4).map((i) => `• ${i.nome}: ${brl(i.preco)}`).join("\n");
    return `Encontrei aqui:\n${linhas}\n\nToque em “Adicionar” no cardápio ou chame no WhatsApp pra fechar o pedido 🍔`;
  }
  if (/(preço|valor|quanto custa)/.test(s))
    return `Nossos preços estão na aba Cardápio 😉. Ex.: X-Tudão Bix R$ 34,90 · Batata Crocante R$ 19,90 · Milkshake Ovomaltine R$ 24,90.`;

  if (/(entrega|delivery|ifood|receber)/.test(s))
    return `Entregamos via iFood e também por pedido direto no WhatsApp. Ou você pode retirar aqui na loja 😋`;

  if (/(horario|funciona|aberto|fecha|24h)/.test(s))
    return `Funcionamos 24 horas, todos os dias! 🌙`;

  if (/(onde|endereco|local|fica|situado)/.test(s))
    return `Estamos na ${CONFIG.endereco} (${CONFIG.telefoneDisplay}). Quer que eu mande a localização?`;

  if (/(pagamento|pix|cartao|credito|debito|dinheiro)/.test(s))
    return `Aceitamos dinheiro, PIX e cartões. No iFood também dá pra pagar pelo app 💳`;

  if (/(ligar|telefone|chamar|falar)/.test(s))
    return `Claro! É só tocar no botão abaixo para ligar agora mesmo — atendimento rapidinho 📞`;

  if (/(cardapio|menu|sabores|comida)/.test(s))
    return `Temos hambúrgueres artesanais, sandubas, porções, sucos, vitaminas, açaí e cafeteria completa 🍔🥤`;

  // fallback com sugestões contextualizadas
  const sug = itensAchados.length
    ? `Achei alguns relacionados: ${itensAchados.slice(0, 3).map((i) => i.nome).join(", ")}. Quer saber o preço de algum deles?`
    : "Posso falar de preços, horários, endereço, formas de pagamento e delivery. Sobre o que você quer saber?";
  return sug;
}

/** Painel do chatbot flutuante com bolhas e ações rápidas. */
function ChatBot({ repo }) {
  const [aberto, setAberto] = useState(false);
  const [msgs, setMsgs] = useState([
    { de: "bot", texto: `Oi! Sou a assistente virtual da ${CONFIG.marca} 👋 Pergunte sobre preços, horário, endereço ou delivery.` },
  ]);
  const [texto, setTexto] = useState("");
  const fimRef = useRef(null);
  useEffect(() => { fimRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const enviar = (t) => {
    const pergunta = (t ?? texto).trim();
    if (!pergunta) return;
    setMsgs((m) => [...m, { de: "eu", texto: pergunta }, { de: "bot", texto: responder(pergunta, repo) }]);
    setTexto("");
  };

  const sugeridas = ["Preços dos lanches", "Vocês entregam?", "Horário de funcionamento", "Formas de pagamento"];
  if (!aberto) return null;
  return (
    <div className="fixed left-4 bottom-24 z-50 w-[calc(100vw-2rem)] max-w-sm animate-pop">
      <Card className="p-0 overflow-hidden shadow-glow">
        <Row justify="between" className="bg-brand-violet px-4 py-3 rounded-t-blob text-white">
          <b>Assistente Bix Rio</b>
          <button onClick={() => setAberto(false)} aria-label="Fechar chat" className="text-white/80 hover:text-white">✕</button>
        </Row>
        <div className="h-64 overflow-y-auto p-3 bg-brand-cream space-y-2">
          {msgs.map((m, i) => (
            m.de === "bot" ? (
              <div key={i} className="max-w-[85%] bg-white rounded-2xl rounded-bl-md px-3 py-2 text-sm shadow-soft whitespace-pre-line">{m.texto}</div>
            ) : (
              <div key={i} className="max-w-[85%] ml-auto bg-brand-pink text-white rounded-2xl rounded-br-md px-3 py-2 text-sm">{m.texto}</div>
            )
          ))}
          <div ref={fimRef} />
        </div>
        <div className="p-3 border-t border-brand-ink/10 space-y-2">
          <Row gap={6} wrap>
            {sugeridas.map((s) => (
              <button key={s} onClick={() => enviar(s)} className="text-xs px-2.5 py-1.5 rounded-full bg-brand-pink/10 text-brand-pinkDark font-semibold hover:bg-brand-pink/20 transition">
                {s}
              </button>
            ))}
          </Row>
          <form onSubmit={(e) => { e.preventDefault(); enviar(); }} className="flex gap-2">
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva sua dúvida..."
                   className="flex-1 rounded-xl border border-brand-ink/15 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-pink/40" />
            <Button type="submit" variant="primary" size="sm">➤</Button>
          </form>
          <a href={"tel:" + CONFIG.telefoneLink} className="block text-center text-xs text-brand-ink/70 underline">
            Preferir voz? Ligar agora ({CONFIG.telefoneDisplay})
          </a>
        </div>
      </Card>
    </div>
  );
}

/** Painel inferior do carrinho (revisar pedido e finalizar). */
function CartSheet({ cart, repo, total, count, onClose, onAdd, onRemove, onFinalizar }) {
  const linhas = Object.entries(cart).map(([id, q]) => ({ item: repo.buscarPorId(id), q }));
  if (count === 0) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-t-blob p-5 animate-pop max-h-[70vh] overflow-y-auto"
           onClick={(e) => e.stopPropagation()}>
        <Row justify="between" className="mb-4">
          <h3 className="font-extrabold text-lg">Seu pedido ({count})</h3>
          <button onClick={onClose} aria-label="Fechar" className="text-brand-ink/50 hover:text-brand-ink">✕</button>
        </Row>
        <Column gap={10}>
          {linhas.map(({ item, q }) => item ? (
            <Row key={item.id} justify="between" align="center" className="border-b border-brand-ink/10 pb-2">
              <Column gap={0}>
                <b>{item.nome}</b>
                <small className="text-brand-ink/60">{item.temPreco ? brl(item.preco) + " un." : "valor sob consulta"} · x{q}</small>
              </Column>
              <Row gap={10} align="center">
                <span className="font-bold w-20 text-right">{item.temPreco ? brl(item.preco * q) : "—"}</span>
                <button onClick={() => onAdd(item.id)} className="w-8 h-8 rounded-lg bg-brand-pink/10 text-brand-pink font-bold">+</button>
                <button onClick={() => onRemove(item.id)} className="w-8 h-8 rounded-lg bg-brand-ink/10 text-brand-ink font-bold">−</button>
              </Row>
            </Row>
          ) : null)}
        </Column>
        <Row justify="between" className="mt-4 pt-3 border-t border-brand-ink/10">
          <span className="font-extrabold text-lg">Total</span>
          <span className="font-extrabold text-xl text-brand-pink">{brl(total)}</span>
        </Row>
        <Column gap={8} className="mt-4">
          <Button variant="whatsapp" full onClick={onFinalizar}>💬 Finalizar no WhatsApp</Button>
          <Button variant="primary" full href={"tel:" + CONFIG.telefoneLink}>📞 Prefiro ligar</Button>
        </Column>
      </div>
    </div>
  );
}

// ═══════════════════ APP RAIZ (Controlador + montagem da tela) ═══════
export default function App() {
  const [rota, setRota] = useState("inicio");
  const [repo, setRepo] = useState(() => new MenuRepository(menuExemplo.itens));
  const [origemDados, setOrigemDados] = useState("exemplo");
  const [carregandoMenu, setCarregandoMenu] = useState(true);
  const [cart, setCart] = useState({});     // hash map id → quantidade
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);

  // Busca o menu atualizado (public/menu.json gerado pelo scraper).
  // Se não existir, mantém os dados de exemplo embutidos.
  useEffect(() => {
    let cancelado = false;
    const base = import.meta.env.BASE_URL || "/";
    const url = base.endsWith("/") ? base + "menu.json" : base + "/menu.json";
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http"))))
      .then((js) => {
        const itens = Array.isArray(js) ? js : js.itens || [];
        if (itens.length && !cancelado) {
          setRepo(new MenuRepository(itens));
          setOrigemDados("scraped");
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelado) setCarregandoMenu(false); });
    return () => { cancelado = true; };
  }, []);

  const adicionarItem = useCallback((id) => {
    setCart((c) => ({ ...c, [id]: Math.min((c[id] || 0) + 1, 99) }));
  }, []);
  const removerItem = useCallback((id) => {
    setCart((c) => {
      const q = (c[id] || 0) - 1;
      const novo = { ...c };
      if (q <= 0) delete novo[id]; else novo[id] = q;
      return novo;
    });
  }, []);

  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = useMemo(() =>
    Object.entries(cart).reduce((acc, [id, q]) => {
      const it = repo.buscarPorId(id);
      return acc + (it && it.temPreco ? it.preco * q : 0);
    }, 0), [cart, repo]);

  // Fecha o pedido montando uma mensagem completa para o WhatsApp da loja
  const finalizarNoWhatsapp = () => {
    const linhas = Object.entries(cart).map(([id, q]) => {
      const it = repo.buscarPorId(id);
      if (!it) return "";
      const preco = it.temPreco ? ` (${brl(it.preco * q)})` : "";
      return `• ${it.nome} x${q}${preco}`;
    }).filter(Boolean).join("\n");
    const msg = `Olá! Quero fechar este pedido 🍔\n\n${linhas}\n\n*Total:* ${brl(total)}\n(Itens sem preço exibido: confirmar na loja)`;
    window.open(linkWhats(msg), "_blank");
  };

  // Navegação tratada pelos botões das hero cards
  const navegar = (destino) => {
    if (destino === "whatsapp") { window.open(linkWhats(), "_blank"); return; }
    setRota(destino === "cardapio" ? "cardapio" : destino === "delivery" ? "delivery" : destino === "contato" ? "contato" : "inicio");
  };

  return (
    <Scaffold
      header={<AppBar active={rota} />}
      footer={<BottomNav active={rota} onChange={setRota} />}
      overlay={
        <>
          <CartBar count={count} total={total} onOpenCart={() => setCarrinhoAberto(true)} />
          <FabStack onCall={() => window.location.href = "tel:" + CONFIG.telefoneLink}
                    onWhats={() => window.open(linkWhats(), "_blank")} />
          <ChatBot repo={repo} />
          {carrinhoAberto && (
            <CartSheet cart={cart} repo={repo} total={total} count={count}
                       onClose={() => setCarrinhoAberto(false)}
                       onAdd={adicionarItem} onRemove={removerItem}
                       onFinalizar={finalizarNoWhatsapp} />
          )}
        </>
      }>
      {/* Aviso discreto sobre origem dos dados (some quando o scraper roda) */}
      {carregandoMenu && (
        <div className="fixed top-16 inset-x-0 z-20 text-center text-xs text-brand-ink/60 pointer-events-none">
          Carregando cardápio…
        </div>
      )}
      {!carregandoMenu && origemDados === "exemplo" && (
        <div className="fixed top-16 inset-x-0 z-20 text-center text-[10px] text-brand-ink/45 pointer-events-none">
          Dados de demonstração — rode o scraper para carregar os preços reais
        </div>
      )}

      {rota === "inicio"    && <HomePage repo={repo} onAdd={adicionarItem} go={navegar} />}
      {rota === "cardapio"  && <MenuPage repo={repo} onAdd={adicionarItem} cart={cart} />}
      {rota === "delivery"  && <DeliveryPage repo={repo} />}
      {rota === "contato"   && <ContatoPage />}
    </Scaffold>
  );
}

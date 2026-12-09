import { useEffect, useMemo, useRef, useState } from "react";
import { brl } from "../utils/formatters.js";
import { localizedProduct, useTranslation } from "../i18n/I18n.jsx";

const CATEGORY_ICONS = {
  Hambúrgueres: "🍔",
  Porções: "🍟",
  Bebidas: "🥤",
  "Sucos & Vitaminas": "🍊",
  Açaí: "🫐",
  Combos: "🍱",
};

function categoryIcon(category) {
  return CATEGORY_ICONS[category] || "🍽️";
}

function safeImageSource(value) {
  if (typeof value !== "string" || !value.trim()) return "";

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function MenuThumbnail({ item, locale }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const image = safeImageSource(item.imagem);

  return (
    <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand-violet/10 text-3xl sm:h-16 sm:w-16">
      {image && !imageUnavailable ? (
        <img
          src={image}
          alt={localizedProduct(item, locale, "nome")}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageUnavailable(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{categoryIcon(item.categoria)}</span>
      )}
    </div>
  );
}

function MenuItemRow({ item, count, onAdd }) {
  const { locale, t } = useTranslation();
  const name = localizedProduct(item, locale, "nome");
  const description = localizedProduct(item, locale, "descricao");

  return (
    <li className="flex min-w-0 items-center gap-2.5 p-3 sm:gap-4 sm:p-4">
      <MenuThumbnail item={item} locale={locale} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="min-w-0 flex-1 break-words text-sm font-bold leading-snug sm:text-base">
            {name}
          </h3>
          <strong className="shrink-0 whitespace-nowrap text-sm font-extrabold text-brand-pink sm:text-base">
            {item.temPreco ? brl(item.preco) : t("consult")}
          </strong>
        </div>
        {item.unidade && (
          <p className="mt-1 text-xs text-brand-ink/50">{item.unidade}</p>
        )}
        {description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-ink/60 sm:text-sm">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onAdd(item.id)}
        disabled={!item.temPreco}
        aria-label={`${count ? t("addMore") : t("add")} ${name}`}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-pink/10 text-lg font-bold text-brand-pink transition hover:bg-brand-pink hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10"
      >
        {count || "＋"}
      </button>
    </li>
  );
}

export default function MenuPage({ repo, onAdd, cart }) {
  const { t } = useTranslation();
  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState(null);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const sectionRefs = useRef(new Map());
  const categorias = useMemo(() => repo.categorias(), [repo]);
  const itensEncontrados = useMemo(() => repo.pesquisar(busca), [repo, busca]);
  const secoes = useMemo(
    () =>
      categorias
        .map((categoria) => ({
          categoria,
          itens: itensEncontrados.filter((item) => item.categoria === categoria),
        }))
        .filter((secao) => secao.itens.length > 0),
    [categorias, itensEncontrados],
  );

  useEffect(() => {
    if (!secoes.length) {
      setCategoriaAtiva(null);
      return;
    }
    if (!secoes.some((secao) => secao.categoria === categoriaAtiva)) {
      setCategoriaAtiva(secoes[0].categoria);
    }
  }, [categoriaAtiva, secoes]);

  useEffect(() => {
    if (!secoes.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top);
        const activeSection = visibleSections[0]?.target.dataset.menuCategory;
        if (activeSection) setCategoriaAtiva(activeSection);
      },
      { rootMargin: "-120px 0px -68% 0px", threshold: 0 },
    );

    secoes.forEach(({ categoria }) => {
      const section = sectionRefs.current.get(categoria);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [secoes]);

  const scrollToCategory = (categoria) => {
    const target = categoria ? sectionRefs.current.get(categoria) : null;
    if (!target) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    target.scrollIntoView({ behavior, block: "start" });
    setCategoriaAtiva(categoria);
  };

  const categoryLabel = (categoria) => {
    const translated = t(`categories.${categoria}`);
    return translated === `categories.${categoria}` ? categoria : translated;
  };

  return (
    <div id="menu-start" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold uppercase leading-none tracking-tight text-brand-pink sm:text-5xl">
            {t("menuTitle")}
          </h1>
          <p className="mt-2 text-sm text-brand-ink/60">{t("menuSubtitle")}</p>
        </div>
        <p className="hidden pb-1 text-sm text-brand-ink/50 sm:block">{t("menuTagline")}</p>
      </div>

      <div className="sticky top-12 z-20 -mx-4 border-y border-brand-ink/5 bg-brand-cream/95 px-4 py-2 backdrop-blur md:top-16">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setBuscaAberta((open) => !open)}
            aria-label={buscaAberta ? t("closeSearch") : t("searchMenu")}
            aria-expanded={buscaAberta}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-xl text-brand-ink/60 shadow-soft"
          >
            {buscaAberta ? "×" : "⌕"}
          </button>
          {buscaAberta && (
            <input
              type="search"
              autoFocus
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchMenu")}
              className="w-36 shrink-0 rounded-full border border-brand-ink/10 bg-white px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-brand-pink/20 sm:w-56"
            />
          )}
          <nav
            aria-label={t("menuCategories")}
            className="scroll-x flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto"
          >
            {secoes.map(({ categoria }) => (
              <button
                key={categoria}
                type="button"
                onClick={() => scrollToCategory(categoria)}
                aria-current={categoriaAtiva === categoria ? "location" : undefined}
                className={`snap-start whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  categoriaAtiva === categoria
                    ? "bg-brand-pink text-white shadow-soft"
                    : "bg-white text-brand-ink/55 hover:text-brand-ink"
                }`}
              >
                {categoryLabel(categoria)}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {secoes.length ? (
        <div className="space-y-8">
          {secoes.map(({ categoria, itens }) => (
            <section
              key={categoria}
              ref={(node) => {
                if (node) sectionRefs.current.set(categoria, node);
                else sectionRefs.current.delete(categoria);
              }}
              data-menu-category={categoria}
              aria-labelledby={`category-${encodeURIComponent(categoria)}`}
              className="scroll-mt-28"
            >
              <div className="relative mb-3 flex min-h-28 items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-pink to-brand-violet px-5 py-5 text-white sm:min-h-36 sm:px-7">
                <div className="relative z-10 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                    {t("menuCategoryLabel")}
                  </p>
                  <h2
                    id={`category-${encodeURIComponent(categoria)}`}
                    className="mt-1 break-words text-2xl font-extrabold sm:text-3xl"
                  >
                    {categoryLabel(categoria)}
                  </h2>
                  <p className="mt-1 text-xs text-white/80">
                    {itens.length} {t("itemsCount")}
                  </p>
                </div>
                <span aria-hidden="true" className="shrink-0 text-6xl sm:text-7xl">
                  {categoryIcon(categoria)}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full border-[24px] border-white/10"
                />
              </div>
              <div className="overflow-hidden rounded-3xl bg-white shadow-soft">
                <ul className="divide-y divide-brand-ink/10">
                  {itens.map((item) => (
                    <MenuItemRow
                      key={item.id}
                      item={item}
                      count={cart[item.id] || 0}
                      onAdd={onAdd}
                    />
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-3xl bg-white p-6 text-center text-brand-ink/55 shadow-soft">
          <span className="text-4xl" aria-hidden="true">🔎</span>
          <p>{t("noItems")}</p>
        </div>
      )}
    </div>
  );
}

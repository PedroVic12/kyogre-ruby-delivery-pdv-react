import { useMemo, useRef, useState } from "react";
import { brl } from "../utils/formatters.js";
import { localizedProduct, useTranslation } from "../i18n/I18n.jsx";

const CATEGORY_ICONS = {
  "Hambúrgueres": "🍔",
  Porções: "🍟",
  Bebidas: "🥤",
  "Sucos & Vitaminas": "🍊",
  "Açaí": "🫐",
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
  const [categoria, setCategoria] = useState(null);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const categoriasRef = useRef(null);
  const categorias = repo.categorias();
  const lista = useMemo(() => {
    let itens = repo.pesquisar(busca);
    if (categoria) itens = itens.filter((item) => item.categoria === categoria);
    return itens;
  }, [repo, busca, categoria]);

  const tituloCategoria = busca.trim()
    ? t("menuSearchResults")
    : categoria
      ? t(`categories.${categoria}`) === `categories.${categoria}`
        ? categoria
        : t(`categories.${categoria}`)
      : t("menuAll");
  const iconeCategoria = busca.trim()
    ? "🔎"
    : categoria
      ? categoryIcon(categoria)
      : "🍽️";

  const scrollCategories = (direction) => {
    categoriasRef.current?.scrollBy({ left: direction * 220, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold uppercase leading-none tracking-tight text-brand-pink sm:text-5xl">
            {t("menuTitle")}
          </h1>
          <p className="mt-2 text-sm text-brand-ink/60">{t("menuSubtitle")}</p>
        </div>
        <p className="hidden pb-1 text-sm text-brand-ink/50 sm:block">{t("menuTagline")}</p>
      </div>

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
        <div
          ref={categoriasRef}
          className="scroll-x flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto"
          aria-label={t("menuCategories")}
        >
          <button
            type="button"
            onClick={() => setCategoria(null)}
            aria-pressed={categoria === null}
            className={`snap-start whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition sm:text-sm ${categoria === null ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/55 hover:text-brand-ink"}`}
          >
            {t("all")}
          </button>
          {categorias.map((itemCategoria) => {
            const label =
              t(`categories.${itemCategoria}`) === `categories.${itemCategoria}`
                ? itemCategoria
                : t(`categories.${itemCategoria}`);
            return (
              <button
                key={itemCategoria}
                type="button"
                onClick={() => setCategoria(itemCategoria)}
                aria-pressed={categoria === itemCategoria}
                className={`snap-start whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition sm:text-sm ${categoria === itemCategoria ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/55 hover:text-brand-ink"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="hidden shrink-0 gap-1 sm:flex">
          <button
            type="button"
            onClick={() => scrollCategories(-1)}
            aria-label={t("previousCategories")}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-pink shadow-soft"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollCategories(1)}
            aria-label={t("nextCategories")}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-pink shadow-soft"
          >
            ›
          </button>
        </div>
      </div>

      <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.8fr)]">
        <aside className="relative min-h-48 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-violet to-brand-pink p-5 text-white shadow-soft sm:min-h-56 sm:p-6 lg:min-h-[430px]">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[24px] border-white/10"
          />
          <div className="relative flex h-full flex-col justify-between gap-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">
              {t("menuCategoryLabel")}
            </p>
            <span className="text-6xl sm:text-7xl" aria-hidden="true">
              {iconeCategoria}
            </span>
            <div>
              <h2 className="break-words text-2xl font-extrabold leading-tight sm:text-3xl">
                {tituloCategoria}
              </h2>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">
                {t("menuCategorySubtitle")}
              </p>
            </div>
            <p className="text-xs font-semibold text-white/75">
              {lista.length} {t("itemsCount")}
            </p>
          </div>
        </aside>

        <div className="min-w-0 overflow-hidden rounded-3xl bg-white shadow-soft">
          {lista.length ? (
            <ul className="divide-y divide-brand-ink/10">
              {lista.map((item) => (
                <MenuItemRow
                  key={item.id}
                  item={item}
                  count={cart[item.id] || 0}
                  onAdd={onAdd}
                />
              ))}
            </ul>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center text-brand-ink/55">
              <span className="text-4xl" aria-hidden="true">🔎</span>
              <p>{t("noItems")}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

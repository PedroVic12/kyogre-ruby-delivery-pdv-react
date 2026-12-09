import { useMemo, useState } from "react";
import { Center, Column, ProdutoCard, Row, SectionTitle } from "../components/UI.jsx";
import { useTranslation } from "../i18n/I18n.jsx";

export default function MenuPage({ repo, onAdd, cart }) {
  const { t } = useTranslation();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState(null);
  const lista = useMemo(() => {
    let itens = repo.pesquisar(busca);
    if (categoria) itens = itens.filter((item) => item.categoria === categoria);
    return itens;
  }, [repo, busca, categoria]);
  const categorias = repo.categorias();

  return (
    <Column gap={20}>
      <SectionTitle
        title={t("menuTitle")}
        subtitle={t("menuSubtitle")}
        level={1}
      />
      <input
        type="search"
        value={busca}
        onChange={(event) => setBusca(event.target.value)}
        placeholder={t("searchPlaceholder")}
        className="w-full rounded-xl border border-brand-ink/15 bg-white px-4 py-3 outline-none focus:ring-4 focus:ring-brand-pink/25"
      />
      <div className="overflow-x-auto scroll-x snap-x scrollbar-hide pb-1">
        <Row gap={8} className="snap-x">
          <button
            onClick={() => setCategoria(null)}
            className={`snap-center shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${categoria === null ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/70 border border-brand-ink/10"}`}
          >
            {t("all")}
          </button>
          {categorias.map((itemCategoria) => (
            <button
              key={itemCategoria}
              onClick={() => setCategoria(itemCategoria)}
              className={`snap-center shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${categoria === itemCategoria ? "bg-brand-pink text-white shadow-soft" : "bg-white text-brand-ink/70 border border-brand-ink/10"}`}
            >
              {t(`categories.${itemCategoria}`) === `categories.${itemCategoria}`
                ? itemCategoria
                : t(`categories.${itemCategoria}`)}
            </button>
          ))}
        </Row>
      </div>
      <p className="text-xs text-brand-ink/50">{lista.length} {t("itemsCount")}</p>
      {lista.length === 0 && (
        <Center className="py-10 text-brand-ink/50 flex-col gap-2">
          <span className="text-4xl">🔎</span>
          <p>{t("noItems")}</p>
        </Center>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((item) => (
          <ProdutoCard
            key={item.id}
            item={item}
            onAdd={onAdd}
            added={(cart[item.id] || 0) > 0}
          />
        ))}
      </div>
    </Column>
  );
}

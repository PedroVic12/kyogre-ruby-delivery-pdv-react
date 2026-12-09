import promotions from "../data/promotions.json";
import { brl } from "../utils/formatters.js";
import { useTranslation, localizedProduct } from "../i18n/I18n.jsx";

export default function PromotionsCarousel({ repo, onNavigate }) {
  const { locale, t } = useTranslation();
  const offers = promotions
    .map((promotion) => ({
      promotion,
      item:
        repo.buscarPorId(promotion.itemId) ||
        repo.pesquisar(promotion.titulo).find((candidate) => candidate.temPreco) ||
        null,
    }));

  if (!offers.length) return null;

  return (
    <section aria-label={t("homeFeaturedTitle")}>
      <div className="mb-3">
        <h2 className="text-xl font-extrabold text-brand-ink">{t("homeFeaturedTitle")}</h2>
        <p className="text-sm text-brand-ink/60">{t("homeFeaturedSubtitle")}</p>
      </div>
      <div className="overflow-x-auto scroll-x snap-x snap-mandatory scrollbar-hide">
        <div className="flex gap-3 pb-2">
          {offers.map(({ promotion, item }) => (
            <article
              key={promotion.id}
              className={`snap-center shrink-0 w-[82vw] max-w-md rounded-blob p-5 text-white shadow-soft bg-gradient-to-br ${promotion.gradiente}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-4xl" aria-hidden="true">{promotion.emoji}</span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                  {locale === "en" ? promotion.rotulo_en : promotion.rotulo}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-extrabold">
                {locale === "en" ? promotion.titulo_en : promotion.titulo}
              </h3>
              <p className="mt-1 text-sm text-white/85">
                {locale === "en" ? promotion.descricao_en : promotion.descricao}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xl font-extrabold">
                  {item?.temPreco ? brl(item.preco) : ""}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate("cardapio")}
                  className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-brand-pink"
                >
                  {t("explore")}
                </button>
              </div>
              {item && (
                <span className="sr-only">{localizedProduct(item, locale, "nome")}</span>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

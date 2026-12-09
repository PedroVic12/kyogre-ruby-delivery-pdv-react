import { CONFIG } from "../config/site.js";
import { brl } from "../utils/formatters.js";
import { localizedProduct, useTranslation } from "../i18n/I18n.jsx";
import { Button, Column, Row } from "./UI.jsx";

export default function CartSheet({
  cart,
  repo,
  total,
  count,
  onClose,
  onAdd,
  onRemove,
  onFinalizar,
}) {
  const { locale, t } = useTranslation();
  const linhas = Object.entries(cart).map(([id, quantidade]) => ({
    item: repo.buscarPorId(id),
    quantidade,
  }));
  if (count === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-blob p-4 sm:p-5 animate-pop max-h-[70vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <Row justify="between" className="mb-4">
          <h3 className="font-extrabold text-lg">{t("cartTitle")} ({count})</h3>
          <button
            onClick={onClose}
            aria-label={t("close")}
            className="text-brand-ink/50 hover:text-brand-ink"
          >
            ✕
          </button>
        </Row>
        <Column gap={10}>
          {linhas.map(({ item, quantidade }) =>
            item ? (
              <div
                key={item.id}
                className="flex min-w-0 flex-col gap-2 border-b border-brand-ink/10 pb-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <Column gap={0} className="min-w-0 flex-1">
                  <b className="break-words text-sm sm:text-base">
                    {localizedProduct(item, locale, "nome")}
                  </b>
                  <small className="text-xs text-brand-ink/60 sm:text-sm">
                    {item.temPreco ? `${brl(item.preco)} ${t("unit")}` : t("priceOnRequest")} · x{quantidade}
                  </small>
                </Column>
                <Row gap={8} align="center" justify="between" className="shrink-0 sm:justify-start">
                  <span className="w-20 shrink-0 text-right text-sm font-bold sm:text-base">
                    {item.temPreco ? brl(item.preco * quantidade) : "—"}
                  </span>
                  <Row gap={8}>
                    <button
                      onClick={() => onAdd(item.id)}
                      aria-label={`${t("addMore")} ${localizedProduct(item, locale, "nome")}`}
                      className="h-9 w-9 rounded-lg bg-brand-pink/10 font-bold text-brand-pink"
                    >
                      +
                    </button>
                    <button
                      onClick={() => onRemove(item.id)}
                      aria-label={`${t("removeOne")} ${localizedProduct(item, locale, "nome")}`}
                      className="h-9 w-9 rounded-lg bg-brand-ink/10 font-bold text-brand-ink"
                    >
                      −
                    </button>
                  </Row>
                </Row>
              </div>
            ) : null,
          )}
        </Column>
        <Row justify="between" className="mt-4 pt-3 border-t border-brand-ink/10">
          <span className="font-extrabold text-lg">{t("total")}</span>
          <span className="font-extrabold text-xl text-brand-pink">{brl(total)}</span>
        </Row>
        <Column gap={8} className="mt-4">
          <Button variant="whatsapp" full onClick={onFinalizar}>
            {t("finishWhatsapp")}
          </Button>
          <Button variant="primary" full href={`tel:${CONFIG.telefoneLink}`}>
            {t("preferCall")}
          </Button>
        </Column>
      </div>
    </div>
  );
}

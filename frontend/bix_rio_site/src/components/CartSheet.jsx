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
        className="w-full max-w-lg bg-white rounded-t-blob p-5 animate-pop max-h-[70vh] overflow-y-auto"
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
              <Row
                key={item.id}
                justify="between"
                align="center"
                className="border-b border-brand-ink/10 pb-2"
              >
                <Column gap={0}>
                  <b>{localizedProduct(item, locale, "nome")}</b>
                  <small className="text-brand-ink/60">
                    {item.temPreco ? `${brl(item.preco)} ${t("unit")}` : t("priceOnRequest")} · x{quantidade}
                  </small>
                </Column>
                <Row gap={10} align="center">
                  <span className="font-bold w-20 text-right">
                    {item.temPreco ? brl(item.preco * quantidade) : "—"}
                  </span>
                  <button
                    onClick={() => onAdd(item.id)}
                    className="w-8 h-8 rounded-lg bg-brand-pink/10 text-brand-pink font-bold"
                  >
                    +
                  </button>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="w-8 h-8 rounded-lg bg-brand-ink/10 text-brand-ink font-bold"
                  >
                    −
                  </button>
                </Row>
              </Row>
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

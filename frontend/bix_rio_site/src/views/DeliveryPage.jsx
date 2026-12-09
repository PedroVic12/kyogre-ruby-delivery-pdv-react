import { CONFIG } from "../config/site.js";
import { Button, Card, Column, Row, SectionTitle } from "../components/UI.jsx";
import { useTranslation } from "../i18n/I18n.jsx";
import { linkWhats } from "../utils/formatters.js";

export default function DeliveryPage() {
  const { locale, t } = useTranslation();
  return (
    <Column gap={20}>
      <SectionTitle
        title={t("deliveryTitle")}
        subtitle={t("deliverySubtitle")}
        level={1}
      />
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🛵</span>
          <Column gap={4} className="flex-1">
            <b>{t("ifoodDelivery")}</b>
            <small className="text-brand-ink/60">
              {t("ifoodDescription")}
            </small>
          </Column>
        </Row>
        <Button variant="primary" full href={CONFIG.ifood} className="mt-4">
          {t("openIfood")}
        </Button>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">💬</span>
          <Column gap={4} className="flex-1">
            <b>{t("whatsappOrder")}</b>
            <small className="text-brand-ink/60">
              {t("whatsappDescription")}
            </small>
          </Column>
        </Row>
        <Button
          variant="whatsapp"
          full
          href={linkWhats(
            locale === "en" ? "Hi! I'd like to place an order 🍔" : "Olá! Quero fazer um pedido 🍔",
          )}
          className="mt-4"
        >
          {t("callToOrder")}
        </Button>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🥡</span>
          <Column gap={4} className="flex-1">
            <b>{t("pickup")}</b>
            <small className="text-brand-ink/60">
              {CONFIG.endereco} · {t("pickupDescription")}
            </small>
          </Column>
        </Row>
        <Button
          variant="soft"
          full
          href={`tel:${CONFIG.telefoneLink}`}
          className="mt-4"
        >
          {t("callPhone")} ({CONFIG.telefoneDisplay})
        </Button>
      </Card>
    </Column>
  );
}

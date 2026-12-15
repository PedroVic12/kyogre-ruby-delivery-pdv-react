import { CONFIG } from "../config/site.js";
import { Button, Card, Column, Row, SectionTitle } from "../components/UI.jsx";
import { useTranslation } from "../i18n/I18n.jsx";
import { linkWhats } from "../utils/formatters.js";

export default function ContatoPage() {
  const { locale, t } = useTranslation();
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.endereco)}`;

  return (
    <Column gap={20}>
      <SectionTitle title={t("contactTitle")} subtitle={t("contactSubtitle")} level={1} />
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">🏪</span>
          <Column gap={4} className="flex-1">
            <b className="text-lg">{CONFIG.marca}</b>
            <span className="text-brand-ink/70">{CONFIG.endereco}</span>
            <small className="text-brand-ink/60">{t("open24h")}</small>
          </Column>
        </Row>
        <Row gap={8} className="mt-5" wrap>
          <Button variant="primary" size="sm" href={`tel:${CONFIG.telefoneLink}`}>
            {t("callNow")}
          </Button>
          {/*           <Button
            variant="whatsapp"
            size="sm"
            href={linkWhats(locale === "en" ? "Hi! I'd like to contact Bix Rio 👋" : undefined)}
          >
            💬 WhatsApp
          </Button> */}
          <Button variant="soft" size="sm" href={mapa}>
            {t("openMaps")}
          </Button>
        </Row>
      </Card>
      <Card>
        <Row gap={14} align="start">
          <span className="text-4xl">⭐</span>
          <Column gap={4} className="flex-1">
            <b>{t("ratedWell")}</b>
            <small className="text-brand-ink/60">
              {t("reviewDescription")}
            </small>
          </Column>
        </Row>
        <Button variant="soft" full className="mt-4" href={CONFIG.googleReviews}>
          {t("leaveReview")}
        </Button>
      </Card>
      <a
        href={CONFIG.instagram}
        target="_blank"
        rel="me noopener noreferrer"
        className="block rounded-blob focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-pink"
      >
        <Card className="text-center">
          <span className="text-4xl">📸</span>
          <p className="font-bold mt-2">@bixrio no Instagram</p>
        </Card>
      </a>
    </Column>
  );
}

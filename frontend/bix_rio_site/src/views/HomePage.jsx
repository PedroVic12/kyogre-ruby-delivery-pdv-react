import { CONFIG } from "../config/site.js";
import {
  Button,
  Card,
  Column,
  ProdutoCard,
  Row,
  SectionTitle,
} from "../components/UI.jsx";
import PromotionsCarousel from "../components/PromotionsCarousel.jsx";
import { localizedProduct, useTranslation } from "../i18n/I18n.jsx";
import { brl, linkWhats } from "../utils/formatters.js";

export default function HomePage({ repo, onAdd, go }) {
  const { locale, t } = useTranslation();
  const destaques = repo.destaques(6).length
    ? repo.destaques(6)
    : repo.porCategoria("Hambúrgueres").slice(0, 3);
  const combo = repo.buscarPorId("combo-familia");

  return (
    <Column gap={28}>
      {<section>
        <h1 className="text-xl font-extrabold leading-tight text-brand-ink sm:text-2xl">
          {t("homeSeoTitle")}
        </h1>
        <p className="mt-1 text-sm text-brand-ink/60">{t("homeSeoDescription")}</p>
      </section>}
      <PromotionsCarousel repo={repo} onNavigate={go} />
      {/* <section>
        <SectionTitle title={t("popularTitle")} subtitle={t("popularSubtitle")} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {destaques.map((item) => (
            <ProdutoCard key={item.id} item={item} onAdd={onAdd} added={false} />
          ))}
        </div>
      </section> */}
      {/*       {combo && (
        <section>
          <SectionTitle
            title={t("homeComboTitle")}
            subtitle={t("homeComboSubtitle")}
          />
          <Card className="bg-gradient-to-br from-brand-violet to-brand-pink text-white p-5">
            <Row justify="between" align="center">
              <Column gap={4}>
                <h3 className="font-extrabold text-lg">{localizedProduct(combo, locale, "nome")}</h3>
                <p className="text-sm text-white/85">{localizedProduct(combo, locale, "descricao")}</p>
                <span className="font-extrabold text-2xl mt-1">{brl(combo.preco)}</span>
              </Column>
              <Button variant="soft" onClick={() => onAdd(combo.id)}>
                {t("add")}
              </Button>
            </Row>
          </Card>
        </section>
    )} */}


      <section>
        <SectionTitle title={t("homeVisit")} />
        <Card>
          <Row gap={14} align="start">
            <div className="text-3xl">📍</div>
            <Column gap={4} className="flex-1">
              <h3 className="font-bold text-lg">{CONFIG.endereco}</h3>
              <p className="text-brand-ink/60">{t("open24h")}</p>
              <p className="text-brand-ink/60 text-lg">{CONFIG.telefoneDisplay}</p>
            </Column>
          </Row>
          <Row gap={8} className="mt-4" wrap>
            <Button variant="primary" size="sm" href={`tel:${CONFIG.telefoneLink}`}>
              {t("callNow")}
            </Button>


            {/*             <Button
              variant="whatsapp"
              size="sm"
              href={linkWhats(locale === "en" ? "Hi! I'd like to contact Bix Rio 👋" : undefined)}
            >
              💬 WhatsApp
            </Button>
 */}

            <Button variant="soft" size="sm" href={CONFIG.googleReviews}>
              {t("seeReviews")}
            </Button>
          </Row>
        </Card>
      </section>
      <section>
        <SectionTitle
          title={t("homeJoin")}
          subtitle={t("homeJoinSubtitle")}
        />
        <a
          href={CONFIG.instagram}
          target="_blank"
          rel="me noopener noreferrer"
          className="block rounded-blob focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-pink"
        >
          <Card className="text-center">
            <span className="text-4xl">📸</span>
            <p className="font-bold mt-2">{t("followInstagram")}</p>
          </Card>
        </a>
      </section>
    </Column>
  );
}

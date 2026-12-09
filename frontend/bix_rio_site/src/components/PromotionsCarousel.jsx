import { useCallback, useEffect, useRef, useState } from "react";
import promotions from "../data/promotions.json";
import { brl } from "../utils/formatters.js";
import { useTranslation, localizedProduct } from "../i18n/I18n.jsx";

export default function PromotionsCarousel({ repo, onNavigate }) {
  const { locale, t } = useTranslation();
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const offers = promotions
    .map((promotion) => ({
      promotion,
      item:
        repo.buscarPorId(promotion.itemId) ||
        repo.pesquisar(promotion.titulo).find((candidate) => candidate.temPreco) ||
        null,
    }));

  const goToSlide = useCallback((index) => {
    const viewport = viewportRef.current;
    const slide = trackRef.current?.children[index];
    if (!viewport || !slide) return;

    const slideRect = slide.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    const left =
      viewport.scrollLeft +
      slideRect.left -
      viewportRect.left -
      (viewport.clientWidth - slideRect.width) / 2;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

    viewport.scrollTo({ left, behavior });
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      offers.length < 2 ||
      !isVisible ||
      isPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      goToSlide((activeIndex + 1) % offers.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [activeIndex, goToSlide, isPaused, isVisible, offers.length]);

  const handleScroll = (event) => {
    const viewport = event.currentTarget;
    const slides = Array.from(trackRef.current?.children || []);
    const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
    const closestIndex = slides.reduce(
      (closest, slide, index) => {
        const rect = slide.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - center);
        return distance < closest.distance ? { index, distance } : closest;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;

    setActiveIndex((current) => (current === closestIndex ? current : closestIndex));
  };

  const previous = () => goToSlide((activeIndex - 1 + offers.length) % offers.length);
  const next = () => goToSlide((activeIndex + 1) % offers.length);

  if (!offers.length) return null;

  return (
    <section
      ref={sectionRef}
      aria-label={t("homeFeaturedTitle")}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
      }}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0 flex-1 basis-full sm:basis-auto">
          <h2 className="text-lg font-extrabold text-brand-ink sm:text-xl">
            {t("homeFeaturedTitle")}
          </h2>
          <p className="text-sm text-brand-ink/60">{t("homeFeaturedSubtitle")}</p>
        </div>
        {offers.length > 1 && (
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={previous}
              aria-label={t("previousPromotion")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-pink/10 text-xl font-bold text-brand-pink transition hover:bg-brand-pink/20"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t("nextPromotion")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-pink/10 text-xl font-bold text-brand-pink transition hover:bg-brand-pink/20"
            >
              ›
            </button>
          </div>
        )}
      </div>
      <div
        ref={viewportRef}
        role="group"
        aria-label={t("homeFeaturedTitle")}
        className="overflow-x-auto scroll-x snap-x snap-mandatory scrollbar-hide"
        onScroll={handleScroll}
      >
        <div ref={trackRef} className="flex gap-3 pb-2">
          {offers.map(({ promotion, item }) => (
            <article
              key={promotion.id}
              className="relative snap-center shrink-0 w-[calc(100%-1rem)] max-w-md overflow-hidden rounded-blob border border-brand-ink/5 bg-white p-4 text-brand-ink shadow-soft sm:w-[84vw] sm:p-5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-brand-pink/10"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex rounded-full bg-brand-pink/10 px-3 py-1 text-xs font-bold text-brand-pinkDark">
                    {locale === "en" ? promotion.rotulo_en : promotion.rotulo}
                  </span>
                  <h3 className="mt-3 text-base font-extrabold sm:text-lg">
                    {locale === "en" ? promotion.titulo_en : promotion.titulo}
                  </h3>
                  <p className="mt-1 text-sm text-brand-ink/65">
                    {locale === "en" ? promotion.descricao_en : promotion.descricao}
                  </p>
                </div>
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-cream text-3xl"
                  aria-hidden="true"
                >
                  {promotion.emoji}
                </span>
              </div>
              <div className="relative mt-4 flex items-center justify-between gap-3">
                <span className="text-lg font-extrabold text-brand-pink sm:text-xl">
                  {item?.temPreco ? brl(item.preco) : ""}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate("cardapio")}
                  className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-pinkDark"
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
      {offers.length > 1 && (
        <div
          role="group"
          aria-label={t("promotionIndicators")}
          className="mt-1 flex justify-center gap-1"
        >
          {offers.map(({ promotion }, index) => (
            <button
              key={promotion.id}
              type="button"
              aria-label={`${t("goToPromotion")} ${index + 1}`}
              aria-pressed={activeIndex === index}
              onClick={() => goToSlide(index)}
              className="flex h-10 w-10 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  activeIndex === index ? "w-5 bg-brand-pink" : "w-2 bg-brand-ink/25"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

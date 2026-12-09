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
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);
  const [failedImages, setFailedImages] = useState({});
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
      !autoplayEnabled ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      goToSlide((activeIndex + 1) % offers.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [activeIndex, autoplayEnabled, goToSlide, isPaused, isVisible, offers.length]);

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
      </div>
      <div
        ref={viewportRef}
        role="group"
        aria-label={t("homeFeaturedTitle")}
        className="overflow-x-auto scroll-x snap-x snap-mandatory scrollbar-hide"
        onScroll={handleScroll}
      >
        <div ref={trackRef} className="flex gap-4 px-1 pb-3 sm:gap-5">
          {offers.map(({ promotion, item }, index) => {
            const imageUrl = safeImageSource(promotion.imagem || item?.imagem);
            const imageFailed = failedImages[promotion.id];
            const cardThemes = [
              "bg-brand-pink/10",
              "bg-brand-violet/10",
              "bg-brand-cream",
            ];

            return (
            <article
              key={promotion.id}
              className="w-[min(84vw,26rem)] shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-white text-brand-ink shadow-soft"
            >
              <div className="relative h-52 overflow-hidden bg-gradient-to-br from-brand-pink/20 via-brand-cream to-brand-violet/20 sm:h-72">
                {imageUrl && !imageFailed ? (
                  <img
                    src={imageUrl}
                    alt={locale === "en" ? promotion.titulo_en : promotion.titulo}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((current) => ({ ...current, [promotion.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className={`grid h-full place-items-center ${cardThemes[index % cardThemes.length]}`}
                    aria-hidden="true"
                  >
                    <span className="select-none text-[7rem] drop-shadow-[0_12px_12px_rgba(23,18,31,0.16)] sm:text-[9rem]">
                      {promotion.emoji}
                    </span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-pinkDark shadow-soft">
                  {locale === "en" ? promotion.rotulo_en : promotion.rotulo}
                </span>
              </div>
              <div className="flex min-h-40 items-center justify-between gap-4 p-4 sm:min-h-44 sm:p-6">
                <div className="min-w-0">
                  <h3 className="text-xl font-black uppercase leading-tight sm:text-2xl">
                    {locale === "en" ? promotion.titulo_en : promotion.titulo}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-brand-ink/65">
                    {locale === "en" ? promotion.descricao_en : promotion.descricao}
                  </p>
                  {item?.temPreco && (
                    <span className="mt-2 block text-sm font-extrabold text-brand-pink">
                      {brl(item.preco)}
                    </span>
                  )}
                  {item && (
                    <span className="sr-only">{localizedProduct(item, locale, "nome")}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("cardapio")}
                  aria-label={`${t("explore")}: ${locale === "en" ? promotion.titulo_en : promotion.titulo}`}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-pink text-2xl font-bold text-white transition hover:scale-105 hover:bg-brand-pinkDark"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
            );
          })}
        </div>
      </div>
      {offers.length > 1 && (
        <div className="mt-1 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setAutoplayEnabled((enabled) => !enabled)}
            aria-label={autoplayEnabled ? t("pauseCarousel") : t("playCarousel")}
            aria-pressed={autoplayEnabled}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-ink/5 text-brand-ink/70 transition hover:bg-brand-ink/10"
          >
            <span aria-hidden="true">{autoplayEnabled ? "Ⅱ" : "▶"}</span>
          </button>
          <button
            type="button"
            onClick={previous}
            aria-label={t("previousPromotion")}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-ink/5 text-xl text-brand-ink/70 transition hover:bg-brand-ink/10"
          >
            ‹
          </button>
          <div
            role="group"
            aria-label={t("promotionIndicators")}
            className="flex items-center gap-1"
          >
            {offers.map(({ promotion }, index) => (
              <button
                key={promotion.id}
                type="button"
                aria-label={`${t("goToPromotion")} ${index + 1}`}
                aria-pressed={activeIndex === index}
                onClick={() => goToSlide(index)}
                className="flex h-10 w-8 items-center justify-center"
              >
                <span
                  className={`h-2 rounded-full transition-all ${
                    activeIndex === index ? "w-5 bg-brand-pink" : "w-2 bg-brand-ink/25"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label={t("nextPromotion")}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-ink/5 text-xl text-brand-ink/70 transition hover:bg-brand-ink/10"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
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

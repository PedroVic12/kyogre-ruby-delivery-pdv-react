import { useCallback, useEffect, useRef, useState } from "react";
import promotions from "../data/promotions.json";
import { brl } from "../utils/formatters.js";
import { useTranslation, localizedProduct } from "../i18n/I18n.jsx";


// Vídeos da pasta /public/videos/
const REEL_VIDEOS = [
  "/videos/bixrio-1.mp4",
  "/videos/bixrio-2.mp4",
];

export default function PromotionsCarousel({ repo, onNavigate }) {
  const { locale, t } = useTranslation();
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const videoRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);

  // Garante 2 cards (ou mais, se houver mais promoções/vídeos)
  const offers = promotions.slice(0, REEL_VIDEOS.length).map((promotion, index) => ({
    promotion,
    videoSrc: REEL_VIDEOS[index],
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

  // Observa se a seção está visível na tela
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Reproduz apenas o vídeo do slide ativo quando a seção está visível
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (isVisible && index === activeIndex && !isPaused) {
        video.play().catch(() => {
          // Navegadores podem bloquear autoplay se não estiver mudo
        });
      } else {
        video.pause();
      }
    });
  }, [activeIndex, isVisible, isPaused]);

  // Avanço automático entre os Reels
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
    }, 8000); // 8s por vídeo (ajuste se preferir)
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
      className="w-full"
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="mb-3 flex items-end justify-between gap-2 px-1">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-brand-ink sm:text-xl">
            {t("homeFeaturedTitle")}
          </h2>
          <p className="text-sm text-brand-ink/60">{t("homeFeaturedSubtitle")}</p>
        </div>
      </div>

      {/* Viewport horizontal com snap (mobile-first) */}
      <div
        ref={viewportRef}
        role="group"
        aria-label={t("homeFeaturedTitle")}
        className="overflow-x-auto scroll-x snap-x snap-mandatory scrollbar-hide"
        onScroll={handleScroll}
      >
        <div
          ref={trackRef}
          className="flex gap-3 px-2 pb-4 sm:justify-center sm:gap-6"
        >
          {offers.map(({ promotion, videoSrc, item }, index) => {
            const title = locale === "en" ? promotion.titulo_en : promotion.titulo;
            const description =
              locale === "en" ? promotion.descricao_en : promotion.descricao;
            const badge = locale === "en" ? promotion.rotulo_en : promotion.rotulo;

            return (
              <article
                key={promotion.id}
                className="relative aspect-[9/16] w-[78vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[2rem] bg-brand-ink shadow-soft ring-1 ring-black/10 transition-transform duration-300"
              >
                {/* Vídeo estilo Reels */}
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={videoSrc}
                  muted={isMuted}
                  loop
                  playsInline
                  preload={index === 0 ? "auto" : "metadata"}
                  className="h-full w-full object-cover"
                />

                {/* Gradiente escuro inferior para leitura do texto */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25"
                  aria-hidden="true"
                />

                {/* Topo: Badge + Botão de Som */}
                <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-pinkDark shadow-soft backdrop-blur-sm">
                    {badge}
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    aria-label={isMuted ? "Ativar som" : "Silenciar vídeo"}
                    className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-sm text-white backdrop-blur-md transition hover:bg-black/65"
                  >
                    {isMuted ? "🔇" : "🔊"}
                  </button>
                </div>

                {/* Base estilo vitrine Reels: Título, descrição, preço e CTA */}
                <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 p-4 text-white">
                  <div className="min-w-0">
                    <h3 className="text-lg font-black uppercase leading-tight drop-shadow sm:text-xl">
                      {title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-white/85 sm:text-sm">
                      {description}
                    </p>
                    {item?.temPreco && (
                      <span className="mt-2 inline-block rounded-full bg-brand-pink px-2.5 py-0.5 text-xs font-extrabold text-white">
                        {brl(item.preco)}
                      </span>
                    )}
                    {item && (
                      <span className="sr-only">
                        {localizedProduct(item, locale, "nome")}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate("cardapio")}
                    aria-label={`${t("explore")}: ${title}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-pink text-xl font-bold text-white shadow-lg transition hover:scale-105 hover:bg-brand-pinkDark active:scale-95"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Controles inferiores compactos */}
      {offers.length > 1 && (
        <div className="mt-1 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setAutoplayEnabled((enabled) => !enabled)}
            aria-label={autoplayEnabled ? t("pauseCarousel") : t("playCarousel")}
            aria-pressed={autoplayEnabled}
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-ink/5 text-sm text-brand-ink/70 transition hover:bg-brand-ink/10"
          >
            <span aria-hidden="true">{autoplayEnabled ? "Ⅱ" : "▶"}</span>
          </button>
          <button
            type="button"
            onClick={previous}
            aria-label={t("previousPromotion")}
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-ink/5 text-xl text-brand-ink/70 transition hover:bg-brand-ink/10"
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
                className="flex h-9 w-7 items-center justify-center"
              >
                <span
                  className={`h-2 rounded-full transition-all ${activeIndex === index ? "w-5 bg-brand-pink" : "w-2 bg-brand-ink/25"
                    }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label={t("nextPromotion")}
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-ink/5 text-xl text-brand-ink/70 transition hover:bg-brand-ink/10"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
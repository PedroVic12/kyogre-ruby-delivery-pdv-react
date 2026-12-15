import { useCallback, useEffect, useRef, useState } from "react";
import promotions from "../data/promotions.json";
import { brl } from "../utils/formatters.js";
import { useTranslation, localizedProduct } from "../i18n/I18n.jsx";

const REEL_VIDEOS = [
  "/videos/bixrio-1.mp4",
  "/videos/bixrio-2.mp4",
];

export default function PromotionsCarousel({ repo, onNavigate }) {
  const { locale, t } = useTranslation();
  const sectionRef = useRef(null);
  const videoRefs = useRef([]);
  const touchStartX = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const offers = promotions.slice(0, REEL_VIDEOS.length).map((promotion, index) => ({
    promotion,
    videoSrc: REEL_VIDEOS[index],
    item:
      repo.buscarPorId(promotion.itemId) ||
      repo.pesquisar(promotion.titulo).find((candidate) => candidate.temPreco) ||
      null,
  }));

  const goToSlide = useCallback(
    (index) => {
      const nextIndex = (index + offers.length) % offers.length;
      setActiveIndex(nextIndex);
      setProgress(0);
    },
    [offers.length],
  );

  const previous = () => goToSlide(activeIndex - 1);
  const next = () => goToSlide(activeIndex + 1);

  // Detecta se o carrossel está visível na tela
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Reproduz apenas o vídeo ativo do início e pausa os demais
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (isVisible && index === activeIndex && !isPaused) {
        video.currentTime = 0;
        video.play().catch(() => { });
      } else {
        video.pause();
      }
    });
  }, [activeIndex, isVisible, isPaused]);

  // Suporte a swipe no mobile
  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (event) => {
    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    setIsPaused(false);
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) next();
      else previous();
    }
  };

  if (!offers.length) return null;

  return (
    <section
      ref={sectionRef}
      aria-label={t("homeFeaturedTitle")}
      className="mx-auto w-full max-w-sm px-2 sm:max-w-md"
    >
      <div className="mb-3 flex items-end justify-between gap-2 px-1">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-brand-ink sm:text-xl">
            {t("homeFeaturedTitle")}
          </h2>
          <p className="text-sm text-brand-ink/60">{t("homeFeaturedSubtitle")}</p>
        </div>
      </div>

      {/* Palco único: 1 vídeo por vez com transição profissional */}
      <div
        role="group"
        aria-label={t("homeFeaturedTitle")}
        onPointerEnter={() => setIsPaused(true)}
        onPointerLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] bg-brand-ink shadow-soft ring-1 ring-black/10"
      >
        {/* Barras de progresso estilo Stories/Reels no topo */}
        {offers.length > 1 && (
          <div className="absolute left-3 right-3 top-3 z-20 flex gap-1.5">
            {offers.map(({ promotion }, index) => {
              const width =
                index < activeIndex
                  ? "100%"
                  : index === activeIndex
                    ? `${progress}%`
                    : "0%";
              return (
                <button
                  key={promotion.id}
                  type="button"
                  aria-label={`${t("goToPromotion")} ${index + 1}`}
                  onClick={() => goToSlide(index)}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/30 backdrop-blur-sm"
                >
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-150 ease-linear"
                    style={{ width }}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Faixa animada dos slides (100% da largura cada) */}
        <div
          className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {offers.map(({ promotion, videoSrc, item }, index) => {
            const title = locale === "en" ? promotion.titulo_en : promotion.titulo;
            const description =
              locale === "en" ? promotion.descricao_en : promotion.descricao;
            const badge = locale === "en" ? promotion.rotulo_en : promotion.rotulo;
            const isActive = index === activeIndex;

            return (
              <article
                key={promotion.id}
                aria-hidden={!isActive}
                className={`relative h-full w-full shrink-0 transition-all duration-500 ${isActive ? "scale-100 opacity-100" : "scale-95 opacity-70"
                  }`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={videoSrc}
                  muted={isMuted}
                  playsInline
                  preload={index === 0 ? "auto" : "metadata"}
                  onTimeUpdate={(event) => {
                    if (!isActive) return;
                    const video = event.currentTarget;
                    if (video.duration > 0) {
                      setProgress((video.currentTime / video.duration) * 100);
                    }
                  }}
                  onEnded={() => {
                    if (isActive && offers.length > 1) next();
                  }}
                  className="h-full w-full object-cover"
                />

                {/* Gradiente para destacar texto e botões */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35"
                  aria-hidden="true"
                />

                {/* Topo: Badge + Som */}
                <div className="absolute left-3 right-3 top-7 z-20 flex items-center justify-between">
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

                {/* Base: Informações + CTA com entrada suave */}
                <div
                  className={`absolute bottom-0 left-0 right-0 z-20 flex items-end justify-between gap-3 p-5 text-white transition-all duration-500 ${isActive
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                    }`}
                >
                  <div className="min-w-0">
                    <h3 className="text-xl font-black uppercase leading-tight drop-shadow sm:text-2xl">
                      {title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-white/85 sm:text-sm">
                      {description}
                    </p>
                    {/*       {item?.temPreco && (
                      <span className="mt-2 inline-block rounded-full bg-brand-pink px-2.5 py-0.5 text-xs font-extrabold text-white">
                        {brl(item.preco)}
                      </span>
                    )} */}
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
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-pink text-xl font-bold text-white shadow-lg transition hover:scale-105 hover:bg-brand-pinkDark active:scale-95"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Setas flutuantes laterais (úteis no desktop e toque rápido no mobile) */}
        {offers.length > 1 && (
          <>
            <button
              type="button"
              onClick={previous}
              aria-label={t("previousPromotion")}
              className="absolute left-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-2xl text-white backdrop-blur-md transition hover:bg-black/60 active:scale-95"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t("nextPromotion")}
              className="absolute right-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-2xl text-white backdrop-blur-md transition hover:bg-black/60 active:scale-95"
            >
              ›
            </button>
          </>
        )}
      </div>
    </section>
  );
}
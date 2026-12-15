import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { CONFIG } from "../config/site.js";
import { pathForRoute } from "../config/routes.js";
import { brl, linkWhats } from "../utils/formatters.js";
import { localizedProduct, useTranslation } from "../i18n/I18n.jsx";

export function Row({
  gap = 8,
  align = "center",
  justify = "start",
  wrap = false,
  padding = 0,
  className = "",
  children,
}) {
  const alignClasses = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  };
  const justifyClasses = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
  };

  return (
    <div
      style={{ gap }}
      className={`flex ${wrap ? "flex-wrap" : ""} ${alignClasses[align]} ${justifyClasses[justify]} ${padding ? `p-${padding}` : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function Column({
  gap = 8,
  align = "stretch",
  justify = "start",
  className = "",
  padding = 0,
  children,
}) {
  const alignClasses = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  };
  const justifyClasses = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
  };

  return (
    <div
      style={{ gap }}
      className={`flex flex-col ${alignClasses[align]} ${justifyClasses[justify]} ${padding ? `p-${padding}` : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function Center({ className = "", children }) {
  return <div className={`flex items-center justify-center ${className}`}>{children}</div>;
}

export function Padding({ all = 16, x, y, children, className = "" }) {
  return (
    <div
      className={`${x != null ? `px-${x}` : ""} ${y != null ? `py-${y}` : ""} p-${all} ${className}`}
      style={{ "--tw": 1 }}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  full = false,
  href,
  onClick,
  disabled,
  type = "button",
  className = "",
  children,
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.97] select-none cursor-pointer";
  const sizes = { sm: "text-sm px-3 py-2", md: "px-4 py-2.5", lg: "text-lg px-6 py-3.5" };
  const variants = {
    primary: "bg-brand-pink text-white shadow-soft hover:bg-brand-pinkDark",
    soft: "bg-white text-brand-pink border border-brand-pink/30 hover:bg-brand-pink/10",
    ghost: "bg-transparent text-brand-ink/70 hover:bg-brand-ink/5",
    whatsapp: "bg-[#25D366] text-white shadow-soft hover:bg-[#1faa52]",
    danger: "bg-brand-ink text-white hover:bg-black",
  };
  const Component = href ? "a" : "button";

  return (
    <Component
      href={href}
      onClick={onClick}
      disabled={disabled}
      type={href ? undefined : type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </Component>
  );
}

export function Chip({ tone = "default", children }) {
  const tones = {
    default: "bg-brand-violet/10 text-brand-violet",
    success: "bg-brand-mint/15 text-emerald-700",
    highlight: "bg-brand-pink/10 text-brand-pinkDark",
    warning: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ className = "", onClick, children }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-blob shadow-soft p-4 ${onClick ? "cursor-pointer hover:-translate-y-0.5 transition" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ title, subtitle, action, level = 2 }) {
  const Heading = level === 1 ? "h1" : "h2";

  return (
    <Row justify="between" className="mb-3">
      <Column gap={2}>
        <Heading className="text-lg sm:text-xl font-extrabold text-brand-ink flex items-center gap-2">
          <span className="inline-block w-2 h-6 rounded-full bg-brand-pink" />
          {title}
        </Heading>
        {subtitle && <p className="text-sm text-brand-ink/60 pl-4">{subtitle}</p>}
      </Column>
      {action}
    </Row>
  );
}

export function Stars({ value = 5, size = "text-base" }) {
  const { t } = useTranslation();
  return (
    <div className={`${size} leading-none`} aria-label={`${value} ${t("stars")}`}>
      {"★".repeat(Math.round(value))}
      <span className="text-brand-ink/25">{"★".repeat(5 - Math.round(value))}</span>
    </div>
  );
}

export function ProdutoCard({ item, onAdd, added = false }) {
  const { locale, t } = useTranslation();
  return (
    <Card className="flex min-w-0 flex-col gap-2 animate-pop">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <h4 className="min-w-0 break-words text-base font-bold leading-snug sm:text-lg">
          {localizedProduct(item, locale, "nome")}
        </h4>
        {item.temPreco ? (
          <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-brand-pink sm:text-base">
            {brl(item.preco)}
          </span>
        ) : (
          <span className="shrink-0 text-xs text-brand-ink/50">{t("consult")}</span>
        )}
      </div>
      {item.descricao && (
        <p className="text-sm text-brand-ink/65 leading-snug line-clamp-2">
          {localizedProduct(item, locale, "descricao")}
        </p>
      )}
      <Row gap={6} wrap>
        {item.unidade && <Chip tone="default">{item.unidade}</Chip>}
        {item.tags?.map((tag) => (
          <Chip key={tag} tone="highlight">
            {t(`tags.${tag}`) === `tags.${tag}` ? tag : t(`tags.${tag}`)}
          </Chip>
        ))}
      </Row>
      <Button
        variant={added ? "danger" : "primary"}
        size="sm"
        full
        onClick={() => onAdd(item.id)}
        disabled={!item.temPreco}
      >
        {added ? t("added") : t("add")}
      </Button>
    </Card>
  );
}

export function CartBar({ count, total, onOpenCart }) {
  const { t } = useTranslation();
  if (count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-20 z-40 px-4">
      <Card className="flex items-center justify-between gap-3 shadow-glow cursor-pointer" onClick={onOpenCart}>
        <Row gap={10}>
          <span className="text-xl">🛒</span>
          <Column gap={0}>
            <b className="leading-none">{count} {t("cartItems")}</b>
            <small className="text-brand-ink/60">{t("cartReview")}</small>
          </Column>
        </Row>
        <span className="text-lg font-extrabold text-brand-pink">{brl(total)}</span>
      </Card>
    </div>
  );
}

export function FabStack({ onCall, onWhats, extraSlot }) {
  const { t } = useTranslation();
  return (
    <Column align="end" gap={12} className="fixed right-4 bottom-24 z-40 items-end">
      <a
        href={CONFIG.ifood}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("ifoodMenu")}
        title={t("ifoodMenu")}
        className="attention-vibrate flex h-14 w-14 items-center justify-center rounded-full bg-white text-sm shadow-soft transition hover:scale-110"
      >
        <IfoodMark />
      </a>
      <button
        onClick={onWhats}
        aria-label={t("messageWhats")}
        className="attention-vibrate flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-2xl text-white shadow-soft transition hover:scale-110"
      >
        💬
      </button>
      <button
        onClick={onCall}
        aria-label={t("callStore")}
        className="attention-vibrate flex h-14 w-14 items-center justify-center rounded-full bg-brand-pink text-2xl text-white shadow-soft transition hover:scale-110"
      >
        📞
      </button>
      {extraSlot}
    </Column>
  );
}

export function Scaffold({ header, children, footer, siteFooter, overlay }) {
  return (
    <div className="min-h-dvh bg-brand-cream flex flex-col">
      {header}
      <main className="w-full flex-1 pb-28 md:pb-0">
        <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4">
          {children}
        </div>
        {siteFooter}
      </main>
      {overlay}
      {footer}
    </div>
  );
}

export function AppBar({
  activeRoute,
  onToggleLanguage,
  theme,
  onToggleTheme,
  onOpenQr,
  onEnableNotifications,
  onDisableNotifications,
  notificationsEnabled,
  onInstall,
  canInstall,
}) {
  const { locale, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const routes = [
    { route: "cardapio", label: t("menu") },
    { route: "contato", label: t("contact") },
    { route: "delivery", label: t("delivery") },
  ];

  return (
    <header className="sticky top-0 z-30 bg-brand-cream/90 backdrop-blur border-b border-brand-ink/10 px-3 py-3 safe-top sm:px-4">
      <Row justify="between" wrap={false} className="mx-auto max-w-6xl gap-y-2">
        <Link href={pathForRoute(locale, "inicio")} aria-label={`${CONFIG.marca} — ${t("home")}`}>
          <Row gap={8}>
            <img
              src="/bix_rio_icon.jpeg"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9 rounded-full object-cover"
            />
            <Column gap={0}>
              <b className="leading-none text-lg font-extrabold tracking-tight">{CONFIG.marca}</b>
              <small className="hidden text-[10px] text-brand-ink/60 uppercase tracking-widest sm:block">
                Copacabana · 24h
              </small>
            </Column>
          </Row>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label={t("primaryNavigation")}>
          {routes.map((item) => (
            <Link
              key={item.route}
              href={pathForRoute(locale, item.route)}
              aria-current={activeRoute === item.route ? "page" : undefined}
              className={`border-b-2 py-2 text-sm font-semibold transition ${activeRoute === item.route ? "border-brand-pink text-brand-pink" : "border-transparent text-brand-ink/70 hover:text-brand-pink"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden shrink-0 items-center gap-1 md:flex">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t("language")}
            title={t("language")}
            className="h-7 min-w-7 shrink-0 rounded-full bg-white px-1.5 text-[11px] font-bold shadow-soft sm:h-8 sm:min-w-8 sm:px-2 sm:text-xs"
          >
            {locale === "pt" ? "EN" : "PT"}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t("themeLight") : t("themeDark")}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? t("themeLight") : t("themeDark")}
            className="h-7 w-7 shrink-0 rounded-full bg-white text-sm shadow-soft sm:h-8 sm:w-8"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            type="button"
            onClick={onOpenQr}
            aria-label={t("qrCodes")}
            title={t("qrCodes")}
            className="h-7 w-7 shrink-0 rounded-full bg-white text-sm shadow-soft sm:h-8 sm:w-8"
          >
            ▦
          </button>
          <button
            type="button"
            onClick={notificationsEnabled ? onDisableNotifications : onEnableNotifications}
            aria-label={notificationsEnabled ? t("disableNotifications") : t("notifications")}
            title={notificationsEnabled ? t("disableNotifications") : t("notifications")}
            className="h-7 w-7 shrink-0 rounded-full bg-white text-sm shadow-soft sm:h-8 sm:w-8"
          >
            {notificationsEnabled ? "🔕" : "🔔"}
          </button>
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              aria-label={t("installApp")}
              title={t("installApp")}
              className="h-7 w-7 shrink-0 rounded-full bg-white text-sm shadow-soft sm:h-8 sm:w-8"
            >
              ⬇
            </button>
          )}
          <a
            href={CONFIG.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("instagramLink")}
            className="hidden sm:flex w-9 h-9 shrink-0 rounded-full bg-white shadow-soft items-center justify-center text-sm"
          >
            IG
          </a>
          <a
            href={CONFIG.googleReviews}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("googleLink")}
            className="hidden sm:flex w-9 h-9 shrink-0 rounded-full bg-white shadow-soft items-center justify-center text-sm"
          >
            ★
          </a>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t("language")}
            className="h-8 min-w-9 rounded-full bg-white px-2 text-xs font-bold shadow-soft"
          >
            {locale === "pt" ? "PT　⌄" : "EN　⌄"}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t("themeLight") : t("themeDark")}
            aria-pressed={theme === "dark"}
            className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm shadow-soft"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("openMenu")}
            aria-expanded={menuOpen}
            className="grid h-9 w-9 place-items-center rounded-full bg-orange-500 text-xl font-bold text-white shadow-soft"
          >
            ☰
          </button>
        </div>
      </Row>
      {menuOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-orange-500 text-white md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("primaryNavigation")}
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenuOpen(false);
          }}
        >
          <div className="flex min-h-20 items-center justify-between border-b border-white/15 px-5 py-4">
            <Link
              href={pathForRoute(locale, "inicio")}
              onClick={() => setMenuOpen(false)}
              className="text-2xl font-extrabold tracking-tight"
            >
              {CONFIG.marca}
            </Link>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleLanguage();
                }}
                aria-label={t("language")}
                className="rounded-full bg-brand-pinkDark px-4 py-2 text-sm font-bold"
              >
                {locale === "pt" ? "PT　⌄" : "EN　⌄"}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t("close")}
                className="grid h-10 w-10 place-items-center text-3xl"
              >
                ×
              </button>
            </div>
          </div>
          <nav
            aria-label={t("primaryNavigation")}
            className="flex flex-1 flex-col gap-5 px-5 py-10"
          >
            {routes.map((item) => (
              <Link
                key={item.route}
                href={pathForRoute(locale, item.route)}
                onClick={() => setMenuOpen(false)}
                aria-current={activeRoute === item.route ? "page" : undefined}
                className="flex items-center justify-between gap-4 text-[clamp(2rem,9vw,3.2rem)] font-black uppercase leading-none tracking-tight text-[#ffe28a]"
              >
                {item.label}
                <span aria-hidden="true" className="text-3xl text-white">›</span>
              </Link>
            ))}
          </nav>
          <div className="border-t border-white/15 px-5 py-5">
            <div className="mb-5 flex items-center gap-4 border-b border-white/15 pb-5">
              <span aria-hidden="true" className="text-xl">◎</span>
              <button
                type="button"
                onClick={() => {
                  if (locale !== "pt") onToggleLanguage();
                  setMenuOpen(false);
                }}
                aria-pressed={locale === "pt"}
                className={`text-sm font-semibold ${locale === "pt" ? "text-white" : "text-white/60"}`}
              >
                {t("languagePortuguese")}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (locale !== "en") onToggleLanguage();
                  setMenuOpen(false);
                }}
                aria-pressed={locale === "en"}
                className={`text-sm font-semibold ${locale === "en" ? "text-white" : "text-white/60"}`}
              >
                {t("languageEnglish")}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenQr();
              }}
              aria-label={t("qrStaffAction")}
              className="mb-5 flex w-full items-center gap-4 rounded-2xl bg-[#ffe28a] p-4 text-left text-brand-ink shadow-soft transition hover:brightness-95"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-2xl text-brand-pink">
                ▦
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-black">{t("qrStaffAction")}</span>
                <span className="mt-1 block text-xs leading-relaxed text-black">
                  {t("qrDescription")}
                </span>
              </span>
              <span aria-hidden="true" className="text-2xl">›</span>
            </button>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === "dark" ? t("themeLight") : t("themeDark")}
                aria-pressed={theme === "dark"}
                className="rounded-full bg-brand-pinkDark px-3 py-2 text-sm font-semibold"
              >
                {theme === "dark" ? `☀️ ${t("themeLight")}` : `🌙 ${t("themeDark")}`}
              </button>
              <button
                type="button"
                onClick={notificationsEnabled ? onDisableNotifications : onEnableNotifications}
                className="rounded-full bg-brand-pinkDark px-3 py-2 text-sm font-semibold"
              >
                {notificationsEnabled ? "🔕" : "🔔"} {t("notifications")}
              </button>
              {canInstall && (
                <button
                  type="button"
                  onClick={onInstall}
                  className="rounded-full bg-brand-pinkDark px-3 py-2 text-sm font-semibold"
                >
                  ⬇ {t("installApp")}
                </button>
              )}
            </div>
            <a
              href={CONFIG.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border-t border-white/15 pt-5 text-base font-semibold"
            >
              <span>◎　{t("instagramLink")}</span>
              <span aria-hidden="true">›</span>
            </a>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}

function IfoodMark() {
  return (
    <span aria-hidden="true" className="font-black italic tracking-tight text-[#EA1D2C]">
      iFood
    </span>
  );
}

export function SiteFooter() {
  const { locale, t } = useTranslation();
  const whatsappMessage =
    locale === "en" ? "Hi! I'd like to place an order 🍔" : "Olá! Quero fazer um pedido 🍔";

  return (
    <footer className="relative overflow-hidden bg-orange-500 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-12 h-52 w-52 rounded-full border-[34px] border-white/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-8 h-64 w-64 rounded-full border-[44px] border-white/5" />
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              {CONFIG.marca}
            </p>
            <h2 className="mt-2 max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">
              {t("footerTitle")}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              {t("footerDescription")}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <a
                href={`tel:${CONFIG.telefoneLink}`}
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-center font-bold text-brand-pink transition hover:-translate-y-0.5"
              >
                {t("callNow")}
              </a>
              {/*               <a
                href={linkWhats(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-center font-bold text-white transition hover:-translate-y-0.5"
              >
                <span aria-hidden="true">💬</span> {t("callToOrder")}
              </a> */}
              <a
                href={CONFIG.ifood}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-center font-bold text-brand-ink transition hover:-translate-y-0.5"
              >
                <IfoodMark /> {t("ifoodMenu")}
              </a>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:pb-1">


            <a
              href={CONFIG.googleReviews}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("leaveReview")}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white px-4 text-sm font-bold text-brand-ink transition hover:-translate-y-0.5"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0">
                <path fill="#4285F4" d="M21.35 12.23c0-.74-.07-1.45-.19-2.13H12v4.03h5.25a4.49 4.49 0 0 1-1.95 2.94v2.65h3.16c1.85-1.7 2.89-4.21 2.89-7.49Z" />
                <path fill="#34A853" d="M12 21.5c2.64 0 4.86-.87 6.46-2.78l-3.16-2.65c-.88.59-2 0.94-3.3.94-2.54 0-4.69-1.72-5.46-4.02H3.27v2.73A10.9 10.9 0 0 0 12 21.5Z" />
                <path fill="#FBBC05" d="M6.54 12.99a6.54 6.54 0 0 1 0-1.98V8.28H3.27a10.9 10.9 0 0 0 0 7.44l3.27-2.73Z" />
                <path fill="#EA4335" d="M12 6.99c1.44 0 2.73.49 3.74 1.46l2.81-2.81A10.47 10.47 0 0 0 12 2.5a10.9 10.9 0 0 0-8.73 4.78l3.27 2.73c.77-2.3 2.92-4.02 5.46-4.02Z" />
              </svg>
              <span>{t("leaveReview")}</span>
            </a>
            <a
              href={CONFIG.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("instagramLink")}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white px-4 text-sm font-bold text-brand-ink transition hover:-translate-y-0.5"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" />
              </svg>
              <span>{t("instagram")}</span>
            </a>


          </div>
        </div>
        <div className="mt-8 border-t border-white/200 pt-5 text-xs text-white/200">
          © {CONFIG.marca} · {CONFIG.endereco}
        </div>
      </div>
    </footer>
  );
}

export function BottomNav({ active }) {
  const { locale, t } = useTranslation();
  const tabs = [
    { k: "inicio", label: t("home"), icon: "🏠" },
    { k: "cardapio", label: t("menu"), icon: "🍽️" },
    { k: "delivery", label: t("delivery"), icon: "🛵" },
    { k: "contato", label: t("contact"), icon: "📍" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-ink/10 bg-white/95 px-1.5 py-1.5 backdrop-blur safe-bottom sm:px-2 md:hidden">
      <Row justify="between" align="stretch" className="mx-auto max-w-6xl">
        {tabs.map((tab) => (
          <Link
            key={tab.k}
            href={pathForRoute(locale, tab.k)}
            aria-current={active === tab.k ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 whitespace-nowrap px-1 py-1.5 rounded-xl transition sm:px-3 ${active === tab.k ? "text-brand-pink bg-brand-pink/10" : "text-brand-ink/60 hover:text-brand-ink"}`}
          >
            <span className="text-base leading-none sm:text-lg">{tab.icon}</span>
            <span className="text-[10px] font-semibold sm:text-[11px]">{tab.label}</span>
          </Link>
        ))}
      </Row>
    </nav>
  );
}

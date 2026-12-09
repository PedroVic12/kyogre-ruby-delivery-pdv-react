import Link from "next/link";
import { CONFIG } from "../config/site.js";
import { pathForRoute } from "../config/routes.js";
import { brl } from "../utils/formatters.js";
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

export function Scaffold({ header, children, footer, overlay }) {
  return (
    <div className="min-h-dvh bg-brand-cream flex flex-col">
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 overflow-y-auto px-4 pb-28 pt-4 md:pb-6">
        {children}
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
  return (
    <header className="sticky top-0 z-30 bg-brand-cream/90 backdrop-blur border-b border-brand-ink/10 px-3 py-3 safe-top sm:px-4">
      <Row justify="between" wrap className="gap-y-2">
        <Link href={pathForRoute(locale, "inicio")} aria-label={`${CONFIG.marca} — ${t("home")}`}>
          <Row gap={8}>
            <span className="text-2xl">🍔</span>
            <Column gap={0}>
              <b className="leading-none text-lg font-extrabold tracking-tight">{CONFIG.marca}</b>
              <small className="hidden text-[10px] text-brand-ink/60 uppercase tracking-widest sm:block">
                Copacabana · 24h
              </small>
            </Column>
          </Row>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label={t("primaryNavigation")}>
          {[
            { route: "cardapio", label: t("menu") },
            { route: "contato", label: t("contact") },
            { route: "delivery", label: t("delivery") },
          ].map((item) => (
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
        <Row gap={2} className="ml-auto shrink-0">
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
        </Row>
      </Row>
    </header>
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

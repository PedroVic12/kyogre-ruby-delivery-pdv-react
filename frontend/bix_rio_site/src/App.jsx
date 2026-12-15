"use client";

import { useState } from "react";
import { CONFIG } from "./config/site.js";
import { useCartController } from "./controllers/useCartController.js";
import { useMenuController } from "./controllers/useMenuController.js";
import { useNavigationController } from "./controllers/useNavigationController.js";
import { useLanguageController } from "./controllers/useLanguageController.js";
import { useThemeController } from "./controllers/useThemeController.js";
import { usePwaController } from "./controllers/usePwaController.js";
import { usePushController } from "./controllers/usePushController.js";
import CartSheet from "./components/CartSheet.jsx";
import ChatBot from "./components/ChatBot.jsx";
import QRCodeModal from "./components/QRCodeModal.jsx";
import {
  AppBar,
  BottomNav,
  CartBar,
  FabStack,
  Scaffold,
  SiteFooter,
} from "./components/UI.jsx";
import { I18nProvider, useTranslation } from "./i18n/I18n.jsx";
import ContatoPage from "./views/ContatoPage.jsx";
import DeliveryPage from "./views/DeliveryPage.jsx";
import HomePage from "./views/HomePage.jsx";
import MenuPage from "./views/MenuPage.jsx";

export default function App() {
  const { locale, toggleLanguage } = useLanguageController();
  const { theme, toggleTheme } = useThemeController();

  return (
    <I18nProvider locale={locale}>
      <AppContent
        toggleLanguage={toggleLanguage}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    </I18nProvider>
  );
}

function AppContent({ toggleLanguage, theme, toggleTheme }) {
  const { locale, t } = useTranslation();
  const { rota, navegar } = useNavigationController(locale);
  const { repo, origemDados, carregandoMenu, erroMenu } = useMenuController();
  const { canInstall, install } = usePwaController();
  const {
    enabled: notificacoesAtivas,
    status: statusNotificacoes,
    enableNotifications,
    disableNotifications,
  } = usePushController();
  const {
    cart,
    count,
    total,
    adicionarItem,
    removerItem,
    finalizarNoWhatsapp,
  } = useCartController(repo, locale);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [qrAberto, setQrAberto] = useState(false);
  const textosStatus = {
    enabled: "pushEnabled",
    disabled: "pushDisabled",
    alreadyEnabled: "pushAlreadyEnabled",
    unsupported: "pushUnsupported",
    denied: "pushDenied",
    error: "pushError",
  };

  return (
    <Scaffold
      header={
        <AppBar
          activeRoute={rota}
          onToggleLanguage={toggleLanguage}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenQr={() => setQrAberto(true)}
          onEnableNotifications={enableNotifications}
          onDisableNotifications={disableNotifications}
          notificationsEnabled={notificacoesAtivas}
          onInstall={install}
          canInstall={canInstall}
        />
      }
      footer={<BottomNav active={rota} />}
      siteFooter={<SiteFooter />}
      overlay={
        <>
          <CartBar
            count={count}
            total={total}
            onOpenCart={() => setCarrinhoAberto(true)}
          />
          <FabStack
            onCall={() => {
              window.location.href = `tel:${CONFIG.telefoneLink}`;
            }}
            onWhats={() => navegar("whatsapp")}
          />

          <ChatBot repo={repo} />
          {qrAberto && <QRCodeModal onClose={() => setQrAberto(false)} />}
          {statusNotificacoes !== "idle" && (
            <div
              role="status"
              className="fixed top-20 left-4 right-4 z-[70] mx-auto max-w-md rounded-xl bg-white p-3 text-center text-sm shadow-glow"
            >
              {t(textosStatus[statusNotificacoes])}
            </div>
          )}
          {carrinhoAberto && (
            <CartSheet
              cart={cart}
              repo={repo}
              total={total}
              count={count}
              onClose={() => setCarrinhoAberto(false)}
              onAdd={adicionarItem}
              onRemove={removerItem}
              onFinalizar={finalizarNoWhatsapp}
            />
          )}
        </>
      }
    >
      {carregandoMenu && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-brand-ink/10 bg-brand-pink/5 px-3 py-2 text-center text-xs text-brand-ink/60"
        >
          {t("loadingMenu")}
        </div>
      )}
      {!carregandoMenu && origemDados === "exemplo" && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-bbrand-ink/10 bg-brand-pink/5 px-3 py-2 text-center text-xs text-brand-ink/60"
        >
          {t("demoMenu")}
          {erroMenu && <span className="block">{t("menuLoadError")}</span>}
        </div>
      )}

      {rota === "inicio" && (
        <HomePage repo={repo} onAdd={adicionarItem} go={navegar} />
      )}
      {rota === "cardapio" && (
        <MenuPage repo={repo} onAdd={adicionarItem} cart={cart} />
      )}
      {rota === "delivery" && <DeliveryPage />}
      {rota === "contato" && <ContatoPage />}
    </Scaffold>
  );
}

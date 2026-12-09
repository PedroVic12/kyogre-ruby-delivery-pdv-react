import { CONFIG } from "../config/site.js";
import { Button, Card, Row } from "./UI.jsx";
import { useChatController } from "../controllers/useChatController.js";
import { useTranslation } from "../i18n/I18n.jsx";

export default function ChatBot({ repo }) {
  const { locale, t } = useTranslation();
  const { aberto, setAberto, mensagens, texto, setTexto, fimRef, enviar } =
    useChatController(repo, locale);
  const sugeridas = [
    t("chatPrices"),
    t("chatDelivery"),
    t("chatHours"),
    t("chatPayments"),
  ];

  if (!aberto) return null;

  return (
    <div className="fixed left-4 bottom-24 z-50 w-[calc(100vw-2rem)] max-w-sm animate-pop">
      <Card className="p-0 overflow-hidden shadow-glow">
        <Row justify="between" className="bg-brand-violet px-4 py-3 rounded-t-blob text-white">
          <b>{t("assistant")}</b>
          <button
            onClick={() => setAberto(false)}
            aria-label={t("close")}
            className="text-white/80 hover:text-white"
          >
            ✕
          </button>
        </Row>
        <div className="h-64 overflow-y-auto p-3 bg-brand-cream space-y-2">
          {mensagens.map((mensagem, index) =>
            mensagem.de === "bot" ? (
              <div
                key={index}
                className="max-w-[85%] bg-white rounded-2xl rounded-bl-md px-3 py-2 text-sm shadow-soft whitespace-pre-line"
              >
                {mensagem.texto}
              </div>
            ) : (
              <div
                key={index}
                className="max-w-[85%] ml-auto bg-brand-pink text-white rounded-2xl rounded-br-md px-3 py-2 text-sm"
              >
                {mensagem.texto}
              </div>
            ),
          )}
          <div ref={fimRef} />
        </div>
        <div className="p-3 border-t border-brand-ink/10 space-y-2">
          <Row gap={6} wrap>
            {sugeridas.map((sugestao) => (
              <button
                key={sugestao}
                onClick={() => enviar(sugestao)}
                className="text-xs px-2.5 py-1.5 rounded-full bg-brand-pink/10 text-brand-pinkDark font-semibold hover:bg-brand-pink/20 transition"
              >
                {sugestao}
              </button>
            ))}
          </Row>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              enviar();
            }}
            className="flex gap-2"
          >
            <input
              value={texto}
              onChange={(event) => setTexto(event.target.value)}
              placeholder={t("chatPlaceholder")}
              className="flex-1 rounded-xl border border-brand-ink/15 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-pink/40"
            />
            <Button type="submit" variant="primary" size="sm">
              ➤
            </Button>
          </form>
          <a
            href={`tel:${CONFIG.telefoneLink}`}
            className="block text-center text-xs text-brand-ink/70 underline"
          >
            {t("chatCall")} ({CONFIG.telefoneDisplay})
          </a>
        </div>
      </Card>
    </div>
  );
}

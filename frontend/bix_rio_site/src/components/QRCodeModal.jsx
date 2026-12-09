import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CONFIG } from "../config/site.js";
import { linkWhats } from "../utils/formatters.js";
import { useTranslation } from "../i18n/I18n.jsx";

const getCodes = () => [
  { id: "site", label: "qrSite", value: window.location.origin + window.location.pathname },
  { id: "whatsapp", label: "qrWhatsapp", value: linkWhats() },
  { id: "ifood", label: "qrIfood", value: CONFIG.ifood },
  { id: "instagram", label: "qrInstagram", value: CONFIG.instagram },
  { id: "avaliacoes", label: "qrReviews", value: CONFIG.googleReviews },
];

export default function QRCodeModal({ onClose }) {
  const { t } = useTranslation();
  const [codes, setCodes] = useState([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all(
      getCodes().map(async (code) => ({
        ...code,
        image: await QRCode.toDataURL(code.value, {
          errorCorrectionLevel: "M",
          margin: 2,
          width: 256,
        }),
      })),
    )
      .then((generatedCodes) => {
        if (active) setCodes(generatedCodes);
      })
      .catch((error) => {
        console.error("Erro ao gerar QR Codes:", error);
        if (active) setErro(t("qrError"));
      });

    return () => {
      active = false;
    };
  }, [t]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-glow"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="qr-title" className="text-xl font-extrabold">{t("qrTitle")}</h2>
            <p className="text-sm text-brand-ink/60">{t("qrDescription")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("close")}>✕</button>
        </div>
        {erro && <p role="alert" className="mb-3 text-sm text-red-700">{erro}</p>}
        {!codes.length && !erro && <p className="py-8 text-center">{t("qrLoading")}</p>}
        <div className="qr-print-area grid grid-cols-2 gap-3 sm:grid-cols-3">
          {codes.map((code) => (
            <article key={code.id} className="qr-card rounded-xl border border-brand-ink/10 p-3 text-center">
              <h3 className="font-bold">{t(code.label)}</h3>
              <img src={code.image} alt={`${t(code.label)} QR code`} className="mx-auto my-2 w-36" />
              <a
                href={code.image}
                download={`bix-rio-${code.id}.png`}
                className="text-xs font-semibold text-brand-pink underline print:hidden"
              >
                {t("download")}
              </a>
            </article>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-brand-pink px-4 py-2 font-semibold text-white"
          >
            {t("print")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-4 py-2 font-semibold"
          >
            {t("close")}
          </button>
        </div>
      </section>
    </div>
  );
}

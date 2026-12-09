import { useEffect, useState } from "react";

const API_BASE = (import.meta.env.VITE_PUSH_API_BASE_URL || "/api").replace(/\/$/, "");

function decodeApplicationServerKey(key) {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  const binary = window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function requestJson(path, options) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Push API error (${response.status})`);
  }
  return response.json();
}

export function usePushController() {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    if (Notification.permission !== "granted") return;

    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (subscription) setEnabled(true);
      })
      .catch((error) => {
        console.error("Erro ao consultar a inscrição de notificações:", error);
        setStatus("error");
      });
  }, []);

  const enableNotifications = async () => {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("unsupported");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        const { publicKey } = await requestJson("/push/public-key");
        if (!publicKey) throw new Error("Push API did not return a VAPID public key.");
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeApplicationServerKey(publicKey),
        });
      }

      await requestJson("/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });
      setEnabled(true);
      setStatus("enabled");
    } catch (error) {
      console.error("Erro ao ativar notificações:", error);
      setStatus("error");
    }
  };

  const disableNotifications = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await requestJson("/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setEnabled(false);
      setStatus("disabled");
    } catch (error) {
      console.error("Erro ao desativar notificações:", error);
      setStatus("error");
    }
  };

  return { enabled, status, enableNotifications, disableNotifications };
}

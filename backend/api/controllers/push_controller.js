const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");

const DATA_DIRECTORY = path.join(__dirname, "..", "data");
const SUBSCRIPTIONS_FILE = path.join(DATA_DIRECTORY, "push_subscriptions.json");

class PushController {
  constructor() {
    this.router = express.Router();
    this.router.get("/public-key", this.publicKey.bind(this));
    this.router.post("/subscribe", this.subscribe.bind(this));
    this.router.delete("/subscribe", this.unsubscribe.bind(this));
    this.router.post("/send", this.send.bind(this));
  }

  publicKey(_request, response) {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    if (!publicKey) {
      return response.status(503).json({ error: "Push notifications are not configured." });
    }
    return response.json({ publicKey });
  }

  subscribe(request, response) {
    const subscription = request.body;
    if (
      typeof subscription?.endpoint !== "string" ||
      !subscription.endpoint.startsWith("https://") ||
      typeof subscription.keys?.p256dh !== "string" ||
      typeof subscription.keys?.auth !== "string"
    ) {
      return response.status(400).json({ error: "Invalid push subscription." });
    }

    try {
      const subscriptions = this.readSubscriptions();
      const nextSubscriptions = subscriptions.filter(
        (saved) => saved.endpoint !== subscription.endpoint,
      );
      nextSubscriptions.push(subscription);
      this.saveSubscriptions(nextSubscriptions);
      return response.status(201).json({ saved: true });
    } catch (error) {
      console.error("Could not save push subscription:", error);
      return response.status(500).json({ error: "Could not save push subscription." });
    }
  }

  unsubscribe(request, response) {
    const endpoint = request.body?.endpoint;
    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
      return response.status(400).json({ error: "Invalid push endpoint." });
    }

    try {
      const subscriptions = this.readSubscriptions();
      this.saveSubscriptions(subscriptions.filter((saved) => saved.endpoint !== endpoint));
      return response.json({ removed: true });
    } catch (error) {
      console.error("Could not remove push subscription:", error);
      return response.status(500).json({ error: "Could not remove push subscription." });
    }
  }

  async send(request, response) {
    if (!this.isAuthorized(request.get("authorization"))) {
      return response.status(process.env.PUSH_ADMIN_TOKEN ? 401 : 503).json({
        error: process.env.PUSH_ADMIN_TOKEN
          ? "Unauthorized notification sender."
          : "Push sender authentication is not configured.",
      });
    }

    const { title, body, url = "/" } = request.body || {};
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 100 ||
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 300 ||
      typeof url !== "string" ||
      !url.startsWith("/") ||
      url.startsWith("//")
    ) {
      return response.status(400).json({ error: "Invalid notification payload." });
    }

    let webPush;
    try {
      webPush = this.getWebPush();
    } catch (error) {
      console.error("Push service configuration error:", error);
      return response.status(503).json({ error: "Push notifications are not configured." });
    }

    let subscriptions;
    try {
      subscriptions = this.readSubscriptions();
    } catch (error) {
      console.error("Could not read push subscriptions:", error);
      return response.status(500).json({ error: "Could not read push subscriptions." });
    }

    const payload = JSON.stringify({ title: title.trim(), body: body.trim(), url });
    const deliveries = await Promise.allSettled(
      subscriptions.map((subscription) =>
        webPush.sendNotification(subscription, payload),
      ),
    );
    const expiredEndpoints = [];
    let sent = 0;
    let failed = 0;

    deliveries.forEach((delivery, index) => {
      if (delivery.status === "fulfilled") {
        sent += 1;
        return;
      }
      failed += 1;
      const statusCode = delivery.reason?.statusCode;
      if (statusCode === 404 || statusCode === 410) {
        expiredEndpoints.push(subscriptions[index].endpoint);
      } else {
        console.error("Push delivery failed:", delivery.reason);
      }
    });

    if (expiredEndpoints.length) {
      try {
        const expired = new Set(expiredEndpoints);
        this.saveSubscriptions(
          this.readSubscriptions().filter((subscription) => !expired.has(subscription.endpoint)),
        );
      } catch (error) {
        console.error("Could not remove expired push subscriptions:", error);
      }
    }

    const result = { sent, failed, removed: expiredEndpoints.length };
    if (failed && !sent) return response.status(502).json(result);
    return response.json(result);
  }

  getWebPush() {
    const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
      throw new Error("VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT are required.");
    }
    const webPush = require("web-push");
    webPush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    return webPush;
  }

  isAuthorized(header) {
    const expectedToken = process.env.PUSH_ADMIN_TOKEN;
    if (!expectedToken || !header?.startsWith("Bearer ")) return false;
    const supplied = Buffer.from(header.slice(7));
    const expected = Buffer.from(expectedToken);
    return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
  }

  readSubscriptions() {
    try {
      const saved = JSON.parse(fs.readFileSync(SUBSCRIPTIONS_FILE, "utf8"));
      if (!Array.isArray(saved)) throw new Error("Subscription store must contain an array.");
      return saved;
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }

  saveSubscriptions(subscriptions) {
    fs.mkdirSync(DATA_DIRECTORY, { recursive: true });
    const temporaryFile = `${SUBSCRIPTIONS_FILE}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(subscriptions, null, 2), { mode: 0o600 });
    fs.renameSync(temporaryFile, SUBSCRIPTIONS_FILE);
  }
}

module.exports = PushController;

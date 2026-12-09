import { timingSafeEqual } from "node:crypto";
import webPush from "web-push";
import { getSiteDatabase } from "../../../../lib/site-database.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function hasValidToken(header, expectedToken) {
  if (!expectedToken || !header?.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7));
  const expected = Buffer.from(expectedToken);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request) {
  const expectedToken = process.env.PUSH_ADMIN_TOKEN;
  if (!expectedToken) {
    return Response.json(
      { error: "Push sender authentication is not configured." },
      { status: 503 },
    );
  }
  if (!hasValidToken(request.headers.get("authorization"), expectedToken)) {
    return Response.json({ error: "Unauthorized notification sender." }, { status: 401 });
  }

  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
    return Response.json(
      { error: "Push notifications are not configured." },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const { title, body: message, url = "/" } = body || {};
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 100 ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 300 ||
    typeof url !== "string" ||
    !url.startsWith("/") ||
    url.startsWith("//")
  ) {
    return Response.json({ error: "Invalid notification payload." }, { status: 400 });
  }

  try {
    const database = await getSiteDatabase();
    const result = await database.execute(
      "SELECT endpoint, subscription_json FROM push_subscriptions",
    );
    const subscriptions = result.rows.map((row) => ({
      endpoint: row.endpoint,
      subscription: JSON.parse(row.subscription_json),
    }));

    webPush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const payload = JSON.stringify({ title: title.trim(), body: message.trim(), url });
    const deliveries = await Promise.allSettled(
      subscriptions.map(({ subscription }) =>
        webPush.sendNotification(subscription, payload),
      ),
    );

    const expiredEndpoints = [];
    let sent = 0;
    let failed = 0;
    deliveries.forEach((delivery, index) => {
      if (delivery.status === "fulfilled") {
        sent += 1;
      } else {
        failed += 1;
        if ([404, 410].includes(delivery.reason?.statusCode)) {
          expiredEndpoints.push(subscriptions[index].endpoint);
        } else {
          console.error("Push delivery failed:", delivery.reason);
        }
      }
    });

    if (expiredEndpoints.length) {
      await database.batch(
        expiredEndpoints.map((endpoint) => ({
          sql: "DELETE FROM push_subscriptions WHERE endpoint = ?",
          args: [endpoint],
        })),
        "write",
      );
    }

    const summary = { sent, failed, removed: expiredEndpoints.length };
    return Response.json(summary, { status: failed && !sent ? 502 : 200 });
  } catch (error) {
    console.error("Could not send push notifications:", error);
    return Response.json(
      { error: "Could not send push notifications." },
      { status: error.message.includes("TURSO_") ? 503 : 500 },
    );
  }
}

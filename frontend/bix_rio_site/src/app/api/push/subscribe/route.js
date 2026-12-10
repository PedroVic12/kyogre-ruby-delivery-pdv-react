import {
  DatabaseConfigurationError,
  getSiteDatabase,
} from "../../../../lib/site-database.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  let subscription;
  try {
    subscription = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (
    typeof subscription?.endpoint !== "string" ||
    !subscription.endpoint.startsWith("https://") ||
    typeof subscription.keys?.p256dh !== "string" ||
    typeof subscription.keys?.auth !== "string"
  ) {
    return Response.json({ error: "Invalid push subscription." }, { status: 400 });
  }

  try {
    const database = await getSiteDatabase();
    await database.execute({
      sql: `INSERT INTO push_subscriptions (endpoint, subscription_json)
        VALUES (?, ?)
        ON CONFLICT(endpoint) DO UPDATE SET
          subscription_json = excluded.subscription_json,
          updated_at = CURRENT_TIMESTAMP`,
      args: [subscription.endpoint, JSON.stringify(subscription)],
    });
    return Response.json({ saved: true }, { status: 201 });
  } catch (error) {
    console.error("Could not save push subscription:", error);
    return Response.json(
      { error: "Could not save push subscription." },
      { status: error instanceof DatabaseConfigurationError ? 503 : 500 },
    );
  }
}

export async function DELETE(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (typeof body?.endpoint !== "string" || !body.endpoint.startsWith("https://")) {
    return Response.json({ error: "Invalid push endpoint." }, { status: 400 });
  }

  try {
    const database = await getSiteDatabase();
    await database.execute({
      sql: "DELETE FROM push_subscriptions WHERE endpoint = ?",
      args: [body.endpoint],
    });
    return Response.json({ removed: true });
  } catch (error) {
    console.error("Could not remove push subscription:", error);
    return Response.json(
      { error: "Could not remove push subscription." },
      { status: error instanceof DatabaseConfigurationError ? 503 : 500 },
    );
  }
}

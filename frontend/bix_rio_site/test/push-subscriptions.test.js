import assert from "node:assert/strict";
import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

test("push subscription routes persist subscriptions in SQLite", async () => {
  const directory = mkdtempSync(join(tmpdir(), "bix-rio-menu-api-"));
  const databaseFile = join(directory, "menu.sqlite3");
  const previousUrl = process.env.TURSO_DATABASE_URL;
  const previousPushToken = process.env.PUSH_ADMIN_TOKEN;
  const previousVapidKeys = [
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
    process.env.VAPID_SUBJECT,
  ];
  process.env.TURSO_DATABASE_URL = `file:${databaseFile}`;
  process.env.PUSH_ADMIN_TOKEN = "test-push-token";
  delete process.env.VAPID_PUBLIC_KEY;
  delete process.env.VAPID_PRIVATE_KEY;
  delete process.env.VAPID_SUBJECT;

  let database;
  try {
    const [
      { POST: subscribe, DELETE: unsubscribe },
      { POST: sendPush },
      databaseModule,
    ] = await Promise.all([
      import("../src/app/api/push/subscribe/route.js"),
      import("../src/app/api/push/send/route.js"),
      import("../src/lib/site-database.js"),
    ]);
    database = await databaseModule.getSiteDatabase();

    const subscription = {
      endpoint: "https://push.example.test/subscription",
      keys: { p256dh: "public-key", auth: "auth-key" },
    };
    const subscribed = await subscribe(
      new Request("http://localhost/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      }),
    );
    assert.equal(subscribed.status, 201);

    const unavailablePush = await sendPush(
      new Request("http://localhost/api/push/send", {
        method: "POST",
        headers: {
          Authorization: "Bearer test-push-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "Test", body: "Test" }),
      }),
    );
    assert.equal(unavailablePush.status, 503);

    const unsubscribed = await unsubscribe(
      new Request("http://localhost/api/push/subscribe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      }),
    );
    assert.equal(unsubscribed.status, 200);
    assert.deepEqual(await unsubscribed.json(), { removed: true });
  } finally {
    if (database) await database.close();
    try {
      unlinkSync(databaseFile);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    rmdirSync(directory);
    if (previousUrl === undefined) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = previousUrl;
    if (previousPushToken === undefined) delete process.env.PUSH_ADMIN_TOKEN;
    else process.env.PUSH_ADMIN_TOKEN = previousPushToken;
    ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"].forEach((key, index) => {
      if (previousVapidKeys[index] === undefined) delete process.env[key];
      else process.env[key] = previousVapidKeys[index];
    });
  }
});

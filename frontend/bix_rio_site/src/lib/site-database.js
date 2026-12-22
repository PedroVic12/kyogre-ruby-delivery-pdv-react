import { createClient } from "@libsql/client";

let client;
let schemaPromise;

export class DatabaseConfigurationError extends Error {}

function getClient() {
  if (client) return client;

  const url = process.env.TURSO_DATABASE_URL?.trim();
  if (!url) {
    throw new DatabaseConfigurationError(
      "TURSO_DATABASE_URL must be configured for the site API.",
    );
  }

  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (url.startsWith("libsql://") && !authToken) {
    throw new DatabaseConfigurationError(
      "TURSO_AUTH_TOKEN is required for a hosted Turso database.",
    );
  }

  client = createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });
  return client;
}

export async function getSiteDatabase() {
  const database = getClient();

  if (!schemaPromise) {
    schemaPromise = database
      .batch(
        [
          `CREATE TABLE IF NOT EXISTS push_subscriptions (
            endpoint TEXT PRIMARY KEY,
            subscription_json TEXT NOT NULL,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )`,
        ],
        "write",
      )
      .catch((error) => {
        schemaPromise = undefined;
        throw error;
      });
  }

  await schemaPromise;
  return database;
}

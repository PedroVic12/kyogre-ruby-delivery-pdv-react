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
          `CREATE TABLE IF NOT EXISTS menu_items (
            id TEXT PRIMARY KEY,
            nome TEXT NOT NULL,
            descricao TEXT NOT NULL DEFAULT '',
            preco REAL,
            categoria TEXT NOT NULL DEFAULT 'Outros',
            unidade TEXT NOT NULL DEFAULT '',
            tags TEXT NOT NULL DEFAULT '[]',
            destaque INTEGER NOT NULL DEFAULT 0,
            disponivel INTEGER NOT NULL DEFAULT 1,
            imagem TEXT NOT NULL DEFAULT '',
            nome_en TEXT NOT NULL DEFAULT '',
            descricao_en TEXT NOT NULL DEFAULT ''
          )`,
          `CREATE TABLE IF NOT EXISTS menu_metadata (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
          )`,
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

export async function replaceMenuItems(items) {
  const database = await getSiteDatabase();
  const statements = [
    { sql: "DELETE FROM menu_items" },
    ...items.map((item) => ({
      sql: `INSERT INTO menu_items
        (id, nome, descricao, preco, categoria, unidade, tags, destaque,
         disponivel, imagem, nome_en, descricao_en)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        item.id,
        item.nome,
        item.descricao,
        item.preco,
        item.categoria,
        item.unidade,
        JSON.stringify(item.tags),
        item.destaque ? 1 : 0,
        item.disponivel ? 1 : 0,
        item.imagem,
        item.nome_en,
        item.descricao_en,
      ],
    })),
    {
      sql: `INSERT INTO menu_metadata (key, value) VALUES ('updated_at', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      args: [new Date().toISOString()],
    },
  ];

  await database.batch(statements, "write");
}

const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const DEFAULT_DATABASE = path.join(__dirname, "..", "data", "menu.sqlite3");

class MenuModel {
  constructor(databasePath = process.env.MENU_DB_PATH || DEFAULT_DATABASE) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    this.database = new sqlite3.Database(databasePath);
    this.ready = this.initialize();
  }

  run(sql, values = []) {
    return new Promise((resolve, reject) => {
      this.database.run(sql, values, function onRun(error) {
        if (error) reject(error);
        else resolve(this.changes);
      });
    });
  }

  all(sql, values = []) {
    return new Promise((resolve, reject) => {
      this.database.all(sql, values, (error, rows) => {
        if (error) reject(error);
        else resolve(rows);
      });
    });
  }

  async initialize() {
    await this.run(`
      CREATE TABLE IF NOT EXISTS menu_items (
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
      )
    `);
    await this.run(`
      CREATE TABLE IF NOT EXISTS menu_metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);
  }

  async list() {
    await this.ready;
    const [rows, metadata] = await Promise.all([
      this.all(
        `SELECT id, nome, descricao, preco, categoria, unidade, tags, destaque,
                disponivel, imagem, nome_en, descricao_en
         FROM menu_items
         WHERE disponivel = 1
         ORDER BY categoria, nome COLLATE NOCASE`,
      ),
      this.all("SELECT value FROM menu_metadata WHERE key = 'updated_at'"),
    ]);

    return {
      atualizado_em: metadata[0]?.value || null,
      itens: rows.map((row) => ({
        ...row,
        tags: JSON.parse(row.tags),
        destaque: Boolean(row.destaque),
        disponivel: Boolean(row.disponivel),
      })),
    };
  }

  async replaceAll(items) {
    await this.ready;
    await this.run("BEGIN IMMEDIATE");
    try {
      await this.run("DELETE FROM menu_items");
      for (const item of items) {
        await this.run(
          `INSERT INTO menu_items
           (id, nome, descricao, preco, categoria, unidade, tags, destaque,
            disponivel, imagem, nome_en, descricao_en)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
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
        );
      }
      await this.run(
        `INSERT INTO menu_metadata (key, value) VALUES ('updated_at', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [new Date().toISOString()],
      );
      await this.run("COMMIT");
    } catch (error) {
      await this.run("ROLLBACK");
      throw error;
    }
  }
}

module.exports = MenuModel;

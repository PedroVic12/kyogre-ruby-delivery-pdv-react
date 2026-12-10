import {
  DatabaseConfigurationError,
  getSiteDatabase,
} from "../../../lib/site-database.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const database = await getSiteDatabase();
    const [menuResult, metadataResult] = await Promise.all([
      database.execute(
        `SELECT id, nome, descricao, preco, categoria, unidade, tags, destaque,
                disponivel, imagem, nome_en, descricao_en
         FROM menu_items
         WHERE disponivel = 1
         ORDER BY rowid`,
      ),
      database.execute("SELECT value FROM menu_metadata WHERE key = 'updated_at'"),
    ]);

    const itens = menuResult.rows.map((row) => ({
      ...row,
      tags: JSON.parse(row.tags),
      destaque: Boolean(row.destaque),
      disponivel: Boolean(row.disponivel),
    }));

    return Response.json({
      fonte: "Next.js · Turso/libSQL",
      atualizado_em: metadataResult.rows[0]?.value || null,
      itens,
    });
  } catch (error) {
    console.error("Could not read the menu database:", error);
    return Response.json(
      { error: "Could not read the menu." },
      { status: error instanceof DatabaseConfigurationError ? 503 : 500 },
    );
  }
}

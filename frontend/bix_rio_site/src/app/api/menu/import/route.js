import { hasValidBearerToken } from "../../../../lib/api-auth.js";
import {
  DatabaseConfigurationError,
  replaceMenuItems,
} from "../../../../lib/site-database.js";
import { validateMenuItems } from "../../../../lib/menu-validation.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  const expectedToken = process.env.MENU_IMPORT_TOKEN;
  if (!expectedToken) {
    return Response.json(
      { error: "Menu import authentication is not configured." },
      { status: 503 },
    );
  }
  if (!hasValidBearerToken(request.headers.get("authorization"), expectedToken)) {
    return Response.json({ error: "Unauthorized menu import." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const result = validateMenuItems(body?.items);
  if (result.error) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  try {
    await replaceMenuItems(result.items);
    return Response.json({ imported: result.items.length });
  } catch (error) {
    console.error("Could not import menu items into Turso/libSQL:", error);
    return Response.json(
      { error: "Could not save the menu." },
      { status: error instanceof DatabaseConfigurationError ? 503 : 500 },
    );
  }
}

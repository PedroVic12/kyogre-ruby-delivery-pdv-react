export const APP_ROUTES = {
  inicio: "/",
  cardapio: "/cardapio",
  delivery: "/delivery",
  contato: "/contato",
};

const ROUTES_BY_PATH = Object.fromEntries(
  Object.entries(APP_ROUTES).map(([route, path]) => [path, route]),
);

export function routeFromPath(pathname) {
  return ROUTES_BY_PATH[pathname.replace(/\/$/, "") || "/"] || "inicio";
}

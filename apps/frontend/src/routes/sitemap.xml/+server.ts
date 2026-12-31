import { GUIDES, guidePath } from "#lib/help/guides.js";
import { SHOP_TYPES, shopPath } from "#lib/marketing/shop-types.js";
import type { RequestHandler } from "./$types";

/** The public pages worth finding in a search. */
export const GET: RequestHandler = ({ url }) => {
  const paths = [
    "/",
    "/precios",
    ...SHOP_TYPES.map(shopPath),
    "/ayuda",
    ...GUIDES.map(guidePath),
    "/privacidad",
  ];
  const entries = paths
    .map((path) => `<url><loc>${url.origin}${path}</loc></url>`)
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
    { headers: { "content-type": "application/xml" } },
  );
};

import type { Product, Promotion, StockRow } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [promotions, products, stock] = await Promise.all([
    readApi<Promotion[]>(fetch, "/api/promotions"),
    readApi<Product[]>(fetch, "/api/catalog/products"),
    readApi<StockRow[]>(fetch, "/api/stock"),
  ]);
  return { promotions, products, stock };
};

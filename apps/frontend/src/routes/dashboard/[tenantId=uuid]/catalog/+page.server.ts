import type { Product } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => ({
  products: await readApi<Product[]>(fetch, "/api/catalog/products"),
});

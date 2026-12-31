import type {
  Product,
  ProductImage,
  ProductVariant,
  StockRow,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, fetch }) => {
  if (params.id === "new") {
    return { product: null, variants: [], images: [], stock: [] };
  }

  const id = encodeURIComponent(params.id);
  const [product, variants, images, stock] = await Promise.all([
    readApi<Product>(fetch, `/api/catalog/products/${id}`),
    readApi<ProductVariant[]>(fetch, `/api/catalog/products/${id}/variants`),
    readApi<ProductImage[]>(fetch, `/api/catalog/products/${id}/images`),
    readApi<StockRow[]>(fetch, `/api/stock?product_id=${id}`),
  ]);

  return { product, variants, images, stock };
};

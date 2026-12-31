import { error } from "@sveltejs/kit";
import { SHOP_TYPES } from "#lib/marketing/shop-types.js";
import type { PageLoad } from "./$types";

export const load: PageLoad = ({ params }) => {
  const shop = SHOP_TYPES.find(({ slug }) => slug === params.tipo);
  if (!shop) error(404, "No tenemos una página para ese tipo de tienda");
  return { shop };
};

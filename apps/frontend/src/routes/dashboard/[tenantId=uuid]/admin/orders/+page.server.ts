import type { DeliveryZone, PaymentMethod } from "@vendeya/types";
import type { TaypiStatus } from "#lib/components/orders/taypi-connection.svelte";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [zones, methods, taypi] = await Promise.all([
    readApi<DeliveryZone[]>(fetch, "/api/delivery-zones"),
    readApi<PaymentMethod[]>(fetch, "/api/payment-methods"),
    readApi<TaypiStatus>(fetch, "/api/admin/taypi"),
  ]);

  return { zones, methods, taypi };
};

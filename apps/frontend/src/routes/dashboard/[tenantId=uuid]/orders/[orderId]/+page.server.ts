import type { OrderDetail, PaymentMethod } from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, fetch }) => {
  const [order, methods] = await Promise.all([
    readApi<OrderDetail>(
      fetch,
      `/api/orders/${encodeURIComponent(params.orderId)}`,
    ),
    readApi<PaymentMethod[]>(fetch, "/api/payment-methods"),
  ]);

  return { order, methods: methods.filter((method) => method.is_active) };
};

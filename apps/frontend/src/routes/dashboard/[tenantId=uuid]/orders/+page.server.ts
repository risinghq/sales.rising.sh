import {
  ORDER_QUEUES,
  type OrderMetrics,
  type OrderPage,
} from "@vendeya/types";
import { apiParams, listQuery, PAGE_SIZE } from "#lib/server/list-query.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url, fetch }) => {
  // A queue it cannot read falls back to all orders.
  const asked = url.searchParams.get("queue");
  const queue = ORDER_QUEUES.find((known) => known === asked) ?? null;
  const view = { ...listQuery(url.searchParams), queue };

  const params = apiParams(view);
  if (queue) params.set("queue", queue);

  const [{ orders, total }, counts] = await Promise.all([
    readApi<OrderPage>(fetch, `/api/orders?${params}`),
    // The list is of use without the numbers beside its queues.
    readApi<OrderMetrics>(fetch, "/api/orders/metrics").then(
      ({ byQueue }) => byQueue,
      () => null,
    ),
  ]);

  return { orders, total, counts, view, pageSize: PAGE_SIZE };
};

import {
  ORDER_QUEUES,
  type OrderMetrics,
  type OrderPage,
  type OrderQueue,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

const PAGE_SIZE = 25;

type OrdersView = { queue: OrderQueue | null; search: string; page: number };

/** What the page's URL asks for. A value it cannot read falls back to all orders. */
function viewOf(params: URLSearchParams): OrdersView {
  const page = Number(params.get("page"));

  return {
    queue: ORDER_QUEUES.find((queue) => queue === params.get("queue")) ?? null,
    search: params.get("search")?.trim() ?? "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

function apiQuery({ queue, search, page }: OrdersView): URLSearchParams {
  const query = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (queue) query.set("queue", queue);
  if (search) query.set("search", search);

  return query;
}

export const load: PageServerLoad = async ({ url, fetch }) => {
  const view = viewOf(url.searchParams);

  const [{ orders, total }, counts] = await Promise.all([
    readApi<OrderPage>(fetch, `/api/orders?${apiQuery(view)}`),
    // The list is of use without the numbers beside its queues.
    readApi<OrderMetrics>(fetch, "/api/orders/metrics").then(
      ({ byQueue }) => byQueue,
      () => null,
    ),
  ]);

  return { orders, total, counts, view, pageSize: PAGE_SIZE };
};
